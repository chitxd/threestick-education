/* ==========================================================================
   adventure/sfx.js — Hiệu ứng âm thanh 8-bit nhẹ bằng Web Audio API
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  let ctx = null;

  function isSoundEnabled() {
    return FC.adventureProgress ? FC.adventureProgress.isSoundEnabled() : true;
  }

  function ensureCtx() {
    if (!isSoundEnabled()) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    return ctx;
  }

  function scheduleTone(ac, freq, duration, type, gainVal, delay) {
    const start = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(gainVal, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  function tone(freq, duration, type = 'square', gainVal = 0.05, delay = 0) {
    const ac = ensureCtx();
    if (!ac) return;
    if (ac.state === 'suspended') {
      ac.resume()
        .then(() => {
          scheduleTone(ac, freq, duration, type, gainVal, delay);
        })
        .catch(() => {});
      return;
    }
    scheduleTone(ac, freq, duration, type, gainVal, delay);
  }

  const play = {
    click() {
      tone(520, 0.045, 'square', 0.035);
    },
    correct() {
      tone(587.33, 0.07, 'square', 0.045, 0);
      tone(880, 0.12, 'square', 0.045, 0.065);
    },
    quizCorrect() {
      tone(659.25, 0.075, 'triangle', 0.09, 0);
      tone(880.0, 0.085, 'triangle', 0.095, 0.06);
      tone(1174.66, 0.16, 'triangle', 0.10, 0.12);
      tone(1318.51, 0.18, 'sine', 0.07, 0.15);
    },
    crit() {
      tone(659.25, 0.06, 'square', 0.05, 0);
      tone(880, 0.07, 'square', 0.05, 0.05);
      tone(1174.66, 0.16, 'square', 0.055, 0.11);
    },
    wrong() {
      tone(210, 0.09, 'sawtooth', 0.05, 0);
      tone(145, 0.16, 'sawtooth', 0.05, 0.08);
    },
    bossHit() {
      tone(320, 0.05, 'triangle', 0.06, 0);
      tone(190, 0.11, 'square', 0.05, 0.04);
    },
    heal() {
      tone(523.25, 0.08, 'triangle', 0.05, 0);
      tone(659.25, 0.08, 'triangle', 0.05, 0.07);
      tone(783.99, 0.14, 'triangle', 0.05, 0.14);
    },
    warning() {
      tone(440, 0.07, 'square', 0.04, 0);
      tone(440, 0.07, 'square', 0.04, 0.12);
    },
    victory() {
      tone(523.25, 0.09, 'square', 0.05, 0);
      tone(659.25, 0.09, 'square', 0.05, 0.09);
      tone(783.99, 0.09, 'square', 0.05, 0.18);
      tone(1046.5, 0.24, 'square', 0.055, 0.27);
    },
    defeat() {
      tone(311.13, 0.14, 'sawtooth', 0.05, 0);
      tone(277.18, 0.14, 'sawtooth', 0.05, 0.14);
      tone(233.08, 0.16, 'sawtooth', 0.05, 0.28);
      tone(174.61, 0.34, 'sawtooth', 0.055, 0.44);
    },
  };

  FC.adventureSfx = { play };
  FC.sfx = FC.adventureSfx;
})(window.FC);
