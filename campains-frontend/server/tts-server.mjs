import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import { readFile, rm } from "node:fs/promises";
import { exec as execCb } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execCb);
const PORT = Number(process.env.TTS_API_PORT || 8787);
const HOST = process.env.TTS_API_HOST || "127.0.0.1";

let kokoroInstancePromise = null;

const json = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(payload));
};

const readRequestBody = async (req) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (chunks.length === 0) return {};
  const raw = Buffer.concat(chunks).toString("utf-8");
  return JSON.parse(raw);
};

const getKokoro = async () => {
  if (!kokoroInstancePromise) {
    kokoroInstancePromise = (async () => {
      const { KokoroTTS } = await import("kokoro-js");
      const model = process.env.KOKORO_MODEL || "onnx-community/Kokoro-82M-v1.0-ONNX";
      return KokoroTTS.from_pretrained(model, {
        dtype: process.env.KOKORO_DTYPE || "q8",
        device: process.env.KOKORO_DEVICE || "cpu",
      });
    })();
  }
  return kokoroInstancePromise;
};

const generateKokoro = async ({ text, voice = "af_heart", speed = 1 }) => {
  const tts = await getKokoro();
  const audio = await tts.generate(text, { voice, speed: Number(speed) || 1 });
  const outPath = path.join(tmpdir(), `${randomUUID()}.wav`);
  await audio.save(outPath);
  const buffer = await readFile(outPath);
  const durationSec = parseWavDurationSeconds(buffer);
  await rm(outPath, { force: true });
  return {
    buffer,
    ext: "wav",
    fileName: `kokoro-${Date.now()}.wav`,
    durationSec,
    wordTimings: buildEstimatedWordTimings(text, durationSec),
    timingMode: "estimated",
  };
};

const runTemplatedCommand = async ({ template, text, outputPath }) => {
  if (!template) {
    throw new Error("Provider command is not configured on server.");
  }
  const escapedText = text.replace(/"/g, '\\"');
  const command = template
    .replaceAll("{text}", escapedText)
    .replaceAll("{out}", outputPath);
  await exec(command, { windowsHide: true });
};

const parseWavDurationSeconds = (buffer) => {
  try {
    let offset = 12;
    let sampleRate = 0;
    let channels = 0;
    let bitsPerSample = 0;
    let dataSize = 0;

    while (offset + 8 <= buffer.length) {
      const chunkId = buffer.toString("ascii", offset, offset + 4);
      const chunkSize = buffer.readUInt32LE(offset + 4);
      const chunkStart = offset + 8;

      if (chunkId === "fmt ") {
        channels = buffer.readUInt16LE(chunkStart + 2);
        sampleRate = buffer.readUInt32LE(chunkStart + 4);
        bitsPerSample = buffer.readUInt16LE(chunkStart + 14);
      } else if (chunkId === "data") {
        dataSize = chunkSize;
      }

      offset = chunkStart + chunkSize + (chunkSize % 2);
    }

    if (!sampleRate || !channels || !bitsPerSample || !dataSize) return 0;
    const bytesPerSecond = sampleRate * channels * (bitsPerSample / 8);
    if (!bytesPerSecond) return 0;
    return dataSize / bytesPerSecond;
  } catch {
    return 0;
  }
};

const buildEstimatedWordTimings = (text, durationSec) => {
  const words = String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return [];

  const weights = words.map((word) => {
    const clean = word.replace(/[^\w'-]/g, "");
    const punctuationPause = /[.,!?;:]$/.test(word) ? 0.28 : 0;
    return Math.max(0.18, clean.length * 0.06 + punctuationPause);
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const safeDuration = Math.max(0.1, Number(durationSec) || words.length * 0.32);
  let cursor = 0;
  return words.map((word, index) => {
    const portion = weights[index] / total;
    const span = safeDuration * portion;
    const startSec = cursor;
    const endSec = index === words.length - 1 ? safeDuration : Math.min(safeDuration, cursor + span);
    cursor = endSec;
    return {
      word,
      startSec: Number(startSec.toFixed(3)),
      endSec: Number(endSec.toFixed(3)),
    };
  });
};

const runWindowsSapiTts = async ({ text, speed = 1, outputPath, timingsPath }) => {
  const mappedRate = Math.max(-10, Math.min(10, Math.round(((Number(speed) || 1) - 1) * 10)));
  const escapedText = text.replace(/'/g, "''");
  const escapedOut = outputPath.replace(/'/g, "''");
  const escapedTimings = timingsPath.replace(/'/g, "''");
  const psScript = `
Add-Type -AssemblyName System.Speech;
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer;
$synth.Rate = ${mappedRate};
$events = New-Object System.Collections.ArrayList;
$synth.add_SpeakProgress({
  param($sender, $eventArgs)
  $null = $events.Add([pscustomobject]@{
    word = $eventArgs.Text
    startSec = [math]::Round($eventArgs.AudioPosition.TotalSeconds, 3)
  })
});
$synth.SetOutputToWaveFile('${escapedOut}');
$synth.Speak('${escapedText}');
$events | ConvertTo-Json -Depth 5 | Set-Content -Path '${escapedTimings}' -Encoding UTF8;
$synth.Dispose();
`;
  const encoded = Buffer.from(psScript, "utf16le").toString("base64");
  await exec(`powershell -NoProfile -EncodedCommand ${encoded}`, { windowsHide: true });
};

const generatePiper = async ({ text, piperVoice = "" }) => {
  const outPath = path.join(tmpdir(), `${randomUUID()}.wav`);
  const template =
    process.env.PIPER_CMD ||
    `echo "{text}" | piper --model "${piperVoice || "$PIPER_MODEL"}" --output_file "{out}"`;
  await runTemplatedCommand({ template, text, outputPath: outPath });
  const buffer = await readFile(outPath);
  const durationSec = parseWavDurationSeconds(buffer);
  await rm(outPath, { force: true });
  return {
    buffer,
    ext: "wav",
    fileName: `piper-${Date.now()}.wav`,
    durationSec,
    wordTimings: buildEstimatedWordTimings(text, durationSec),
    timingMode: "estimated",
  };
};

const generateOpenVoice = async ({ text, openvoiceSpeaker = "" }) => {
  const outPath = path.join(tmpdir(), `${randomUUID()}.wav`);
  const template =
    process.env.OPENVOICE_CMD ||
    `python openvoice_tts.py --text "{text}" --speaker "${openvoiceSpeaker}" --out "{out}"`;
  await runTemplatedCommand({ template, text, outputPath: outPath });
  const buffer = await readFile(outPath);
  const durationSec = parseWavDurationSeconds(buffer);
  await rm(outPath, { force: true });
  return {
    buffer,
    ext: "wav",
    fileName: `openvoice-${Date.now()}.wav`,
    durationSec,
    wordTimings: buildEstimatedWordTimings(text, durationSec),
    timingMode: "estimated",
  };
};

const generateSapiFallback = async ({ text, speed = 1 }) => {
  const outPath = path.join(tmpdir(), `${randomUUID()}.wav`);
  const timingsPath = path.join(tmpdir(), `${randomUUID()}.json`);
  await runWindowsSapiTts({ text, speed, outputPath: outPath, timingsPath });
  const buffer = await readFile(outPath);
  const durationSec = parseWavDurationSeconds(buffer);
  let rawTimings = [];
  try {
    const rawJson = await readFile(timingsPath, "utf8");
    const parsed = JSON.parse(rawJson);
    rawTimings = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
  } catch {
    rawTimings = [];
  }
  const wordTimings = rawTimings
    .map((entry, index) => ({
      word: String(entry.word || "").trim(),
      startSec: Number(entry.startSec || 0),
      endSec:
        index < rawTimings.length - 1
          ? Number(rawTimings[index + 1]?.startSec || entry.startSec || 0)
          : Number(durationSec || entry.startSec || 0),
    }))
    .filter((entry) => entry.word);
  await rm(outPath, { force: true });
  await rm(timingsPath, { force: true });
  return {
    buffer,
    ext: "wav",
    fileName: `sapi-${Date.now()}.wav`,
    durationSec,
    wordTimings,
    timingMode: "engine",
  };
};

const server = createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/api/tts/health") {
    json(res, 200, { ok: true, service: "tts-api" });
    return;
  }

  if (req.method !== "POST" || req.url !== "/api/tts") {
    json(res, 404, { error: "Not found" });
    return;
  }

  try {
    const body = await readRequestBody(req);
    const provider = body.provider || "kokoro";
    const text = String(body.text || "").trim();
    if (!text) {
      json(res, 400, { error: "Missing text for TTS generation." });
      return;
    }

    let result;
    if (provider === "kokoro") {
      try {
        result = await generateKokoro(body);
      } catch (error) {
        if (
          typeof error?.message === "string" &&
          (error.message.includes("paths[0]") || error.message.includes("path.resolve"))
        ) {
          result = await generateSapiFallback(body);
        } else {
          throw error;
        }
      }
    } else if (provider === "piper") {
      result = await generatePiper(body);
    } else if (provider === "openvoice") {
      result = await generateOpenVoice(body);
    } else {
      json(res, 400, { error: `Unsupported provider: ${provider}` });
      return;
    }

    const durationSec = Number(result.durationSec || parseWavDurationSeconds(result.buffer) || 0);
    const wordTimings =
      Array.isArray(result.wordTimings) && result.wordTimings.length > 0
        ? result.wordTimings
        : buildEstimatedWordTimings(text, durationSec);

    json(res, 200, {
      ok: true,
      provider,
      fileName: result.fileName,
      mimeType: "audio/wav",
      ext: result.ext || "wav",
      durationSec: Number(durationSec.toFixed(3)),
      timingMode: result.timingMode || "estimated",
      wordTimings,
      audioBase64: result.buffer.toString("base64"),
    });
  } catch (error) {
    json(res, 500, { error: error.message || "TTS generation failed." });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`TTS API listening on http://${HOST}:${PORT}`);
});
