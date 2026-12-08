let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, durationSec: number, type: OscillatorType = 'sine', gainVal = 0.04, delaySec = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  } catch {
    // Audio playback is strictly non-critical
  }
}

export const sfx = {
  click(enabled: boolean) {
    if (!enabled) return;
    playTone(520, 0.045, 'triangle', 0.025);
  },
  success(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.11, 'sine', 0.045, 0);
    playTone(659.25, 0.14, 'sine', 0.045, 0.07);
  },
  streak(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.1, 'sine', 0.04, 0);
    playTone(659.25, 0.1, 'sine', 0.04, 0.07);
    playTone(783.99, 0.18, 'sine', 0.045, 0.14);
  },
  error(enabled: boolean) {
    if (!enabled) return;
    playTone(220, 0.12, 'triangle', 0.035, 0);
    playTone(185, 0.15, 'triangle', 0.03, 0.08);
  },
};
