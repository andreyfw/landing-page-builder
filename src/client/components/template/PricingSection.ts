// ============================================================
// Template Section: Pricing Section (offer headline)
// ============================================================

import type { PricingSection } from '../../../shared/types.js';

export function renderPricingSection(section: PricingSection | undefined): string {
  if (!section || section.visible === false) return '';

  const headline = section.offerHeadline || 'Escolha seu plano';

  return `
    <div class="tpl-pricing-intro" data-section="pricing" data-field="offerHeadline">
      <h2 class="tpl-pricing-headline">${escapeHtml(headline)}</h2>
      ${section.subtitle ? `<p class="tpl-pricing-subtitle">${escapeHtml(section.subtitle)}</p>` : ''}
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
