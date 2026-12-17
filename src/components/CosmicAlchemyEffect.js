/**
 * CosmicAlchemyEffect.js
 * Atmósfera cálida de escritorio a luz de lámpara:
 * - Dos planos de profundidad de motas de polvo dorado suspendidas en el haz cálido.
 * - Reacción sutil al movimiento del cursor (paralaje muy suave).
 * - Destello poético de partículas doradas al pasar página (emitPageTurnSparkles).
 */

export class CosmicAlchemyEffect {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.motes = [];
    this.sparkles = [];
    this.count = 34;
    this.active = true;
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pointerOffsetX = 0;
    this.pointerOffsetY = 0;

    this.resize = this.resize.bind(this);
    this.animate = this.animate.bind(this);

    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', (e) => {
      this.pointerOffsetX = ((e.clientX / Math.max(1, window.innerWidth)) - 0.5) * 14;
      this.pointerOffsetY = ((e.clientY / Math.max(1, window.innerHeight)) - 0.5) * 10;
    }, { passive: true });

    this.resize();
    this.initMotes();
    if (!this.reducedMotion) {
      this.animate();
    }
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  initMotes() {
    this.motes = [];
    for (let i = 0; i < this.count; i++) {
      const isNear = i % 5 === 0;
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: isNear ? (Math.random() * 2.1 + 1.4) : (Math.random() * 1.15 + 0.4),
        alpha: isNear ? (Math.random() * 0.14 + 0.04) : (Math.random() * 0.24 + 0.06),
        depth: isNear ? 1.0 : 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.008 + 0.003,
        vx: (Math.random() - 0.5) * (isNear ? 0.16 : 0.09),
        vy: -(Math.random() * 0.13 + 0.03),
        warmth: Math.random() > 0.35 ? '232, 204, 152' : '248, 226, 188'
      });
    }
  }

  /**
   * Libera una brisa sutil y poética de chispas doradas desde el pliegue o borde al girar una página.
   */
  emitPageTurnSparkles(originX, originY, direction = 1) {
    if (this.reducedMotion || !this.ctx) return;
    const cx = typeof originX === 'number' ? originX : this.width * 0.5;
    const cy = typeof originY === 'number' ? originY : this.height * 0.5;
    const count = 16;

    for (let i = 0; i < count; i++) {
      const spreadY = (Math.random() - 0.5) * Math.min(340, this.height * 0.45);
      const speedX = (Math.random() * 1.35 + 0.35) * -direction + (Math.random() - 0.5) * 0.5;
      const speedY = -(Math.random() * 0.85 + 0.18);
      this.sparkles.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + spreadY,
        vx: speedX,
        vy: speedY,
        r: Math.random() * 1.65 + 0.65,
        life: 0,
        maxLife: 48 + Math.random() * 34,
        twinklePhase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.3 ? '240, 212, 156' : '255, 240, 206'
      });
    }
  }

  animate() {
    if (!this.active) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Motas ambientales de polvo dorado en el haz de la lámpara
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      m.phase += m.speed;
      m.x += m.vx + Math.sin(m.phase * 0.7) * 0.06;
      m.y += m.vy;

      if (m.y < -12) m.y = this.height + 12;
      if (m.x < -12) m.x = this.width + 12;
      if (m.x > this.width + 12) m.x = -12;

      const drawX = m.x + this.pointerOffsetX * m.depth;
      const drawY = m.y + this.pointerOffsetY * m.depth;
      const a = m.alpha * (0.5 + 0.5 * Math.sin(m.phase));

      if (m.depth > 0.8) {
        // Mota cercana suave con halo cálido
        const grad = this.ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, m.r * 2.4);
        grad.addColorStop(0, `rgba(${m.warmth}, ${a.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${m.warmth}, 0)`);
        this.ctx.fillStyle = grad;
        this.ctx.beginPath();
        this.ctx.arc(drawX, drawY, m.r * 2.4, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        this.ctx.beginPath();
        this.ctx.arc(drawX, drawY, m.r, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${m.warmth}, ${a.toFixed(3)})`;
        this.ctx.fill();
      }
    }

    // 2. Chispas doradas efímeras al girar páginas
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += 1;
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }

      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.975;
      s.vy *= 0.985;

      const progress = s.life / s.maxLife;
      const fade = progress < 0.18
        ? progress / 0.18
        : Math.pow(1 - (progress - 0.18) / 0.82, 1.45);
      const twinkle = 0.65 + 0.35 * Math.sin(s.twinklePhase + s.life * 0.25);
      const alpha = 0.58 * fade * twinkle;

      const glow = this.ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 3.2);
      glow.addColorStop(0, `rgba(${s.color}, ${alpha.toFixed(3)})`);
      glow.addColorStop(0.5, `rgba(${s.color}, ${(alpha * 0.35).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${s.color}, 0)`);
      this.ctx.fillStyle = glow;
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
      this.ctx.fill();
    }

    requestAnimationFrame(this.animate);
  }
}
