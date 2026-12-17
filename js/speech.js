/* ==========================================================================
   speech.js — Phát âm bằng Web Speech API
   ========================================================================== */
window.FC = window.FC || {};

(function (FC) {
  'use strict';

  const synth = window.speechSynthesis;
  const supported = !!synth && typeof window.SpeechSynthesisUtterance === 'function';
  let voices = [];
  let activeButton = null;

  function refreshVoices() {
    if (supported) voices = synth.getVoices();
  }

  if (supported) {
    refreshVoices();
    synth.onvoiceschanged = refreshVoices;
  }

  /** Ưu tiên giọng tự nhiên (Google / Microsoft Natural / Online) đúng accent */
  function pickVoice(lang) {
    const target = lang.toLowerCase();
    const exact = voices.filter((v) => v.lang.replace('_', '-').toLowerCase() === target);
    const preferred = exact.find((v) => /natural|google|online|neural/i.test(v.name)) || exact[0];
    return preferred || voices.find((v) => v.lang.toLowerCase().startsWith('en')) || null;
  }

  function clearActive() {
    if (activeButton) activeButton.classList.remove('is-speaking');
    activeButton = null;
  }

  /**
   * Đọc một đoạn tiếng Anh.
   * @param {string} text
   * @param {HTMLElement} [button] nút loa để hiển thị hiệu ứng đang phát
   */
  function speak(text, button) {
    if (!supported) {
      FC.utils.toast('Trình duyệt không hỗ trợ phát âm', 'error');
      return;
    }
    if (!text) return;

    synth.cancel();
    clearActive();

    const { voice: lang, rate } = FC.store.getSettings();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;
    const voice = pickVoice(lang);
    if (voice) utter.voice = voice;

    if (button) {
      activeButton = button;
      button.classList.add('is-speaking');
    }
    utter.onend = clearActive;
    utter.onerror = clearActive;
    synth.speak(utter);
    FC.quests?.track?.('speak', 1);
  }

  function stop() {
    if (supported) synth.cancel();
    clearActive();
  }

  FC.speech = { supported, speak, stop };
})(window.FC);
