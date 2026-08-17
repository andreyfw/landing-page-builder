// ============================================================
// Template Section: Steps (Como funciona)
// ============================================================

import type { StepsSection } from '../../../shared/types.js';

export function renderStepsSection(section: StepsSection | undefined): string {
  if (!section || section.visible === false) return '';

  const title = section.title || 'Como funciona';
  const items = section.items || [];

  if (items.length === 0) {
    return `
      <div class="tpl-steps" data-section="steps">
        <h2 class="tpl-section-title" data-section="steps" data-field="title">${escapeHtml(title)}</h2>
        <div class="tpl-placeholder">
          <div class="tpl-placeholder-content">
            <p class="tpl-placeholder-text">Adicione etapas</p>
          </div>
        </div>
      </div>
    `;
  }

  const stepItems = items.map((item, index) => `
    <div class="tpl-step-item" data-section="steps" data-field="items" data-index="${index}">
      <div class="tpl-step-number">${String(index + 1).padStart(2, '0')}</div>
      <div class="tpl-step-content">
        <h4 class="tpl-step-title">${escapeHtml(item.title)}</h4>
        <p class="tpl-step-description">${escapeHtml(item.description)}</p>
      </div>
    </div>
  `).join('');

  return `
    <div class="tpl-steps" data-section="steps">
      <h2 class="tpl-section-title" data-section="steps" data-field="title">${escapeHtml(title)}</h2>
      <div class="tpl-steps-list">
        ${stepItems}
      </div>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
