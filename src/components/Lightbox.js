/**
 * Lightbox.js
 * Visor museográfico de pantalla completa para inspeccionar las fotografías originales sin recorte.
 */

export class Lightbox {
  constructor() {
    this.createDom();
  }

  createDom() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'lightbox-overlay';
    this.overlay.innerHTML = `
      <div class="lightbox-container" role="dialog" aria-modal="true">
        <button class="lightbox-close" type="button" title="Cerrar visor">&times;</button>
        <div class="lightbox-frame-mat">
          <img class="lightbox-image" src="" alt="Fotografía de archivo ampliada" />
        </div>
        <p class="lightbox-caption"></p>
      </div>
    `;
    document.body.appendChild(this.overlay);

    this.imgEl = this.overlay.querySelector('.lightbox-image');
    this.captionEl = this.overlay.querySelector('.lightbox-caption');
    this.closeBtn = this.overlay.querySelector('.lightbox-close');

    this.closeBtn.addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay || e.target.classList.contains('lightbox-container')) {
        this.close();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.overlay.classList.contains('active')) {
        this.close();
      }
    });
  }

  open(src, caption = '') {
    this.imgEl.src = src;
    this.captionEl.textContent = caption;
    this.overlay.classList.add('active');
  }

  close() {
    this.overlay.classList.remove('active');
  }
}
