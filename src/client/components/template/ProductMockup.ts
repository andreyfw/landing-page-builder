// ============================================================
// Template Section: Product Mockup
// ============================================================

import type { ProductMockupSection } from '../../../shared/types.js';

export function renderProductMockup(section: ProductMockupSection | undefined): string {
  if (!section || section.visible === false) return '';

  const hasImage = section.image && section.image.src;

  if (hasImage) {
    return `
      <div class="tpl-product-mockup" data-section="productMockup" data-field="image">
        <img src="${escapeAttr(section.image!.src)}" alt="${escapeAttr(section.image!.alt || 'Mockup do produto')}" class="tpl-mockup-image" />
      </div>
    `;
  }

  return `
    <div class="tpl-product-mockup tpl-placeholder" data-section="productMockup" data-field="image">
      <div class="tpl-placeholder-content">
        <div class="tpl-placeholder-icon">&#128247;</div>
        <p class="tpl-placeholder-text">Adicione aqui o mockup do seu produto</p>
        <p class="tpl-placeholder-hint">Tamanho recomendado: 1080 x 1350</p>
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
