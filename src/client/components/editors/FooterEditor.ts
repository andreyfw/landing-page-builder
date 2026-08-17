// ============================================================
// Property Editor: Footer
// ============================================================

import type { FooterSection } from '../../../shared/types.js';

export function renderFooterEditor(section: FooterSection | undefined): string {
  const text = section?.text || '';
  const links = section?.links || [];

  const linkList = links.map((link, index) => `
    <div class="editor-list-item">
      <div class="editor-list-item-fields editor-list-row">
        <input type="text" class="editor-input editor-list-input" data-field="footerLinkLabel" data-index="${index}" value="${escapeAttr(link.label || '')}" placeholder="Texto" />
        <input type="text" class="editor-input editor-list-input" data-field="footerLinkUrl" data-index="${index}" value="${escapeAttr(link.url || '')}" placeholder="URL" />
        <button class="btn btn-xs btn-ghost text-danger" data-action="remove-item" data-index="${index}">&#10005;</button>
      </div>
    </div>
  `).join('');

  return `
    <div class="editor-field">
      <label class="editor-label">Texto do rodape</label>
      <textarea class="editor-textarea" data-field="text" rows="3">${escapeHtml(text)}</textarea>
    </div>
    <div class="editor-separator"></div>
    <div class="editor-field">
      <label class="editor-label">Links</label>
      <div class="editor-list">
        ${linkList || '<p class="text-muted text-xs">Nenhum link adicionado</p>'}
      </div>
      <button class="btn btn-sm btn-ghost mt-2" data-action="add-item">+ Adicionar link</button>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
