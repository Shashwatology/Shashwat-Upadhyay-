import { useEffect, useRef, useState } from "react";
import {
  Volume2,
  VolumeX,
  Square,
  Headphones,
  BookOpen,
  BriefcaseBusiness,
  ChevronRight,
  Mail,
  Map,
  MessageCircle,
  Mic,
  SendHorizontal,
  X,
} from "lucide-react";
import PortfolioDialog from "./PortfolioDialog";
import { getPortfolioReply, suggestions } from "@/lib/portfolioChat";
import { projects } from "../../supabase/functions/_shared/portfolio";

import portrait from "@/assets/portfolio/shashwat-portrait-glasses.webp";
import { usePortfolioVoice, type ReplyVoice } from "@/lib/usePortfolioVoice";
import type { ChatMessage } from "@/lib/portfolioConversation";

type ConversationMessage = ChatMessage & {
  audioOnly?: boolean;
  voiceKind?: ReplyVoice;
};

function forSpeech(text: string) {
  return text
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "the linked source")
    .replace(/\bAI\s*\/\s*ML\b/g, "A I and machine learning")
    .replace(/\b(MNIT|IIT|JCTSL)\b/g, (initials) =>
      initials.split("").join(" "),
    )
    .replace(/\b(\d+(?:\.\d+)?)\s*km\b/gi, "$1 kilometres")
    .replace(/(\d)%/g, "$1 percent")
    .replace(/\s*[·|]\s*/g, ". ")
    .replace(/[*`#]/g, "")
    .trim();
}

export default function PremiumAIBot({
  open,
  setOpen,
  openCase,
}: {
  openCase: (id: string) => void;
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [readAloud, setReadAloud] = useState(false);
  const readPreference = useRef(false);
  const list = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const session = useRef(0);
  const voice = usePortfolioVoice(open, (transcript) => {
    void send(transcript, true);
  });
  function playReply(text: string, index: number) {
    void voice.play(forSpeech(text), index, (voiceKind) => {
      setMessages((previous) =>
        previous.map((m, n) => (n === index ? { ...m, voiceKind } : m)),
      );
    });
  }
  useEffect(() => {
    session.current++;
  }, [open]);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages, pending, open]);
  useEffect(
    () => () => {
      request.current?.abort();
      request.current = null;
    },
    [],
  );

  function close() {
    setOpen(false);
  }
  async function send(value: string, audioOnly = false): Promise<void> {
    const text = value.trim();
    if (!text || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    if (!audioOnly) setInput("");
    voice.stopInput();
    voice.stopPlayback();
    voice.setStatus("");
    if (audioOnly || readPreference.current) voice.enableOutput();
    const activeSession = session.current;
    setPending(true);
    setMessages((previous) => [
      ...previous,
      { role: "user", content: text, audioOnly },
    ]);
    const timeout = window.setTimeout(() => controller.abort(), 46000);
    try {
      const answer = await getPortfolioReply(text, messages, controller.signal);
      if (request.current !== controller) return;
      setMessages((previous) => [
        ...previous,
        { role: "assistant", ...answer, audioOnly },
      ]);
      if (
        (audioOnly || readPreference.current) &&
        activeSession === session.current
      ) {
        playReply(answer.spokenContent ?? answer.content, messages.length + 1);
      }
    } finally {
      window.clearTimeout(timeout);
      request.current = null;
      setPending(false);
    }
  }
  function setAudioPreference(enabled: boolean) {
    readPreference.current = enabled;
    setReadAloud(enabled);
    if (enabled) voice.enableOutput();
    else voice.stopPlayback();
  }
  const recording = voice.capture === "listening";
  const captureBusy = voice.capture !== "idle";
  const speakLabel = recording ? "Finish" : captureBusy ? "Cancel" : "Speak";
  const captureStatus = {
    idle: voice.status,
    permission: "Waiting for microphone access…",
    listening: "Listening… Pause when you’re done.",
    transcribing: "Processing your question…",
  }[voice.capture];
  return (
    <>
      <button
        className="chat-launch"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <MessageCircle size={19} />
        <span>Ask Shashwat</span>
      </button>
      {open && (
        <PortfolioDialog
          titleId="chat-heading"
          className="chat-dialog pocket-chat"
          onClose={close}
        >
          <div className="dialog-top">
            <img className="chat-portrait" src={portrait} alt="" />
            <div>
              <span className="micro">Shashwat’s AI assistant</span>
              <h2 id="chat-heading">Ask Shashwat</h2>
            </div>
            <button
              className="icon-btn push"
              onClick={close}
              aria-label="Close chat"
            >
              <X />
            </button>
          </div>
          <div
            className="chat-history"
            role="log"
            aria-label="Conversation"
            aria-live="polite"
            ref={list}
          >
            {messages.length === 0 && (
              <div className="chat-welcome">
                <h3>
                  Where should we <em>start?</em>
                </h3>
                <p>
                  I can walk you through Shashwat’s work. Ask about a project,
                  or tell me what role you’re hiring for.
                </p>
                <div className="suggestions">
                  {suggestions.map((q, i) => {
                    const Icon =
                      [Map, BriefcaseBusiness, BookOpen, Mail][i] ?? BookOpen;
                    return (
                      <button key={q} onClick={() => void send(q)}>
                        <Icon size={18} />
                        <span>{q}</span>
                        <ChevronRight size={16} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {messages.map((m, i) => {
              if (m.audioOnly) {
                if (m.role === "user") return null;
                const active = voice.playing === i;
                const label = active
                  ? voice.speaking
                    ? "Speaking…"
                    : "Preparing audio…"
                  : "Play reply";
                return (
                  <div key={i} className="message assistant audio-reply">
                    <button
                      type="button"
                      aria-label={
                        active ? "Stop audio reply" : "Play audio reply"
                      }
                      disabled={captureBusy}
                      onClick={() => {
                        if (active) voice.stopPlayback();
                        else {
                          voice.enableOutput();
                          playReply(m.spokenContent ?? m.content, i);
                        }
                      }}
                    >
                      {active ? <Square size={16} /> : <Headphones size={18} />}
                      <span>{label}</span>
                    </button>
                    {m.voiceKind && (
                      <small>
                        {m.voiceKind === "personal"
                          ? "Shashwat’s AI voice"
                          : "Assistant voice"}
                      </small>
                    )}
                    {m.links?.map((link) => (
                      <a
                        className="chat-case-link"
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                );
              }
              const referenced =
                m.role === "assistant"
                  ? projects.find(
                      (project) =>
                        project.id === m.projectId ||
                        (!m.projectId &&
                          m.content
                            .toLowerCase()
                            .includes(project.title.toLowerCase())),
                    )
                  : undefined;
              const previousReply = messages[i - 2];
              const question = messages[i - 1]?.content || "";
              let followup = "";
              if (i === messages.length - 1 && m.role === "assistant") {
                if (
                  m.projectId &&
                  m.projectId !== previousReply?.projectId &&
                  !/tools?|stack/i.test(question)
                )
                  followup = "Which tools did he use?";
                if (
                  m.topic === "chapter" &&
                  previousReply?.topic !== "chapter" &&
                  !/authors?/i.test(question)
                )
                  followup = "Who are the coauthors?";
              }
              return (
                <div key={i} className={"message " + m.role}>
                  {m.source && <span className="micro">{m.source}</span>}
                  <p className="chat-bubble">{m.content}</p>
                  {m.role === "assistant" && (
                    <button
                      type="button"
                      className="chat-listen"
                      disabled={captureBusy}
                      aria-label={
                        voice.playing === i
                          ? "Stop reading reply"
                          : "Listen to reply"
                      }
                      onClick={() => {
                        if (voice.playing === i) voice.stopPlayback();
                        else {
                          voice.enableOutput();
                          playReply(m.spokenContent ?? m.content, i);
                        }
                      }}
                    >
                      {voice.playing === i ? (
                        <Square size={13} />
                      ) : (
                        <Headphones size={14} />
                      )}
                      {voice.playing === i ? "Stop" : "Listen"}
                    </button>
                  )}
                  {m.links?.map((source) => (
                    <a
                      className="chat-case-link"
                      key={source.url}
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {source.label} ↗
                    </a>
                  ))}
                  {referenced && (
                    <button
                      className="chat-case-link"
                      onClick={() => openCase(referenced.id)}
                    >
                      <BookOpen size={15} />
                      {referenced.title} · Case notes
                    </button>
                  )}
                  {followup && (
                    <button
                      className="chat-followup"
                      onClick={() => void send(followup)}
                    >
                      {followup} <ChevronRight size={14} />
                    </button>
                  )}
                </div>
              );
            })}
            {pending && (
              <div className="chat-status">
                <p role="status">Looking through the portfolio…</p>
                <button
                  className="line-button"
                  onClick={() => request.current?.abort()}
                >
                  Use portfolio notes now
                </button>
              </div>
            )}
          </div>
          <div className="chat-compose">
            <div className="chat-voice-controls">
              <button
                type="button"
                className="chat-speak"
                disabled={pending}
                aria-pressed={recording}
                onClick={voice.toggleInput}
              >
                {recording ? <Square size={14} /> : <Mic size={16} />}{" "}
                {speakLabel}
              </button>
              <button
                type="button"
                className="chat-read-switch"
                aria-pressed={readAloud}
                onClick={() => {
                  setAudioPreference(!readAloud);
                }}
              >
                {readAloud ? <Volume2 size={16} /> : <VolumeX size={16} />}
                Read typed replies{" "}
                <span className="voice-switch-track" aria-hidden="true" />
              </button>
            </div>
            <p className="voice-status" role="status">
              {captureStatus}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (captureBusy) return;
                void send(input);
              }}
            >
              <input
                enterKeyHint="send"
                aria-label="Your question"
                placeholder="Ask about Shashwat’s work…"
                maxLength={1000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />

              <button
                className="send-btn"
                aria-label="Send question"
                disabled={!input.trim() || pending || captureBusy}
              >
                <SendHorizontal size={18} />
              </button>
            </form>
          </div>
        </PortfolioDialog>
      )}
    </>
  );
}
