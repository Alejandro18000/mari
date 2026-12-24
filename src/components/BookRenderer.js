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
      <div class="cover-antique-bg"></div>
      <div class="linen-sheen-layer"></div>

      <div class="cover-medallion-content">
        <span class="cover-edition-kicker">${bookMetadata.editionLabel}</span>

        <div class="cover-oval-medallion-slot">
          <h1 class="cover-foil-title">${bookMetadata.title}</h1>
          <div class="cover-foil-rule"></div>
          <p class="cover-foil-subtitle">${bookMetadata.subtitle}</p>
        </div>

        <div class="cover-lower-action-slot">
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
    `;
    return div;
  }

  createBackCover() {
    const div = document.createElement('div');
    div.className = 'page page-cover page-cover-back';
    div.setAttribute('data-density', 'hard');

    div.innerHTML = `
      <div class="cover-antique-bg back"></div>
      <div class="linen-sheen-layer"></div>

      <div class="cover-medallion-content back">
        <span class="colophon-route">${bookMetadata.colophonPlace}</span>

        <div class="cover-oval-medallion-slot is-back">
          <p class="colophon-dedication">«${bookMetadata.dedication}»</p>
          <div class="cover-foil-rule is-short"></div>
          <span class="monogram-letters">${bookMetadata.monogram}</span>
        </div>

        <p class="colophon-credits">${bookMetadata.colophonNote}</p>
      </div>
    `;
    return div;
  }

  createPageElement(data) {
    const page = document.createElement('div');
    const sideClass = data.side === 'verso' ? 'page-verso' : 'page-recto';
    const kaguyaClass = `kaguya-theme-${data.kaguyaTheme || 'dawn'}`;
    const parchmentClass = `parchment-${data.parchmentVariant || 'a'}`;
    const layoutClass = `layout-${data.spreadLayout || 'opening_arch'}`;
    const hasProseClass = ['chapter_prose', 'table_of_contents', 'past_letters_guide', 'colophon_closing'].includes(data.type) ? 'has-prose-content' : '';
    page.className = `page page-cotton page-parchment ${sideClass} ${parchmentClass} ${kaguyaClass} ${layoutClass} ${hasProseClass} page-num-${data.pageNumber} tpl-${data.type}`;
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
      case 'photo_plate_reunion_dual':
        bodyHtml = this.renderPhotoPlateReunionDual(data);
        break;
      case 'photo_plate_winter_closing':
        bodyHtml = this.renderPhotoPlateWinterClosing(data);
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
      case 'colophon_closing':
        bodyHtml = this.renderColophonClosing(data);
        break;
      default:
        bodyHtml = `<div class="editorial-sheet"></div>`;
    }

    const folioStr = String(data.pageNumber).padStart(2, '0');
    const kaguyaDecorHtml = this.renderKaguyaDecor(data);

    page.innerHTML = `
      <div class="cotton-paper-grain" aria-hidden="true"></div>
      <div class="kaguya-suisaiga-wash" aria-hidden="true"></div>
      <div class="kaguya-art-stage" aria-hidden="true">${kaguyaDecorHtml}</div>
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

  renderKaguyaDecor(data) {
    if (!data.kaguyaScene) return '';
    const sideCls = data.side === 'verso' ? 'is-verso-scene' : 'is-recto-scene';
    const frameCls = (data.type === 'chapter_prose' || data.type === 'table_of_contents' || data.type === 'past_letters_guide' || data.type === 'colophon_closing')
      ? 'is-prose-frame'
      : 'is-plate-frame';
    return `<img src="${data.kaguyaScene}" alt="" class="kaguya-painted-scene ${sideCls} ${frameCls}" loading="eager" />`;
  }

  renderExLibris(data) {
    return `
      <div class="ex-libris-layout">
        <span class="editorial-kicker">${data.kicker}</span>

        ${data.watercolorArt ? `
          <div class="wc-frontispiece-wrap">
            <img src="${data.watercolorArt}" alt="" class="wc-spot-art is-frontispiece" loading="eager" />
          </div>
        ` : ''}

        <div class="ex-libris-monogram-line">
          <span class="seal-top">${data.stampTop}</span>
          <strong class="seal-monogram">${bookMetadata.monogram}</strong>
          <span class="seal-bottom">${data.stampBottom}</span>
        </div>

        <figure class="ex-libris-quote-figure">
          <blockquote class="ex-libris-epigraph">
            ${data.quote}
          </blockquote>
          ${data.quoteAuthor ? `
            <figcaption class="ex-libris-citation">
              <cite class="ex-libris-author">— ${data.quoteAuthor}</cite>
              ${data.quoteMeta ? `<span class="ex-libris-award">${data.quoteMeta}</span>` : ''}
            </figcaption>
          ` : ''}
        </figure>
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

        ${data.watercolorArt ? `
          <div class="wc-toc-tailpiece">
            <img src="${data.watercolorArt}" alt="" class="wc-spot-art is-toc-quill" loading="eager" />
          </div>
        ` : ''}
      </div>
    `;
  }

  renderPhotoPlateArchival(data) {
    return `
      <div class="plate-layout plate-archival">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
        </header>

        <div class="plate-stage">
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
    const posA = data.photoA.objectPos || '50% 18%';
    const posB = data.photoB.objectPos || '50% 18%';
    return `
      <div class="plate-layout plate-diptych">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
        </header>

        <div class="diptych-polaroid-stage">
          <figure class="instant-polaroid pol-a clean-photo-frame" data-full-img="${data.photoA.src}" data-caption="${data.photoA.caption}">
            <span class="washi-strip washi-warm" aria-hidden="true"></span>
            <div class="polaroid-window">
              <img src="${data.photoA.src}" alt="${data.photoA.caption}" class="archival-img" style="object-position: ${posA};" loading="eager" />
              <div class="photo-emulsion-sheen"></div>
              <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
            </div>
            <figcaption class="polaroid-hand-caption">${data.photoA.handNote}</figcaption>
          </figure>

          <figure class="instant-polaroid pol-b clean-photo-frame" data-full-img="${data.photoB.src}" data-caption="${data.photoB.caption}">
            <span class="washi-strip washi-sage" aria-hidden="true"></span>
            <div class="polaroid-window">
              <img src="${data.photoB.src}" alt="${data.photoB.caption}" class="archival-img" style="object-position: ${posB};" loading="eager" />
              <div class="photo-emulsion-sheen"></div>
              <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
            </div>
            <figcaption class="polaroid-hand-caption">${data.photoB.handNote}</figcaption>
          </figure>
        </div>
      </div>
    `;
  }

  renderPhotoPlateEphemera(data) {
    return `
      <div class="plate-layout plate-ephemera">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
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

  renderPhotoPlateReunionDual(data) {
    return `
      <div class="plate-layout plate-reunion-dual">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
        </header>

        <div class="reunion-dual-stage">
          <figure class="archival-passepartout is-compact-dual clean-photo-frame" data-full-img="${data.photo.src}" data-caption="${data.photo.caption}">
            <span class="washi-strip washi-warm" aria-hidden="true"></span>
            <div class="photo-mount-inner">
              <img src="${data.photo.src}" alt="${data.photo.caption}" class="archival-img img-reunion-dual" style="object-position: ${data.photo.objectPos || '50% 22%'};" loading="eager" />
              <div class="photo-emulsion-sheen"></div>
              <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
            </div>
            <figcaption class="passepartout-caption-row is-compact">
              <span class="caption-serif">${data.photo.caption}</span>
              <span class="caption-hand">${data.photo.handNote}</span>
            </figcaption>
          </figure>

          <div class="reserved-photo-slot is-dual">
            <div class="reserved-empty-well is-dual">
              <span class="archival-corner ac-tl is-empty"></span>
              <span class="archival-corner ac-tr is-empty"></span>
              <span class="archival-corner ac-bl is-empty"></span>
              <span class="archival-corner ac-br is-empty"></span>

              <div class="reserved-center-emblem is-dual" aria-hidden="true">
                <svg viewBox="0 0 56 56" fill="none">
                  <rect x="8" y="14" width="40" height="28" rx="3" stroke="currentColor" stroke-width="1.15" stroke-dasharray="3 3"/>
                  <circle cx="28" cy="28" r="6.5" stroke="currentColor" stroke-width="1"/>
                  <path d="M21 14 L24 10 H32 L35 14" stroke="currentColor" stroke-width="1"/>
                </svg>
                <span class="reserved-plus-hint">${data.ticketTop} · ${data.ticketBottom}</span>
              </div>
            </div>
            <p class="reserved-official-caption is-dual">«${data.reservedCaption}»</p>
          </div>
        </div>
      </div>
    `;
  }

  renderPhotoPlateWinterClosing(data) {
    return `
      <div class="plate-layout plate-winter-closing">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
        </header>

        <div class="plate-stage winter-stage">
          <figure class="archival-passepartout is-square is-winter-frame clean-photo-frame" data-full-img="${data.image}" data-caption="${data.caption}">
            <div class="photo-mount-inner">
              <span class="archival-corner ac-tl"></span>
              <span class="archival-corner ac-tr"></span>
              <span class="archival-corner ac-bl"></span>
              <span class="archival-corner ac-br"></span>
              <img src="${data.image}" alt="${data.caption}" class="archival-img img-square" loading="eager" />
              <div class="photo-emulsion-sheen"></div>
              <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
            </div>

            ${data.winterArt ? `
              <div class="pressed-maple-specimen" aria-hidden="true">
                <img src="${data.winterArt}" alt="" class="wc-spot-art is-pressed-maple" loading="lazy" />
              </div>
            ` : ''}

            <figcaption class="passepartout-caption-row">
              <span class="caption-serif">${data.caption}</span>
              <span class="caption-hand">${data.handNote}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    `;
  }

  renderPhotoPlateGallery(data) {
    return `
      <div class="plate-layout plate-gallery">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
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
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
        </header>

        <div class="plate-stage">
          <figure class="archival-passepartout is-square clean-photo-frame" data-full-img="${data.image}" data-caption="${data.caption}">
            <div class="photo-mount-inner">
              <span class="archival-corner ac-tl"></span>
              <span class="archival-corner ac-tr"></span>
              <span class="archival-corner ac-bl"></span>
              <span class="archival-corner ac-br"></span>
              <img src="${data.image}" alt="${data.caption}" class="archival-img img-square" loading="eager" />
              <div class="photo-emulsion-sheen"></div>
              <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
            </div>

            <!-- Hoja de arce prensada en acuarela real sobre el paspartú -->
            <div class="pressed-maple-specimen" aria-hidden="true">
              ${data.mapleArt ? `<img src="${data.mapleArt}" alt="" class="wc-spot-art is-pressed-maple" loading="lazy" />` : ''}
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
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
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
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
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
    const letterIndex = data.letterIndex || 0;
    const letter = pastLetters[letterIndex];
    if (!letter) return '';

    const hasSecrets = Array.isArray(letter.hotspots) && letter.hotspots.length > 0;
    const mode = hasSecrets ? 'secrets' : 'clean';
    const aspectRatio = letter.aspectRatio || '2816 / 1536';
    const portraitClass = letter.isPortrait ? 'is-portrait-letter' : '';

    // Anillos de luz huecos (centro 100% transparente): solo cuando la carta tiene secretos
    const inlineHalos = hasSecrets ? letter.hotspots.map((hs) => `
      <button
        type="button"
        class="inline-codex-halo ${hs.isMolecular ? 'is-mol' : ''}"
        style="left: ${hs.x}%; top: ${hs.y}%;"
        data-open-codex="${letterIndex}"
        data-codex-hs="${hs.id}"
        data-inline-hs="${hs.id}"
        data-letter-idx="${letterIndex}"
        title="${hs.title}"
        aria-label="${hs.title}"
      >
        <span class="halo-ring" aria-hidden="true"></span>
      </button>
    `).join('') : '';

    return `
      <div class="plate-layout plate-codex-archive ${portraitClass}">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.plateLabel || data.chapterRoman}</span>
        </header>

        <div class="codex-miniature-stage">
          <div class="codex-parchment-mount clean-photo-frame ${portraitClass}">
            <div class="codex-miniature-viewport" ${hasSecrets ? 'id="codex-miniature-viewport"' : ''} style="aspect-ratio: ${aspectRatio};">
              <img src="${letter.image}" alt="${letter.title}" class="codex-miniature-img" data-open-codex="${letterIndex}" data-codex-mode="${mode}" />
              ${hasSecrets ? `
              <div class="codex-inline-pins-layer" id="codex-inline-pins-layer">
                ${inlineHalos}
              </div>` : ''}
              <span class="photo-magnify-pill" aria-hidden="true">Abrir</span>
            </div>
            <div class="codex-mount-caption-bar">
              <span class="codex-date-label">${letter.dateLabel}</span>
            </div>
          </div>

          <div class="codex-ink-actions">
            <button type="button" class="ink-action-link is-primary" data-open-codex="${letterIndex}" data-codex-mode="${mode}">
              <span>✦ ${data.ctaPrimary}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  renderPastLettersGuide(data) {
    const letter = pastLetters[data.letterIndex || 0];
    if (!letter) return '';

    const romans = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii'];
    const secretsLedger = letter.hotspots.map((hs, idx) => `
      <li class="ink-secret-item ${hs.isMolecular ? 'is-featured-molecule' : ''}">
        <button
          type="button"
          class="ink-secret-line"
          data-open-codex="${data.letterIndex || 0}"
          data-codex-hs="${hs.id}"
          data-spotlight-hs="${hs.id}"
          data-letter-idx="${data.letterIndex || 0}"
        >
          <span class="isl-roman">${romans[idx] || idx + 1}.</span>
          <span class="isl-title">${hs.shortLabel}</span>
          ${hs.isMolecular ? `<span class="isl-note">— 4 enlaces</span>` : ''}
        </button>
      </li>
    `).join('');

    return `
      <article class="prose-editorial-layout guide-archive-layout">
        <div class="prose-flow-wrap">
          <div class="art-wrap-left" aria-hidden="true"></div>
          <div class="art-wrap-right" aria-hidden="true"></div>

          <div class="prose-title-group is-compact">
            <h2 class="prose-chapter-heading"><span class="prose-roman-inline">${data.roman} ·</span> ${data.title}</h2>
            <div class="kaguya-charcoal-divider" aria-hidden="true">
              <svg viewBox="0 0 110 12" fill="none" preserveAspectRatio="none">
                <path d="M2 7.5 Q24 3.8, 48 6.4 T94 5.2 Q103 4.8, 108 6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" opacity="0.65"/>
                <path d="M12 9.2 Q36 7.8, 66 8.4" stroke="currentColor" stroke-width="0.65" stroke-linecap="round" opacity="0.32"/>
              </svg>
            </div>
          </div>

          <p class="prose-paragraph has-dropcap guide-intro-text">${data.intro}</p>

          <ol class="ink-secrets-list">
            ${secretsLedger}
          </ol>
        </div>
      </article>
    `;
  }

  renderChapterProse(data) {
    const isCont = Boolean(data.isContinuation);
    const paragraphsHtml = data.paragraphs.map((text, idx) => {
      const cls = (idx === 0 && !isCont)
        ? 'prose-paragraph has-dropcap'
        : `prose-paragraph${idx === 1 ? ' is-second-para' : ''}`;
      return `<p class="${cls}">${text}</p>`;
    }).join('');

    const compactClass = data.isCompactProse ? 'is-compact-prose' : '';
    const denseClass = data.isDenseLetter ? 'is-dense-letter' : '';
    const splitClass = data.isSplitLetter ? 'is-split-letter' : '';
    const denseSplitClass = data.isDenseSplit ? 'is-dense-split' : '';
    const airyClass = data.isAiryProse ? 'is-airy-prose' : '';
    const shortClass = data.isShortProse ? 'is-short-prose' : '';
    const contClass = isCont ? 'is-continuation-page' : '';

    const headerHtml = isCont
      ? `
          <div class="prose-title-group is-continuation">
            <span class="prose-cont-kicker">${data.roman} · ${data.title}</span>
            <div class="kaguya-charcoal-divider is-thin" aria-hidden="true">
              <svg viewBox="0 0 110 12" fill="none" preserveAspectRatio="none">
                <path d="M2 7 Q30 5.5, 58 6.5 T108 6" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" opacity="0.48"/>
              </svg>
            </div>
          </div>`
      : `
          <div class="prose-title-group">
            <h2 class="prose-chapter-heading"><span class="prose-roman-inline">${data.roman} ·</span> ${data.title}</h2>
            ${data.subtitle ? `<p class="prose-chapter-song-sub">${data.subtitle}</p>` : ''}
            <div class="kaguya-charcoal-divider" aria-hidden="true">
              <svg viewBox="0 0 110 12" fill="none" preserveAspectRatio="none">
                <path d="M2 7.5 Q24 3.8, 48 6.4 T94 5.2 Q103 4.8, 108 6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" opacity="0.65"/>
                <path d="M12 9.2 Q36 7.8, 66 8.4" stroke="currentColor" stroke-width="0.65" stroke-linecap="round" opacity="0.32"/>
              </svg>
            </div>
          </div>`;

    return `
      <article class="prose-editorial-layout ${compactClass} ${denseClass} ${splitClass} ${denseSplitClass} ${airyClass} ${shortClass} ${contClass}">
        <div class="prose-flow-wrap">
          <div class="art-wrap-left" aria-hidden="true"></div>
          <div class="art-wrap-right" aria-hidden="true"></div>

          ${headerHtml}

          ${paragraphsHtml}
          ${data.closingSign ? `<p class="prose-closing-signature">${data.closingSign}</p>` : ''}
          ${data.codexLetterIndex !== undefined ? `
          <div class="prose-codex-reopen">
            <button type="button" class="ink-action-link is-primary" data-open-codex="${data.codexLetterIndex}" data-codex-mode="secrets">
              <span>✦ ${data.codexCtaLabel || 'Explorar el manuscrito'}</span>
            </button>
          </div>` : ''}
        </div>
        ${data.polaroidPhoto ? `
        <figure class="instant-polaroid prose-inline-polaroid clean-photo-frame" data-full-img="${data.polaroidPhoto.src}" data-caption="${data.polaroidPhoto.caption}">
          <span class="washi-strip washi-warm" aria-hidden="true"></span>
          <div class="polaroid-window">
            <img src="${data.polaroidPhoto.src}" alt="${data.polaroidPhoto.caption}" class="archival-img" style="object-position: ${data.polaroidPhoto.objectPos || '50% 24%'};" loading="eager" />
            <div class="photo-emulsion-sheen"></div>
            <span class="photo-magnify-pill" aria-hidden="true">Ampliar</span>
          </div>
          <figcaption class="polaroid-hand-caption">${data.polaroidPhoto.handNote}</figcaption>
        </figure>` : ''}
      </article>
    `;
  }

  renderColophonClosing(data) {
    return `
      <div class="colophon-closing-layout">
        <span class="colophon-page-kicker">${data.kicker}</span>
        <strong class="colophon-page-monogram">${data.monogram}</strong>
        <div class="colophon-page-rule" aria-hidden="true"></div>
        <p class="colophon-page-dedication">${data.dedication}</p>
        <span class="colophon-page-route">${data.route}</span>
        <span class="colophon-page-year">${data.yearStamp}</span>
      </div>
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
