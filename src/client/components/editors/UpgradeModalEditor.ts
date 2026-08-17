// ============================================================
// Property Editor: Upgrade Modal
// ============================================================

import type { UpgradeModalSection } from '../../../shared/types.js';

export function renderUpgradeModalEditor(section: UpgradeModalSection | undefined): string {
  const enabled = section?.enabled || false;
  const title = section?.title || '';
  const subheadline = section?.subheadline || '';
  const planName = section?.planName || '';
  const oldPrice = section?.oldPrice || '';
  const currentPrice = section?.currentPrice || '';
  const refuseLinkText = section?.refuseLinkText || 'Nao, obrigado';
  const ctaText = section?.cta?.text || '';
  const ctaUrl = section?.cta?.url || '';
  const benefits = section?.benefits || [];

  const benefitsList = benefits.map((b, index) => `
    <div class="editor-list-item">
      <div class="editor-list-item-fields editor-list-row">
        <input type="text" class="editor-input editor-list-input flex-1" data-field="modalBenefit" data-index="${index}" value="${escapeAttr(b)}" placeholder="Beneficio" />
        <button class="btn btn-xs btn-ghost text-danger" data-action="remove-item" data-index="${index}">&#10005;</button>
      </div>
    </div>
  `).join('');

  return `
    <div class="editor-field editor-toggle-row">
      <label class="editor-label">Ativar modal</label>
      <input type="checkbox" class="editor-checkbox" data-field="enabled" ${enabled ? 'checked' : ''} />
    </div>
    ${enabled ? `
    <div class="editor-separator"></div>
    <div class="editor-field">
      <label class="editor-label">Titulo</label>
      <input type="text" class="editor-input" data-field="title" value="${escapeAttr(title)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Subtitulo</label>
      <input type="text" class="editor-input" data-field="subheadline" value="${escapeAttr(subheadline)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Nome do plano</label>
      <input type="text" class="editor-input" data-field="planName" value="${escapeAttr(planName)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Preco antigo</label>
      <input type="text" class="editor-input" data-field="oldPrice" value="${escapeAttr(oldPrice)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Preco atual</label>
      <input type="text" class="editor-input" data-field="currentPrice" value="${escapeAttr(currentPrice)}" />
    </div>
    <div class="editor-separator"></div>
    <div class="editor-field">
      <label class="editor-label">Beneficios do modal</label>
      <div class="editor-list">
        ${benefitsList || '<p class="text-muted text-xs">Nenhum beneficio</p>'}
      </div>
      <button class="btn btn-sm btn-ghost mt-2" data-action="add-item">+ Adicionar beneficio</button>
    </div>
    <div class="editor-separator"></div>
    <div class="editor-field">
      <label class="editor-label">Texto do botao</label>
      <input type="text" class="editor-input" data-field="ctaText" value="${escapeAttr(ctaText)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">URL do checkout</label>
      <input type="text" class="editor-input" data-field="ctaUrl" value="${escapeAttr(ctaUrl)}" placeholder="https://" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Texto do link de recusa</label>
      <input type="text" class="editor-input" data-field="refuseLinkText" value="${escapeAttr(refuseLinkText)}" />
    </div>
    ` : ''}
  `;
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
