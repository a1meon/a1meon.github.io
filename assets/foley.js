// Non-musical contact sounds. Short bursts of filtered noise track actual
// movement, with no audio context or playback until the sound switch is used.
let context,
  noise,
  last = 0;
export function setSound(enabled) {
  if (!enabled) return;
  if (!context) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    context = new Audio();
    noise = context.createBuffer(1, context.sampleRate * 0.8, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (context.state === 'suspended') context.resume();
  return true;
}

export function touchSound(type, speed = 0) {
  if (!context || context.state !== 'running') return;
  const now = context.currentTime;
  if (type === 'move' && now - last < 0.065) return;
  last = now;
  const [from, to, duration, level] = {
    move: [1100 + speed * 220, 500, 0.1, Math.min(0.028, 0.005 + speed * 0.006)],
    turn: [820, 3490, 0.48, 0.065],
    open: [450, 5100, 0.56, 0.084],
    shut: [3600, 320, 0.32, 0.092],
    tap: [4450, 1600, 0.095, 0.083],
  }[type];
  const s = context.createBufferSource(),
    f = context.createBiquadFilter(),
    g = context.createGain();
  s.buffer = noise;
  f.type = 'bandpass';
  f.Q.value = 2.3;
  f.frequency.setValueAtTime(from, now);
  f.frequency.exponentialRampToValueAtTime(to, now + duration);
  g.gain.setValueAtTime(0.00001, now);
  g.gain.exponentialRampToValueAtTime(level, now + duration * (type === 'tap' ? 0.04 : 0.24));
  g.gain.exponentialRampToValueAtTime(0.00001, now + duration);
  s.connect(f).connect(g).connect(context.destination);
  s.start(now, Math.random() * 0.15, duration);
}
