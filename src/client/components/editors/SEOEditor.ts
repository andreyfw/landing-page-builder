// ============================================================
// Property Editor: SEO
// ============================================================

import type { SeoConfig } from '../../../shared/types.js';

export function renderSEOEditor(config: SeoConfig | undefined): string {
  const title = config?.title || '';
  const description = config?.description || '';
  const slug = config?.slug || '';

  return `
    <div class="editor-field">
      <label class="editor-label">Titulo da pagina</label>
      <input type="text" class="editor-input" data-field="title" value="${escapeAttr(title)}" placeholder="Titulo para SEO" />
      <p class="editor-hint">${title.length}/60 caracteres</p>
    </div>
    <div class="editor-field">
      <label class="editor-label">Meta descricao</label>
      <textarea class="editor-textarea" data-field="description" rows="3" placeholder="Descricao para SEO">${escapeHtml(description)}</textarea>
      <p class="editor-hint">${description.length}/160 caracteres</p>
    </div>
    <div class="editor-field">
      <label class="editor-label">Slug (URL)</label>
      <input type="text" class="editor-input" data-field="slug" value="${escapeAttr(slug)}" placeholder="minha-pagina" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Imagem social (1200x630px)</label>
      <label class="btn btn-sm btn-ghost editor-file-label">
        Enviar imagem
        <input type="file" class="editor-file-input hidden" data-field="socialImage" accept="image/jpeg,image/png,image/webp" />
      </label>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
