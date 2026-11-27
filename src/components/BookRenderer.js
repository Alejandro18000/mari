/**
 * BookRenderer.js
 * Motor editorial de maquetación tipo monografía conmemorativa (Kinfolk / Artifact Uprising / MILK Books).
 * Combina encuadernación en lino con estampado en oro, papel algodón de 300 g, montajes fotográficos
 * de archivo, acuarela botánica a línea fina y tarjeta musical con vinilo y código QR vectorial.
 */

import { bookMetadata, pastLetters, chapters, bookPages } from '../chapters/chaptersData.js';

export class BookRenderer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = '';

    this.container.appendChild(this.createFrontCover());

    bookPages.forEach((pageData) => {
      this.container.appendChild(this.createPageElement(pageData));
    });

    this.container.appendChild(this.createBackCover());
  }

  createFrontCover() {
    const div = document.createElement('div');
    div.className = 'page page-cover page-cover-front';
    div.setAttribute('data-density', 'hard');

    div.innerHTML = `
      <div class="linen-cover-surface">
        <div class="linen-spine-channel"></div>
        <div class="linen-sheen-layer"></div>

        <div class="cover-deboss-well">
          <div class="cover-foil-frame">
            <span class="cover-edition-kicker">${bookMetadata.editionLabel}</span>

            <div class="cover-botanical-crest" aria-hidden="true">
              <svg viewBox="0 0 120 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 32 C36 28, 48 18, 60 8 C72 18, 84 28, 102 32" stroke="currentColor" stroke-width="0.9" opacity="0.75"/>
                <path d="M60 6 L60 38" stroke="currentColor" stroke-width="0.8" opacity="0.6"/>
                <path d="M46 23 C42 17, 47 12, 53 16 C51 21, 48 23, 46 23 Z" stroke="currentColor" stroke-width="0.85" fill="currentColor" fill-opacity="0.14"/>
                <path d="M74 23 C78 17, 73 12, 67 16 C69 21, 72 23, 74 23 Z" stroke="currentColor" stroke-width="0.85" fill="currentColor" fill-opacity="0.14"/>
                <path d="M34 29 C30 24, 34 19, 40 22 C39 26, 36 28, 34 29 Z" stroke="currentColor" stroke-width="0.8" opacity="0.75"/>
                <path d="M86 29 C90 24, 86 19, 80 22 C81 26, 84 28, 86 29 Z" stroke="currentColor" stroke-width="0.8" opacity="0.75"/>
                <circle cx="60" cy="6" r="2" fill="currentColor"/>
              </svg>
            </div>

            <h1 class="cover-foil-title">${bookMetadata.title}</h1>
            <div class="cover-foil-rule"></div>
            <p class="cover-foil-subtitle">${bookMetadata.subtitle}</p>

            <div class="cover-monogram-seal">
              <span class="monogram-letters">${bookMetadata.monogram}</span>
              <span class="monogram-years">${bookMetadata.coverYears}</span>
            </div>

            <button class="btn-open-edition" id="btn-start-book" type="button">
              <span>Abrir el libro</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;
    return div;
  }

  createBackCover() {
    const div = document.createElement('div');
    div.className = 'page page-cover page-cover-back';
    div.setAttribute('data-density', 'hard');

    div.innerHTML = `
      <div class="linen-cover-surface is-back">
        <div class="linen-spine-channel is-right"></div>
        <div class="linen-sheen-layer"></div>

        <div class="cover-deboss-well is-back">
          <div class="colophon-back-block">
            <div class="colophon-emblem" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="32" cy="32" r="24" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2 3" opacity="0.65"/>
                <circle cx="32" cy="32" r="19" stroke="currentColor" stroke-width="0.8" opacity="0.8"/>
                <path d="M22 36 C27 26, 37 26, 42 36" stroke="currentColor" stroke-width="0.9" opacity="0.8"/>
                <circle cx="32" cy="24" r="2" fill="currentColor"/>
              </svg>
            </div>
            <span class="colophon-route">${bookMetadata.colophonPlace}</span>
            <p class="colophon-dedication">«${bookMetadata.dedication}»</p>
            <div class="cover-foil-rule is-short"></div>
            <p class="colophon-credits">${bookMetadata.colophonNote}</p>
          </div>
        </div>
      </div>
    `;
    return div;
  }

  createPageElement(data) {
    const page = document.createElement('div');
    const sideClass = data.side === 'verso' ? 'page-verso' : 'page-recto';
    page.className = `page page-cotton ${sideClass} page-num-${data.pageNumber} tpl-${data.type}`;
    page.setAttribute('data-page-num', data.pageNumber);
    if (data.hasMusicTrigger) {
      page.setAttribute('data-music-trigger', 'true');
    }

    let bodyHtml = '';
    switch (data.type) {
      case 'ex_libris':
        bodyHtml = this.renderExLibris(data);
        break;
      case 'table_of_contents':
        bodyHtml = this.renderTableOfContents(data);
        break;
      case 'photo_plate_archival':
        bodyHtml = this.renderPhotoPlateArchival(data);
        break;
      case 'photo_plate_diptych':
        bodyHtml = this.renderPhotoPlateDiptych(data);
        break;
      case 'photo_plate_ephemera':
        bodyHtml = this.renderPhotoPlateEphemera(data);
        break;
      case 'photo_plate_gallery':
        bodyHtml = this.renderPhotoPlateGallery(data);
        break;
      case 'photo_plate_maple':
        bodyHtml = this.renderPhotoPlateMaple(data);
        break;
      case 'photo_plate_reserved':
        bodyHtml = this.renderPhotoPlateReserved(data);
        break;
      case 'soundtrack_vinyl_qr':
        bodyHtml = this.renderSoundtrackVinylQr(data);
        break;
      case 'past_letters_codex_plate':
        bodyHtml = this.renderPastLettersCodexPlate(data);
        break;
      case 'past_letters_guide':
        bodyHtml = this.renderPastLettersGuide(data);
        break;
      case 'chapter_prose':
        bodyHtml = this.renderChapterProse(data);
        break;
      default:
        bodyHtml = `<div class="editorial-sheet"></div>`;
    }

    const folioStr = String(data.pageNumber).padStart(2, '0');

    page.innerHTML = `
      <div class="cotton-paper-grain" aria-hidden="true"></div>
      <div class="spine-gutter-shadow" aria-hidden="true"></div>
      <div class="editorial-sheet">
        ${bodyHtml}
        <footer class="sheet-folio-bar">
          <span class="folio-number">${folioStr}</span>
        </footer>
      </div>
    `;

    return page;
  }

  renderExLibris(data) {
    return `
      <div class="ex-libris-layout">
        <span class="editorial-kicker">${data.kicker}</span>

        <div class="blind-emboss-seal" aria-hidden="true">
          <svg viewBox="0 0 140 140" class="emboss-seal-svg">
            <circle cx="70" cy="70" r="60" fill="none" stroke="currentColor" stroke-width="0.8" opacity="0.45"/>
            <circle cx="70" cy="70" r="53" fill="none" stroke="currentColor" stroke-width="0.6" stroke-dasharray="2 2.5" opacity="0.45"/>
            <path d="M45 86 C52 70, 62 60, 70 46 C78 60, 88 70, 95 86" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.55"/>
            <path d="M70 42 L70 96" stroke="currentColor" stroke-width="0.75" opacity="0.45"/>
            <path d="M56 70 C50 64, 55 58, 62 62 C60 67, 58 69, 56 70 Z" fill="currentColor" fill-opacity="0.16"/>
            <path d="M84 70 C90 64, 85 58, 78 62 C80 67, 82 69, 84 70 Z" fill="currentColor" fill-opacity="0.16"/>
          </svg>
          <div class="emboss-seal-text">
            <span class="seal-top">${data.stampTop}</span>
            <strong class="seal-monogram">${bookMetadata.monogram}</strong>
            <span class="seal-bottom">${data.stampBottom}</span>
          </div>
        </div>

        <blockquote class="ex-libris-epigraph">
          ${data.quote}
        </blockquote>
      </div>
    `;
  }

  renderTableOfContents(data) {
    const listHtml = chapters.map((ch) => {
      const pageStr = String(ch.targetPage).padStart(2, '0');
      return `
        <button class="toc-editorial-item chapter-item-btn" type="button" data-target-page="${ch.targetPage}">
          <span class="toc-ch-roman">${ch.numberRoman}</span>
          <span class="toc-ch-body">
            <span class="toc-ch-name">${ch.title}</span>
            <span class="toc-ch-sub">${ch.description}</span>
          </span>
          <span class="toc-ch-rule"></span>
          <span class="toc-ch-folio">${pageStr}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="toc-kinfolk-layout">
        <header class="toc-header-block">
          <span class="editorial-kicker">${data.kicker}</span>
          <h2 class="toc-display-title">${data.title}</h2>
          <p class="toc-display-subtitle">${data.subtitle}</p>
        </header>

        <nav class="toc-items-stack" aria-label="Capítulos del libro">
          ${listHtml}
        </nav>
      </div>
    `;
  }

  renderPhotoPlateArchival(data) {
    return `
      <div class="plate-layout plate-archival">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="plate-stage">
          <!-- Acuarela botánica sutil en segundo plano evocando el árbol del patio escolar -->
          <svg class="plate-watercolor-whisper whisper-top-right" viewBox="0 0 140 160" fill="none" aria-hidden="true">
            <path d="M115 145 C105 108, 86 74, 48 26" stroke="#8a7968" stroke-width="1.1" opacity="0.35"/>
            <path d="M92 98 C76 92, 70 78, 84 74 C92 80, 94 90, 92 98 Z" fill="#8fa38b" fill-opacity="0.24"/>
            <path d="M78 72 C62 66, 58 52, 72 48 C80 54, 80 64, 78 72 Z" fill="#8fa38b" fill-opacity="0.22"/>
            <path d="M102 78 C114 68, 122 54, 108 50 C100 58, 100 68, 102 78 Z" fill="#c7956d" fill-opacity="0.2"/>
            <path d="M64 48 C50 44, 46 32, 58 28 C65 34, 66 42, 64 48 Z" fill="#8fa38b" fill-opacity="0.2"/>
          </svg>

          <figure class="archival-passepartout is-tall clean-photo-frame" data-full-img="${data.image}" data-caption="${data.caption}">
            <div class="photo-mount-inner">
              <span class="archival-corner ac-tl"></span>
              <span class="archival-corner ac-tr"></span>
              <span class="archival-corner ac-bl"></span>
              <span class="archival-corner ac-br"></span>
              <img src="${data.image}" alt="${data.caption}" class="archival-img img-tall" loading="eager" />
              <div class="photo-emulsion-sheen"></div>
              <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
            </div>
            <figcaption class="passepartout-caption-row">
              <span class="caption-serif">${data.caption}</span>
              <span class="caption-hand">${data.handNote}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    `;
  }

  renderPhotoPlateDiptych(data) {
    return `
      <div class="plate-layout plate-diptych">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="diptych-polaroid-stage">
          <figure class="instant-polaroid pol-a clean-photo-frame" data-full-img="${data.photoA.src}" data-caption="${data.photoA.caption}">
            <span class="washi-strip washi-warm" aria-hidden="true"></span>
            <div class="polaroid-window">
              <img src="${data.photoA.src}" alt="${data.photoA.caption}" class="archival-img" loading="lazy" />
              <div class="photo-emulsion-sheen"></div>
            </div>
            <figcaption class="polaroid-hand-caption">${data.photoA.handNote}</figcaption>
          </figure>

          <figure class="instant-polaroid pol-b clean-photo-frame" data-full-img="${data.photoB.src}" data-caption="${data.photoB.caption}">
            <span class="washi-strip washi-sage" aria-hidden="true"></span>
            <div class="polaroid-window">
              <img src="${data.photoB.src}" alt="${data.photoB.caption}" class="archival-img" loading="lazy" />
              <div class="photo-emulsion-sheen"></div>
            </div>
            <figcaption class="polaroid-hand-caption">${data.photoB.handNote}</figcaption>
          </figure>
        </div>

        <p class="plate-bottom-note">Toca cualquier fotografía para verla en pantalla completa</p>
      </div>
    `;
  }

  renderPhotoPlateEphemera(data) {
    return `
      <div class="plate-layout plate-ephemera">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="plate-stage ephemera-stage">
          <!-- Sello postal circular grabado en tinta sepia -->
          <div class="ephemera-postmark" aria-hidden="true">
            <svg viewBox="0 0 92 92" fill="none">
              <circle cx="46" cy="46" r="40" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2" opacity="0.5"/>
              <circle cx="46" cy="46" r="33" stroke="currentColor" stroke-width="0.8" opacity="0.55"/>
              <path d="M8 40 Q24 35, 40 40 T72 40" stroke="currentColor" stroke-width="0.8" opacity="0.35"/>
              <path d="M8 52 Q24 47, 40 52 T72 52" stroke="currentColor" stroke-width="0.8" opacity="0.35"/>
            </svg>
            <span class="postmark-label">${data.postmark}</span>
          </div>

          <figure class="archival-passepartout is-portrait clean-photo-frame" data-full-img="${data.image}" data-caption="${data.caption}">
            <span class="washi-strip washi-top-center" aria-hidden="true"></span>
            <div class="photo-mount-inner">
              <img src="${data.image}" alt="${data.caption}" class="archival-img img-portrait" loading="lazy" />
              <div class="photo-emulsion-sheen"></div>
              <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
            </div>
            <figcaption class="passepartout-caption-row">
              <span class="caption-serif">${data.caption}</span>
              <span class="caption-hand">${data.handNote}</span>
            </figcaption>
          </figure>

          <!-- Ruta cartográfica punteada -->
          <div class="distance-flight-bar" aria-hidden="true">
            <span class="flight-node">${data.routeFrom}</span>
            <svg class="flight-arc-svg" viewBox="0 0 180 26" fill="none">
              <path class="flight-arc-line" d="M6 20 Q90 2, 174 20" stroke="currentColor" stroke-width="1.1" stroke-dasharray="3 3.5"/>
              <circle cx="6" cy="20" r="2.5" fill="currentColor"/>
              <circle cx="174" cy="20" r="2.5" fill="currentColor"/>
              <path d="M86 11 L96 8 L91 15 L89 12 Z" fill="currentColor"/>
            </svg>
            <span class="flight-node">${data.routeTo}</span>
          </div>
        </div>
      </div>
    `;
  }

  renderPhotoPlateGallery(data) {
    return `
      <div class="plate-layout plate-gallery">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="plate-stage">
          <figure class="gallery-museum-mat clean-photo-frame" data-full-img="${data.image}" data-caption="${data.caption}">
            <div class="gallery-bevel-window">
              <img src="${data.image}" alt="${data.caption}" class="archival-img img-landscape" loading="lazy" />
              <div class="photo-emulsion-sheen"></div>
              <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
            </div>
            <figcaption class="gallery-mat-caption">
              <span class="caption-serif">${data.caption}</span>
              <span class="caption-hand">${data.handNote}</span>
            </figcaption>
          </figure>

          <!-- Detalle botánico a línea fina de rama de romero -->
          <div class="gallery-botanical-foot" aria-hidden="true">
            <svg viewBox="0 0 120 26" fill="none">
              <path d="M18 15 Q60 11, 102 15" stroke="#7d8c78" stroke-width="1"/>
              <path d="M36 14 L30 8 M44 13 L39 7 M52 13 L48 7 M60 13 L57 7 M68 13 L66 7 M76 13 L75 7 M84 14 L84 8" stroke="#7d8c78" stroke-width="1" stroke-linecap="round"/>
              <path d="M40 14 L35 20 M49 14 L45 20 M58 13 L55 19 M67 13 L65 19 M76 14 L75 20" stroke="#7d8c78" stroke-width="0.9" stroke-linecap="round" opacity="0.75"/>
            </svg>
          </div>
        </div>
      </div>
    `;
  }

  renderPhotoPlateMaple(data) {
    return `
      <div class="plate-layout plate-maple">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="plate-stage">
          <figure class="archival-passepartout is-square clean-photo-frame" data-full-img="${data.image}" data-caption="${data.caption}">
            <div class="photo-mount-inner">
              <span class="archival-corner ac-tl"></span>
              <span class="archival-corner ac-tr"></span>
              <span class="archival-corner ac-bl"></span>
              <span class="archival-corner ac-br"></span>
              <img src="${data.image}" alt="${data.caption}" class="archival-img img-square" loading="lazy" />
              <div class="photo-emulsion-sheen"></div>
              <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
            </div>

            <!-- Hoja de arce prensada en acuarela terracota como guiño sutil al norte / Canadá -->
            <div class="pressed-maple-specimen" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none">
                <path d="M32 6 L36 18 L47 14 L42 25 L54 28 L43 36 L47 44 L35 42 L32 57 L29 42 L17 44 L21 36 L10 28 L22 25 L17 14 L28 18 Z"
                      fill="#b85d43" fill-opacity="0.22" stroke="#9e4731" stroke-width="0.95" stroke-linejoin="round"/>
                <path d="M32 16 L32 57 M32 34 L20 26 M32 34 L44 26" stroke="#8c3f2b" stroke-width="0.75" opacity="0.65"/>
              </svg>
            </div>

            <figcaption class="passepartout-caption-row">
              <span class="caption-serif">${data.caption}</span>
              <span class="caption-hand">${data.handNote}</span>
            </figcaption>
          </figure>

          <div class="maple-location-pill">
            <span>${data.locationTag}</span>
          </div>
        </div>
      </div>
    `;
  }

  renderPhotoPlateReserved(data) {
    return `
      <div class="plate-layout plate-reserved">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="plate-stage">
          <div class="reserved-deboss-mount">
            <div class="reserved-empty-well">
              <span class="archival-corner ac-tl is-empty"></span>
              <span class="archival-corner ac-tr is-empty"></span>
              <span class="archival-corner ac-bl is-empty"></span>
              <span class="archival-corner ac-br is-empty"></span>

              <div class="reserved-center-emblem" aria-hidden="true">
                <svg viewBox="0 0 56 56" fill="none">
                  <rect x="8" y="14" width="40" height="28" rx="3" stroke="currentColor" stroke-width="1.1" stroke-dasharray="3 3"/>
                  <circle cx="28" cy="28" r="7" stroke="currentColor" stroke-width="1"/>
                  <path d="M21 14 L24 10 H32 L35 14" stroke="currentColor" stroke-width="1"/>
                </svg>
                <span class="reserved-plus-hint">CAPÍTULO ABIERTO</span>
              </div>
            </div>

            <p class="reserved-official-caption">«${data.reservedCaption}»</p>
          </div>

          <!-- Boleto de cine clásico grabado a línea fina -->
          <div class="cinema-ticket-stub" aria-hidden="true">
            <div class="ticket-perforation left"></div>
            <div class="ticket-inner">
              <span class="ticket-kicker">${data.ticketTop}</span>
              <span class="ticket-main">${data.ticketBottom}</span>
            </div>
            <div class="ticket-perforation right"></div>
          </div>
        </div>
      </div>
    `;
  }

  renderSoundtrackVinylQr(data) {
    const song = bookMetadata.songDetails;
    return `
      <div class="plate-layout plate-soundtrack">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="vinyl-liner-card">
          <!-- Funda de vinilo 7" y disco giratorio -->
          <div class="vinyl-assembly">
            <div class="vinyl-jacket">
              <img src="${song.coverImg}" alt="${song.displayTitle}" class="vinyl-jacket-img" />
              <div class="vinyl-jacket-grain"></div>
            </div>
            <div class="vinyl-record-disc" id="vinyl-record-disc" aria-hidden="true">
              <div class="vinyl-grooves"></div>
              <div class="vinyl-center-label">
                <span>SIDE A</span>
              </div>
            </div>
          </div>

          <!-- Controles del extracto acústico integrado -->
          <div class="liner-audio-controls">
            <div class="liner-track-meta">
              <strong class="liner-song-name">${song.displayTitle}</strong>
              <span class="liner-album-name">Álbum · <em>${song.album}</em></span>
            </div>

            <div class="liner-scrubber-row">
              <button class="btn-vinyl-play" id="btn-vinyl-play" type="button" title="Escuchar adelanto acústico">
                <span class="vinyl-play-glyph" id="vinyl-play-glyph">▶</span>
              </button>
              <div class="liner-progress-track" id="vinyl-progress-bar">
                <div class="liner-progress-fill" id="vinyl-progress-fill"></div>
              </div>
              <span class="liner-time-label" id="vinyl-time-display">0:00</span>
            </div>
          </div>

          <!-- Portal Código QR Escaneable + Enlaces Directos -->
          <div class="qr-portal-box">
            <div class="qr-vector-frame">
              ${song.qrSvg}
            </div>
            <div class="qr-portal-info">
              <p class="qr-scan-caption">${data.qrInstruction}</p>
              <div class="qr-action-links">
                <a href="${song.spotifyUrl}" target="_blank" rel="noopener noreferrer" class="editorial-stream-link is-spotify external-music-link">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.498 17.306c-.218.358-.684.472-1.042.254-2.857-1.746-6.455-2.141-10.693-1.173-.408.093-.816-.164-.909-.572-.093-.408.164-.816.572-.909 4.638-1.06 8.625-.615 11.818 1.358.358.218.472.684.254 1.042zm1.468-3.266c-.274.446-.86.589-1.306.315-3.27-2.01-8.254-2.593-12.122-1.417-.5.152-1.028-.133-1.18-.633-.152-.5.133-1.028.633-1.18 4.417-1.34 9.907-.692 13.66 1.61.446.274.589.86.315 1.305zm.126-3.41c-3.921-2.328-10.384-2.543-14.127-1.406-.602.183-1.241-.165-1.424-.767-.183-.602.165-1.241.767-1.424 4.305-1.307 11.439-1.054 15.962 1.63.541.321.716 1.024.395 1.565-.321.541-1.024.716-1.573.402z"/>
                  </svg>
                  <span>Spotify</span>
                </a>
                <a href="${song.youtubeUrl}" target="_blank" rel="noopener noreferrer" class="editorial-stream-link is-youtube external-music-link">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                  <span>YouTube</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderPastLettersCodexPlate(data) {
    const letter = pastLetters[data.letterIndex || 0];
    if (!letter) return '';
    const firstHs = letter.hotspots[0];

    const inlinePins = letter.hotspots.map((hs, idx) => `
      <button
        type="button"
        class="inline-codex-pin ${idx === 0 ? 'is-selected' : ''} ${hs.isMolecular ? 'is-mol' : ''}"
        style="left: ${hs.x}%; top: ${hs.y}%;"
        data-inline-hs="${hs.id}"
        data-letter-idx="${data.letterIndex || 0}"
        title="${hs.title}"
      >
        <span>${idx + 1}</span>
      </button>
    `).join('');

    return `
      <div class="plate-layout plate-codex-archive">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="codex-miniature-stage">
          <div class="codex-parchment-mount">
            <div class="codex-miniature-viewport">
              <img src="${letter.image}" alt="${letter.title}" class="codex-miniature-img" data-open-codex="${data.letterIndex || 0}" data-codex-mode="secrets" />
              <div class="codex-inline-pins-layer">
                ${inlinePins}
              </div>
            </div>
            <div class="codex-mount-caption-bar">
              <span class="codex-date-label">${letter.dateLabel}</span>
              <span class="codex-pin-count">${letter.hotspots.length} nodos interactivos</span>
            </div>
          </div>

          <!-- Tarjeta viva en página que muestra el secreto seleccionado al instante -->
          <div class="inline-secret-preview" id="inline-secret-preview">
            <div class="isp-head">
              <span class="isp-tag" id="isp-tag">${firstHs.tag}</span>
              <button type="button" class="isp-zoom-link" data-open-codex="${data.letterIndex || 0}" data-codex-hs="${firstHs.id}" id="isp-zoom-btn">
                Ver de cerca →
              </button>
            </div>
            <strong class="isp-title" id="isp-title">${firstHs.title}</strong>
            <p class="isp-desc" id="isp-desc">${firstHs.hiddenQuote || firstHs.description}</p>
          </div>

          <div class="codex-cta-row">
            <button type="button" class="btn-open-codex-primary" data-open-codex="${data.letterIndex || 0}" data-codex-mode="secrets">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M3 12h3m12 0h3M12 3v3m0 12v3"></path>
              </svg>
              <span>${data.ctaPrimary}</span>
            </button>
            <button type="button" class="btn-open-codex-secondary" data-open-codex="${data.letterIndex || 0}" data-codex-mode="loupe">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <span>${data.ctaLoupe}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  renderPastLettersGuide(data) {
    const letter = pastLetters[data.letterIndex || 0];
    if (!letter) return '';

    const secretsGrid = letter.hotspots.map((hs, idx) => `
      <button
        type="button"
        class="guide-secret-card ${hs.isMolecular ? 'is-featured-molecule' : ''}"
        data-open-codex="${data.letterIndex || 0}"
        data-codex-hs="${hs.id}"
      >
        <span class="gsc-num">0${idx + 1}</span>
        <span class="gsc-body">
          <strong class="gsc-title">${hs.shortLabel}</strong>
          <span class="gsc-sub">${hs.isMolecular ? '4 enlaces químicos decodificables · Toca para abrir' : hs.tag.split('·')[1]?.trim() || 'Explorar símbolo'}</span>
        </span>
        <span class="gsc-arrow">↗</span>
      </button>
    `).join('');

    return `
      <article class="prose-editorial-layout guide-archive-layout">
        <header class="prose-running-head">
          <span>${data.runningHead}</span>
        </header>

        <div class="prose-title-group is-compact">
          <span class="prose-chapter-label">${data.roman}</span>
          <h2 class="prose-chapter-heading">${data.title}</h2>
          <p class="prose-chapter-song-sub">${data.subtitle}</p>
        </div>

        <p class="guide-intro-text">${data.intro}</p>

        <div class="guide-secrets-list">
          ${secretsGrid}
        </div>
      </article>
    `;
  }

  renderChapterProse(data) {
    const paragraphsHtml = data.paragraphs.map((text, idx) => {
      const cls = idx === 0 ? 'prose-paragraph has-dropcap' : 'prose-paragraph';
      return `<p class="${cls}">${text}</p>`;
    }).join('');

    return `
      <article class="prose-editorial-layout">
        <header class="prose-running-head">
          <span>${data.runningHead}</span>
        </header>

        <div class="prose-title-group">
          <span class="prose-chapter-label">${data.roman}</span>
          <h2 class="prose-chapter-heading">${data.title}</h2>
          ${data.subtitle ? `<p class="prose-chapter-song-sub">${data.subtitle}</p>` : ''}
          <div class="prose-hairline-divider">
            <span class="divider-diamond"></span>
          </div>
        </div>

        <div class="prose-body-columns">
          ${paragraphsHtml}
        </div>

        <div class="prose-footer-vignette">
          ${data.closingSign ? `<p class="prose-closing-signature">${data.closingSign}</p>` : ''}
          ${this.renderFineLineOrnament(data.ornament)}
        </div>
      </article>
    `;
  }

  renderFineLineOrnament(kind) {
    switch (kind) {
      case 'seedling':
        return `
          <svg class="prose-ornament-svg" viewBox="0 0 80 24" fill="none" aria-hidden="true">
            <path d="M12 16 Q40 16, 68 16" stroke="currentColor" stroke-width="0.7" opacity="0.45"/>
            <path d="M40 16 L40 6" stroke="currentColor" stroke-width="0.85"/>
            <path d="M40 12 C34 10, 33 5, 39 7 Z" fill="currentColor" fill-opacity="0.35"/>
            <path d="M40 10 C46 8, 47 3, 41 5 Z" fill="currentColor" fill-opacity="0.35"/>
          </svg>
        `;
      case 'soundwave':
        return `
          <svg class="prose-ornament-svg" viewBox="0 0 90 22" fill="none" aria-hidden="true">
            <path d="M10 11 H30 M60 11 H80" stroke="currentColor" stroke-width="0.7" opacity="0.4"/>
            <path d="M35 11 L38 6 L42 16 L45 4 L48 18 L52 7 L55 11" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        `;
      case 'compass':
        return `
          <svg class="prose-ornament-svg" viewBox="0 0 80 24" fill="none" aria-hidden="true">
            <path d="M10 12 H30 M50 12 H70" stroke="currentColor" stroke-width="0.7" opacity="0.4"/>
            <circle cx="40" cy="12" r="5.5" stroke="currentColor" stroke-width="0.8"/>
            <path d="M40 5 L41.6 10.4 L47 12 L41.6 13.6 L40 19 L38.4 13.6 L33 12 L38.4 10.4 Z" fill="currentColor" fill-opacity="0.45"/>
          </svg>
        `;
      case 'maple_small':
        return `
          <svg class="prose-ornament-svg" viewBox="0 0 80 26" fill="none" aria-hidden="true">
            <path d="M12 14 H30 M50 14 H68" stroke="currentColor" stroke-width="0.7" opacity="0.4"/>
            <path d="M40 4 L42 10 L47 8 L45 13 L50 15 L44 18 L40 23 L36 18 L30 15 L35 13 L33 8 L38 10 Z" stroke="currentColor" stroke-width="0.8" fill="currentColor" fill-opacity="0.2"/>
          </svg>
        `;
      case 'quill_nib':
        return `
          <svg class="prose-ornament-svg" viewBox="0 0 80 24" fill="none" aria-hidden="true">
            <path d="M12 14 H31 M49 14 H68" stroke="currentColor" stroke-width="0.7" opacity="0.4"/>
            <path d="M40 5 L45 14 L40 20 L35 14 Z" stroke="currentColor" stroke-width="0.85"/>
            <circle cx="40" cy="13" r="1.2" fill="currentColor"/>
          </svg>
        `;
      case 'treble_note':
        return `
          <svg class="prose-ornament-svg" viewBox="0 0 80 24" fill="none" aria-hidden="true">
            <path d="M12 13 H31 M49 13 H68" stroke="currentColor" stroke-width="0.7" opacity="0.4"/>
            <ellipse cx="38" cy="16" rx="3" ry="2.2" transform="rotate(-20 38 16)" fill="currentColor" fill-opacity="0.55"/>
            <path d="M40.5 15.5 V6 C44 7, 45 10, 43 12" stroke="currentColor" stroke-width="0.95" stroke-linecap="round"/>
          </svg>
        `;
      default:
        return `
          <svg class="prose-ornament-svg" viewBox="0 0 80 22" fill="none" aria-hidden="true">
            <path d="M14 11 H34 M46 11 H66" stroke="currentColor" stroke-width="0.7" opacity="0.45"/>
            <rect x="38" y="9" width="4" height="4" transform="rotate(45 40 11)" fill="currentColor" fill-opacity="0.5"/>
          </svg>
        `;
    }
  }
}
