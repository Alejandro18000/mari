/**
 * ChaptersModal.js
 * Tarjetón marcapáginas en papel algodón de 300 g con cinta de seda borgoña
 * que se desliza suavemente sin oscurecer el escritorio.
 */

import { chapters, bookMetadata } from '../chapters/chaptersData.js';

export class ChaptersModal {
  constructor(onSelectPage) {
    this.onSelectPage = onSelectPage;
    this.createDom();
  }

  createDom() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'chapters-modal-overlay';

    const chaptersHtml = chapters.map((ch) => {
      const pageStr = String(ch.targetPage).padStart(2, '0');
      return `
        <button class="modal-chapter-item" type="button" data-target-page="${ch.targetPage}">
          <span class="modal-ch-roman">${ch.numberRoman}</span>
          <span class="modal-ch-info">
            <span class="modal-ch-title">${ch.title}</span>
            <span class="modal-ch-desc">${ch.description}</span>
          </span>
          <span class="modal-ch-page">Pág. ${pageStr}</span>
        </button>
      `;
    }).join('');

    this.overlay.innerHTML = `
      <div class="chapters-modal-container" role="dialog" aria-modal="true" aria-label="Índice de capítulos">
        <div class="bookmark-ribbon-tab" aria-hidden="true"></div>
        <div class="bookmark-paper-frame">
          <div class="modal-header">
            <div>
              <span class="modal-kicker">${bookMetadata.editionLabel}</span>
              <h3>Índice de Capítulos</h3>
            </div>
            <button class="modal-close-btn" type="button" title="Cerrar">&times;</button>
          </div>
          <div class="modal-list">
            ${chaptersHtml}
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(this.overlay);

    this.closeBtn = this.overlay.querySelector('.modal-close-btn');
    this.closeBtn.addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.overlay.classList.contains('active')) {
        this.close();
      }
    });

    this.overlay.querySelectorAll('.modal-chapter-item').forEach((item) => {
      item.addEventListener('click', () => {
        const targetPage = parseInt(item.getAttribute('data-target-page'), 10);
        if (!isNaN(targetPage)) {
          this.close();
          this.onSelectPage(targetPage);
        }
      });
    });
  }

  open() {
    this.overlay.classList.add('active');
  }

  close() {
    this.overlay.classList.remove('active');
  }
}
