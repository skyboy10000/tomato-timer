// 生成 800ms 880Hz 双声道 44100Hz WAV 文件，保存为 alert.mp3（实际是 WAV，但 .mp3 扩展名 HTML5 audio 也能播放）
// 为简化，直接用 .wav 扩展名。
import fs from 'fs';
import path from 'path';

const sampleRate = 44100;
const durationSec = 0.8;
const frequency = 880;
const numChannels = 2;
const bitsPerSample = 16;

const numSamples = Math.floor(sampleRate * durationSec);
const blockAlign = numChannels * bitsPerSample / 8;
const byteRate = sampleRate * blockAlign;
const dataSize = numSamples * blockAlign;

const buf = Buffer.alloc(44 + dataSize);

// RIFF header
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + dataSize, 4);
buf.write('WAVE', 8);

// fmt subchunk
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);                  // Subchunk1Size for PCM
buf.writeUInt16LE(1, 20);                   // AudioFormat = PCM
buf.writeUInt16LE(numChannels, 22);
buf.writeUInt32LE(sampleRate, 24);
buf.writeUInt32LE(byteRate, 28);
buf.writeUInt16LE(blockAlign, 32);
buf.writeUInt16LE(bitsPerSample, 34);

// data subchunk
buf.write('data', 36);
buf.writeUInt32LE(dataSize, 40);

// Sine wave samples with envelope (fade out)
for (let i = 0; i < numSamples; i++) {
  const t = i / sampleRate;
  // ADSR envelope: attack 30ms, decay 100ms, sustain, release
  let envelope = 1;
  if (t < 0.03) envelope = t / 0.03;
  else if (t > durationSec - 0.2) envelope = (durationSec - t) / 0.2;
  envelope = Math.max(0, Math.min(1, envelope));

  const amplitude = 0.6 * envelope * 32767;
  const sample = Math.sin(2 * Math.PI * frequency * t) * amplitude;
  const intSample = Math.floor(sample);

  const offset = 44 + i * blockAlign;
  buf.writeInt16LE(intSample, offset);         // Left
  buf.writeInt16LE(intSample, offset + 2);     // Right
}

const outPath = path.resolve('assets', 'alert.wav');
fs.writeFileSync(outPath, buf);
console.log(`Generated ${outPath} (${buf.length} bytes, ${durationSec}s ${frequency}Hz)`);
