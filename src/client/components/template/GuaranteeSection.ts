// ============================================================
// Template Section: Guarantee
// ============================================================

import type { GuaranteeSection } from '../../../shared/types.js';

export function renderGuaranteeSection(section: GuaranteeSection | undefined): string {
  if (!section || section.visible === false) return '';

  const title = section.title || `${section.days || 7} Dias de Garantia`;
  const description = section.description || '';
  const days = section.days || 7;

  return `
    <div class="tpl-guarantee" data-section="guarantee">
      <div class="tpl-guarantee-icon" data-section="guarantee" data-field="icon">&#128737;</div>
      <h2 class="tpl-guarantee-title" data-section="guarantee" data-field="title">${escapeHtml(title)}</h2>
      <p class="tpl-guarantee-days" data-section="guarantee" data-field="days">${days} dias de garantia incondicional</p>
      <p class="tpl-guarantee-desc" data-section="guarantee" data-field="description">${escapeHtml(description)}</p>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
