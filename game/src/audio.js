// All sound is synthesized: marimba-ish plucks, sizzle noise, coin chimes.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.18, type = 'sine', gain = 0.16, slide = 0) {
  try {
    const c = ac(), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  } catch (e) { /* audio is garnish */ }
}
function noise(dur = 0.25, gain = 0.08, freq = 6000) {
  try {
    const c = ac(), len = c.sampleRate * dur, buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = freq;
    const g = c.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(c.destination); src.start();
  } catch (e) { /* garnish */ }
}
export const sfx = {
  play: () => { tone(660, 0.12, 'triangle', 0.14, 220); noise(0.18, 0.05); },
  hit: () => { tone(180, 0.16, 'square', 0.1, -90); noise(0.12, 0.07, 2000); },
  block: () => tone(420, 0.14, 'triangle', 0.12, 80),
  hurt: () => tone(140, 0.3, 'sawtooth', 0.1, -60),
  coin: () => { tone(1320, 0.1, 'sine', 0.12); setTimeout(() => tone(1760, 0.16, 'sine', 0.12), 70); },
  draw: () => noise(0.08, 0.04, 4000),
  combo: () => { [880, 1108, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.13), i * 60)); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.15), i * 130)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.13), i * 170)); },
  click: () => tone(740, 0.07, 'triangle', 0.08),
};
