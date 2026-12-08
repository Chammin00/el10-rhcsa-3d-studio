/**
 * Optional Female Question Reader (Web Speech API) & Tactile UI/Terminal SFX (Web Audio API)
 * - Voice is OFF by default so visitors/recruiters are never surprised
 * - When enabled, reads ONLY the active question prompt using a natural female English voice
 * - Zero external audio files, 100% copyright-free, persistent gesture unlock
 */
(function () {
  'use strict';

  const FEMALE_PREFS = ['aria', 'jenny', 'samantha', 'zira', 'google us english', 'karen', 'victoria', 'moira', 'female'];

  class StudioVoiceAndSFX {
    constructor() {
      this.voiceEnabled = localStorage.getItem('el10_voice_questions') === '1';
      this.sfxEnabled = true;
      this.ctx = null;
      this.selectedVoice = null;

      if (window.speechSynthesis) {
        const pick = () => this._pickFemaleVoice();
        pick();
        window.speechSynthesis.addEventListener('voiceschanged', pick);
      }

      const unlock = () => {
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
      window.addEventListener('DOMContentLoaded', () => this._syncAllButtons());
    }

    _pickFemaleVoice() {
      if (!window.speechSynthesis) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      const enVoices = voices.filter((v) => /^en/i.test(v.lang));
      for (const pref of FEMALE_PREFS) {
        const match = enVoices.find((v) => v.name.toLowerCase().includes(pref));
        if (match) { this.selectedVoice = match; return match; }
      }
      this.selectedVoice = enVoices[0] || voices[0] || null;
      return this.selectedVoice;
    }

    toggleVoice() {
      this.voiceEnabled = !this.voiceEnabled;
      localStorage.setItem('el10_voice_questions', this.voiceEnabled ? '1' : '0');
      if (!this.voiceEnabled) this.stop();
      this._syncAllButtons();
      return this.voiceEnabled;
    }

    _syncAllButtons() {
      document.querySelectorAll('[data-voice-toggle]').forEach((btn) => {
        btn.textContent = this.voiceEnabled ? 'Voice: ON' : 'Voice: OFF';
        btn.style.borderColor = this.voiceEnabled ? '#38bdf8' : '';
        btn.style.color = this.voiceEnabled ? '#7dd3fc' : '';
      });
    }

    speakQuestion(rawText) {
      if (!this.voiceEnabled || !window.speechSynthesis || !rawText) return;
      const clean = String(rawText)
        .replace(/`[^`]+`/g, '')
        .replace(/https?:\/\/\S+/g, '')
        .replace(/[_*#>]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!clean) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        const voice = this.selectedVoice || this._pickFemaleVoice();
        if (voice) u.voice = voice;
        u.lang = 'en-US';
        u.rate = 1.0;
        u.pitch = 1.06;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }

    stop() {
      if (window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    }

    _tone(freq, dur, type, vol, delay) {
      if (!this.sfxEnabled) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (!this.ctx) return;
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        const t = this.ctx.currentTime + (delay || 0);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type || 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(vol || 0.06, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      } catch (_) {}
    }

    playSuccess() {
      this._tone(587.33, 0.09, 'triangle', 0.07, 0);
      this._tone(880.00, 0.14, 'triangle', 0.07, 0.08);
    }

    playError() {
      this._tone(210, 0.12, 'sawtooth', 0.05, 0);
      this._tone(160, 0.16, 'sawtooth', 0.05, 0.10);
    }

    playComplete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone(f, 0.14, 'triangle', 0.07, i * 0.09));
    }
  }

  window.studioVoice = new StudioVoiceAndSFX();
})();
