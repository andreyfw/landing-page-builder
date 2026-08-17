// ============================================================
// Property Editor: Benefits
// ============================================================

import type { BenefitsSection } from '../../../shared/types.js';

export function renderBenefitEditor(section: BenefitsSection | undefined): string {
  const headline = section?.headline || '';
  const items = section?.items || [];

  const benefitList = items.map((item, index) => `
    <div class="editor-list-item">
      <div class="editor-list-item-header">
        <span class="editor-list-drag">&#9776;</span>
        <input type="text" class="editor-input editor-list-input flex-1" data-field="benefitTitle" data-index="${index}" value="${escapeAttr(item.title || '')}" placeholder="Beneficio" />
        <button class="btn btn-xs btn-ghost text-danger" data-action="remove-item" data-index="${index}">&#10005;</button>
      </div>
    </div>
  `).join('');

  return `
    <div class="editor-field">
      <label class="editor-label">Titulo da secao</label>
      <input type="text" class="editor-input" data-field="headline" value="${escapeAttr(headline)}" />
    </div>
    <div class="editor-separator"></div>
    <div class="editor-field">
      <label class="editor-label">Lista de beneficios</label>
      <div class="editor-list">
        ${benefitList || '<p class="text-muted text-xs">Nenhum beneficio adicionado</p>'}
      </div>
      <button class="btn btn-sm btn-ghost mt-2" data-action="add-item">+ Adicionar beneficio</button>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
