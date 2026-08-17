// ============================================================
// Template Section: Top Offer Bar (date bar)
// ============================================================

import type { TopOfferBarConfig } from '../../../shared/types.js';

function formatDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const aaaa = String(date.getFullYear());
  return `${dd}/${mm}/${aaaa}`;
}

export function renderTopOfferBar(config: TopOfferBarConfig | undefined): string {
  if (!config || !config.visible || config.dateMode === 'hidden') {
    return '';
  }

  let dateStr: string;
  if (config.dateMode === 'manual' && config.manualDate) {
    dateStr = config.manualDate;
  } else {
    dateStr = formatDate(new Date());
  }

  const text = config.text || '\u23F0 OFERTA DISPONIVEL APENAS HOJE';

  return `
    <div class="tpl-top-offer-bar" data-section="topOfferBar" data-field="text">
      <span class="tpl-top-offer-text">${escapeHtml(text)}, ${dateStr}</span>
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
