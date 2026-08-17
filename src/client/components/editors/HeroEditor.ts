// ============================================================
// Property Editor: Hero Section
// ============================================================

import type { HeroSection } from '../../../shared/types.js';

export function renderHeroEditor(hero: HeroSection | undefined): string {
  const headline = hero?.headline || '';
  const subheadline = hero?.subheadline || '';
  const badge = hero?.productBadge || '';
  const delivery = hero?.deliveryText || '';
  const ctaText = hero?.cta?.text || '';
  const alignment = hero?.alignment || 'center';

  return `
    <div class="editor-field">
      <label class="editor-label">Badge do produto</label>
      <input type="text" class="editor-input" data-field="productBadge" value="${escapeAttr(badge)}" placeholder="Ex: Mais vendido" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Titulo principal</label>
      <textarea class="editor-textarea" data-field="headline" rows="3">${escapeHtml(headline)}</textarea>
    </div>
    <div class="editor-field">
      <label class="editor-label">Subtitulo</label>
      <textarea class="editor-textarea" data-field="subheadline" rows="3">${escapeHtml(subheadline)}</textarea>
    </div>
    <div class="editor-field">
      <label class="editor-label">Texto de entrega</label>
      <input type="text" class="editor-input" data-field="deliveryText" value="${escapeAttr(delivery)}" placeholder="Ex: Entrega imediata por email" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Texto do botao</label>
      <input type="text" class="editor-input" data-field="ctaText" value="${escapeAttr(ctaText)}" placeholder="Ex: Quero agora!" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Alinhamento</label>
      <select class="editor-input editor-select" data-field="alignment">
        <option value="left" ${alignment === 'left' ? 'selected' : ''}>Esquerda</option>
        <option value="center" ${alignment === 'center' ? 'selected' : ''}>Centro</option>
        <option value="right" ${alignment === 'right' ? 'selected' : ''}>Direita</option>
      </select>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
