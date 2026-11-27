import { spawn } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";

function run(
  program: string,
  args: string[],
  input: Buffer,
  signal: AbortSignal,
) {
  return new Promise<Buffer>((accept, reject) => {
    const process = spawn(program, args, {
      windowsHide: true,
      signal,
      stdio: ["pipe", "pipe", "ignore"],
    });
    const chunks: Buffer[] = [];
    let size = 0;
    process.stdout.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > 16 * 1024 * 1024) process.kill();
      else chunks.push(chunk);
    });
    process.on("error", reject);
    process.on("close", (code) =>
      code === 0
        ? accept(Buffer.concat(chunks))
        : reject(new Error("Speech process failed")),
    );
    process.stdin.on("error", reject);
    process.stdin.end(input);
  });
}

const formats: Record<string, string> = {
  "audio/webm": "matroska",
  "audio/ogg": "ogg",
  "audio/mp4": "mov",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/mpeg": "mp3",
  "audio/x-m4a": "mov",
};

const assetRoot = resolve(
  process.env.LOCALAPPDATA || ".",
  "ShashwatPortfolio/voice",
);
const recognizer = resolve(assetRoot, "v1.8.2/Release/whisper-cli.exe");
const model = resolve(assetRoot, "ggml-base.bin");
const voicePython = resolve(assetRoot, "pocket-runtime/Scripts/python.exe");

export const localDictation =
  process.platform === "win32" && existsSync(recognizer) && existsSync(model);

function hasSpeechLevel(wav: Buffer, minAudibleSamples = 1200) {
  const data = wav.indexOf("data");
  if (data < 0) return false;
  // FFmpeg cannot seek on a pipe. Give the recognizer the actual RIFF sizes.
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.writeUInt32LE(wav.length - data - 8, data + 4);
  let audible = 0;
  for (let i = data + 8; i + 1 < wav.length; i += 2) {
    if (Math.abs(wav.readInt16LE(i)) > 100 && ++audible > minAudibleSamples)
      return true;
  }
  return false;
}

export function localVoice(
  reference = resolve(assetRoot, "owner-reference.wav"),
): Plugin {
  return {
    name: "portfolio-local-voice",
    configureServer(server) {
      const script = resolve(server.config.root, "dev/portfolio-speech.ps1");
      server.middlewares.use(
        "/api/portfolio-voice",
        async (request, response) => {
          const fail = (status: number) => {
            response.statusCode = status;
            response.end();
          };
          response.setHeader("Cache-Control", "no-store");
          const host = request.headers.host || "";
          if (
            !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(request.socket.remoteAddress || "") ||
            !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
            request.headers.origin !== "http://" + host
          )
            return fail(403);
          if (request.method !== "POST") return fail(405);
          const listen = request.url === "/listen";
          const enroll = request.url === "/reference";
          const personalReady = [
            voicePython,
            resolve(assetRoot, "openvoice-v2/converter.onnx"),
            resolve(assetRoot, "openvoice-v2/ref_encoder.onnx"),
          ].every((file) => existsSync(file));
          const refStat = personalReady
            ? statSync(reference, { throwIfNoEntry: false })
            : undefined;
          const revision = refStat ? "en-IN-2-" + refStat.mtimeMs : "standard";
          if (request.url === "/original") {
            try {
              const wav = await readFile(reference);
              response.setHeader("Content-Type", "audio/wav");
              response.end(wav);
            } catch {
              fail(404);
            }
            return;
          }
          if (request.url === "/status") {
            response.setHeader("Content-Type", "application/json");
            response.end(
              JSON.stringify({
                engine: personalReady,
                personal: Boolean(refStat),
                revision,
              }),
            );
            return;
          }
          if (!listen && !enroll && request.url !== "/speak") return fail(404);
          if (enroll && !personalReady) return fail(503);
          const mime = request.headers["content-type"]?.split(";")[0] || "";
          if (
            listen || enroll
              ? !Object.hasOwn(formats, mime)
              : mime !== "text/plain"
          )
            return fail(415);
          const controller = new AbortController();
          const timer = setTimeout(
            () => controller.abort(),
            listen || enroll ? 30000 : 90000,
          );
          response.on("close", () => controller.abort());
          try {
            const chunks: Buffer[] = [];
            let length = 0;
            for await (const chunk of request) {
              length += chunk.length;
              if (
                length >
                (enroll ? 8 * 1024 * 1024 : listen ? 2 * 1024 * 1024 : 12000)
              )
                return fail(413);
              chunks.push(chunk);
            }
            if (!length) return fail(400);
            const input = Buffer.concat(chunks);
            if (listen || enroll) {
              if (listen && !localDictation) return fail(503);
              const wav = await run(
                "ffmpeg",
                [
                  "-nostdin",
                  "-v",
                  "error",
                  "-protocol_whitelist",
                  "pipe",
                  "-f",
                  formats[mime],
                  "-i",
                  "pipe:0",
                  "-vn",
                  "-t",
                  enroll ? "20" : "30",
                  "-ac",
                  "1",
                  "-ar",
                  enroll ? "24000" : "16000",
                  "-f",
                  "wav",
                  "pipe:1",
                ],
                input,
                controller.signal,
              );
              if (enroll) {
                if (wav.length < 6 * 24000 * 2 || !hasSpeechLevel(wav, 24000))
                  return fail(422);
                const draft = reference + "." + randomUUID() + ".wav";
                try {
                  await mkdir(dirname(reference), { recursive: true });
                  await writeFile(draft, wav, { signal: controller.signal });
                  await rename(draft, reference);
                } finally {
                  await rm(draft, { force: true });
                }
                response.statusCode = 204;
                response.end();
                return;
              }
              let transcript = "";
              if (hasSpeechLevel(wav)) {
                const result = await run(
                  recognizer,
                  [
                    "-m",
                    model,
                    "-l",
                    "auto",
                    "-np",
                    "-nt",
                    "-t",
                    "4",
                    "--prompt",
                    "Shashwat Upadhyay. Jaipur digital twin. Starvox Labs. PhysioFM.",
                    "-of",
                    "local-dictation",
                    "-f",
                    "-",
                  ],
                  wav,
                  controller.signal,
                );
                transcript = result
                  .toString("utf8")
                  .replace(/\[BLANK_AUDIO\]/gi, "")
                  .trim();
              }
              response.setHeader("Content-Type", "application/json");
              response.end(JSON.stringify({ transcript }));
            } else {
              if (input.toString("utf8").length > 3000) return fail(413);
              response.setHeader(
                "X-Portfolio-Voice",
                refStat ? "personal" : "standard",
              );
              response.setHeader("X-Portfolio-Revision", revision);
              const base = await run(
                "powershell.exe",
                [
                  "-NoProfile",
                  "-NonInteractive",
                  "-File",
                  script,
                  ...(refStat ? ["-IndianEnglish"] : []),
                ],
                input,
                controller.signal,
              );
              const result = refStat
                ? await run(
                    voicePython,
                    [
                      resolve(server.config.root, "dev/personal-speech.py"),
                      assetRoot,
                      reference,
                      String(input.toString("utf8").trim().split(/\s+/).length),
                    ],
                    base,
                    controller.signal,
                  )
                : base;
              if (
                result.length <= 44 ||
                result.toString("ascii", 0, 4) !== "RIFF"
              )
                throw new Error("Empty audio reply");
              response.setHeader("Content-Type", "audio/wav");
              response.end(result);
            }
          } catch {
            if (!response.destroyed) fail(503);
          } finally {
            clearTimeout(timer);
          }
        },
      );
    },
  };
}
