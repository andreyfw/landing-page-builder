// ============================================================
// Template Section: Bonuses
// ============================================================

import type { BonusesSection } from '../../../shared/types.js';

export function renderBonusesSection(section: BonusesSection | undefined): string {
  if (!section || section.visible === false) return '';

  const items = section.items || [];

  if (items.length === 0) {
    return `
      <div class="tpl-bonuses" data-section="bonuses" data-field="items">
        <h2 class="tpl-section-title" data-section="bonuses" data-field="title">${escapeHtml(section.title || 'Bonus')}</h2>
        <div class="tpl-placeholder">
          <div class="tpl-placeholder-content">
            <p class="tpl-placeholder-text">Adicionar bonus</p>
          </div>
        </div>
      </div>
    `;
  }

  const cards = items.map((item, index) => `
    <div class="tpl-bonus-card" data-section="bonuses" data-field="items" data-index="${index}">
      <div class="tpl-bonus-image-wrapper">
        ${item.image && item.image.src
          ? `<img src="${escapeAttr(item.image.src)}" alt="${escapeAttr(item.image.alt || item.name)}" class="tpl-bonus-image" />`
          : `<div class="tpl-bonus-image-placeholder"><span>&#128247;</span></div>`
        }
        ${item.badge ? `<span class="tpl-bonus-badge">${escapeHtml(item.badge)}</span>` : ''}
      </div>
      <div class="tpl-bonus-info">
        <h4 class="tpl-bonus-name">${escapeHtml(item.name || '')}</h4>
        <h3 class="tpl-bonus-title">${escapeHtml(item.title || '')}</h3>
        <p class="tpl-bonus-description">${escapeHtml(item.description || '')}</p>
        <div class="tpl-bonus-prices">
          ${item.oldPrice ? `<span class="tpl-price-old">${escapeHtml(item.oldPrice)}</span>` : ''}
          <span class="tpl-price-current">${escapeHtml(item.currentPrice || 'Gratis')}</span>
        </div>
      </div>
    </div>
  `).join('');

  return `
    <div class="tpl-bonuses" data-section="bonuses">
      <h2 class="tpl-section-title" data-section="bonuses" data-field="title">${escapeHtml(section.title || 'Bonus')}</h2>
      ${cards}
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
