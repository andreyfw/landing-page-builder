// ============================================================
// Template Section: Upgrade Modal
// ============================================================

import type { UpgradeModalSection } from '../../../shared/types.js';

export function renderUpgradeModal(section: UpgradeModalSection | undefined): string {
  if (!section || !section.enabled || section.visible === false) return '';

  const title = section.title || 'Oferta Especial';
  const subheadline = section.subheadline || '';
  const benefits = section.benefits || [];

  const benefitList = benefits.map(b => `
    <li class="tpl-modal-benefit"><span>&#10004;</span> ${escapeHtml(b)}</li>
  `).join('');

  return `
    <div class="tpl-upgrade-modal" data-section="upgradeModal" style="display:none;">
      <div class="tpl-modal-backdrop"></div>
      <div class="tpl-modal-content">
        ${section.image && section.image.src ? `<img src="${escapeAttr(section.image.src)}" alt="" class="tpl-modal-image" />` : ''}
        <h2 class="tpl-modal-title" data-section="upgradeModal" data-field="title">${escapeHtml(title)}</h2>
        ${subheadline ? `<p class="tpl-modal-subtitle" data-section="upgradeModal" data-field="subheadline">${escapeHtml(subheadline)}</p>` : ''}
        ${section.planName ? `<p class="tpl-modal-plan">${escapeHtml(section.planName)}</p>` : ''}
        <div class="tpl-modal-prices">
          ${section.oldPrice ? `<span class="tpl-price-old">${escapeHtml(section.oldPrice)}</span>` : ''}
          <span class="tpl-price-current">${escapeHtml(section.currentPrice || '')}</span>
        </div>
        ${benefitList ? `<ul class="tpl-modal-benefits">${benefitList}</ul>` : ''}
        ${section.cta ? `<button class="tpl-cta-button">${escapeHtml(section.cta.text)}</button>` : ''}
        <a href="#" class="tpl-modal-refuse">${escapeHtml(section.refuseLinkText || 'Nao, obrigado')}</a>
      </div>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
