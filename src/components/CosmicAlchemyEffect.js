/**
 * CosmicAlchemyEffect.js
 * Atmósfera cálida junto a la ventana al bosque:
 * - Motas de polvo dorado y polen luminoso flotando en el haz cálido del sol.
 * - Pétalos translúcidos de acuarela muy sutiles en los márgenes exteriores.
 * - Tres mariposas diminutas periféricas planeando suavemente lejos del área de lectura.
 * - Destello poético de chispas doradas al pasar página (emitPageTurnSparkles).
 */

export class CosmicAlchemyEffect {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.motes = [];
    this.petals = [];
    this.butterflies = [];
    this.sparkles = [];
    this.moteCount = 36;
    this.petalCount = 7;
    this.butterflyCount = 3;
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
    this.initElements();
    if (!this.reducedMotion) {
      this.animate();
    }
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }

  initElements() {
    // 1. Motas de sol y polen luminoso en rayos diagonales suaves
    this.motes = [];
    for (let i = 0; i < this.moteCount; i++) {
      const isNear = i % 5 === 0;
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: isNear ? (Math.random() * 2.1 + 1.35) : (Math.random() * 1.15 + 0.4),
        alpha: isNear ? (Math.random() * 0.14 + 0.05) : (Math.random() * 0.24 + 0.07),
        depth: isNear ? 1.0 : 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.008 + 0.003,
        vx: 0.05 + (Math.random() - 0.3) * 0.11,
        vy: -(Math.random() * 0.12 + 0.03),
        warmth: Math.random() > 0.35 ? '255, 242, 205' : '246, 224, 172'
      });
    }

    // 2. Pétalos de acuarela muy sutiles en los márgenes
    const petalTints = ['250, 232, 226', '252, 243, 220', '246, 218, 214'];
    this.petals = [];
    for (let i = 0; i < this.petalCount; i++) {
      const onLeft = i % 2 === 0;
      const baseX = onLeft
        ? Math.random() * (this.width * 0.22)
        : this.width * 0.78 + Math.random() * (this.width * 0.22);
      this.petals.push({
        x: baseX,
        y: Math.random() * this.height,
        rx: Math.random() * 2.4 + 2.8,
        ry: Math.random() * 1.4 + 1.6,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.012,
        phase: Math.random() * Math.PI * 2,
        vx: 0.06 + Math.random() * 0.09,
        vy: 0.18 + Math.random() * 0.14,
        alpha: 0.18 + Math.random() * 0.14,
        tint: petalTints[i % petalTints.length],
        depth: 0.55
      });
    }

    // 3. Tres mariposas diminutas periféricas planeando por ventana / márgenes laterales
    const zones = [
      { cx: 0.11, cy: 0.26, rx: 0.06, ry: 0.09, color: '246, 224, 176' },
      { cx: 0.89, cy: 0.30, rx: 0.06, ry: 0.09, color: '216, 232, 242' },
      { cx: 0.16, cy: 0.72, rx: 0.05, ry: 0.08, color: '248, 232, 210' }
    ];
    this.butterflies = zones.map((z, idx) => ({
      ...z,
      phase: idx * 2.1 + Math.random(),
      wingPhase: Math.random() * Math.PI * 2,
      wingSpeed: 0.11 + idx * 0.015,
      orbitSpeed: 0.0055 + idx * 0.0012,
      size: 4.8 + idx * 0.6,
      alpha: 0.24 + idx * 0.04
    }));
  }

  /**
   * Atenuación suave si un pétalo pasa sobre el área central de lectura del libro.
   */
  centerReadDampener(x, y) {
    const inCenterX = x > this.width * 0.24 && x < this.width * 0.76;
    const inCenterY = y > this.height * 0.12 && y < this.height * 0.88;
    return (inCenterX && inCenterY) ? 0.25 : 1.0;
  }

  drawPeripheralButterfly(b) {
    b.phase += b.orbitSpeed;
    b.wingPhase += b.wingSpeed;

    const px = this.width * b.cx + Math.cos(b.phase) * (this.width * b.rx) + this.pointerOffsetX * 0.5;
    const py = this.height * b.cy + Math.sin(b.phase * 1.4) * (this.height * b.ry) + this.pointerOffsetY * 0.5;
    const heading = Math.atan2(Math.cos(b.phase * 1.4) * 1.4, -Math.sin(b.phase)) * 0.25;
    const flutter = 0.28 + 0.72 * Math.abs(Math.sin(b.wingPhase));
    const s = b.size;
    const a = b.alpha * (0.72 + 0.28 * Math.sin(b.phase * 2));

    this.ctx.save();
    this.ctx.translate(px, py);
    this.ctx.rotate(heading);
    this.ctx.fillStyle = `rgba(${b.color}, ${a.toFixed(3)})`;

    // Ala izquierda superior e inferior
    this.ctx.beginPath();
    this.ctx.ellipse(-s * 0.55 * flutter, -s * 0.28, s * 0.72 * flutter, s * 0.48, -0.35, 0, Math.PI * 2);
    this.ctx.ellipse(-s * 0.42 * flutter, s * 0.34, s * 0.5 * flutter, s * 0.34, 0.4, 0, Math.PI * 2);
    // Ala derecha superior e inferior
    this.ctx.ellipse(s * 0.55 * flutter, -s * 0.28, s * 0.72 * flutter, s * 0.48, 0.35, 0, Math.PI * 2);
    this.ctx.ellipse(s * 0.42 * flutter, s * 0.34, s * 0.5 * flutter, s * 0.34, -0.4, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.restore();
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

    // 1. Motas ambientales de polvo dorado en el haz de sol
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

    // 2. Pétalos de acuarela muy sutiles en los márgenes
    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      p.phase += 0.015;
      p.rot += p.rotSpeed;
      p.x += p.vx + Math.sin(p.phase) * 0.14;
      p.y += p.vy;

      if (p.y > this.height + 14) {
        p.y = -14;
        p.x = (i % 2 === 0)
          ? Math.random() * (this.width * 0.22)
          : this.width * 0.78 + Math.random() * (this.width * 0.22);
      }
      if (p.x > this.width + 16) p.x = -12;

      const drawX = p.x + this.pointerOffsetX * p.depth;
      const drawY = p.y + this.pointerOffsetY * p.depth;
      const damp = this.centerReadDampener(drawX, drawY);
      const a = p.alpha * damp;

      this.ctx.save();
      this.ctx.translate(drawX, drawY);
      this.ctx.rotate(p.rot);
      this.ctx.beginPath();
      this.ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${p.tint}, ${a.toFixed(3)})`;
      this.ctx.fill();
      this.ctx.restore();
    }

    // 3. Mariposas diminutas periféricas (solo en pantallas amplias)
    if (this.width > 960) {
      for (let i = 0; i < this.butterflies.length; i++) {
        this.drawPeripheralButterfly(this.butterflies[i]);
      }
    }

    // 4. Chispas doradas efímeras al girar páginas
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
