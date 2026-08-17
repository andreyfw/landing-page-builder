// ============================================================
// Property Editor: Image
// ============================================================

import type { ImageConfig } from '../../../shared/types.js';

export function renderImageEditor(image: ImageConfig | null, sectionId: string, recWidth: number, recHeight: number): string {
  const hasImage = image && image.src;

  return `
    <div class="editor-field">
      <label class="editor-label">Imagem</label>
      ${hasImage
        ? `<div class="editor-image-preview">
            <img src="${escapeAttr(image!.src)}" alt="Preview" class="editor-preview-img" />
            <div class="editor-image-actions">
              <label class="btn btn-sm btn-ghost editor-file-label">
                Trocar imagem
                <input type="file" class="editor-file-input hidden" data-field="image" data-section="${escapeAttr(sectionId)}" accept="image/jpeg,image/png,image/webp" />
              </label>
              <button class="btn btn-sm btn-ghost text-danger editor-remove-image" data-field="image">Remover imagem</button>
            </div>
          </div>`
        : `<div class="editor-image-upload">
            <label class="editor-upload-area">
              <input type="file" class="editor-file-input hidden" data-field="image" data-section="${escapeAttr(sectionId)}" accept="image/jpeg,image/png,image/webp" />
              <span class="editor-upload-icon">&#128247;</span>
              <span class="editor-upload-text">Clique para enviar imagem</span>
            </label>
          </div>`
      }
      <p class="editor-hint">Tamanho recomendado: ${recWidth} x ${recHeight}px</p>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
