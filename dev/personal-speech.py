"""Revoice Indian-English speech with tone and pace estimated from the owner's recording."""
import io
import hashlib
import json
import os
import subprocess
import sys
import wave
from uuid import uuid4
from pathlib import Path

import numpy as np
import onnxruntime as ort
import soxr

RATE = 22050


def spectrogram(samples):
    padded = np.pad(samples, 384, mode="reflect")
    frames = np.lib.stride_tricks.sliding_window_view(padded, 1024)[::256]
    window = np.hanning(1025)[:-1].astype(np.float32)
    bins = np.fft.rfft(frames * window)
    return np.ascontiguousarray(np.sqrt(np.abs(bins) ** 2 + 1e-6).T[None], dtype=np.float32)


def median_pitch(samples):
    # Use voiced frames only. Quiet gaps and noisy consonants have no reliable pitch.
    signal = soxr.resample(samples, RATE, 8000)
    pitches = []
    for frame in np.lib.stride_tricks.sliding_window_view(signal, 400)[::160]:
        frame = frame - np.mean(frame)
        if np.mean(frame * frame) < 0.00004:
            continue
        corr = np.correlate(frame, frame, "full")[399:] / (np.dot(frame, frame) + 1e-9)
        peaks = [i for i in range(23, 115) if corr[i - 1] < corr[i] >= corr[i + 1]]
        if peaks:
            threshold = max(0.52, 0.9 * max(corr[i] for i in peaks))
            lag = next((i for i in peaks if corr[i] >= threshold), None)
            if lag:
                pitches.append(8000 / lag)
    return np.median(pitches) if len(pitches) >= 5 else None


def measured_pace(assets, reference, real_voice):
    """Estimate words per second once per recording. Store only the rate locally."""
    cache = reference.with_suffix(".pace.json")
    fingerprint = hashlib.sha256(real_voice.tobytes()).hexdigest()
    try:
        saved = json.loads(cache.read_text())
        if saved["fingerprint"] == fingerprint:
            return saved["rate"]
    except (OSError, ValueError, KeyError):
        pass
    audio = soxr.resample(real_voice, RATE, 16000)
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav:
        wav.setparams((1, 2, 16000, 0, "NONE", "not compressed"))
        wav.writeframes((np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes())
    try:
        words = subprocess.run([
            str(assets / "v1.8.2/Release/whisper-cli.exe"), "-m", str(assets / "ggml-base.bin"),
            "-l", "en", "-np", "-nt", "-t", "3", "-of", "speech-pace", "-f", "-"
        ], input=buffer.getvalue(), capture_output=True, check=True, timeout=25).stdout.decode("utf8").split()
        active = np.flatnonzero(np.abs(audio) > 0.025)
        seconds = (active[-1] - active[0]) / 16000 if active.size else 0
        if len(words) < 4 or seconds < 2:
            return None
        rate = float(np.clip(len(words) / seconds, 1.38, 3.4))
        draft = cache.with_name(cache.name + "." + uuid4().hex)
        draft.write_text(json.dumps({"fingerprint": fingerprint, "rate": rate}))
        os.replace(draft, cache)
        return rate
    except (OSError, subprocess.SubprocessError):
        return None


def synthesize(assets: Path, reference: Path, source: bytes, word_count: int) -> bytes:
    with wave.open(str(reference), "rb") as clip:
        if clip.getnchannels() != 1 or clip.getsampwidth() != 2:
            raise ValueError("Expected a mono PCM16 voice reference")
        raw = clip.readframes(min(clip.getnframes(), clip.getframerate() * 20))
        real_voice = soxr.resample(np.frombuffer(raw, "<i2").astype(np.float32) / 32768, clip.getframerate(), RATE)
    converter = assets / "openvoice-v2"
    with wave.open(io.BytesIO(source), "rb") as voice:
        samples = np.frombuffer(voice.readframes(voice.getnframes()), "<i2").astype(np.float32) / 32768
        base = soxr.resample(samples, voice.getframerate(), RATE)
    options = ort.SessionOptions()
    options.intra_op_num_threads = 3
    options.inter_op_num_threads = 1
    options.log_severity_level = 3
    encoder, decoder = [
        ort.InferenceSession(str(converter / name), options, providers=["CPUExecutionProvider"])
        for name in ("ref_encoder.onnx", "converter.onnx")
    ]

    def embedding(spec):
        return encoder.run(None, {"spec": np.ascontiguousarray(spec.transpose(0, 2, 1))})[0][..., None]

    target = embedding(spectrogram(real_voice))
    output = []
    rng = np.random.default_rng(7)
    offset = 0
    while offset < len(base):
        end = min(offset + 12 * RATE, len(base))
        if end < len(base):
            # Split long replies in the quietest 20 ms near the end of the window.
            region = base[end - RATE:end]
            blocks = np.lib.stride_tricks.sliding_window_view(region, 441)[::220]
            end = end - RATE + int(np.argmin(np.mean(blocks * blocks, axis=1))) * 220 + 220
        spec = spectrogram(base[offset:end])
        offset = end
        sound = decoder.run(None, {
            "spec": spec, "src_se": embedding(spec), "tgt_se": target,
            "noise": rng.standard_normal((1, 192, spec.shape[-1]), dtype=np.float32),
        })[0][0, 0]
        output.append(sound)
    samples = np.concatenate(output)
    if not np.isfinite(samples).all() or np.max(np.abs(samples)) < 0.001:
        raise ValueError("Empty speech")
    original_pitch, rendered_pitch = median_pitch(real_voice), median_pitch(samples)
    ratio = float(np.clip(original_pitch / rendered_pitch, 0.72, 1.32)) if original_pitch and rendered_pitch else 1.0
    rate = measured_pace(assets, reference, real_voice)
    tempo = float(np.clip(len(samples) / RATE * rate / max(1, word_count), 0.70, 1.2)) if rate else 1.0
    if abs(ratio - 1) > 0.035 or abs(tempo - 1) > 0.04:
        corrected = subprocess.run([
            "ffmpeg", "-nostdin", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "pipe:0",
            "-af", f"rubberband=pitch={ratio:.4f}:tempo={tempo:.4f}:formant=preserved", "-f", "f32le", "pipe:1"
        ], input=samples.astype("<f4").tobytes(), capture_output=True, check=True, timeout=20)
        samples = np.frombuffer(corrected.stdout, "<f4")
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes((np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes())
    return buffer.getvalue()


if __name__ == "__main__":
    sys.stdout.buffer.write(synthesize(Path(sys.argv[1]), Path(sys.argv[2]), sys.stdin.buffer.read(), int(sys.argv[3])))
