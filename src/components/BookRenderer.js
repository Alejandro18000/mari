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
    page.className = `page page-cotton page-parchment ${sideClass} ${parchmentClass} ${kaguyaClass} ${layoutClass} page-num-${data.pageNumber} tpl-${data.type}`;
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
    const layout = data.spreadLayout || 'opening_arch';
    const isVerso = data.side === 'verso';
    const fid = `wcBlur_${data.pageNumber}`;
    const blurDefs = `<defs><filter id="${fid}" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="16"/></filter></defs>`;

    switch (layout) {
      case 'opening_arch':
        return isVerso
          ? `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="95" cy="90" rx="125" ry="82" fill="#e5a795" fill-opacity="0.28"/>
                <ellipse cx="385" cy="545" rx="105" ry="78" fill="#e2be7d" fill-opacity="0.24"/>
              </g>
              <path d="M-8 148 Q58 102, 132 76 Q178 60, 224 44" stroke="#533d2e" stroke-width="1.6" stroke-linecap="round" opacity="0.44"/>
              <path d="M62 106 Q78 66, 108 38 M124 78 Q154 96, 186 92" stroke="#533d2e" stroke-width="1.05" stroke-linecap="round" opacity="0.34"/>
              <path d="M104 42 C96 28, 114 20, 120 36 C132 28, 138 46, 120 48 C118 58, 102 52, 104 42 Z" fill="#df9b94" fill-opacity="0.42"/>
              <path d="M182 90 C176 80, 192 74, 194 86 C204 82, 206 96, 194 96 Z" fill="#df9b94" fill-opacity="0.36"/>
              <path d="M352 544 C344 536, 358 528, 362 540 M392 508 C386 502, 396 495, 400 505" stroke="#8d5646" stroke-width="1" stroke-linecap="round" opacity="0.34"/>
            </svg>`
          : `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="385" cy="96" rx="120" ry="80" fill="#dfb388" fill-opacity="0.26"/>
                <ellipse cx="75" cy="540" rx="105" ry="82" fill="#a8b89d" fill-opacity="0.22"/>
              </g>
              <path d="M468 122 Q396 92, 326 62 Q284 44, 248 28" stroke="#533d2e" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
              <path d="M362 78 Q336 106, 304 102 M310 56 Q296 26, 266 18" stroke="#533d2e" stroke-width="1" stroke-linecap="round" opacity="0.32"/>
              <path d="M296 100 C286 92, 298 80, 308 92 C318 88, 320 102, 306 104 Z" fill="#e2a59a" fill-opacity="0.38"/>
              <path d="M36 588 Q106 566, 178 584" stroke="#6f4e37" stroke-width="0.9" stroke-dasharray="3 4" opacity="0.32"/>
            </svg>`;

      case 'courtyard_asymmetric':
        return isVerso
          ? `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="76" cy="92" rx="125" ry="85" fill="#9fb28f" fill-opacity="0.32"/>
                <ellipse cx="388" cy="548" rx="120" ry="84" fill="#d9a679" fill-opacity="0.28"/>
              </g>
              <path d="M-6 96 Q54 78, 118 46 M28 74 Q42 118, 72 138" stroke="#4f4335" stroke-width="1.4" stroke-linecap="round" opacity="0.38"/>
              <ellipse cx="64" cy="48" rx="13" ry="6" transform="rotate(-24 64 48)" fill="#8fa87e" fill-opacity="0.4"/>
              <ellipse cx="106" cy="38" rx="11" ry="5" transform="rotate(14 106 38)" fill="#8fa87e" fill-opacity="0.35"/>
              <ellipse cx="74" cy="134" rx="12" ry="5.5" transform="rotate(28 74 134)" fill="#c98e5b" fill-opacity="0.36"/>
              <path d="M352 578 Q396 544, 444 516" stroke="#5b4636" stroke-width="1.05" stroke-linecap="round" opacity="0.34"/>
              <ellipse cx="382" cy="552" rx="10" ry="4.5" transform="rotate(-18 382 552)" fill="#8fa87e" fill-opacity="0.34"/>
            </svg>`
          : `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="395" cy="96" rx="120" ry="78" fill="#9fb28f" fill-opacity="0.28"/>
                <ellipse cx="80" cy="552" rx="120" ry="84" fill="#d9b27c" fill-opacity="0.26"/>
              </g>
              <path d="M466 86 Q408 70, 344 96 M402 78 Q386 42, 356 26" stroke="#4f4335" stroke-width="1.35" stroke-linecap="round" opacity="0.38"/>
              <ellipse cx="352" cy="92" rx="11" ry="5" transform="rotate(16 352 92)" fill="#8fa87e" fill-opacity="0.38"/>
              <ellipse cx="358" cy="28" rx="10" ry="4.5" transform="rotate(-28 358 28)" fill="#8fa87e" fill-opacity="0.34"/>
              <path d="M412 248 Q426 268, 416 292" stroke="#7c6854" stroke-width="0.85" stroke-dasharray="2.5 3.5" opacity="0.34"/>
              <ellipse cx="418" cy="296" rx="8" ry="4" transform="rotate(35 418 296)" fill="#c98e5b" fill-opacity="0.36"/>
            </svg>`;

      case 'recess_stepped':
        return isVerso
          ? `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="70" cy="542" rx="128" ry="86" fill="#e0a477" fill-opacity="0.3"/>
                <ellipse cx="378" cy="112" rx="112" ry="76" fill="#e6c37c" fill-opacity="0.28"/>
                <circle cx="96" cy="512" r="24" fill="#eec786" fill-opacity="0.35"/>
                <circle cx="386" cy="110" r="20" fill="#e8aa82" fill-opacity="0.3"/>
              </g>
              <path d="M18 574 Q74 532, 134 552 T248 564" stroke="#6c4532" stroke-width="1.15" stroke-linecap="round" opacity="0.32"/>
              <path d="M360 554 Q404 544, 448 568" stroke="#6c4532" stroke-width="0.95" stroke-dasharray="3 4" opacity="0.28"/>
            </svg>`
          : `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="390" cy="108" rx="120" ry="82" fill="#e6c37c" fill-opacity="0.3"/>
                <ellipse cx="72" cy="548" rx="115" ry="80" fill="#dfa07a" fill-opacity="0.26"/>
              </g>
              <path d="M376 112 C370 96, 388 86, 382 70 M394 114 C388 98, 404 90, 400 76" stroke="#7d533d" stroke-width="1.1" stroke-linecap="round" opacity="0.34"/>
              <path d="M364 118 H406 Q408 144, 385 146 Q362 144, 364 118 Z" stroke="#5b3b2b" stroke-width="1.2" fill="#e5b988" fill-opacity="0.24" opacity="0.46"/>
              <path d="M406 123 C416 123, 416 137, 405 137" stroke="#5b3b2b" stroke-width="1.15" opacity="0.42"/>
              <ellipse cx="420" cy="312" rx="7" ry="3.5" transform="rotate(-30 420 312)" fill="#df9b94" fill-opacity="0.36"/>
              <ellipse cx="408" cy="338" rx="6" ry="3" transform="rotate(22 408 338)" fill="#e2b46e" fill-opacity="0.36"/>
            </svg>`;

      case 'sky_horizon':
        return isVerso
          ? `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="215" cy="96" rx="175" ry="64" fill="#92b4cb" fill-opacity="0.28"/>
                <ellipse cx="365" cy="560" rx="125" ry="70" fill="#d9c09d" fill-opacity="0.26"/>
              </g>
              <path d="M32 104 Q76 82, 118 98 Q154 78, 198 96 Q234 90, 260 106" stroke="#587082" stroke-width="1.05" stroke-linecap="round" opacity="0.32"/>
              <path d="M342 544 L388 532 L364 558 L360 546 Z" stroke="#4d3d32" stroke-width="1.2" fill="#e9dfd0" fill-opacity="0.58" opacity="0.56"/>
              <path d="M276 576 Q312 562, 340 548" stroke="#6c5848" stroke-width="0.95" stroke-dasharray="3 3.5" opacity="0.4"/>
            </svg>`
          : `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="265" cy="94" rx="165" ry="66" fill="#92b4cb" fill-opacity="0.28"/>
                <ellipse cx="86" cy="552" rx="120" ry="74" fill="#dec49c" fill-opacity="0.26"/>
              </g>
              <path d="M240 100 Q282 80, 326 96 Q364 78, 412 96" stroke="#587082" stroke-width="1.05" stroke-linecap="round" opacity="0.34"/>
              <path d="M352 496 L402 480 L376 510 L371 497 Z" stroke="#4d3d32" stroke-width="1.2" fill="#efe4d2" fill-opacity="0.6" opacity="0.58"/>
              <path d="M26 544 Q188 552, 348 500" stroke="#6c5848" stroke-width="0.9" stroke-dasharray="3.5 4" opacity="0.34"/>
            </svg>`;

      case 'reunion_trail':
        return isVerso
          ? `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="78" cy="100" rx="124" ry="76" fill="#dda5a2" fill-opacity="0.3"/>
                <ellipse cx="386" cy="548" rx="120" ry="78" fill="#c9a57d" fill-opacity="0.28"/>
              </g>
              <path d="M-8 120 Q48 92, 108 62" stroke="#5a3f34" stroke-width="1.4" stroke-linecap="round" opacity="0.38"/>
              <circle cx="84" cy="64" r="7.5" fill="#e2a6a3" fill-opacity="0.36"/>
              <circle cx="52" cy="86" r="9.5" fill="#e2a6a3" fill-opacity="0.32"/>
              <circle cx="110" cy="50" r="6" fill="#e2a6a3" fill-opacity="0.34"/>
            </svg>`
          : `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="382" cy="102" rx="124" ry="76" fill="#dda5a2" fill-opacity="0.3"/>
                <ellipse cx="86" cy="548" rx="120" ry="76" fill="#d5b389" fill-opacity="0.26"/>
              </g>
              <path d="M468 112 Q408 82, 342 52" stroke="#5a3f34" stroke-width="1.4" stroke-linecap="round" opacity="0.38"/>
              <circle cx="354" cy="58" r="7.5" fill="#e2a6a3" fill-opacity="0.36"/>
              <circle cx="384" cy="76" r="9.5" fill="#e2a6a3" fill-opacity="0.32"/>
              <circle cx="328" cy="48" r="5.5" fill="#e2a6a3" fill-opacity="0.32"/>
              <path d="M24 584 Q78 548, 128 574" stroke="#6f4e37" stroke-width="0.95" stroke-dasharray="3 3.5" opacity="0.34"/>
            </svg>`;

      case 'alchemical_codex':
        return isVerso
          ? `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="82" cy="96" rx="115" ry="76" fill="#8fa2be" fill-opacity="0.24"/>
                <ellipse cx="386" cy="548" rx="115" ry="76" fill="#cfa96b" fill-opacity="0.24"/>
              </g>
              <circle cx="48" cy="84" r="15" stroke="#6d573d" stroke-width="0.85" stroke-dasharray="2.5 3" opacity="0.34"/>
              <path d="M48 65 V103 M29 84 H67" stroke="#6d573d" stroke-width="0.65" opacity="0.3"/>
            </svg>`
          : `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="386" cy="92" rx="115" ry="72" fill="#cfa96b" fill-opacity="0.24"/>
                <ellipse cx="76" cy="548" rx="115" ry="74" fill="#8fa2be" fill-opacity="0.22"/>
              </g>
              <path d="M398 52 L401 60 L409 63 L401 66 L398 74 L395 66 L387 63 L395 60 Z" fill="#a87c3c" fill-opacity="0.36"/>
              <circle cx="372" cy="82" r="2.2" fill="#6b543b" opacity="0.34"/>
              <circle cx="416" cy="90" r="2.2" fill="#6b543b" opacity="0.34"/>
              <path d="M372 82 L398 63 L416 90" stroke="#6b543b" stroke-width="0.7" opacity="0.28"/>
            </svg>`;

      case 'autumn_evermore':
        return isVerso
          ? `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="74" cy="96" rx="120" ry="80" fill="#cf8456" fill-opacity="0.28"/>
                <ellipse cx="384" cy="552" rx="120" ry="78" fill="#dfb168" fill-opacity="0.28"/>
              </g>
              <path d="M24 548 Q84 522, 148 544" stroke="#6b442e" stroke-width="1" stroke-dasharray="2 3" opacity="0.3"/>
              <ellipse cx="42" cy="110" rx="10" ry="5.5" transform="rotate(-20 42 110)" fill="#c9794c" fill-opacity="0.36"/>
              <ellipse cx="70" cy="76" rx="9" ry="4.5" transform="rotate(24 70 76)" fill="#d6a056" fill-opacity="0.34"/>
            </svg>`
          : `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="386" cy="98" rx="126" ry="80" fill="#cf8456" fill-opacity="0.28"/>
                <ellipse cx="76" cy="552" rx="120" ry="80" fill="#dfb168" fill-opacity="0.28"/>
              </g>
              <path d="M310 530 Q368 514, 434 536 M314 538 Q372 522, 438 544 M318 546 Q376 530, 442 552 M322 554 Q380 538, 446 560" stroke="#624634" stroke-width="0.7" opacity="0.34"/>
              <ellipse cx="352" cy="544" rx="4.2" ry="2.8" transform="rotate(-20 352 544)" fill="#4d3426" fill-opacity="0.46"/>
              <path d="M356 543 V518 L376 514 V538" stroke="#4d3426" stroke-width="1.1" opacity="0.46"/>
              <ellipse cx="372" cy="539" rx="4.2" ry="2.8" transform="rotate(-20 372 539)" fill="#4d3426" fill-opacity="0.46"/>
              <ellipse cx="420" cy="296" rx="9" ry="4.5" transform="rotate(30 420 296)" fill="#c9794c" fill-opacity="0.34"/>
              <ellipse cx="404" cy="340" rx="7.5" ry="3.8" transform="rotate(-18 404 340)" fill="#d6a056" fill-opacity="0.34"/>
            </svg>`;

      case 'winter_starlight':
      default:
        return isVerso
          ? `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="78" cy="100" rx="126" ry="78" fill="#89a594" fill-opacity="0.28"/>
                <ellipse cx="384" cy="548" rx="120" ry="78" fill="#dfc07b" fill-opacity="0.28"/>
              </g>
              <path d="M12 128 Q56 96, 108 66" stroke="#4c6152" stroke-width="1.1" stroke-linecap="round" opacity="0.32"/>
              <path d="M56 94 Q42 78, 36 62 M78 82 Q66 64, 64 50 M92 74 Q88 58, 92 44" stroke="#4c6152" stroke-width="0.85" stroke-linecap="round" opacity="0.3"/>
              <circle cx="48" cy="126" r="2.2" fill="#c79e54" fill-opacity="0.48"/>
              <circle cx="96" cy="102" r="2.6" fill="#c79e54" fill-opacity="0.42"/>
            </svg>`
          : `<svg class="kaguya-scene-svg" viewBox="0 0 460 640" fill="none">${blurDefs}
              <g filter="url(#${fid})">
                <ellipse cx="384" cy="96" rx="124" ry="78" fill="#89a594" fill-opacity="0.28"/>
                <ellipse cx="82" cy="548" rx="126" ry="80" fill="#dfc07b" fill-opacity="0.3"/>
              </g>
              <path d="M448 118 Q402 88, 354 58" stroke="#4c6152" stroke-width="1.1" stroke-linecap="round" opacity="0.32"/>
              <path d="M402 86 Q418 70, 424 54 M380 74 Q392 56, 396 42" stroke="#4c6152" stroke-width="0.85" stroke-linecap="round" opacity="0.3"/>
              <path d="M126 538 Q138 524, 152 532 Q166 518, 178 530" stroke="#4f3b2c" stroke-width="1.25" stroke-linecap="round" opacity="0.45"/>
              <path d="M150 532 Q178 514, 210 500" stroke="#b6893e" stroke-width="0.95" stroke-dasharray="2.5 3.5" opacity="0.4"/>
              <path d="M358 556 L361 564 L369 567 L361 570 L358 578 L355 570 L347 567 L355 564 Z" fill="#c79e54" fill-opacity="0.4"/>
              <circle cx="388" cy="534" r="2.4" fill="#c79e54" fill-opacity="0.42"/>
            </svg>`;
    }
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

  renderPhotoPlateReunionDual(data) {
    return `
      <div class="plate-layout plate-reunion-dual">
        <header class="plate-top-meta">
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="reunion-dual-stage">
          <figure class="archival-passepartout is-compact-dual clean-photo-frame" data-full-img="${data.photo.src}" data-caption="${data.photo.caption}">
            <span class="washi-strip washi-warm" aria-hidden="true"></span>
            <div class="photo-mount-inner">
              <img src="${data.photo.src}" alt="${data.photo.caption}" class="archival-img img-reunion-dual" loading="lazy" />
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
          <span class="plate-ch-tag">${data.chapterRoman}</span>
          <span class="plate-archive-id">${data.archiveCode}</span>
        </header>

        <div class="plate-stage winter-stage">
          <!-- Detalle invernal sutil estilo sumi-e / suisaiga en esquina -->
          <svg class="plate-watercolor-whisper whisper-winter-stars" viewBox="0 0 130 130" fill="none" aria-hidden="true">
            <path d="M98 16 L101 25 L110 28 L101 31 L98 40 L95 31 L86 28 L95 25 Z" fill="#c99e5c" fill-opacity="0.34"/>
            <path d="M62 24 L64 30 L70 32 L64 34 L62 40 L60 34 L54 32 L60 30 Z" fill="#c99e5c" fill-opacity="0.24"/>
            <path d="M112 58 Q96 76, 86 106" stroke="#6f806d" stroke-width="1.1" stroke-linecap="round" opacity="0.32"/>
            <path d="M96 78 L86 73 M92 88 L81 84 M102 68 L112 64" stroke="#6f806d" stroke-width="0.95" stroke-linecap="round" opacity="0.32"/>
          </svg>

          <figure class="archival-passepartout is-square is-winter-frame clean-photo-frame" data-full-img="${data.image}" data-caption="${data.caption}">
            <div class="photo-mount-inner">
              <span class="archival-corner ac-tl"></span>
              <span class="archival-corner ac-tr"></span>
              <span class="archival-corner ac-bl"></span>
              <span class="archival-corner ac-br"></span>
              <img src="${data.image}" alt="${data.caption}" class="archival-img img-square" loading="lazy" />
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

    // Anillos de luz huecos (centro 100% transparente): nunca tapan los trazos originales
    const inlineHalos = letter.hotspots.map((hs) => `
      <button
        type="button"
        class="inline-codex-halo ${hs.isMolecular ? 'is-mol' : ''}"
        style="left: ${hs.x}%; top: ${hs.y}%;"
        data-inline-hs="${hs.id}"
        data-letter-idx="${data.letterIndex || 0}"
        title="${hs.title}"
        aria-label="${hs.title}"
      >
        <span class="halo-ring" aria-hidden="true"></span>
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
            <div class="codex-miniature-viewport" id="codex-miniature-viewport">
              <img src="${letter.image}" alt="${letter.title}" class="codex-miniature-img" data-open-codex="${data.letterIndex || 0}" data-codex-mode="secrets" />
              <div class="codex-inline-pins-layer" id="codex-inline-pins-layer">
                ${inlineHalos}
              </div>
            </div>
            <div class="codex-mount-caption-bar">
              <span class="codex-date-label">${letter.dateLabel}</span>
              <button type="button" class="codex-toggle-hints-btn" id="btn-toggle-inline-hints" aria-pressed="false">
                <span class="hints-glyph" aria-hidden="true">✦</span>
                <span class="hints-text">Mostrar guías</span>
              </button>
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
        data-spotlight-hs="${hs.id}"
        data-letter-idx="${data.letterIndex || 0}"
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

    const compactClass = data.isCompactProse ? 'is-compact-prose' : '';

    return `
      <article class="prose-editorial-layout ${compactClass}">
        <header class="prose-running-head">
          <span>${data.runningHead}</span>
        </header>

        <div class="prose-title-group">
          <span class="prose-chapter-label">${data.roman}</span>
          <h2 class="prose-chapter-heading">${data.title}</h2>
          ${data.subtitle ? `<p class="prose-chapter-song-sub">${data.subtitle}</p>` : ''}
          <div class="kaguya-charcoal-divider" aria-hidden="true">
            <svg viewBox="0 0 110 12" fill="none" preserveAspectRatio="none">
              <path d="M2 7.5 Q24 3.8, 48 6.4 T94 5.2 Q103 4.8, 108 6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" opacity="0.65"/>
              <path d="M12 9.2 Q36 7.8, 66 8.4" stroke="currentColor" stroke-width="0.65" stroke-linecap="round" opacity="0.32"/>
            </svg>
          </div>
        </div>

        <div class="prose-body-columns">
          ${paragraphsHtml}
        </div>

        <div class="prose-footer-vignette ${data.artPlacement === 'fore_edge' ? 'is-fore-edge' : 'is-cul-de-lampe'}">
          ${data.closingSign ? `<p class="prose-closing-signature">${data.closingSign}</p>` : ''}
          ${data.watercolorArt
            ? `<img src="${data.watercolorArt}" alt="" class="wc-spot-art ${data.artPlacement === 'fore_edge' ? 'is-fore-edge-art' : 'is-tailpiece-art'}" loading="lazy" />`
            : this.renderFineLineOrnament(data.ornament)}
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
