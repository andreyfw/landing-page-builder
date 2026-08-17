// ============================================================
// Property Editor: Testimonials
// ============================================================

import type { TestimonialsSection } from '../../../shared/types.js';

export function renderTestimonialEditor(section: TestimonialsSection | undefined): string {
  const items = section?.items || [];

  const list = items.map((item, index) => `
    <div class="editor-list-item editor-testimonial-item">
      <div class="editor-list-item-header">
        <span class="editor-list-item-title">${escapeHtml(item.name || `Depoimento ${index + 1}`)}</span>
        <button class="btn btn-xs btn-ghost text-danger" data-action="remove-item" data-index="${index}">&#10005;</button>
      </div>
      <div class="editor-list-item-fields">
        <input type="text" class="editor-input editor-list-input" data-field="testimonialName" data-index="${index}" value="${escapeAttr(item.name || '')}" placeholder="Nome" />
        <input type="text" class="editor-input editor-list-input" data-field="testimonialDescription" data-index="${index}" value="${escapeAttr(item.description || '')}" placeholder="Descricao (ex: Empresario)" />
        <textarea class="editor-textarea editor-list-textarea" data-field="testimonialContent" data-index="${index}" placeholder="Texto do depoimento">${escapeHtml(item.content || '')}</textarea>
        <div class="editor-field">
          <label class="editor-label">Estrelas (1-5)</label>
          <select class="editor-input editor-select" data-field="testimonialStars" data-index="${index}">
            <option value="1" ${item.stars === 1 ? 'selected' : ''}>1</option>
            <option value="2" ${item.stars === 2 ? 'selected' : ''}>2</option>
            <option value="3" ${item.stars === 3 ? 'selected' : ''}>3</option>
            <option value="4" ${item.stars === 4 ? 'selected' : ''}>4</option>
            <option value="5" ${item.stars === 5 ? 'selected' : ''}>5</option>
          </select>
        </div>
        <div class="editor-field">
          <label class="editor-label">Foto (opcional, 500x500px)</label>
          <label class="btn btn-xs btn-ghost editor-file-label">
            Enviar foto
            <input type="file" class="editor-file-input hidden" data-field="testimonialAvatar" data-index="${index}" accept="image/jpeg,image/png,image/webp" />
          </label>
        </div>
      </div>
    </div>
  `).join('');

  return `
    <div class="editor-field">
      <label class="editor-label">Depoimentos</label>
      <div class="editor-list">
        ${list || '<p class="text-muted text-xs">Nenhum depoimento adicionado</p>'}
      </div>
      <button class="btn btn-sm btn-ghost mt-2" data-action="add-item">+ Adicionar depoimento</button>
      <p class="editor-hint mt-2">Nunca invente depoimentos. Use apenas depoimentos reais.</p>
    </div>
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
