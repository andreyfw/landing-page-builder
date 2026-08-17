// ============================================================
// Template Section: Footer
// ============================================================

import type { FooterSection } from '../../../shared/types.js';

export function renderFooter(section: FooterSection | undefined): string {
  if (!section || section.visible === false) return '';

  const text = section.text || '';
  const links = section.links || [];

  const linkItems = links.map((link, index) => `
    <a href="#" class="tpl-footer-link" data-section="footer" data-field="links" data-index="${index}">${escapeHtml(link.label)}</a>
  `).join(' | ');

  return `
    <div class="tpl-footer" data-section="footer">
      <p class="tpl-footer-text" data-section="footer" data-field="text">${escapeHtml(text)}</p>
      ${linkItems ? `<div class="tpl-footer-links">${linkItems}</div>` : ''}
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
