// ============================================================
// Template Section: Pricing Card (Basic / Premium)
// ============================================================

import type { PricingPlan } from '../../../shared/types.js';
import { renderCTAButton } from './CTAButton.js';

export function renderPricingCard(plan: PricingPlan | undefined, planType: 'basic' | 'premium', currency: string): string {
  if (!plan) return '';

  const isHighlighted = plan.highlighted || planType === 'premium';
  const highlightClass = isHighlighted ? 'tpl-pricing-card--highlighted' : '';

  const features = (plan.features || []).map(f => `
    <li class="tpl-pricing-feature"><span class="tpl-pricing-check">&#10004;</span> ${escapeHtml(f)}</li>
  `).join('');

  return `
    <div class="tpl-pricing-card ${highlightClass}" data-section="pricing" data-field="${planType}Plan">
      ${isHighlighted ? '<div class="tpl-pricing-badge">Mais popular</div>' : ''}
      <h3 class="tpl-pricing-plan-name">${escapeHtml(plan.name || (planType === 'basic' ? 'Plano Basico' : 'Plano Premium'))}</h3>
      <div class="tpl-pricing-prices">
        ${plan.oldPrice ? `<span class="tpl-price-old">${escapeHtml(currency)} ${escapeHtml(plan.oldPrice)}</span>` : ''}
        <span class="tpl-price-current tpl-price-large">${escapeHtml(currency)} ${escapeHtml(plan.currentPrice || '0')}</span>
      </div>
      <ul class="tpl-pricing-features">
        ${features}
      </ul>
      ${plan.cta ? renderCTAButton(plan.cta, `pricing-${planType}`) : ''}
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
