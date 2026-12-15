// Synthesized sound effects with plain WebAudio — no audio files, no
// network. The context is created lazily on the first user gesture so the
// page never complains about autoplay; screenshot mode never calls it.
export function createSound() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, startAt, dur, type, vol) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + startAt);
    gain.gain.setValueAtTime(0, ac.currentTime + startAt);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startAt + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + startAt);
    osc.stop(ac.currentTime + startAt + dur + 0.05);
  }

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    find(combo) {
      const base = 523.25 * Math.pow(1.059463, Math.min(combo, 8));
      tone(base, 0, 0.16, 'sine', 0.22);
      tone(base * 1.5, 0.07, 0.22, 'sine', 0.2);
      tone(base * 2, 0.14, 0.3, 'triangle', 0.12);
    },
    // A short blip for footer-button presses, quieter than a find.
    click() {
      tone(660, 0, 0.07, 'sine', 0.12);
    },
    wrong() {
      tone(160, 0, 0.18, 'sawtooth', 0.1);
      tone(120, 0.05, 0.2, 'sawtooth', 0.08);
    },
    hint() {
      tone(880, 0, 0.12, 'sine', 0.14);
      tone(1174.66, 0.09, 0.16, 'sine', 0.12);
    },
    levelClear() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.1, 0.28, 'triangle', 0.18));
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.16));
    },
    timeUp() {
      [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sine', 0.16));
    },
    tick() {
      tone(1200, 0, 0.05, 'square', 0.05);
    },
  };
}
