/**
 * AudioController.js
 * Efectos físicos orgánicos de paso de hoja (multi-sample) y reproductor acústico sincronizado.
 */

import { asset } from '../chapters/chaptersData.js';

export class AudioController {
  constructor(songConfig = {}) {
    this.songConfig = songConfig;
    this.musicAudio = null;
    this.flipSamples = [];
    this.flipCursor = 0;
    this.isPlaying = false;
    this.hasTriggeredSong = false;
    this.stateListeners = [];
    this.timeListeners = [];

    this.initAudio();
  }

  initAudio() {
    const samplePaths = [
      'audio/page_flip_real1.m4a',
      'audio/page_flip_real2.m4a',
      'audio/page_flip_real3.m4a',
      'audio/page_flip_soft.m4a'
    ];

    this.flipSamples = samplePaths.map((p) => {
      const a = new Audio(asset(p));
      a.volume = 0.36;
      a.preload = 'auto';
      return a;
    });

    if (this.songConfig.audioSrc) {
      this.musicAudio = new Audio(this.songConfig.audioSrc);
      this.musicAudio.preload = 'metadata';
      this.musicAudio.loop = true;
      this.musicAudio.volume = 0.65;
      this.musicAudio.addEventListener('timeupdate', () => this.handleTimeUpdate());
      this.musicAudio.addEventListener('ended', () => {
        this.isPlaying = false;
        this.notifyState();
      });
    }
  }

  playFlipSound() {
    try {
      if (!this.flipSamples.length) return;
      const sample = this.flipSamples[this.flipCursor % this.flipSamples.length];
      this.flipCursor++;
      sample.currentTime = 0;
      sample.playbackRate = 0.96 + Math.random() * 0.08;
      sample.play().catch(() => {});
    } catch (_) {}
  }

  toggleMusic() {
    if (!this.musicAudio) return;
    if (this.isPlaying) {
      this.pauseMusic();
    } else {
      this.playMusic();
    }
  }

  playMusic() {
    if (!this.musicAudio) return;
    this.musicAudio.play().then(() => {
      this.isPlaying = true;
      this.notifyState();
    }).catch(() => {});
  }

  pauseMusic() {
    if (!this.musicAudio) return;
    this.musicAudio.pause();
    this.isPlaying = false;
    this.notifyState();
  }

  seekPercent(ratio) {
    if (!this.musicAudio || !this.musicAudio.duration) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    this.musicAudio.currentTime = clamped * this.musicAudio.duration;
    this.handleTimeUpdate();
  }

  triggerSongFadeIn(targetVolume = 0.62, durationMs = 1800) {
    if (!this.musicAudio || this.hasTriggeredSong) return;
    this.hasTriggeredSong = true;
    this.musicAudio.volume = 0.05;
    this.musicAudio.play().then(() => {
      this.isPlaying = true;
      this.notifyState();
      const start = Date.now();
      const interval = setInterval(() => {
        if (!this.isPlaying) {
          clearInterval(interval);
          return;
        }
        const progress = Math.min(1, (Date.now() - start) / durationMs);
        this.musicAudio.volume = 0.05 + (targetVolume - 0.05) * progress;
        if (progress >= 1) clearInterval(interval);
      }, 60);
    }).catch(() => {
      this.hasTriggeredSong = false;
    });
  }

  onStateChange(cb) {
    this.stateListeners.push(cb);
  }

  onTimeUpdate(cb) {
    this.timeListeners.push(cb);
  }

  notifyState() {
    this.stateListeners.forEach((cb) => cb({ isPlaying: this.isPlaying }));
  }

  handleTimeUpdate() {
    if (!this.musicAudio) return;
    const current = this.musicAudio.currentTime || 0;
    const duration = this.musicAudio.duration || 30;
    const percent = Math.min(100, (current / duration) * 100);
    this.timeListeners.forEach((cb) => cb({
      current,
      duration,
      percent,
      formattedCurrent: this.formatTime(current),
      formattedDuration: this.formatTime(duration)
    }));
  }

  formatTime(sec) {
    if (isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }
}
