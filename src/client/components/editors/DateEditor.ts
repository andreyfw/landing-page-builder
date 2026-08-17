// ============================================================
// Property Editor: Date Bar (Top Offer Bar)
// ============================================================

import type { TopOfferBarConfig } from '../../../shared/types.js';

export function renderDateEditor(config: TopOfferBarConfig | undefined): string {
  const text = config?.text || '\u23F0 OFERTA DISPONIVEL APENAS HOJE';
  const dateMode = config?.dateMode || 'auto';
  const manualDate = config?.manualDate || '';

  return `
    <div class="editor-field">
      <label class="editor-label">Texto</label>
      <input type="text" class="editor-input" data-field="text" value="${escapeAttr(text)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Modo da data</label>
      <select class="editor-input editor-select" data-field="dateMode">
        <option value="auto" ${dateMode === 'auto' ? 'selected' : ''}>Automatica (data de hoje)</option>
        <option value="manual" ${dateMode === 'manual' ? 'selected' : ''}>Manual</option>
        <option value="hidden" ${dateMode === 'hidden' ? 'selected' : ''}>Oculta (barra escondida)</option>
      </select>
    </div>
    ${dateMode === 'manual' ? `
    <div class="editor-field">
      <label class="editor-label">Data manual (DD/MM/AAAA)</label>
      <input type="text" class="editor-input" data-field="manualDate" value="${escapeAttr(manualDate)}" placeholder="25/12/2024" />
    </div>
    ` : ''}
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
