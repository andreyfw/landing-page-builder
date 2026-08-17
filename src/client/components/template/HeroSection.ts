// ============================================================
// Template Section: Hero
// ============================================================

import type { HeroSection } from '../../../shared/types.js';
import { renderCTAButton } from './CTAButton.js';

export function renderHeroSection(hero: HeroSection | undefined): string {
  if (!hero) return '';

  const badge = hero.productBadge || '';
  const headline = hero.headline || 'Seu titulo principal aqui';
  const subheadline = hero.subheadline || 'Sua descricao secundaria';
  const deliveryText = hero.deliveryText || '';
  const alignment = hero.alignment || 'center';

  return `
    <div class="tpl-hero-section" data-section="hero" style="text-align: ${alignment};">
      ${badge ? `<div class="tpl-hero-badge" data-section="hero" data-field="productBadge">${escapeHtml(badge)}</div>` : ''}
      <h1 class="tpl-hero-headline" data-section="hero" data-field="headline">${escapeHtml(headline)}</h1>
      <p class="tpl-hero-subheadline" data-section="hero" data-field="subheadline">${escapeHtml(subheadline)}</p>
      ${deliveryText ? `<p class="tpl-hero-delivery" data-section="hero" data-field="deliveryText">${escapeHtml(deliveryText)}</p>` : ''}
      ${hero.cta ? renderCTAButton(hero.cta, 'hero') : ''}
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
