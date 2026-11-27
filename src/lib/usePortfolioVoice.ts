import { useCallback, useEffect, useRef, useState } from "react";

type Capture = "idle" | "permission" | "listening" | "transcribing";
export type ReplyVoice = "personal" | "standard";

function finishAfterPause(
  context: AudioContext | null,
  stream: MediaStream,
  finish: () => void,
) {
  if (!context || context.state !== "running") return () => {};
  const source = context.createMediaStreamSource(stream);
  const meter = context.createAnalyser();
  meter.fftSize = 1024;
  source.connect(meter);
  const samples = new Float32Array(meter.fftSize);
  const start = performance.now();
  let voicedFrames = 0;
  let lastSpeech = start;
  const timer = window.setInterval(() => {
    meter.getFloatTimeDomainData(samples);
    let energy = 0;
    for (const sample of samples) energy += sample * sample;
    const now = performance.now();
    if (Math.sqrt(energy / samples.length) > 0.014) {
      voicedFrames++;
      lastSpeech = now;
    } else if (
      (voicedFrames >= 3 && now - lastSpeech > 1400) ||
      (voicedFrames < 3 && now - start > 8000)
    ) {
      finish();
    }
  }, 80);
  return () => {
    window.clearInterval(timer);
    source.disconnect();
    meter.disconnect();
  };
}

interface Recognition {
  lang: string;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type VoiceWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

function inputError(code: string) {
  if (
    [
      "NotAllowedError",
      "not-allowed",
      "service-not-allowed",
      "SecurityError",
    ].includes(code)
  )
    return "Allow microphone access for this site, then tap Speak again.";
  if (["NotFoundError", "NotReadableError", "audio-capture"].includes(code))
    return "Check that your microphone is connected and selected, then tap Speak again.";
  if (code === "no-speech")
    return "I couldn’t catch that. Tap Speak to try again.";
  return "Dictation couldn’t finish. Try Speak again or type your question.";
}

export function usePortfolioVoice(
  open: boolean,
  onTranscript: (text: string) => void,
) {
  const [capture, setCapture] = useState<Capture>("idle");
  const [playing, setPlaying] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [status, setStatus] = useState("");
  const captureCleanup = useRef<(() => void) | null>(null);
  const finish = useRef<(() => void) | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const playbackCleanup = useRef<(() => void) | null>(null);
  const replies = useRef(
    new Map<
      number,
      {
        text: string;
        buffer: AudioBuffer;
        kind: ReplyVoice;
        revision: string | null;
      }
    >(),
  );
  const captureId = useRef(0);
  const playbackId = useRef(0);

  const stopInput = useCallback(() => {
    captureId.current++;
    captureCleanup.current?.();
    captureCleanup.current = null;
    finish.current = null;
    setCapture("idle");
  }, []);
  const stopPlayback = useCallback(() => {
    playbackId.current++;
    playbackCleanup.current?.();
    playbackCleanup.current = null;
    setPlaying(null);
    setSpeaking(false);
  }, []);
  useEffect(() => {
    if (!open) return;
    setStatus("");
    return () => {
      stopInput();
      stopPlayback();
      if (audio.current) void audio.current.close().catch(() => {});
      audio.current = null;
    };
  }, [open, stopInput, stopPlayback]);

  // Unlock output during the visitor’s tap, before an asynchronous answer arrives.
  function enableOutput() {
    if (!__LOCAL_VOICE__ || !window.AudioContext) return;
    try {
      audio.current ??= new AudioContext();
      if (audio.current.state !== "running")
        void audio.current.resume().catch(() => {});
    } catch {
      /* Use the browser voice when Web Audio is unavailable. */
    }
  }

  async function play(
    text: string,
    index: number,
    onVoice?: (kind: ReplyVoice) => void,
  ) {
    stopPlayback();
    const id = playbackId.current;
    const current = () => playbackId.current === id;
    setStatus("");
    setPlaying(index);
    if (__LOCAL_VOICE__ && audio.current && !/[\u0900-\u097f]/.test(text)) {
      const controller = new AbortController();
      const context = audio.current;
      let kind: ReplyVoice = replies.current.get(index)?.kind ?? "standard";
      playbackCleanup.current = () => controller.abort();
      try {
        let clip = replies.current.get(index);
        if (clip) {
          const state = await fetch("/api/portfolio-voice/status", {
            method: "POST",
            signal: controller.signal,
          });
          if (!state.ok || (await state.json()).revision !== clip.revision)
            clip = undefined;
          if (!current()) return;
        }
        if (!clip || clip.text !== text) {
          const result = await fetch("/api/portfolio-voice/speak", {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: text.slice(0, 3000),
            signal: controller.signal,
          });
          kind =
            result.headers.get("X-Portfolio-Voice") === "personal"
              ? "personal"
              : "standard";
          if (!result.ok) throw new Error("Speech unavailable");
          clip = {
            text,
            buffer: await context.decodeAudioData(await result.arrayBuffer()),
            kind,
            revision: result.headers.get("X-Portfolio-Revision"),
          };
          if (!current()) return;
          if (replies.current.size >= 6)
            replies.current.delete(replies.current.keys().next().value);
          replies.current.set(index, clip);
        }
        if (context.state !== "running") throw new Error("Audio suspended");
        const source = context.createBufferSource();
        source.buffer = clip.buffer;
        source.connect(context.destination);
        playbackCleanup.current = () => {
          source.onended = null;
          source.stop();
          source.disconnect();
        };
        source.onended = () => {
          source.disconnect();
          if (current()) {
            playbackCleanup.current = null;
            setPlaying(null);
            setSpeaking(false);
          }
        };
        source.start();
        setSpeaking(true);
        onVoice?.(clip.kind);
        return;
      } catch {
        if (!current()) return;
        if (kind === "personal") {
          setStatus(
            "Your personal voice couldn’t play this reply. Tap the playback button to retry.",
          );
          setPlaying(null);
          return;
        }
      }
    }
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) {
      setStatus(
        "Speech output is unavailable here. Open the chat in a browser with audio support.",
      );
      setPlaying(null);
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => {
      if (current()) {
        setSpeaking(true);
        onVoice?.("standard");
      }
    };
    utterance.lang = /[\u0900-\u097f]/.test(text) ? "hi-IN" : "en-IN";
    const voices = synth.getVoices();
    utterance.voice =
      voices.find((voice) => voice.lang === utterance.lang) ??
      voices.find((voice) =>
        voice.lang.startsWith(utterance.lang.slice(0, 2)),
      ) ??
      null;
    utterance.onend = () => {
      if (current()) {
        playbackCleanup.current = null;
        setPlaying(null);
        setSpeaking(false);
      }
    };
    utterance.onerror = () => {
      if (current()) {
        setPlaying(null);
        setSpeaking(false);
        setStatus(
          "Playback stopped. Check your audio output and tap Listen to retry.",
        );
      }
    };
    playbackCleanup.current = () => {
      utterance.onstart = null;
      utterance.onend = null;
      utterance.onerror = null;
      synth.cancel();
    };
    synth.speak(utterance);
  }

  async function start() {
    stopInput();
    stopPlayback();
    enableOutput();
    setStatus("");
    const id = captureId.current;
    const current = () => captureId.current === id;
    const complete = (text: string) => {
      if (!current()) return;
      stopInput();
      if (!text.trim()) {
        setStatus(inputError("no-speech"));
        return;
      }
      onTranscript(text.trim().slice(0, 1000));
    };
    const fail = (code: string) => {
      if (current()) {
        stopInput();
        setStatus(inputError(code));
      }
    };
    if (
      __LOCAL_DICTATION__ &&
      navigator.mediaDevices?.getUserMedia &&
      window.MediaRecorder
    ) {
      const mime = [
        "audio/webm;codecs=opus",
        "audio/ogg;codecs=opus",
        "audio/mp4",
      ].find((v) => MediaRecorder.isTypeSupported(v));
      if (mime) {
        setCapture("permission");
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
          });
          const release = () =>
            stream.getTracks().forEach((track) => track.stop());
          if (!current()) {
            release();
            return;
          }
          captureCleanup.current = release;
          const recorder = new MediaRecorder(stream, { mimeType: mime });
          const chunks: Blob[] = [];
          const controller = new AbortController();
          const stop = () => {
            if (recorder.state === "recording") recorder.stop();
          };
          const timer = window.setTimeout(stop, 25000);
          let stopMeter = () => {};
          captureCleanup.current = () => {
            window.clearTimeout(timer);
            stopMeter();
            controller.abort();
            recorder.onstop = null;
            stop();
            release();
          };
          recorder.ondataavailable = ({ data }) => {
            if (data.size) chunks.push(data);
          };
          recorder.onerror = () => fail("audio-capture");
          recorder.onstop = async () => {
            window.clearTimeout(timer);
            stopMeter();
            release();
            if (!current()) return;
            setCapture("transcribing");
            try {
              const result = await fetch("/api/portfolio-voice/listen", {
                method: "POST",
                body: new Blob(chunks, { type: mime }),
                signal: controller.signal,
              });
              if (!result.ok) throw new Error("Transcription failed");
              complete((await result.json()).transcript || "");
            } catch {
              fail("network");
            }
          };
          finish.current = stop;
          recorder.start();
          stopMeter = finishAfterPause(audio.current, stream, stop);
          setCapture("listening");
        } catch (error) {
          fail(error instanceof Error ? error.name : "audio-capture");
        }
        return;
      }
    }
    const browser = window as VoiceWindow;
    const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Speech) {
      setStatus(
        "This browser can’t dictate. You can use your keyboard’s microphone to enter a question.",
      );
      return;
    }
    try {
      const session = new Speech();
      session.lang = navigator.language || "en-IN";
      captureCleanup.current = () => {
        session.onend = session.onresult = session.onerror = null;
        session.abort();
      };
      session.onresult = (event) =>
        complete(
          Array.from(
            event.results,
            (result) => result[0]?.transcript || "",
          ).join(" "),
        );
      session.onerror = ({ error }) => fail(error);
      session.onend = () => fail("no-speech");
      finish.current = () => session.stop();
      session.start();
      setCapture("listening");
    } catch {
      fail("audio-capture");
    }
  }

  function toggleInput() {
    if (capture === "listening") finish.current?.();
    else if (capture === "idle") void start();
    else stopInput();
  }
  return {
    capture,
    playing,
    speaking,
    status,
    toggleInput,
    stopPlayback,
    stopInput,
    play,
    enableOutput,
    setStatus,
  };
}
