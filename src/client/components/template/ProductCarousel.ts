// ============================================================
// Template Section: Product Carousel
// ============================================================

import type { CarouselSection } from '../../../shared/types.js';

export function renderProductCarousel(section: CarouselSection | undefined): string {
  if (!section || section.visible === false) return '';

  const items = section.items || [];

  if (items.length === 0) {
    return `
      <div class="tpl-carousel" data-section="carousel" data-field="items">
        <div class="tpl-placeholder">
          <div class="tpl-placeholder-content">
            <div class="tpl-placeholder-icon">&#128444;</div>
            <p class="tpl-placeholder-text">Adicione imagens ao carrossel</p>
            <p class="tpl-placeholder-hint">Tamanho recomendado: 1240 x 1754 (A4 vertical)</p>
          </div>
        </div>
      </div>
    `;
  }

  const slides = items.map((item, index) => `
    <div class="tpl-carousel-slide ${index === 0 ? 'active' : ''}" data-slide="${index}">
      <img src="${escapeAttr(item.image.src)}" alt="${escapeAttr(item.image.alt || `Slide ${index + 1}`)}" class="tpl-carousel-img" />
    </div>
  `).join('');

  const indicators = items.map((_, index) => `
    <span class="tpl-carousel-dot ${index === 0 ? 'active' : ''}" data-slide="${index}"></span>
  `).join('');

  return `
    <div class="tpl-carousel" data-section="carousel" data-field="items">
      <div class="tpl-carousel-track">
        ${slides}
      </div>
      <div class="tpl-carousel-controls">
        <button class="tpl-carousel-prev" aria-label="Anterior">&lsaquo;</button>
        <button class="tpl-carousel-next" aria-label="Proximo">&rsaquo;</button>
      </div>
      <div class="tpl-carousel-indicators">
        ${indicators}
      </div>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
