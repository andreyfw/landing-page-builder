// ============================================================
// Property Editor: Pricing
// ============================================================

import type { PricingSection } from '../../../shared/types.js';

export function renderPricingEditor(section: PricingSection | undefined): string {
  const currency = section?.currency || 'R$';
  const offerHeadline = section?.offerHeadline || '';
  const basicOld = section?.basicPlan?.oldPrice || '';
  const basicNew = section?.basicPlan?.currentPrice || '';
  const premiumOld = section?.premiumPlan?.oldPrice || '';
  const premiumNew = section?.premiumPlan?.currentPrice || '';

  return `
    <div class="editor-field">
      <label class="editor-label">Titulo da oferta</label>
      <input type="text" class="editor-input" data-field="offerHeadline" value="${escapeAttr(offerHeadline)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Moeda</label>
      <select class="editor-input editor-select" data-field="currency">
        <option value="R$" ${currency === 'R$' ? 'selected' : ''}>R$ (Real)</option>
        <option value="\u20AC" ${currency === '\u20AC' ? 'selected' : ''}>\u20AC (Euro)</option>
        <option value="$" ${currency === '$' ? 'selected' : ''}>$ (Dolar)</option>
      </select>
    </div>
    <div class="editor-separator"></div>
    <h4 class="editor-subtitle">Plano Basico</h4>
    <div class="editor-field">
      <label class="editor-label">Preco antigo</label>
      <input type="text" class="editor-input" data-field="basicOldPrice" value="${escapeAttr(basicOld)}" placeholder="Ex: 297" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Preco atual</label>
      <input type="text" class="editor-input" data-field="basicCurrentPrice" value="${escapeAttr(basicNew)}" placeholder="Ex: 97" />
    </div>
    <div class="editor-separator"></div>
    <h4 class="editor-subtitle">Plano Premium</h4>
    <div class="editor-field">
      <label class="editor-label">Preco antigo</label>
      <input type="text" class="editor-input" data-field="premiumOldPrice" value="${escapeAttr(premiumOld)}" placeholder="Ex: 497" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Preco atual</label>
      <input type="text" class="editor-input" data-field="premiumCurrentPrice" value="${escapeAttr(premiumNew)}" placeholder="Ex: 197" />
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
