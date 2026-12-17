/**
 * ManuscriptExplorer.js
 * Mesa de luz museográfica interactiva (estándar IIIF / Google Arts & Culture):
 * - Cero números opacos tapando el arte: anillos de enfoque huecos (centro 100% transparente)
 *   con etiquetas externas desplazadas solo al enfocar.
 * - Toggle instantáneo "Ocultar / Mostrar guías" (botón o tecla H).
 * - Modo Lupa Óptica 2.6× Reveladora: detecta secretos por proximidad sobre el pergamino limpio.
 * - Sub-inspector atómico de la Cadena Molecular con líneas guía desplazadas arriba/abajo.
 */

export class ManuscriptExplorer {
  constructor(pastLetters = []) {
    this.letters = pastLetters;
    this.activeLetterIndex = 0;
    this.activeHotspotId = null;
    this.activeBondIndex = 0;
    this.detectedLoupeHotspotId = null;
    this.mode = 'secrets'; // 'secrets' | 'loupe' | 'clean'
    this.guidesVisible = true;
    this.isZoomed = false;

    if (this.letters.length > 0) {
      this.createDom();
    }
  }

  get currentLetter() {
    return this.letters[this.activeLetterIndex] || null;
  }

  createDom() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'codex-explorer-overlay';
    this.overlay.innerHTML = `
      <div class="codex-explorer-shell" role="dialog" aria-modal="true" aria-label="Explorador interactivo de cartas pasadas">
        <header class="codex-topbar">
          <div class="codex-topbar-title">
            <span class="codex-kicker" id="codex-kicker"></span>
            <h3 id="codex-title"></h3>
          </div>

          <div class="codex-mode-tabs" role="tablist">
            <button type="button" class="codex-mode-btn is-active" data-mode="secrets">
              <span>Mensajes Ocultos</span>
            </button>
            <button type="button" class="codex-mode-btn" data-mode="loupe">
              <span>Lupa Óptica 2.6×</span>
            </button>
            <button type="button" class="codex-mode-btn" data-mode="clean">
              <span>Original Limpio</span>
            </button>
          </div>

          <div class="codex-topbar-actions">
            <button type="button" class="codex-guides-toggle-btn is-active" id="codex-toggle-guides" title="Mostrar u ocultar anillos guía (tecla H)">
              <span class="guides-dot" aria-hidden="true"></span>
              <span id="codex-guides-label">Ocultar guías</span>
            </button>
            <button type="button" class="codex-reset-zoom-btn" id="codex-reset-zoom" hidden>
              Vista completa
            </button>
            <button type="button" class="codex-close-btn" id="codex-close-btn" title="Cerrar mesa de luz">&times;</button>
          </div>
        </header>

        <div class="codex-workspace">
          <!-- Lienzo del manuscrito original con zoom focal y anillos huecos no intrusivos -->
          <div class="codex-stage-viewport" id="codex-viewport">
            <div class="codex-canvas-wrap" id="codex-canvas-wrap">
              <img class="codex-manuscript-img" id="codex-img" src="" alt="Manuscrito original" draggable="false" />
              <div class="codex-hotspots-layer" id="codex-hotspots-layer"></div>
              <div class="codex-bonds-layer" id="codex-bonds-layer" hidden></div>
            </div>

            <!-- Lente de aumento óptico 2.6x revelador -->
            <div class="codex-optical-loupe" id="codex-loupe" hidden>
              <span class="loupe-secret-pill" id="loupe-secret-pill" hidden></span>
            </div>
          </div>

          <!-- Panel lateral de decodificación científica y simbólica -->
          <aside class="codex-decoder-panel" id="codex-decoder-panel">
            <div class="decoder-scroll-inner" id="decoder-content"></div>
          </aside>
        </div>
      </div>
    `;

    document.body.appendChild(this.overlay);

    this.kickerEl = this.overlay.querySelector('#codex-kicker');
    this.titleEl = this.overlay.querySelector('#codex-title');
    this.viewportEl = this.overlay.querySelector('#codex-viewport');
    this.canvasWrapEl = this.overlay.querySelector('#codex-canvas-wrap');
    this.imgEl = this.overlay.querySelector('#codex-img');
    this.hotspotsLayer = this.overlay.querySelector('#codex-hotspots-layer');
    this.bondsLayer = this.overlay.querySelector('#codex-bonds-layer');
    this.loupeEl = this.overlay.querySelector('#codex-loupe');
    this.loupePillEl = this.overlay.querySelector('#loupe-secret-pill');
    this.decoderPanel = this.overlay.querySelector('#codex-decoder-panel');
    this.decoderContent = this.overlay.querySelector('#decoder-content');
    this.resetZoomBtn = this.overlay.querySelector('#codex-reset-zoom');
    this.toggleGuidesBtn = this.overlay.querySelector('#codex-toggle-guides');
    this.toggleGuidesLabel = this.overlay.querySelector('#codex-guides-label');

    this.bindEvents();
  }

  bindEvents() {
    this.overlay.querySelector('#codex-close-btn').addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    document.addEventListener('keydown', (e) => {
      if (!this.overlay.classList.contains('active')) return;
      if (e.key === 'Escape') {
        if (this.isZoomed) this.resetZoom();
        else this.close();
      } else if ((e.key === 'h' || e.key === 'H') && this.mode === 'secrets') {
        this.toggleGuides();
      }
    });

    this.overlay.querySelectorAll('.codex-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setMode(btn.getAttribute('data-mode'));
      });
    });

    this.toggleGuidesBtn.addEventListener('click', () => this.toggleGuides());
    this.resetZoomBtn.addEventListener('click', () => this.resetZoom());

    // Clic en el fondo del pergamino cuando está con zoom restaura la vista general
    this.canvasWrapEl.addEventListener('click', (e) => {
      if (this.mode === 'loupe' && this.detectedLoupeHotspotId) {
        const detectedId = this.detectedLoupeHotspotId;
        this.setMode('secrets', false);
        this.selectHotspot(detectedId, true);
        return;
      }
      if (this.mode !== 'secrets') return;
      if (e.target === this.imgEl && this.isZoomed) {
        this.resetZoom();
      }
    });

    // Movimiento de Lupa Óptica Reveladora (Mouse + Touch)
    const moveLoupe = (clientX, clientY) => {
      if (this.mode !== 'loupe') return;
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
      const loupeSize = 216;
      const zoom = 2.6;

      this.loupeEl.style.left = `${clientX - vpRect.left - loupeSize / 2}px`;
      this.loupeEl.style.top = `${clientY - vpRect.top - loupeSize / 2}px`;
      this.loupeEl.style.backgroundImage = `url("${this.currentLetter.image}")`;
      this.loupeEl.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;

      const bgX = -(relX * zoom - loupeSize / 2);
      const bgY = -(relY * zoom - loupeSize / 2);
      this.loupeEl.style.backgroundPosition = `${bgX}px ${bgY}px`;

      // Detección mágica de proximidad sobre secretos del pergamino limpio
      const pctX = (relX / rect.width) * 100;
      const pctY = (relY / rect.height) * 100;
      let nearest = null;
      let nearestDist = 9.5; // radio en % del pergamino

      for (const hs of (this.currentLetter?.hotspots || [])) {
        const dx = pctX - hs.x;
        const dy = pctY - hs.y;
        const dist = Math.hypot(dx, dy);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = hs;
        }
      }

      const nextDetectedId = nearest ? nearest.id : null;
      this.loupeEl.classList.toggle('is-detecting-secret', Boolean(nearest));
      if (nearest) {
        this.loupePillEl.textContent = `✦ ${nearest.shortLabel}`;
        this.loupePillEl.hidden = false;
      } else {
        this.loupePillEl.hidden = true;
      }

      if (nextDetectedId !== this.detectedLoupeHotspotId) {
        this.detectedLoupeHotspotId = nextDetectedId;
        this.updateLoupeSidebarDetection(nearest);
      }
    };

    this.viewportEl.addEventListener('pointermove', (e) => moveLoupe(e.clientX, e.clientY));
    this.viewportEl.addEventListener('pointerleave', () => {
      if (this.mode === 'loupe') {
        this.loupeEl.hidden = true;
        this.loupeEl.classList.remove('is-detecting-secret');
        this.loupePillEl.hidden = true;
      }
    });
    this.viewportEl.addEventListener('touchmove', (e) => {
      if (this.mode === 'loupe' && e.touches && e.touches[0]) {
        e.preventDefault();
        moveLoupe(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });
  }

  toggleGuides(forceState = null) {
    this.guidesVisible = forceState !== null ? Boolean(forceState) : !this.guidesVisible;
    this.hotspotsLayer.classList.toggle('is-guides-hidden', !this.guidesVisible);
    this.toggleGuidesBtn.classList.toggle('is-active', this.guidesVisible);
    this.toggleGuidesLabel.textContent = this.guidesVisible ? 'Ocultar guías' : 'Mostrar guías';
  }

  open(letterIndex = 0, initialHotspotId = null, initialMode = 'secrets') {
    this.activeLetterIndex = letterIndex;
    const letter = this.currentLetter;
    if (!letter) return;

    this.kickerEl.textContent = letter.kicker;
    this.titleEl.textContent = letter.title;
    this.imgEl.src = letter.image;
    this.detectedLoupeHotspotId = null;

    this.renderHotspots(letter);
    this.toggleGuides(true);
    this.setMode(initialMode, false);

    this.overlay.classList.add('active');

    if (initialHotspotId) {
      this.selectHotspot(initialHotspotId, true);
    } else {
      this.activeHotspotId = letter.hotspots[0]?.id || null;
      this.resetZoom();
      this.renderDecoderSidebar();
    }
  }

  close() {
    this.overlay.classList.remove('active');
    this.loupeEl.hidden = true;
  }

  setMode(mode, resetView = true) {
    this.mode = mode;
    this.overlay.querySelectorAll('.codex-mode-btn').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-mode') === mode);
    });

    this.overlay.setAttribute('data-explorer-mode', mode);
    this.hotspotsLayer.hidden = (mode !== 'secrets');
    this.toggleGuidesBtn.hidden = (mode !== 'secrets');

    if (mode !== 'secrets') {
      this.bondsLayer.hidden = true;
      if (resetView) this.resetZoom();
    } else if (this.activeHotspotId) {
      const hs = this.currentLetter.hotspots.find((h) => h.id === this.activeHotspotId);
      this.bondsLayer.hidden = !(this.isZoomed && hs && hs.bonds);
    }

    if (mode !== 'loupe') {
      this.loupeEl.hidden = true;
      this.loupeEl.classList.remove('is-detecting-secret');
      this.loupePillEl.hidden = true;
      this.detectedLoupeHotspotId = null;
    }

    this.decoderPanel.hidden = (mode === 'clean');
    this.renderDecoderSidebar();
  }

  renderHotspots(letter) {
    // Anillos huecos (centro 100% transparente) con etiqueta externa solo al hover/selección
    this.hotspotsLayer.innerHTML = letter.hotspots.map((hs, idx) => `
      <button
        type="button"
        class="codex-hotspot-halo ${hs.isMolecular ? 'is-molecular-pin' : ''}"
        data-hs-id="${hs.id}"
        style="left: ${hs.x}%; top: ${hs.y}%;"
        title="${hs.title}"
        aria-label="${idx + 1}. ${hs.title}"
      >
        <span class="halo-outer-pulse" aria-hidden="true"></span>
        <span class="halo-reticle" aria-hidden="true"></span>
        <span class="halo-callout-pill">
          <span class="halo-callout-num">0${idx + 1}</span>
          <span class="halo-callout-text">${hs.shortLabel}</span>
        </span>
      </button>
    `).join('');

    this.hotspotsLayer.querySelectorAll('.codex-hotspot-halo').forEach((pin) => {
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = pin.getAttribute('data-hs-id');
        this.selectHotspot(id, true);
      });
    });
  }

  renderMolecularBonds(hs) {
    if (!hs.bonds || !hs.bonds.length) {
      this.bondsLayer.hidden = true;
      this.bondsLayer.innerHTML = '';
      return;
    }

    this.bondsLayer.hidden = false;
    // Etiquetas desplazadas fuera del recuadro químico (arriba las superiores, abajo las inferiores) con línea guía larga
    this.bondsLayer.innerHTML = hs.bonds.map((b, idx) => {
      const placeAbove = b.y < 70;
      return `
      <button
        type="button"
        class="molecular-bond-node ${idx === this.activeBondIndex ? 'is-selected' : ''} ${placeAbove ? 'is-label-above' : 'is-label-below'}"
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

    this.bondsLayer.querySelectorAll('.molecular-bond-node').forEach((node) => {
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        this.activeBondIndex = parseInt(node.getAttribute('data-bond-idx'), 10) || 0;
        this.renderMolecularBonds(hs);
        this.renderDecoderSidebar();
      });
    });
  }

  selectHotspot(id, zoomIn = true) {
    const letter = this.currentLetter;
    if (!letter) return;
    const hs = letter.hotspots.find((h) => h.id === id);
    if (!hs) return;

    this.activeHotspotId = id;
    this.activeBondIndex = 0;

    this.hotspotsLayer.querySelectorAll('.codex-hotspot-halo').forEach((pin) => {
      pin.classList.toggle('is-selected', pin.getAttribute('data-hs-id') === id);
    });

    if (zoomIn && this.mode === 'secrets') {
      this.zoomToPoint(hs.zoomX ?? hs.x, hs.zoomY ?? hs.y, hs.zoomScale || 2.15);
      this.renderMolecularBonds(hs);
    } else {
      this.bondsLayer.hidden = true;
    }

    this.renderDecoderSidebar();
  }

  zoomToPoint(xPct, yPct, scale = 2.15) {
    this.isZoomed = true;
    this.resetZoomBtn.hidden = false;
    const clampedX = Math.max(16, Math.min(84, xPct));
    const clampedY = Math.max(18, Math.min(82, yPct));
    const tx = (50 - clampedX) * (scale - 1);
    const ty = (50 - clampedY) * (scale - 1);
    this.canvasWrapEl.style.transformOrigin = '50% 50%';
    this.canvasWrapEl.style.transform = `translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%) scale(${scale})`;
    this.canvasWrapEl.classList.add('is-zoomed');
  }

  resetZoom() {
    this.isZoomed = false;
    this.resetZoomBtn.hidden = true;
    this.bondsLayer.hidden = true;
    this.canvasWrapEl.style.transform = 'translate(0%, 0%) scale(1)';
    this.canvasWrapEl.classList.remove('is-zoomed');
  }

  updateLoupeSidebarDetection(hs) {
    const box = this.decoderContent.querySelector('#loupe-detected-card');
    if (!box) return;
    if (!hs) {
      box.classList.remove('is-found');
      box.innerHTML = `
        <span class="decoder-sub-kicker">RADAR DE SECRETOS</span>
        <p class="loupe-radar-hint">Desliza la lupa sobre los símbolos, fórmulas o dibujos del pergamino limpio; cuando pases por un detalle oculto, el lente brillará en oro.</p>
      `;
      return;
    }
    box.classList.add('is-found');
    box.innerHTML = `
      <span class="decoder-badge">✦ DETALLE DETECTADO BAJO LA LUPA</span>
      <strong class="loupe-found-title">${hs.title}</strong>
      <p class="loupe-found-desc">${hs.hiddenQuote ? `«${hs.hiddenQuote}»` : hs.description}</p>
      <button type="button" class="decoder-focus-btn" id="btn-loupe-open-secret">
        Abrir ficha completa y acercar →
      </button>
    `;
    const btn = box.querySelector('#btn-loupe-open-secret');
    if (btn) {
      btn.addEventListener('click', () => {
        this.setMode('secrets', false);
        this.selectHotspot(hs.id, true);
      });
    }
  }

  renderDecoderSidebar() {
    const letter = this.currentLetter;
    if (!letter) return;

    if (this.mode === 'loupe') {
      this.decoderContent.innerHTML = `
        <div class="decoder-intro-card">
          <span class="decoder-badge">MODO INSPECCIÓN ÓPTICA</span>
          <h4>Lente de Aumento 2.6×</h4>
          <p>El pergamino se muestra 100% libre de marcas. Desliza la lupa sobre la caligrafía, los átomos de la cadena molecular y los grabados; al pasar sobre un secreto, el aro brillará para revelarlo.</p>
        </div>
        <div class="loupe-detected-card" id="loupe-detected-card">
          <span class="decoder-sub-kicker">RADAR DE SECRETOS</span>
          <p class="loupe-radar-hint">Desliza la lupa sobre los símbolos, fórmulas o dibujos del pergamino limpio; cuando pases por un detalle oculto, el lente brillará en oro.</p>
        </div>
        <div class="decoder-transcript-box">
          <span class="decoder-badge">TRANSCRIPCIÓN ÍNTEGRA DEL ORIGINAL</span>
          ${letter.transcript.map((p) => `<p class="transcript-p">${p}</p>`).join('')}
        </div>
      `;
      return;
    }

    const activeHs = letter.hotspots.find((h) => h.id === this.activeHotspotId) || letter.hotspots[0];

    let molecularSubHtml = '';
    if (activeHs && activeHs.bonds && activeHs.bonds.length) {
      const currentBond = activeHs.bonds[this.activeBondIndex] || activeHs.bonds[0];
      const pills = activeHs.bonds.map((b, i) => `
        <button type="button" class="bond-selector-pill ${i === this.activeBondIndex ? 'is-active' : ''}" data-side-bond="${i}">
          <span>${b.formula}</span>
        </button>
      `).join('');

      molecularSubHtml = `
        <div class="molecular-sub-inspector">
          <span class="decoder-sub-kicker">DECODIFICADOR ATÓMICO DE LA CADENA</span>
          <div class="bond-pills-row">${pills}</div>
          <div class="bond-detail-card">
            <strong>${currentBond.group}</strong>
            <p>${currentBond.meaning}</p>
          </div>
        </div>
      `;
    }

    const listPills = letter.hotspots.map((h, i) => `
      <button type="button" class="hotspot-Quick-item ${h.id === activeHs.id ? 'is-active' : ''}" data-jump-hs="${h.id}">
        <span class="hq-num">0${i + 1}</span>
        <span class="hq-label">${h.shortLabel}</span>
      </button>
    `).join('');

    this.decoderContent.innerHTML = `
      <div class="decoder-active-dossier">
        <span class="decoder-badge">${activeHs.tag}</span>
        <h4 class="decoder-hs-title">${activeHs.title}</h4>
        <p class="decoder-hs-body">${activeHs.description}</p>
        ${activeHs.hiddenQuote ? `<blockquote class="decoder-secret-quote">«${activeHs.hiddenQuote}»</blockquote>` : ''}
        ${molecularSubHtml}
        <button type="button" class="decoder-focus-btn" id="btn-toggle-hs-zoom">
          ${this.isZoomed ? 'Alejar a vista general' : 'Acercar a este símbolo en el pergamino'}
        </button>
      </div>

      <div class="decoder-index-section">
        <span class="decoder-sub-kicker">LOS ${letter.hotspots.length} SECRETOS DEL MANUSCRITO</span>
        <div class="hotspot-quick-grid">
          ${listPills}
        </div>
      </div>
    `;

    const zoomToggleBtn = this.decoderContent.querySelector('#btn-toggle-hs-zoom');
    if (zoomToggleBtn) {
      zoomToggleBtn.addEventListener('click', () => {
        if (this.isZoomed) this.resetZoom();
        else this.selectHotspot(activeHs.id, true);
        this.renderDecoderSidebar();
      });
    }

    this.decoderContent.querySelectorAll('[data-jump-hs]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectHotspot(btn.getAttribute('data-jump-hs'), true);
      });
    });

    this.decoderContent.querySelectorAll('[data-side-bond]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeBondIndex = parseInt(btn.getAttribute('data-side-bond'), 10) || 0;
        if (!this.isZoomed) {
          this.zoomToPoint(activeHs.zoomX ?? activeHs.x, activeHs.zoomY ?? activeHs.y, activeHs.zoomScale || 2.35);
        }
        this.renderMolecularBonds(activeHs);
        this.renderDecoderSidebar();
      });
    });
  }
}
