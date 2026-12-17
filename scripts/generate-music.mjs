import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(new URL("../assets/music.wav", import.meta.url));
const sampleRate = 48000;
const duration = 15;
const frames = sampleRate * duration;
const chords = [
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [196.0, 246.94, 293.66],
  [220.0, 261.63, 329.63],
];

const data = Buffer.alloc(frames * 4);
for (let i = 0; i < frames; i += 1) {
  const t = i / sampleRate;
  const chord = chords[Math.min(3, Math.floor(t / 3.75))];
  const local = (t % 3.75) / 3.75;
  const envelope =
    Math.min(1, t / 0.8) *
    Math.min(1, (duration - t) / 1.2) *
    (0.72 + 0.28 * Math.sin(Math.PI * local));
  let value =
    chord.reduce(
      (sum, frequency, index) =>
        sum + Math.sin(2 * Math.PI * frequency * t + index * 0.7),
      0,
    ) / 3;
  value += 0.18 * Math.sin(2 * Math.PI * (chord[0] / 2) * t);
  const pulse =
    Math.exp(-((t % 1) * 18)) * Math.sin(2 * Math.PI * 880 * t) * 0.08;
  const sample = Math.max(-1, Math.min(1, (value * 0.16 + pulse) * envelope));
  const int16 = Math.round(sample * 32767);
  data.writeInt16LE(int16, i * 4);
  data.writeInt16LE(int16, i * 4 + 2);
}

const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(sampleRate, 24);
header.writeUInt32LE(sampleRate * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(data.length, 40);

await mkdir(dirname(output), { recursive: true });
await writeFile(output, Buffer.concat([header, data]));
console.log(`Wrote ${output}`);
