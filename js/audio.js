/**
 * CodeQuest — Zero-Dependency 8-Bit Retro Chiptune Sound Engine (Web Audio API)
 * Pure synthesized square, triangle & sawtooth waveforms — no external audio files.
 * Safe autoplay unlock, anti-pop gain envelopes, subtle limiting & localStorage mute persistence.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'codequest_sfx_enabled';
  const MASTER_GAIN = 0.15;

  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let enabled = loadPref();
  let lastHoverAt = 0;
  let lastTypeAt = 0;

  function loadPref() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw === '0' || raw === 'false') return false;
      return true;
    } catch (_) {
      return true;
    }
  }

  function savePref(val) {
    try {
      global.localStorage.setItem(STORAGE_KEY, val ? '1' : '0');
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function getAudioContextCtor() {
    return global.AudioContext || global.webkitAudioContext || null;
  }

  function ensureContext() {
    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;
    try {
      if (!ctx) {
        ctx = new Ctor();
        masterGain = ctx.createGain();
        masterGain.gain.value = enabled ? MASTER_GAIN : 0.0001;

        if (typeof ctx.createDynamicsCompressor === 'function') {
          compressor = ctx.createDynamicsCompressor();
          compressor.threshold.value = -16;
          compressor.knee.value = 18;
          compressor.ratio.value = 8;
          compressor.attack.value = 0.003;
          compressor.release.value = 0.12;
          masterGain.connect(compressor);
          compressor.connect(ctx.destination);
        } else {
          masterGain.connect(ctx.destination);
        }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch (_) {
      return null;
    }
  }

  /**
   * Play a single synthesized oscillator tone with click-free attack/decay envelope
   */
  function tone(opts) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac || !masterGain) return;

    try {
      const now = ac.currentTime;
      const start = now + (opts.delay || 0);
      const dur = Math.max(0.015, opts.duration || 0.08);
      const peak = Math.max(0.01, Math.min(1, opts.gain !== undefined ? opts.gain : 0.55));
      const attack = Math.min(opts.attack || 0.005, dur * 0.35);

      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.type = opts.type || 'square';
      osc.frequency.setValueAtTime(opts.freq || 440, start);

      if (opts.freqEnd && opts.freqEnd !== opts.freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), start + dur);
      }

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(peak, start + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      if (opts.lowpass) {
        const filter = ac.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(opts.lowpass, start);
        osc.connect(filter);
        filter.connect(env);
      } else {
        osc.connect(env);
      }

      env.connect(masterGain);
      osc.start(start);
      osc.stop(start + dur + 0.015);
    } catch (_) {
      // Gracefully ignore any Web Audio scheduling quirks
    }
  }

  const CQAudio = {
    isEnabled() {
      return enabled;
    },

    setEnabled(val) {
      enabled = Boolean(val);
      savePref(enabled);
      if (masterGain && ctx) {
        try {
          masterGain.gain.setTargetAtTime(enabled ? MASTER_GAIN : 0.0001, ctx.currentTime, 0.015);
        } catch (_) {}
      }
      return enabled;
    },

    toggle() {
      const next = this.setEnabled(!enabled);
      if (next) {
        this.unlock();
        this.click();
      }
      return next;
    },

    unlock() {
      ensureContext();
    },

    /* ---------------- 1. UI Navigation & Tactile Controls ---------------- */
    click() {
      tone({ type: 'square', freq: 760, freqEnd: 980, duration: 0.032, gain: 0.36, lowpass: 3400 });
    },

    hover() {
      const nowMs = Date.now();
      if (nowMs - lastHoverAt < 85) return;
      lastHoverAt = nowMs;
      tone({ type: 'triangle', freq: 620, freqEnd: 700, duration: 0.02, gain: 0.24 });
    },

    typeKey() {
      const nowMs = Date.now();
      if (nowMs - lastTypeAt < 40) return;
      lastTypeAt = nowMs;
      const jitter = 330 + Math.floor(Math.random() * 55);
      tone({ type: 'triangle', freq: jitter, freqEnd: jitter * 0.85, duration: 0.018, gain: 0.18, lowpass: 1800 });
    },

    /* ---------------- 2. XP & Arcade Reward Chimes ---------------- */
    xpCoin() {
      // Classic 2-note ascending coin chime: B5 (987.77 Hz) -> E6 (1318.51 Hz)
      tone({ type: 'square', freq: 987.77, duration: 0.075, delay: 0, gain: 0.48, lowpass: 4200 });
      tone({ type: 'square', freq: 1318.51, duration: 0.22, delay: 0.07, gain: 0.52, lowpass: 4400 });
      tone({ type: 'triangle', freq: 659.25, duration: 0.18, delay: 0.07, gain: 0.3 });
    },

    correct() {
      // Energetic 3-note rising major arpeggio: C5 -> E5 -> G5
      tone({ type: 'square', freq: 523.25, duration: 0.075, delay: 0, gain: 0.42, lowpass: 3800 });
      tone({ type: 'square', freq: 659.25, duration: 0.075, delay: 0.068, gain: 0.45, lowpass: 4000 });
      tone({ type: 'square', freq: 783.99, duration: 0.18, delay: 0.136, gain: 0.5, lowpass: 4400 });
      tone({ type: 'triangle', freq: 392.0, duration: 0.18, delay: 0.136, gain: 0.28 });
    },

    combo(streak) {
      // Pitch-escalating triumph chime based on First-Try Combo Streak (2x, 3x, 4x...)
      const step = Math.max(0, Math.min(7, (Number(streak) || 2) - 2));
      const ratio = Math.pow(2, step / 12); // Shift up 1 semitone per streak level
      const base = [587.33, 739.99, 880.0, 1174.66]; // D5 -> F#5 -> A5 -> D6
      base.forEach((f, idx) => {
        const isLast = idx === base.length - 1;
        tone({
          type: 'square',
          freq: f * ratio,
          duration: isLast ? 0.22 : 0.065,
          delay: idx * 0.055,
          gain: isLast ? 0.5 : 0.4,
          lowpass: 4600
        });
      });
    },

    wrong() {
      // Friendly retro low sawtooth buzzer glide down (filtered to stay warm, never harsh)
      tone({ type: 'sawtooth', freq: 215, freqEnd: 132, duration: 0.17, delay: 0, gain: 0.44, lowpass: 920 });
      tone({ type: 'triangle', freq: 148, freqEnd: 108, duration: 0.16, delay: 0.07, gain: 0.36 });
    },

    /* ---------------- 3. Milestone Fanfares & Console Boot ---------------- */
    rankUp() {
      // Celebratory 5-note retro fanfare jingle: C5 -> E5 -> G5 -> C6 -> E6
      const notes = [
        { f: 523.25, d: 0.08, t: 0.00 },
        { f: 659.25, d: 0.08, t: 0.08 },
        { f: 783.99, d: 0.08, t: 0.16 },
        { f: 1046.5, d: 0.12, t: 0.24 },
        { f: 1318.5, d: 0.30, t: 0.36 }
      ];
      notes.forEach((n, idx) => {
        tone({
          type: 'square',
          freq: n.f,
          duration: n.d,
          delay: n.t,
          gain: idx === 4 ? 0.54 : 0.44,
          lowpass: 4600
        });
      });
      // Warm 8-bit triangle bass harmony on the final chord
      tone({ type: 'triangle', freq: 261.63, duration: 0.32, delay: 0.24, gain: 0.38 });
      tone({ type: 'triangle', freq: 523.25, duration: 0.32, delay: 0.36, gain: 0.34 });
    },

    login() {
      // Nostalgic "Press Start / Console Boot" chime (Game Boy inspired rising sparkle)
      const notes = [
        { f: 392.0,  d: 0.065, t: 0.00 },
        { f: 523.25, d: 0.065, t: 0.065 },
        { f: 659.25, d: 0.065, t: 0.13 },
        { f: 783.99, d: 0.08,  t: 0.195 },
        { f: 1046.5, d: 0.26,  t: 0.275 }
      ];
      notes.forEach((n, idx) => {
        tone({
          type: idx === 4 ? 'triangle' : 'square',
          freq: n.f,
          duration: n.d,
          delay: n.t,
          gain: idx === 4 ? 0.56 : 0.38,
          lowpass: 4200
        });
      });
      tone({ type: 'square', freq: 1046.5, duration: 0.22, delay: 0.275, gain: 0.36, lowpass: 4400 });
    },

    /* ---------------- 4. Modal / Quick-Inspect Blips ---------------- */
    drawerOpen() {
      tone({ type: 'triangle', freq: 320, freqEnd: 690, duration: 0.09, delay: 0, gain: 0.42 });
      tone({ type: 'square', freq: 720, duration: 0.04, delay: 0.055, gain: 0.26, lowpass: 3200 });
    },

    drawerClose() {
      tone({ type: 'triangle', freq: 640, freqEnd: 270, duration: 0.085, delay: 0, gain: 0.38 });
    }
  };

  // Auto-unlock AudioContext on first user interaction so browsers never block audio
  function onFirstGesture() {
    CQAudio.unlock();
    global.removeEventListener('pointerdown', onFirstGesture, true);
    global.removeEventListener('keydown', onFirstGesture, true);
  }
  global.addEventListener('pointerdown', onFirstGesture, true);
  global.addEventListener('keydown', onFirstGesture, true);

  global.CQAudio = CQAudio;
  const CQ = (global.CodeQuest = global.CodeQuest || {});
  CQ.Audio = CQAudio;
})(window);
