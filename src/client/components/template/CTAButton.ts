// ============================================================
// Template Component: Reusable CTA Button
// ============================================================

import type { CTAConfig } from '../../../shared/types.js';

export function renderCTAButton(cta: CTAConfig, parentSection: string): string {
  if (!cta || !cta.text) return '';

  return `
    <div class="tpl-cta-wrapper" data-section="${escapeAttr(parentSection)}" data-field="cta">
      <button class="tpl-cta-button" data-action-type="${escapeAttr(cta.actionType || 'open-url')}">${escapeHtml(cta.text)}</button>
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

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
