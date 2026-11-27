/**
 * main.js
 * Orquestador principal de la edición conmemorativa: doble página abierta en escritorio,
 * lectura vertical adaptable en móvil, reflejos táctiles de luz, sincronización musical
 * y mesa de luz interactiva para las cartas pasadas y sus mensajes moleculares ocultos.
 */

import './styles/book.css';
import { PageFlip } from 'page-flip';
import { bookMetadata, pastLetters, chapters } from './chapters/chaptersData.js';
import { CosmicAlchemyEffect } from './components/CosmicAlchemyEffect.js';
import { AudioController } from './components/AudioController.js';
import { BookRenderer } from './components/BookRenderer.js';
import { Lightbox } from './components/Lightbox.js';
import { ChaptersModal } from './components/ChaptersModal.js';
import { ManuscriptExplorer } from './components/ManuscriptExplorer.js';

document.addEventListener('DOMContentLoaded', () => {
  new CosmicAlchemyEffect('petals-canvas');

  const audioController = new AudioController(bookMetadata.songDetails);
  const lightbox = new Lightbox();
  const manuscriptExplorer = new ManuscriptExplorer(pastLetters);
  const renderer = new BookRenderer('flipbook');
  renderer.render();

  const bookEl = document.getElementById('flipbook');
  const bookStageEl = document.getElementById('book-stage');
  const isMobileViewport = () => window.innerWidth <= 860;
  const mobileInit = isMobileViewport();

  const pageFlip = new PageFlip(bookEl, {
    width: mobileInit ? 355 : 460,
    height: mobileInit ? 525 : 640,
    size: 'stretch',
    minWidth: mobileInit ? 290 : 340,
    maxWidth: mobileInit ? 460 : 540,
    minHeight: mobileInit ? 430 : 480,
    maxHeight: mobileInit ? Math.min(680, window.innerHeight - 84) : Math.min(730, window.innerHeight - 92),
    maxShadowOpacity: 0.42,
    showCover: true,
    mobileScrollSupport: false,
    usePortrait: mobileInit,
    autoSize: true,
    drawShadow: true,
    flippingTime: mobileInit ? 620 : 820,
    useMouseEvents: false,
    disableFlipByClick: true
  });

  pageFlip.loadFromHTML(document.querySelectorAll('#flipbook .page'));
  const totalPages = pageFlip.getPageCount(); // 20 (0 cover, 1..18 interior, 19 back)

  window.addEventListener('pointermove', (e) => {
    const xPct = ((e.clientX / window.innerWidth) * 100).toFixed(1);
    const yPct = ((e.clientY / window.innerHeight) * 100).toFixed(1);
    document.documentElement.style.setProperty('--light-x', `${xPct}%`);
    document.documentElement.style.setProperty('--light-y', `${yPct}%`);
  }, { passive: true });

  let isFlipping = false;
  let flipLockUntil = 0;
  let lastTouchTime = 0;

  pageFlip.on('changeState', (e) => {
    isFlipping = (e.data === 'flipping');
  });

  const canFlip = () => {
    if (isFlipping) return false;
    if (pageFlip.getState() === 'flipping') return false;
    if (Date.now() < flipLockUntil) return false;
    return true;
  };

  const safeFlipNext = () => {
    if (!canFlip()) return;
    const current = pageFlip.getCurrentPageIndex();
    if (current >= totalPages - 1) return;
    isFlipping = true;
    flipLockUntil = Date.now() + (isMobileViewport() ? 640 : 840);
    pageFlip.flipNext();
  };

  const safeFlipPrev = () => {
    if (!canFlip()) return;
    const current = pageFlip.getCurrentPageIndex();
    if (current <= 0) return;
    isFlipping = true;
    flipLockUntil = Date.now() + (isMobileViewport() ? 640 : 840);
    pageFlip.flipPrev();
  };

  const safeFlipTo = (targetIndex) => {
    if (!canFlip()) return;
    const current = pageFlip.getCurrentPageIndex();
    if (targetIndex === current) return;
    isFlipping = true;
    flipLockUntil = Date.now() + (isMobileViewport() ? 680 : 880);
    pageFlip.flip(targetIndex);
  };

  const INTERACTIVE_SELECTOR = 'button, a, [data-full-img], [data-open-codex], [data-inline-hs], .chapter-item-btn, #vinyl-progress-bar';

  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;

  bookEl.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
    }
  }, { passive: true });

  bookEl.addEventListener('touchend', (e) => {
    if (!e.changedTouches || e.changedTouches.length !== 1) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;
    const duration = Date.now() - touchStartTime;

    if (Math.abs(diffX) > 42 && Math.abs(diffX) > Math.abs(diffY) * 1.3 && duration < 650) {
      lastTouchTime = Date.now();
      if (diffX < 0) safeFlipNext();
      else safeFlipPrev();
      return;
    }

    if (Math.abs(diffX) < 14 && Math.abs(diffY) < 14 && duration < 350) {
      if (e.target.closest(INTERACTIVE_SELECTOR)) return;
      lastTouchTime = Date.now();

      if (pageFlip.getCurrentPageIndex() === 0) {
        safeFlipTo(1);
        return;
      }

      const rect = bookEl.getBoundingClientRect();
      const tapX = touchEndX - rect.left;
      if (tapX > rect.width * 0.58) safeFlipNext();
      else if (tapX < rect.width * 0.42) safeFlipPrev();
    }
  }, { passive: true });

  // Delegación central de eventos interactivos dentro de las páginas
  bookEl.addEventListener('click', (e) => {
    const startBtn = e.target.closest('#btn-start-book');
    if (startBtn) {
      e.preventDefault();
      e.stopPropagation();
      safeFlipTo(1);
      return;
    }

    const tocBtn = e.target.closest('.chapter-item-btn');
    if (tocBtn) {
      e.preventDefault();
      e.stopPropagation();
      const target = parseInt(tocBtn.getAttribute('data-target-page'), 10);
      if (!isNaN(target)) safeFlipTo(target);
      return;
    }

    // Pin en miniatura de la página 17: actualiza la tarjeta en vivo sin salir de la página
    const inlinePin = e.target.closest('[data-inline-hs]');
    if (inlinePin) {
      e.preventDefault();
      e.stopPropagation();
      const hsId = inlinePin.getAttribute('data-inline-hs');
      const letterIdx = parseInt(inlinePin.getAttribute('data-letter-idx'), 10) || 0;
      const letter = pastLetters[letterIdx];
      const hs = letter?.hotspots.find((h) => h.id === hsId);
      if (hs) {
        document.querySelectorAll('.inline-codex-pin').forEach((p) => {
          p.classList.toggle('is-selected', p.getAttribute('data-inline-hs') === hsId);
        });
        document.querySelectorAll('#isp-tag').forEach((el) => { el.textContent = hs.tag; });
        document.querySelectorAll('#isp-title').forEach((el) => { el.textContent = hs.title; });
        document.querySelectorAll('#isp-desc').forEach((el) => { el.textContent = hs.hiddenQuote || hs.description; });
        document.querySelectorAll('#isp-zoom-btn').forEach((el) => { el.setAttribute('data-codex-hs', hs.id); });
      }
      return;
    }

    // Abrir la Mesa de Luz Interactiva (en nodo específico, modo secretos o modo lupa)
    const codexTrigger = e.target.closest('[data-open-codex]');
    if (codexTrigger) {
      e.preventDefault();
      e.stopPropagation();
      const letterIdx = parseInt(codexTrigger.getAttribute('data-open-codex'), 10) || 0;
      const hsId = codexTrigger.getAttribute('data-codex-hs') || null;
      const mode = codexTrigger.getAttribute('data-codex-mode') || 'secrets';
      manuscriptExplorer.open(letterIdx, hsId, mode);
      return;
    }

    const vinylPlayBtn = e.target.closest('#btn-vinyl-play');
    if (vinylPlayBtn) {
      e.preventDefault();
      e.stopPropagation();
      audioController.toggleMusic();
      return;
    }

    const progressBar = e.target.closest('#vinyl-progress-bar');
    if (progressBar) {
      e.preventDefault();
      e.stopPropagation();
      const rect = progressBar.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      audioController.seekPercent(ratio);
      if (!audioController.isPlaying) audioController.playMusic();
      return;
    }

    if (e.target.closest('a.external-music-link')) {
      e.stopPropagation();
      return;
    }

    const photoTrigger = e.target.closest('[data-full-img]');
    if (photoTrigger) {
      e.preventDefault();
      e.stopPropagation();
      const src = photoTrigger.getAttribute('data-full-img');
      const cap = photoTrigger.getAttribute('data-caption') || '';
      if (src) lightbox.open(src, cap);
      return;
    }

    if (Date.now() - lastTouchTime < 500) return;

    if (pageFlip.getCurrentPageIndex() === 0) {
      safeFlipTo(1);
      return;
    }

    const rect = bookEl.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    if (clickX > rect.width * 0.62) safeFlipNext();
    else if (clickX < rect.width * 0.38) safeFlipPrev();
  });

  window.addEventListener('resize', () => {
    if (pageFlip) pageFlip.update();
  });

  const chaptersModal = new ChaptersModal((targetPage) => safeFlipTo(targetPage));
  const prevBtn = document.getElementById('btn-prev-page');
  const nextBtn = document.getElementById('btn-next-page');
  const pageIndicator = document.getElementById('page-indicator');
  const toggleMusicBtn = document.getElementById('btn-toggle-music');
  const musicBtnLabel = document.getElementById('music-btn-label');
  const openTocBtn = document.getElementById('btn-open-toc');
  const fullscreenBtn = document.getElementById('btn-toggle-fullscreen');

  const formatSpreadLabel = (pageIndex) => {
    if (pageIndex === 0) return 'Cubierta';
    if (pageIndex >= totalPages - 1) return 'Colofón';
    const orientation = pageFlip.getOrientation();
    if (orientation === 'landscape') {
      const left = pageIndex % 2 === 1 ? pageIndex : pageIndex - 1;
      const right = Math.min(left + 1, totalPages - 2);
      if (left === 1) return 'Págs. 01–02 · Índice';
      const ch = chapters.find((c) => c.targetPage === left);
      return ch ? `Págs. ${String(left).padStart(2, '0')}–${String(right).padStart(2, '0')} · Cap. ${ch.numberRoman}` : `Págs. ${left}–${right}`;
    }
    return `Pág. ${String(pageIndex).padStart(2, '0')} de ${totalPages - 2}`;
  };

  const updateNav = (pageIndex) => {
    const isOpen = pageIndex > 0 && pageIndex < totalPages - 1;
    if (bookStageEl) bookStageEl.classList.toggle('is-open', isOpen);
    if (pageIndicator) pageIndicator.textContent = formatSpreadLabel(pageIndex);
    if (prevBtn) prevBtn.disabled = pageIndex === 0;
    if (nextBtn) nextBtn.disabled = pageIndex >= totalPages - 1;

    if (pageIndex === 15 || pageIndex === 16) {
      audioController.triggerSongFadeIn();
    }
  };

  updateNav(0);

  pageFlip.on('flip', (e) => {
    const pageIndex = e.data;
    isFlipping = false;
    flipLockUntil = Date.now() + 140;
    audioController.playFlipSound();
    updateNav(pageIndex);
  });

  audioController.onStateChange(({ isPlaying }) => {
    if (toggleMusicBtn) toggleMusicBtn.classList.toggle('is-playing', isPlaying);
    if (musicBtnLabel) musicBtnLabel.textContent = isPlaying ? 'Sonando' : 'Audio';

    document.querySelectorAll('#vinyl-record-disc').forEach((disc) => {
      disc.classList.toggle('is-spinning', isPlaying);
    });
    document.querySelectorAll('#vinyl-play-glyph').forEach((g) => {
      g.textContent = isPlaying ? '❚❚' : '▶';
    });
  });

  audioController.onTimeUpdate(({ percent, formattedCurrent }) => {
    document.querySelectorAll('#vinyl-progress-fill').forEach((bar) => {
      bar.style.width = `${percent}%`;
    });
    document.querySelectorAll('#vinyl-time-display').forEach((lbl) => {
      lbl.textContent = formattedCurrent;
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', () => safeFlipPrev());
  if (nextBtn) nextBtn.addEventListener('click', () => safeFlipNext());
  if (openTocBtn) openTocBtn.addEventListener('click', () => chaptersModal.open());
  if (pageIndicator) pageIndicator.addEventListener('click', () => chaptersModal.open());
  if (toggleMusicBtn) toggleMusicBtn.addEventListener('click', () => audioController.toggleMusic());

  document.addEventListener('keydown', (e) => {
    if (document.querySelector('.lightbox-overlay.active, .chapters-modal-overlay.active, .codex-explorer-overlay.active')) return;
    if (e.key === 'ArrowRight') safeFlipNext();
    if (e.key === 'ArrowLeft') safeFlipPrev();
  });

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    });
  }
});
