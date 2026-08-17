// ============================================================
// Property Editor: CTA Button
// ============================================================

import type { CTAConfig } from '../../../shared/types.js';

export function renderCTAEditor(cta: CTAConfig | undefined): string {
  const text = cta?.text || '';
  const url = cta?.url || '';
  const actionType = cta?.actionType || 'open-url';

  return `
    <div class="editor-field">
      <label class="editor-label">Texto do botao</label>
      <input type="text" class="editor-input" data-field="ctaText" value="${escapeAttr(text)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">URL</label>
      <input type="text" class="editor-input" data-field="ctaUrl" value="${escapeAttr(url)}" placeholder="https://" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Acao do botao</label>
      <select class="editor-input editor-select" data-field="ctaActionType">
        <option value="scroll-to-section" ${actionType === 'scroll-to-section' ? 'selected' : ''}>Rolar ate secao</option>
        <option value="open-checkout" ${actionType === 'open-checkout' ? 'selected' : ''}>Abrir checkout</option>
        <option value="open-url" ${actionType === 'open-url' ? 'selected' : ''}>Abrir link</option>
        <option value="open-modal" ${actionType === 'open-modal' ? 'selected' : ''}>Abrir modal</option>
        <option value="scroll-to-offer" ${actionType === 'scroll-to-offer' ? 'selected' : ''}>Rolar ate oferta</option>
      </select>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
