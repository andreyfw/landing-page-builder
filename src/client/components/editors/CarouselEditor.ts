// ============================================================
// Property Editor: Carousel
// ============================================================

import type { CarouselSection } from '../../../shared/types.js';

export function renderCarouselEditor(section: CarouselSection | undefined): string {
  const items = section?.items || [];
  const config = section?.config || { autoplay: true, loop: true, speed: 'normal', drag: true, lightbox: false };

  const slides = items.map((item, index) => `
    <div class="editor-list-item">
      <div class="editor-slide-preview">
        ${item.image?.src ? `<img src="${escapeAttr(item.image.src)}" alt="Slide ${index + 1}" class="editor-slide-thumb" />` : '<div class="editor-slide-placeholder">Slide ${index + 1}</div>'}
      </div>
      <button class="btn btn-xs btn-ghost text-danger" data-action="remove-item" data-index="${index}">&#10005;</button>
    </div>
  `).join('');

  return `
    <div class="editor-field">
      <label class="editor-label">Slides</label>
      <div class="editor-slides-list">
        ${slides || '<p class="text-muted text-xs">Nenhum slide adicionado</p>'}
      </div>
      <label class="btn btn-sm btn-ghost editor-file-label mt-2">
        Adicionar slide
        <input type="file" class="editor-file-input hidden" data-field="carouselSlide" accept="image/jpeg,image/png,image/webp" />
      </label>
      <p class="editor-hint">Recomendado: A4 vertical 1240 x 1754px</p>
    </div>
    <div class="editor-separator"></div>
    <h4 class="editor-subtitle">Configuracoes</h4>
    <div class="editor-field editor-toggle-row">
      <label class="editor-label">Autoplay</label>
      <input type="checkbox" class="editor-checkbox" data-field="autoplay" ${config.autoplay ? 'checked' : ''} />
    </div>
    <div class="editor-field editor-toggle-row">
      <label class="editor-label">Loop</label>
      <input type="checkbox" class="editor-checkbox" data-field="loop" ${config.loop ? 'checked' : ''} />
    </div>
    <div class="editor-field">
      <label class="editor-label">Velocidade</label>
      <select class="editor-input editor-select" data-field="speed">
        <option value="lenta" ${config.speed === 'lenta' ? 'selected' : ''}>Lenta</option>
        <option value="normal" ${config.speed === 'normal' ? 'selected' : ''}>Normal</option>
        <option value="rapida" ${config.speed === 'rapida' ? 'selected' : ''}>Rapida</option>
      </select>
    </div>
    <div class="editor-field editor-toggle-row">
      <label class="editor-label">Arrastar</label>
      <input type="checkbox" class="editor-checkbox" data-field="drag" ${config.drag ? 'checked' : ''} />
    </div>
    <div class="editor-field editor-toggle-row">
      <label class="editor-label">Lightbox</label>
      <input type="checkbox" class="editor-checkbox" data-field="lightbox" ${config.lightbox ? 'checked' : ''} />
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
