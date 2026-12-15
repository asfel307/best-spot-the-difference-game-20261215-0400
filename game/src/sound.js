// sound.js - synthesized WebAudio sound effects, no audio files.
// Every cue is a few oscillator notes: a bright chime for a difference found,
// a low buzz for a wrong click, a soft arpeggio for a hint, and a little
// fanfare for winning a level or the whole game.

export class SoundEngine {
  constructor() {
    this.audioContext = null;
    this.muted = false;
  }

  /** Create the AudioContext lazily, on the first user gesture. */
  ensureAudioContext() {
    if (this.audioContext) {
      if (this.audioContext.state === 'suspended') this.audioContext.resume();
      return this.audioContext;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    this.audioContext = new AudioContextClass();
    return this.audioContext;
  }

  setMuted(muted) {
    this.muted = muted;
  }

  /** Play one enveloped oscillator note. */
  playTone(frequency, durationSeconds, options = {}) {
    if (this.muted) return;
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    const { type = 'sine', volume = 0.16, delaySeconds = 0, slideTo = null } = options;
    const startTime = ctx.currentTime + delaySeconds;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    if (slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(slideTo, startTime + durationSeconds);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSeconds);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + durationSeconds + 0.05);
  }

  /** Short UI click for buttons. */
  playButtonClick() {
    this.playTone(660, 0.07, { type: 'triangle', volume: 0.10 });
  }

  /** Two rising notes when a difference is found; pitch climbs with the streak. */
  playDifferenceFound(streak = 1) {
    const lift = Math.min(streak - 1, 6) * 40;
    this.playTone(784 + lift, 0.14, { type: 'sine', volume: 0.18 });
    this.playTone(1175 + lift, 0.22, { type: 'sine', volume: 0.18, delaySeconds: 0.09 });
  }

  /** Low descending buzz for a wrong click. */
  playWrongClick() {
    this.playTone(220, 0.22, { type: 'sawtooth', volume: 0.07, slideTo: 140 });
  }

  /** Gentle three-note arpeggio when a hint is used. */
  playHintChime() {
    [523, 659, 784].forEach((frequency, index) => {
      this.playTone(frequency, 0.18, {
        type: 'triangle',
        volume: 0.14,
        delaySeconds: index * 0.09,
      });
    });
  }

  /** One-second countdown tick in the final seconds of a level. */
  playCountdownTick() {
    this.playTone(988, 0.06, { type: 'square', volume: 0.05 });
  }

  /** Level-complete jingle. */
  playLevelComplete() {
    [523, 659, 784, 1047].forEach((frequency, index) => {
      this.playTone(frequency, 0.26, {
        type: 'triangle',
        volume: 0.16,
        delaySeconds: index * 0.12,
      });
    });
  }

  /** Longer fanfare for finishing all three levels. */
  playGameWon() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((frequency, index) => {
      this.playTone(frequency, 0.34, {
        type: 'triangle',
        volume: 0.17,
        delaySeconds: index * 0.14,
      });
    });
  }

  /** Sad two-note fall when time runs out. */
  playTimeUp() {
    this.playTone(392, 0.3, { type: 'triangle', volume: 0.15 });
    this.playTone(311, 0.45, { type: 'triangle', volume: 0.15, delaySeconds: 0.24 });
  }
}
