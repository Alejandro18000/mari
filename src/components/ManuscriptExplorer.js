/**
 * ManuscriptExplorer.js
 * Visor "Folio sobre el Escritorio" para cartas manuscritas con secretos ocultos:
 * - Cero barras de software ni paneles laterales de 340px: la carta flota protagonista
 *   sobre un velo cálido difuminado del escritorio.
 * - Apertura 100% despejada con destellos dorados sutiles; la postilla flotante de
 *   pergamino aparece SOLO al tocar un secreto (o al entrar desde un ítem de Pág. 12).
 * - Zoom y desplazamiento (pan) naturales: rueda hacia el cursor, doble clic/tap,
 *   pellizco táctil (pinch) y arrastre directo.
 * - Cápsula mínima inferior: Secretos · Lupa · Leer texto · − / 100% / +
 */

export class ManuscriptExplorer {
  constructor(pastLetters = []) {
    this.letters = pastLetters;
    this.activeLetterIndex = 0;
    this.activeHotspotId = null;
    this.activeBondIndex = 0;
    this.detectedLoupeHotspotId = null;
    this.secretsVisible = true;
    this.loupeActive = false;
    this.transcriptOpen = false;
    this.noteOpen = false;

    this.scale = 1;
    this.tx = 0;
    this.ty = 0;
    this.minScale = 1;
    this.maxScale = 3.2;
    this.dragging = false;
    this.dragMoved = false;
    this.dragStart = { x: 0, y: 0, tx: 0, ty: 0 };
    this.pointers = new Map();
    this.pinchStartDist = 0;
    this.pinchStartScale = 1;
    this.lastTapTime = 0;

    if (this.letters.length > 0) {
      this.createDom();
    }
  }

  get currentLetter() {
    return this.letters[this.activeLetterIndex] || null;
  }

  createDom() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'folio-desk-overlay is-mari-theme';
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-modal', 'true');
    this.overlay.setAttribute('aria-label', 'Carta original y sus secretos');
    this.overlay.innerHTML = `
      <button type="button" class="folio-close-orb" id="mari-folio-close" aria-label="Cerrar carta" title="Cerrar (Esc)">×</button>

      <div class="folio-stage-viewport" id="mari-folio-viewport">
        <div class="folio-canvas-wrap" id="mari-folio-canvas">
          <img class="folio-manuscript-img" id="mari-folio-img" src="" alt="Carta original" draggable="false" />
          <div class="folio-hotspots-layer" id="mari-hotspots-layer"></div>
          <div class="folio-bonds-layer" id="mari-bonds-layer" hidden></div>
        </div>

        <div class="folio-optical-loupe" id="mari-folio-loupe" hidden>
          <span class="folio-loupe-pill" id="mari-loupe-pill" hidden></span>
        </div>
      </div>

      <!-- Postilla flotante de pergamino: aparece solo al tocar un secreto -->
      <aside class="folio-secret-note" id="mari-secret-note" hidden aria-live="polite"></aside>

      <!-- Hoja translúcida de transcripción legible -->
      <div class="folio-transcript-backdrop" id="mari-transcript-backdrop" hidden>
        <div class="folio-transcript-sheet" role="document">
          <button type="button" class="folio-sheet-close" id="mari-transcript-close" aria-label="Cerrar transcripción">×</button>
          <span class="folio-sheet-kicker" id="mari-transcript-kicker"></span>
          <h3 class="folio-sheet-title" id="mari-transcript-title"></h3>
          <div class="folio-sheet-body" id="mari-transcript-body"></div>
        </div>
      </div>

      <p class="folio-whisper-hint" id="mari-folio-hint">Toca un destello dorado para descubrir un secreto, o acerca libremente</p>

      <div class="folio-dock" role="toolbar" aria-label="Controles de lectura">
        <button type="button" class="folio-dock-btn is-active" id="mari-toggle-secrets" aria-pressed="true">
          <span class="folio-btn-glyph" aria-hidden="true">✦</span>
          <span>Secretos</span>
        </button>
        <button type="button" class="folio-dock-btn" id="mari-toggle-loupe" aria-pressed="false">
          <span class="folio-btn-glyph" aria-hidden="true">◎</span>
          <span>Lupa</span>
        </button>
        <button type="button" class="folio-dock-btn" id="mari-toggle-transcript" aria-pressed="false">
          <span>Leer texto</span>
        </button>
        <span class="folio-dock-sep" aria-hidden="true"></span>
        <button type="button" class="folio-dock-btn is-icon" id="mari-zoom-out" aria-label="Alejar" title="Alejar">−</button>
        <button type="button" class="folio-dock-zoom-readout" id="mari-zoom-reset" title="Restablecer vista completa">100%</button>
        <button type="button" class="folio-dock-btn is-icon" id="mari-zoom-in" aria-label="Acercar" title="Acercar">+</button>
      </div>
    `;

    document.body.appendChild(this.overlay);

    this.viewportEl = this.overlay.querySelector('#mari-folio-viewport');
    this.canvasEl = this.overlay.querySelector('#mari-folio-canvas');
    this.imgEl = this.overlay.querySelector('#mari-folio-img');
    this.hotspotsLayer = this.overlay.querySelector('#mari-hotspots-layer');
    this.bondsLayer = this.overlay.querySelector('#mari-bonds-layer');
    this.loupeEl = this.overlay.querySelector('#mari-folio-loupe');
    this.loupePillEl = this.overlay.querySelector('#mari-loupe-pill');
    this.noteEl = this.overlay.querySelector('#mari-secret-note');
    this.hintEl = this.overlay.querySelector('#mari-folio-hint');
    this.transcriptBackdrop = this.overlay.querySelector('#mari-transcript-backdrop');
    this.transcriptKicker = this.overlay.querySelector('#mari-transcript-kicker');
    this.transcriptTitle = this.overlay.querySelector('#mari-transcript-title');
    this.transcriptBody = this.overlay.querySelector('#mari-transcript-body');
    this.secretsBtn = this.overlay.querySelector('#mari-toggle-secrets');
    this.loupeBtn = this.overlay.querySelector('#mari-toggle-loupe');
    this.transcriptBtn = this.overlay.querySelector('#mari-toggle-transcript');
    this.zoomReadoutEl = this.overlay.querySelector('#mari-zoom-reset');

    this.bindEvents();
  }

  clampPan() {
    if (this.scale <= 1.01) {
      this.tx = 0;
      this.ty = 0;
      return;
    }
    const baseW = this.canvasEl.offsetWidth || 1;
    const baseH = this.canvasEl.offsetHeight || 1;
    const vpW = this.viewportEl.clientWidth || baseW;
    const vpH = this.viewportEl.clientHeight || baseH;
    const maxX = Math.max(0, (baseW * this.scale - vpW * 0.6) / 2);
    const maxY = Math.max(0, (baseH * this.scale - vpH * 0.6) / 2);
    this.tx = Math.max(-maxX, Math.min(maxX, this.tx));
    this.ty = Math.max(-maxY, Math.min(maxY, this.ty));
  }

  applyTransform(animate = true) {
    this.clampPan();
    this.canvasEl.classList.toggle('is-dragging', !animate);
    this.canvasEl.style.transform = `translate3d(${this.tx.toFixed(1)}px, ${this.ty.toFixed(1)}px, 0) scale(${this.scale.toFixed(3)})`;
    this.zoomReadoutEl.textContent = `${Math.round(this.scale * 100)}%`;
    this.overlay.classList.toggle('is-zoomed', this.scale > 1.03);
    this.viewportEl.classList.toggle('is-pannable', this.scale > 1.03 && !this.loupeActive);
    this.updateHint();
  }

  updateHint() {
    if (!this.hintEl) return;
    if (this.noteOpen || this.transcriptOpen) {
      this.hintEl.classList.add('is-hidden');
      return;
    }
    const hasSecrets = Boolean(this.currentLetter && Array.isArray(this.currentLetter.hotspots) && this.currentLetter.hotspots.length > 0);
    if (this.loupeActive) {
      this.hintEl.textContent = hasSecrets
        ? 'Desliza la lupa sobre los dibujos y fórmulas; brillará al hallar un secreto'
        : 'Desliza la lupa sobre la carta para ver cada detalle';
      this.hintEl.classList.remove('is-hidden');
    } else if (this.scale > 1.05) {
      this.hintEl.classList.add('is-hidden');
    } else if (hasSecrets && this.secretsVisible) {
      this.hintEl.textContent = 'Toca un destello dorado para descubrir un secreto, o acerca libremente';
      this.hintEl.classList.remove('is-hidden');
    } else {
      this.hintEl.textContent = 'Doble clic o rueda para acercar · Arrastra para recorrer';
      this.hintEl.classList.remove('is-hidden');
    }
  }

  zoomAt(targetScale, clientX = null, clientY = null, animate = true) {
    const prevScale = this.scale;
    const nextScale = Math.max(this.minScale, Math.min(this.maxScale, targetScale));
    if (Math.abs(nextScale - prevScale) < 0.001) return;

    if (clientX !== null && clientY !== null && nextScale > 1.01) {
      const vpRect = this.viewportEl.getBoundingClientRect();
      const cx = clientX - (vpRect.left + vpRect.width / 2);
      const cy = clientY - (vpRect.top + vpRect.height / 2);
      const ratio = nextScale / prevScale;
      this.tx = cx - (cx - this.tx) * ratio;
      this.ty = cy - (cy - this.ty) * ratio;
    }

    this.scale = nextScale;
    if (this.scale <= 1.01) {
      this.scale = 1;
      this.tx = 0;
      this.ty = 0;
      this.bondsLayer.hidden = true;
    }
    this.applyTransform(animate);
  }

  focusPercentPoint(xPct, yPct, targetScale = 2.15) {
    const baseW = this.canvasEl.offsetWidth || 1;
    const baseH = this.canvasEl.offsetHeight || 1;
    this.scale = Math.max(this.minScale, Math.min(this.maxScale, targetScale));
    // Desplaza el punto (xPct, yPct) hacia el centro visual (ligeramente a la derecha si la postilla está abajo-izq)
    const clampedX = Math.max(12, Math.min(88, xPct));
    const clampedY = Math.max(15, Math.min(85, yPct));
    this.tx = ((50 - clampedX) / 100) * baseW * this.scale;
    this.ty = ((50 - clampedY) / 100) * baseH * this.scale;
    this.applyTransform(true);
  }

  resetZoom() {
    this.scale = 1;
    this.tx = 0;
    this.ty = 0;
    this.bondsLayer.hidden = true;
    this.applyTransform(true);
  }

  setSecretsVisible(visible) {
    this.secretsVisible = Boolean(visible);
    this.secretsBtn.classList.toggle('is-active', this.secretsVisible);
    this.secretsBtn.setAttribute('aria-pressed', String(this.secretsVisible));
    this.hotspotsLayer.classList.toggle('is-hidden', !this.secretsVisible || this.loupeActive);
    if (!this.secretsVisible) {
      this.closeNote();
    }
    this.updateHint();
  }

  setLoupe(active) {
    this.loupeActive = Boolean(active);
    this.loupeBtn.classList.toggle('is-active', this.loupeActive);
    this.loupeBtn.setAttribute('aria-pressed', String(this.loupeActive));
    this.overlay.classList.toggle('is-loupe-mode', this.loupeActive);
    this.hotspotsLayer.classList.toggle('is-hidden', !this.secretsVisible || this.loupeActive);
    if (this.loupeActive) {
      this.setTranscript(false);
      this.closeNote();
      this.resetZoom();
    } else {
      this.loupeEl.hidden = true;
      this.loupeEl.classList.remove('is-detecting-secret');
      this.loupePillEl.hidden = true;
      this.detectedLoupeHotspotId = null;
    }
    this.updateHint();
  }

  setTranscript(open) {
    this.transcriptOpen = Boolean(open);
    this.transcriptBtn.classList.toggle('is-active', this.transcriptOpen);
    this.transcriptBtn.setAttribute('aria-pressed', String(this.transcriptOpen));
    this.transcriptBackdrop.hidden = !this.transcriptOpen;
    if (this.transcriptOpen) {
      const letter = this.currentLetter;
      if (letter) {
        this.transcriptKicker.textContent = letter.kicker || '';
        this.transcriptTitle.textContent = letter.title || '';
        this.transcriptBody.innerHTML = (letter.transcript || []).map((p) => `<p>${p}</p>`).join('');
      }
      if (this.loupeActive) this.setLoupe(false);
      this.closeNote();
    }
    this.updateHint();
  }

  closeNote() {
    this.noteOpen = false;
    this.noteEl.hidden = true;
    this.bondsLayer.hidden = true;
    this.hotspotsLayer.querySelectorAll('.folio-hotspot-halo').forEach((p) => p.classList.remove('is-selected'));
    this.updateHint();
  }

  renderHotspots(letter) {
    this.hotspotsLayer.innerHTML = letter.hotspots.map((hs, idx) => `
      <button
        type="button"
        class="folio-hotspot-halo ${hs.isMolecular ? 'is-molecular-pin' : ''}"
        data-hs-id="${hs.id}"
        style="left: ${hs.x}%; top: ${hs.y}%;"
        title="${hs.shortLabel}"
        aria-label="${idx + 1}. ${hs.title}"
      >
        <span class="folio-halo-pulse" aria-hidden="true"></span>
        <span class="folio-halo-ring" aria-hidden="true"></span>
      </button>
    `).join('');

    this.hotspotsLayer.querySelectorAll('.folio-hotspot-halo').forEach((pin) => {
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectHotspot(pin.getAttribute('data-hs-id'), true);
      });
    });
  }

  renderMolecularBonds(hs) {
    if (!hs || !hs.bonds || !hs.bonds.length) {
      this.bondsLayer.hidden = true;
      this.bondsLayer.innerHTML = '';
      return;
    }

    this.bondsLayer.hidden = false;
    this.bondsLayer.innerHTML = hs.bonds.map((b, idx) => {
      const placeAbove = b.y < 70;
      return `
        <button
          type="button"
          class="folio-bond-node ${idx === this.activeBondIndex ? 'is-selected' : ''} ${placeAbove ? 'is-label-above' : 'is-label-below'}"
          data-bond-idx="${idx}"
          style="left: ${b.x}%; top: ${b.y}%;"
          title="${b.group}"
        >
          <span class="bond-ring" aria-hidden="true"></span>
          <span class="bond-leader-line" aria-hidden="true"></span>
          <span class="bond-formula-tag">${b.formula}</span>
        </button>
      `;
    }).join('');

    this.bondsLayer.querySelectorAll('.folio-bond-node').forEach((node) => {
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        this.activeBondIndex = parseInt(node.getAttribute('data-bond-idx'), 10) || 0;
        this.renderMolecularBonds(hs);
        this.renderNoteCard(hs);
      });
    });
  }

  renderNoteCard(hs) {
    const letter = this.currentLetter;
    if (!letter || !hs) return;
    const total = letter.hotspots.length;
    const idx = letter.hotspots.findIndex((h) => h.id === hs.id);

    let bondsHtml = '';
    if (hs.bonds && hs.bonds.length) {
      const bond = hs.bonds[this.activeBondIndex] || hs.bonds[0];
      bondsHtml = `
        <div class="folio-note-bonds">
          <div class="folio-bond-chips">
            ${hs.bonds.map((b, i) => `
              <button type="button" class="folio-bond-chip ${i === this.activeBondIndex ? 'is-active' : ''}" data-note-bond="${i}">${b.formula}</button>
            `).join('')}
          </div>
          <div class="folio-bond-copy">
            <strong>${bond.group}</strong>
            <p>${bond.meaning}</p>
          </div>
        </div>
      `;
    }

    this.noteEl.innerHTML = `
      <div class="folio-note-head">
        <div class="folio-note-stepper">
          <button type="button" class="folio-step-btn" id="folio-step-prev" aria-label="Secreto anterior">‹</button>
          <span class="folio-step-count">${idx + 1} / ${total}</span>
          <button type="button" class="folio-step-btn" id="folio-step-next" aria-label="Siguiente secreto">›</button>
        </div>
        <button type="button" class="folio-note-close" id="folio-note-close" aria-label="Cerrar nota">×</button>
      </div>
      <span class="folio-note-tag">${hs.tag}</span>
      <h4 class="folio-note-title">${hs.title}</h4>
      <p class="folio-note-desc">${hs.description}</p>
      ${hs.hiddenQuote ? `<blockquote class="folio-note-quote">«${hs.hiddenQuote}»</blockquote>` : ''}
      ${bondsHtml}
    `;

    this.noteEl.hidden = false;
    this.noteOpen = true;
    this.updateHint();

    this.noteEl.querySelector('#folio-note-close').addEventListener('click', () => {
      this.closeNote();
      this.resetZoom();
    });
    this.noteEl.querySelector('#folio-step-prev').addEventListener('click', () => this.stepHotspot(-1));
    this.noteEl.querySelector('#folio-step-next').addEventListener('click', () => this.stepHotspot(1));
    this.noteEl.querySelectorAll('[data-note-bond]').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.activeBondIndex = parseInt(chip.getAttribute('data-note-bond'), 10) || 0;
        this.renderMolecularBonds(hs);
        this.renderNoteCard(hs);
      });
    });
  }

  stepHotspot(delta) {
    const letter = this.currentLetter;
    if (!letter || !letter.hotspots.length) return;
    const cur = letter.hotspots.findIndex((h) => h.id === this.activeHotspotId);
    const nextIdx = (cur + delta + letter.hotspots.length) % letter.hotspots.length;
    this.selectHotspot(letter.hotspots[nextIdx].id, true);
  }

  selectHotspot(id, zoomIn = true) {
    const letter = this.currentLetter;
    if (!letter) return;
    const hs = letter.hotspots.find((h) => h.id === id);
    if (!hs) return;

    this.activeHotspotId = id;
    this.activeBondIndex = 0;

    if (this.loupeActive) this.setLoupe(false);
    if (!this.secretsVisible) this.setSecretsVisible(true);
    if (this.transcriptOpen) this.setTranscript(false);

    this.hotspotsLayer.querySelectorAll('.folio-hotspot-halo').forEach((pin) => {
      pin.classList.toggle('is-selected', pin.getAttribute('data-hs-id') === id);
    });

    if (zoomIn) {
      this.focusPercentPoint(hs.zoomX ?? hs.x, hs.zoomY ?? hs.y, hs.zoomScale || 2.15);
      this.renderMolecularBonds(hs);
    } else {
      this.bondsLayer.hidden = true;
    }

    this.renderNoteCard(hs);
  }

  moveLoupe(clientX, clientY) {
    if (!this.loupeActive || !this.currentLetter) return;
    const rect = this.imgEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    if (relX < 0 || relY < 0 || relX > rect.width || relY > rect.height) {
      this.loupeEl.hidden = true;
      return;
    }

    this.loupeEl.hidden = false;
    const vpRect = this.viewportEl.getBoundingClientRect();
    const loupeSize = Math.min(220, Math.max(150, window.innerWidth * 0.18));
    const zoom = 2.6;
    this.loupeEl.style.width = `${loupeSize}px`;
    this.loupeEl.style.height = `${loupeSize}px`;
    this.loupeEl.style.left = `${clientX - vpRect.left - loupeSize / 2}px`;
    this.loupeEl.style.top = `${clientY - vpRect.top - loupeSize / 2}px`;
    this.loupeEl.style.backgroundImage = `url("${this.currentLetter.image}")`;
    this.loupeEl.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
    this.loupeEl.style.backgroundPosition = `${-(relX * zoom - loupeSize / 2)}px ${-(relY * zoom - loupeSize / 2)}px`;

    const pctX = (relX / rect.width) * 100;
    const pctY = (relY / rect.height) * 100;
    let nearest = null;
    let bestDist = 9.5;
    for (const hs of (this.currentLetter.hotspots || [])) {
      const d = Math.hypot(pctX - hs.x, pctY - hs.y);
      if (d < bestDist) {
        bestDist = d;
        nearest = hs;
      }
    }
    this.detectedLoupeHotspotId = nearest ? nearest.id : null;
    this.loupeEl.classList.toggle('is-detecting-secret', Boolean(nearest));
    if (nearest) {
      this.loupePillEl.textContent = `✦ ${nearest.shortLabel}`;
      this.loupePillEl.hidden = false;
    } else {
      this.loupePillEl.hidden = true;
    }
  }

  bindEvents() {
    this.overlay.querySelector('#mari-folio-close').addEventListener('click', () => this.close());
    this.secretsBtn.addEventListener('click', () => {
      if (this.loupeActive) this.setLoupe(false);
      if (this.transcriptOpen) this.setTranscript(false);
      this.setSecretsVisible(!this.secretsVisible);
    });
    this.loupeBtn.addEventListener('click', () => this.setLoupe(!this.loupeActive));
    this.transcriptBtn.addEventListener('click', () => this.setTranscript(!this.transcriptOpen));
    this.overlay.querySelector('#mari-transcript-close').addEventListener('click', () => this.setTranscript(false));
    this.transcriptBackdrop.addEventListener('click', (e) => {
      if (e.target === this.transcriptBackdrop) this.setTranscript(false);
    });

    this.overlay.querySelector('#mari-zoom-in').addEventListener('click', () => {
      if (this.loupeActive) this.setLoupe(false);
      this.zoomAt(this.scale * 1.45);
    });
    this.overlay.querySelector('#mari-zoom-out').addEventListener('click', () => {
      this.zoomAt(this.scale / 1.45);
    });
    this.zoomReadoutEl.addEventListener('click', () => {
      this.closeNote();
      this.resetZoom();
    });

    // Clic en el fondo cierra (o abre secreto detectado en lupa)
    this.viewportEl.addEventListener('click', (e) => {
      if (this.dragMoved) {
        this.dragMoved = false;
        return;
      }
      if (this.loupeActive && this.detectedLoupeHotspotId) {
        this.selectHotspot(this.detectedLoupeHotspotId, true);
        return;
      }
      if (e.target === this.viewportEl) {
        if (this.noteOpen) {
          this.closeNote();
          this.resetZoom();
        } else {
          this.close();
        }
      }
    });

    // Doble clic en la carta alterna zoom
    this.canvasEl.addEventListener('dblclick', (e) => {
      if (e.target.closest('button')) return;
      e.preventDefault();
      e.stopPropagation();
      if (this.loupeActive) this.setLoupe(false);
      if (this.scale > 1.2) {
        this.closeNote();
        this.resetZoom();
      } else {
        this.zoomAt(2.2, e.clientX, e.clientY, true);
      }
    });

    // Rueda del ratón / trackpad
    this.viewportEl.addEventListener('wheel', (e) => {
      if (this.transcriptOpen) return;
      e.preventDefault();
      e.stopPropagation();
      if (this.loupeActive) this.setLoupe(false);
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      this.zoomAt(this.scale * factor, e.clientX, e.clientY, false);
    }, { passive: false });

    // Arrastrar (pan) + pellizco táctil (pinch-to-zoom)
    this.viewportEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.pointers.size === 2) {
        const pts = [...this.pointers.values()];
        this.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        this.pinchStartScale = this.scale;
        this.dragging = false;
        if (this.loupeActive) this.setLoupe(false);
        return;
      }

      if (this.loupeActive) {
        this.moveLoupe(e.clientX, e.clientY);
        return;
      }

      if (e.pointerType === 'touch') {
        const now = Date.now();
        if (now - this.lastTapTime < 280) {
          this.lastTapTime = 0;
          if (this.scale > 1.2) {
            this.closeNote();
            this.resetZoom();
          } else {
            this.zoomAt(2.2, e.clientX, e.clientY, true);
          }
          return;
        }
        this.lastTapTime = now;
      }

      if (this.scale > 1.02) {
        this.dragging = true;
        this.dragMoved = false;
        this.dragStart = { x: e.clientX, y: e.clientY, tx: this.tx, ty: this.ty };
        this.viewportEl.setPointerCapture?.(e.pointerId);
      }
    });

    this.viewportEl.addEventListener('pointermove', (e) => {
      if (this.pointers.has(e.pointerId)) {
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (this.pointers.size === 2 && this.pinchStartDist > 0) {
        const pts = [...this.pointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        this.zoomAt(this.pinchStartScale * (dist / this.pinchStartDist), midX, midY, false);
        return;
      }

      if (this.loupeActive) {
        this.moveLoupe(e.clientX, e.clientY);
        return;
      }

      if (!this.dragging) return;
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
      this.tx = this.dragStart.tx + dx;
      this.ty = this.dragStart.ty + dy;
      this.applyTransform(false);
    });

    const endPointer = (e) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.pinchStartDist = 0;
      if (this.dragging) {
        this.dragging = false;
        this.applyTransform(true);
      }
    };
    this.viewportEl.addEventListener('pointerup', endPointer);
    this.viewportEl.addEventListener('pointercancel', endPointer);
    this.viewportEl.addEventListener('pointerleave', () => {
      if (this.loupeActive) {
        this.loupeEl.hidden = true;
        this.loupePillEl.hidden = true;
      }
    });

    // Atajos de teclado
    document.addEventListener('keydown', (e) => {
      if (!this.overlay.classList.contains('active')) return;
      if (e.key === 'Escape') {
        if (this.transcriptOpen) this.setTranscript(false);
        else if (this.loupeActive) this.setLoupe(false);
        else if (this.noteOpen) {
          this.closeNote();
          this.resetZoom();
        } else if (this.scale > 1.05) this.resetZoom();
        else this.close();
      } else if (e.key === 'ArrowRight' && this.noteOpen) {
        this.stepHotspot(1);
      } else if (e.key === 'ArrowLeft' && this.noteOpen) {
        this.stepHotspot(-1);
      } else if (e.key === '+' || e.key === '=') {
        this.zoomAt(this.scale * 1.35);
      } else if (e.key === '-') {
        this.zoomAt(this.scale / 1.35);
      } else if (e.key === '0') {
        this.closeNote();
        this.resetZoom();
      }
    });
  }

  open(letterIndex = 0, initialHotspotId = null, initialMode = 'secrets') {
    this.activeLetterIndex = Math.max(0, Math.min(this.letters.length - 1, letterIndex || 0));
    const letter = this.currentLetter;
    if (!letter || !this.overlay) return;

    const hasSecrets = Array.isArray(letter.hotspots) && letter.hotspots.length > 0;
    this.secretsBtn.hidden = !hasSecrets;
    this.canvasEl.classList.toggle('is-portrait', Boolean(letter.isPortrait));
    this.canvasEl.style.aspectRatio = letter.aspectRatio || '2816 / 1536';
    this.imgEl.onload = () => {
      if (this.imgEl.naturalWidth && this.imgEl.naturalHeight) {
        this.canvasEl.style.aspectRatio = `${this.imgEl.naturalWidth} / ${this.imgEl.naturalHeight}`;
      }
    };
    this.imgEl.src = letter.image;
    this.imgEl.alt = letter.title || 'Carta original';
    this.renderHotspots(letter);
    this.setTranscript(false);
    this.setLoupe(false);
    this.closeNote();
    this.resetZoom();
    this.setSecretsVisible(hasSecrets && initialMode !== 'clean');

    this.overlay.classList.add('active');

    if (initialMode === 'loupe') {
      this.setLoupe(true);
    } else if (hasSecrets && initialHotspotId) {
      // Esperar un frame para que el canvas mida su ancho/alto real antes de enfocar el zoom
      requestAnimationFrame(() => this.selectHotspot(initialHotspotId, true));
    }
  }

  close() {
    if (!this.overlay) return;
    this.overlay.classList.remove('active');
    this.setLoupe(false);
    this.setTranscript(false);
    this.closeNote();
    this.resetZoom();
  }
}
