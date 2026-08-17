// ============================================================
// Property Editor: Guarantee
// ============================================================

import type { GuaranteeSection } from '../../../shared/types.js';

export function renderGuaranteeEditor(section: GuaranteeSection | undefined): string {
  const title = section?.title || '';
  const days = section?.days || 7;
  const description = section?.description || '';

  return `
    <div class="editor-field">
      <label class="editor-label">Titulo</label>
      <input type="text" class="editor-input" data-field="title" value="${escapeAttr(title)}" placeholder="Ex: 7 Dias de Garantia" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Dias de garantia</label>
      <input type="number" class="editor-input" data-field="days" value="${days}" min="1" max="365" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Descricao</label>
      <textarea class="editor-textarea" data-field="description" rows="4">${escapeHtml(description)}</textarea>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
