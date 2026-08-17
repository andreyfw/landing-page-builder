// ============================================================
// Property Editor: FAQ
// ============================================================

import type { FaqSection } from '../../../shared/types.js';

export function renderFAQEditor(section: FaqSection | undefined): string {
  const items = section?.items || [];

  const list = items.map((item, index) => `
    <div class="editor-list-item">
      <div class="editor-list-item-header">
        <span class="editor-list-drag">&#9776;</span>
        <span class="editor-list-item-title">Pergunta ${index + 1}</span>
        <button class="btn btn-xs btn-ghost text-danger" data-action="remove-item" data-index="${index}">&#10005;</button>
      </div>
      <div class="editor-list-item-fields">
        <input type="text" class="editor-input editor-list-input" data-field="faqQuestion" data-index="${index}" value="${escapeAttr(item.question || '')}" placeholder="Pergunta" />
        <textarea class="editor-textarea editor-list-textarea" data-field="faqAnswer" data-index="${index}" placeholder="Resposta">${escapeHtml(item.answer || '')}</textarea>
      </div>
    </div>
  `).join('');

  return `
    <div class="editor-field">
      <label class="editor-label">Perguntas e Respostas</label>
      <div class="editor-list">
        ${list || '<p class="text-muted text-xs">Nenhuma pergunta adicionada</p>'}
      </div>
      <button class="btn btn-sm btn-ghost mt-2" data-action="add-item">+ Adicionar pergunta</button>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
