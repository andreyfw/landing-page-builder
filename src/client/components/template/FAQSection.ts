// ============================================================
// Template Section: FAQ Accordion
// ============================================================

import type { FaqSection } from '../../../shared/types.js';

export function renderFAQSection(section: FaqSection | undefined): string {
  if (!section || section.visible === false) return '';

  const title = section.title || 'Perguntas Frequentes';
  const items = section.items || [];

  if (items.length === 0) {
    return `
      <div class="tpl-faq" data-section="faq">
        <h2 class="tpl-section-title" data-section="faq" data-field="title">${escapeHtml(title)}</h2>
        <div class="tpl-placeholder">
          <div class="tpl-placeholder-content">
            <p class="tpl-placeholder-text">Adicione perguntas frequentes</p>
          </div>
        </div>
      </div>
    `;
  }

  const faqItems = items.map((item, index) => `
    <div class="tpl-faq-item" data-section="faq" data-field="items" data-index="${index}">
      <div class="tpl-faq-question" data-faq-toggle="${index}">
        <span>${escapeHtml(item.question)}</span>
        <span class="tpl-faq-arrow">&#9662;</span>
      </div>
      <div class="tpl-faq-answer" data-faq-answer="${index}">
        <p>${escapeHtml(item.answer)}</p>
      </div>
    </div>
  `).join('');

  return `
    <div class="tpl-faq" data-section="faq">
      <h2 class="tpl-section-title" data-section="faq" data-field="title">${escapeHtml(title)}</h2>
      <div class="tpl-faq-list">
        ${faqItems}
      </div>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
