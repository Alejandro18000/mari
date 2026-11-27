/**
 * CosmicAlchemyEffect.js
 * Iluminación cenital cálida de estudio editorial con motas de luz casi imperceptibles.
 */

export class CosmicAlchemyEffect {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.motes = [];
    this.count = 26;
    this.active = true;

    this.resize = this.resize.bind(this);
    this.animate = this.animate.bind(this);

    window.addEventListener('resize', this.resize);
    this.resize();
    this.initMotes();
    this.animate();
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  initMotes() {
    this.motes = [];
    for (let i = 0; i < this.count; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: Math.random() * 1.4 + 0.4,
        alpha: Math.random() * 0.22 + 0.05,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.008 + 0.003,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -(Math.random() * 0.14 + 0.04)
      });
    }
  }

  animate() {
    if (!this.active) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      m.phase += m.speed;
      m.x += m.vx;
      m.y += m.vy;

      if (m.y < -8) m.y = this.height + 8;
      if (m.x < -8) m.x = this.width + 8;
      if (m.x > this.width + 8) m.x = -8;

      const a = m.alpha * (0.55 + 0.45 * Math.sin(m.phase));
      this.ctx.beginPath();
      this.ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(218, 195, 152, ${a.toFixed(3)})`;
      this.ctx.fill();
    }

    requestAnimationFrame(this.animate);
  }
}
