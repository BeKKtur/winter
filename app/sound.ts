export const tracks = ["Звёздный вальс", "Тихий снег", "Сани в лесу"];
let ctx: AudioContext,
  master: GainNode,
  band: GainNode,
  noise: GainNode,
  timer: number,
  song = 0,
  media: HTMLAudioElement | undefined;
export function volume(v: number) {
  if (master) master.gain.setTargetAtTime(v * 0.45, ctx.currentTime, 0.12);
}
function bell(
  freq: number,
  time: number,
  length: number,
  to: GainNode,
  power = 0.15,
) {
  const osc = ctx.createOscillator(),
    gain = ctx.createGain();
  osc.frequency.value = freq;
  osc.connect(gain).connect(to);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(power, time + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
  osc.start(time);
  osc.stop(time + length);
}
export function chime(win = false) {
  if (ctx)
    (win ? [523, 659, 784, 1046, 1568] : [987, 1318]).forEach((f, i) =>
      bell(f, ctx.currentTime + i * 0.13, 2, master),
    );
}
export function inside() {
  if (!noise) return;
  noise.gain.setTargetAtTime(0.018, ctx.currentTime, 0.8);
}
export function music(v: number, index: number) {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    const src = ctx.createBufferSource(),
      buf = ctx.createBuffer(1, ctx.sampleRate * 9, ctx.sampleRate),
      data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++)
      data[i] = last = last * 0.98 + (Math.random() - 0.5) * 0.1;
    src.buffer = buf;
    src.loop = true;
    noise = ctx.createGain();
    noise.gain.value = 0.13;
    src.connect(noise).connect(master);
    src.start();
  }
  ctx.resume();
  volume(v);
  if (band) band.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
  clearInterval(timer);
  media?.pause();
  song = index;
  band = ctx.createGain();
  band.connect(master);
  band.gain.value = 0;
  band.gain.setTargetAtTime(1, ctx.currentTime, 0.4);
  if (index >= 3) {
    media = new Audio("/audio/" + tracks[index]);
    media.loop = true;
    ctx.createMediaElementSource(media).connect(band);
    media.play();
    return;
  }
  let beat = 0;
  const notes = [
    [
      0, 4, 7, 12, 11, 7, 9, 7, 4, 2, 4, 7, 5, 9, 12, 16, 14, 12, 11, 7, 2, 5,
      4, 2,
    ],
    [
      9, 12, 16, 19, 16, 12, 7, 11, 14, 16, 14, 11, 5, 9, 12, 14, 12, 9, 4, 7,
      11, 12, 11, 7,
    ],
    [
      7, 7, 12, 16, 14, 12, 9, 12, 17, 16, 12, 9, 11, 14, 19, 17, 14, 11, 12, 7,
      4, 7, 12, 16,
    ],
  ][song];
  timer = window.setInterval(() => {
    const now = ctx.currentTime,
      f = 261.63 * 2 ** (notes[beat] / 12);
    bell(f, now, 1.7, band);
    bell(f * 2, now, 1.2, band, 0.032);
    if (!(beat % 3)) bell(f / 2, now, 2, band, 0.09);
    if (noise.gain.value < 0.025)
      for (let i = 0; i < 3; i++)
        bell(
          60 + Math.random() * 100,
          now + Math.random() * 0.3,
          0.045,
          band,
          0.055,
        );
    beat = (beat + 1) % notes.length;
  }, [340, 480, 265][index]);
}
