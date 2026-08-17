// ============================================================
// Property Editor: Bonuses
// ============================================================

import type { BonusesSection } from '../../../shared/types.js';

export function renderBonusEditor(section: BonusesSection | undefined): string {
  const items = section?.items || [];

  const bonusList = items.map((item, index) => `
    <div class="editor-list-item editor-bonus-item">
      <div class="editor-list-item-header">
        <span class="editor-list-item-title">${escapeHtml(item.name || `Bonus ${index + 1}`)}</span>
        <button class="btn btn-xs btn-ghost text-danger" data-action="remove-item" data-index="${index}">&#10005;</button>
      </div>
      <div class="editor-list-item-fields">
        <input type="text" class="editor-input editor-list-input" data-field="bonusName" data-index="${index}" value="${escapeAttr(item.name || '')}" placeholder="Nome" />
        <input type="text" class="editor-input editor-list-input" data-field="bonusBadge" data-index="${index}" value="${escapeAttr(item.badge || '')}" placeholder="Badge" />
        <input type="text" class="editor-input editor-list-input" data-field="bonusTitle" data-index="${index}" value="${escapeAttr(item.title || '')}" placeholder="Titulo" />
        <textarea class="editor-textarea editor-list-textarea" data-field="bonusDescription" data-index="${index}" placeholder="Descricao">${escapeHtml(item.description || '')}</textarea>
        <div class="editor-list-row">
          <input type="text" class="editor-input editor-list-input" data-field="bonusOldPrice" data-index="${index}" value="${escapeAttr(item.oldPrice || '')}" placeholder="Preco antigo" />
          <input type="text" class="editor-input editor-list-input" data-field="bonusCurrentPrice" data-index="${index}" value="${escapeAttr(item.currentPrice || '')}" placeholder="Preco atual" />
        </div>
      </div>
    </div>
  `).join('');

  return `
    <div class="editor-field">
      <label class="editor-label">Lista de bonus</label>
      <div class="editor-list">
        ${bonusList || '<p class="text-muted text-xs">Nenhum bonus adicionado</p>'}
      </div>
      <button class="btn btn-sm btn-ghost mt-2" data-action="add-item">+ Adicionar bonus</button>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
