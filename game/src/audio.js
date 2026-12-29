// Tiny WebAudio chimes, drawn from oscillators only: no audio files, nothing
// to load. A find gets a rising two-note chime, a wrong click a low thud, a
// finished level a short arpeggio. M toggles mute; the context is created on
// the first user gesture, as browsers require.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, at, dur, type = 'sine', gainValue = 0.08) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + at;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    find() {
      tone(660, 0, 0.12);
      tone(990, 0.09, 0.18);
    },
    wrong() {
      tone(140, 0, 0.16, 'triangle', 0.1);
    },
    hint() {
      tone(520, 0, 0.1);
      tone(520, 0.16, 0.1);
    },
    complete() {
      tone(523, 0, 0.14);
      tone(659, 0.12, 0.14);
      tone(784, 0.24, 0.14);
      tone(1046, 0.36, 0.26);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
