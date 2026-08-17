// ============================================================
// Template Section: Pain Points
// ============================================================

import type { PainSection } from '../../../shared/types.js';

export function renderPainSection(section: PainSection | undefined): string {
  if (!section || section.visible === false) return '';

  const headline = section.painHeadline || 'Voce se identifica?';
  const subheadline = section.painSubheadline || '';
  const items = section.items || [];

  const list = items.map((item, index) => `
    <div class="tpl-pain-item" data-section="pain" data-field="items" data-index="${index}">
      <span class="tpl-pain-icon">&#10007;</span>
      <span class="tpl-pain-text">${escapeHtml(item.title)}</span>
    </div>
  `).join('');

  return `
    <div class="tpl-pain" data-section="pain">
      <h2 class="tpl-section-title" data-section="pain" data-field="painHeadline">${escapeHtml(headline)}</h2>
      ${subheadline ? `<p class="tpl-section-subtitle" data-section="pain" data-field="painSubheadline">${escapeHtml(subheadline)}</p>` : ''}
      <div class="tpl-pain-list">
        ${list || '<p class="tpl-placeholder-text">Adicione pontos de dor</p>'}
      </div>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
