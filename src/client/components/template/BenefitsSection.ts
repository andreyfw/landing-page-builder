// ============================================================
// Template Section: Benefits
// ============================================================

import type { BenefitsSection } from '../../../shared/types.js';

export function renderBenefitsSection(section: BenefitsSection | undefined): string {
  if (!section || section.visible === false) return '';

  const items = section.items || [];
  const headline = section.headline || 'Beneficios';

  const list = items.map((item, index) => `
    <div class="tpl-benefit-item" data-section="benefits" data-field="items" data-index="${index}">
      <span class="tpl-benefit-icon">&#10004;</span>
      <div class="tpl-benefit-text">
        <strong>${escapeHtml(item.title)}</strong>
        ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
      </div>
    </div>
  `).join('');

  return `
    <div class="tpl-benefits" data-section="benefits">
      <h2 class="tpl-section-title" data-section="benefits" data-field="headline">${escapeHtml(headline)}</h2>
      <div class="tpl-benefits-list">
        ${list || '<p class="tpl-placeholder-text">Adicione beneficios</p>'}
      </div>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
