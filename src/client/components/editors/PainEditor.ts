// ============================================================
// Property Editor: Pain Points
// ============================================================

import type { PainSection } from '../../../shared/types.js';

export function renderPainEditor(section: PainSection | undefined): string {
  const painHeadline = section?.painHeadline || '';
  const painSubheadline = section?.painSubheadline || '';
  const items = section?.items || [];

  const painList = items.map((item, index) => `
    <div class="editor-list-item">
      <div class="editor-list-item-header">
        <span class="editor-list-drag">&#9776;</span>
        <input type="text" class="editor-input editor-list-input flex-1" data-field="painTitle" data-index="${index}" value="${escapeAttr(item.title || '')}" placeholder="Ponto de dor" />
        <button class="btn btn-xs btn-ghost text-danger" data-action="remove-item" data-index="${index}">&#10005;</button>
      </div>
    </div>
  `).join('');

  return `
    <div class="editor-field">
      <label class="editor-label">Titulo</label>
      <input type="text" class="editor-input" data-field="painHeadline" value="${escapeAttr(painHeadline)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Subtitulo</label>
      <textarea class="editor-textarea" data-field="painSubheadline">${escapeHtml(painSubheadline)}</textarea>
    </div>
    <div class="editor-separator"></div>
    <div class="editor-field">
      <label class="editor-label">Pontos de dor</label>
      <div class="editor-list">
        ${painList || '<p class="text-muted text-xs">Nenhum ponto de dor adicionado</p>'}
      </div>
      <button class="btn btn-sm btn-ghost mt-2" data-action="add-item">+ Adicionar ponto</button>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
