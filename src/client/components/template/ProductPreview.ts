// ============================================================
// Template Section: Product Preview (Apresentacao)
// ============================================================

import type { ProductPreviewSection } from '../../../shared/types.js';

export function renderProductPreview(section: ProductPreviewSection | undefined): string {
  if (!section || section.visible === false) return '';

  const headline = section.previewHeadline || 'Titulo da apresentacao';
  const subheadline = section.previewSubheadline || 'Subtitulo da apresentacao';

  return `
    <div class="tpl-product-preview" data-section="productPreview">
      <h2 class="tpl-preview-headline" data-section="productPreview" data-field="previewHeadline">${escapeHtml(headline)}</h2>
      <p class="tpl-preview-subheadline" data-section="productPreview" data-field="previewSubheadline">${escapeHtml(subheadline)}</p>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
