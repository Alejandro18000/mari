/**
 * AudioController.js
 * Efecto orgánico y sedoso de paso de hoja sintetizado en Web Audio API
 * (sincronizado al inicio real del giro, volumen íntimo) + reproductor acústico.
 */

export class AudioController {
  constructor(songConfig = {}) {
    this.songConfig = songConfig;
    this.musicAudio = null;
    this.audioCtx = null;
    this.noiseBuffer = null;
    this.isPlaying = false;
    this.hasTriggeredSong = false;
    this.stateListeners = [];
    this.timeListeners = [];

    this.initAudio();
  }

  initAudio() {
    if (this.songConfig.audioSrc) {
      this.musicAudio = new Audio(this.songConfig.audioSrc);
      this.musicAudio.preload = 'metadata';
      this.musicAudio.loop = true;
      this.musicAudio.volume = 0.62;
      this.musicAudio.addEventListener('timeupdate', () => this.handleTimeUpdate());
      this.musicAudio.addEventListener('ended', () => {
        this.isPlaying = false;
        this.notifyState();
      });
    }
  }

  getAudioContext() {
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.audioCtx = new Ctx();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  getNoiseBuffer(ctx) {
    if (this.noiseBuffer) return this.noiseBuffer;
    const duration = 0.28;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      // Envolvente suave de papel algodón 300g: ataque sedoso (65ms) y caída exponencial
      const t = i / length;
      const env = t < 0.23
        ? Math.sin((t / 0.23) * (Math.PI * 0.5))
        : Math.pow(1 - (t - 0.23) / 0.77, 1.85);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  playFlipSound() {
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      src.playbackRate.value = 0.94 + Math.random() * 0.12;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1120 + Math.random() * 340, now);
      bandpass.Q.setValueAtTime(1.05, now);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(2400, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.065);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

      src.connect(bandpass);
      bandpass.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(ctx.destination);

      src.start(now);
      src.stop(now + 0.28);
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
