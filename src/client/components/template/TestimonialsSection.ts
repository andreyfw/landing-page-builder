// ============================================================
// Template Section: Testimonials
// ============================================================

import type { TestimonialsSection } from '../../../shared/types.js';

export function renderTestimonialsSection(section: TestimonialsSection | undefined): string {
  if (!section || section.visible === false) return '';

  const title = section.title || 'Depoimentos';
  const items = section.items || [];

  if (items.length === 0) {
    return `
      <div class="tpl-testimonials" data-section="testimonials">
        <h2 class="tpl-section-title" data-section="testimonials" data-field="title">${escapeHtml(title)}</h2>
        <div class="tpl-placeholder">
          <div class="tpl-placeholder-content">
            <p class="tpl-placeholder-text">Adicione depoimentos</p>
          </div>
        </div>
      </div>
    `;
  }

  const cards = items.map((item, index) => {
    const stars = renderStars(item.stars || 5);
    return `
      <div class="tpl-testimonial-card" data-section="testimonials" data-field="items" data-index="${index}">
        <div class="tpl-testimonial-header">
          ${item.avatar && item.avatar.src
            ? `<img src="${escapeAttr(item.avatar.src)}" alt="${escapeAttr(item.name)}" class="tpl-testimonial-avatar" />`
            : `<div class="tpl-testimonial-avatar-placeholder">${escapeHtml(item.name.charAt(0).toUpperCase())}</div>`
          }
          <div class="tpl-testimonial-info">
            <strong class="tpl-testimonial-name">${escapeHtml(item.name)}</strong>
            ${item.description ? `<span class="tpl-testimonial-desc">${escapeHtml(item.description)}</span>` : ''}
          </div>
        </div>
        <div class="tpl-testimonial-stars">${stars}</div>
        <p class="tpl-testimonial-text">${escapeHtml(item.content)}</p>
      </div>
    `;
  }).join('');

  return `
    <div class="tpl-testimonials" data-section="testimonials">
      <h2 class="tpl-section-title" data-section="testimonials" data-field="title">${escapeHtml(title)}</h2>
      <div class="tpl-testimonials-list">
        ${cards}
      </div>
    </div>
  `;
}

function renderStars(count: number): string {
  let stars = '';
  for (let i = 0; i < 5; i++) {
    stars += i < count ? '<span class="tpl-star tpl-star-filled">&#9733;</span>' : '<span class="tpl-star">&#9734;</span>';
  }
  return stars;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
