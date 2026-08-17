// ============================================================
// Property Editor: Steps
// ============================================================

import type { StepsSection } from '../../../shared/types.js';

export function renderStepsEditor(section: StepsSection | undefined): string {
  const items = section?.items || [];

  const list = items.map((item, index) => `
    <div class="editor-list-item">
      <div class="editor-list-item-header">
        <span class="editor-list-number">${String(index + 1).padStart(2, '0')}</span>
        <button class="btn btn-xs btn-ghost text-danger" data-action="remove-item" data-index="${index}">&#10005;</button>
      </div>
      <div class="editor-list-item-fields">
        <input type="text" class="editor-input editor-list-input" data-field="stepTitle" data-index="${index}" value="${escapeAttr(item.title || '')}" placeholder="Titulo da etapa" />
        <textarea class="editor-textarea editor-list-textarea" data-field="stepDescription" data-index="${index}" placeholder="Descricao">${escapeHtml(item.description || '')}</textarea>
      </div>
    </div>
  `).join('');

  return `
    <div class="editor-field">
      <label class="editor-label">Etapas</label>
      <div class="editor-list">
        ${list || '<p class="text-muted text-xs">Nenhuma etapa adicionada</p>'}
      </div>
      <button class="btn btn-sm btn-ghost mt-2" data-action="add-item">+ Adicionar etapa</button>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
