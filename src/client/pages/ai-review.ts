// ============================================================
// Landing Page Builder - AI Content Review Page
// Shows extracted content with confidence indicators and editing.
// ============================================================

import { loadProject, saveProject } from '../services/storage.js';
import type { ExtractionResult, BonusItemExtraction, FaqItemExtraction, StepItemExtraction } from '../services/ai-extractor.js';
import type { Project, ProjectContent, Section, BenefitItem, PainPoint, BonusItem, FaqItem, StepItem, PricingTier, HeroSection } from '../../shared/types.js';

function escapeHtml(str: string): string {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

interface ReviewField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number';
  value: string;
  confidence: number;
}

function getConfidenceIndicator(confidence: number): string {
  if (confidence >= 80) {
    return `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem; color: var(--color-success, #16a34a);" title="Alta confianca">&#10003; ${confidence}%</span>`;
  } else if (confidence >= 50) {
    return `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem; color: var(--color-warning, #d97706);" title="Media confianca - necessita revisao">&#9888; ${confidence}%</span>`;
  } else if (confidence > 0) {
    return `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem; color: var(--color-danger, #e53e3e);" title="Baixa confianca - necessita revisao">&#10060; ${confidence}%</span>`;
  }
  return `<span style="display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem; color: var(--color-danger, #e53e3e);" title="Nao encontrado">&#10060; Nao encontrado</span>`;
}

function renderTextField(field: ReviewField): string {
  const placeholder = field.value ? '' : 'Informacao pendente';
  const needsReview = field.confidence < 80 && field.confidence > 0;
  const inputTag = field.type === 'textarea'
    ? `<textarea id="field-${field.key}" style="
        width: 100%;
        min-height: 80px;
        padding: 10px 12px;
        border: 1px solid ${needsReview ? 'var(--color-warning, #d97706)' : 'var(--color-border, #e0e0e0)'};
        border-radius: 6px;
        font-size: 0.875rem;
        font-family: inherit;
        line-height: 1.5;
        resize: vertical;
        background: var(--color-surface, #fff);
        box-sizing: border-box;
      " placeholder="${placeholder}">${escapeHtml(field.value)}</textarea>`
    : `<input type="${field.type}" id="field-${field.key}" value="${escapeHtml(field.value)}" style="
        width: 100%;
        padding: 10px 12px;
        border: 1px solid ${needsReview ? 'var(--color-warning, #d97706)' : 'var(--color-border, #e0e0e0)'};
        border-radius: 6px;
        font-size: 0.875rem;
        background: var(--color-surface, #fff);
        box-sizing: border-box;
      " placeholder="${placeholder}" />`;

  return `
    <div style="margin-bottom: 16px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
        <label for="field-${field.key}" style="font-size: 0.813rem; font-weight: 600; color: var(--color-text, #1a1a1a);">
          ${field.label}
        </label>
        ${getConfidenceIndicator(field.confidence)}
      </div>
      ${inputTag}
      ${needsReview ? '<p style="margin: 4px 0 0 0; font-size: 0.75rem; color: var(--color-warning, #d97706);">Necessita revisao</p>' : ''}
    </div>
  `;
}

function renderListEditor(id: string, label: string, items: string[], confidence: number): string {
  const itemsHtml = items.map((item, idx) => `
    <div class="list-item" data-list="${id}" data-idx="${idx}" style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
      <input type="text" class="list-input" data-list="${id}" data-idx="${idx}" value="${escapeHtml(item)}" style="
        flex: 1;
        padding: 8px 12px;
        border: 1px solid var(--color-border, #e0e0e0);
        border-radius: 6px;
        font-size: 0.813rem;
        background: var(--color-surface, #fff);
      " />
      <button class="list-remove-btn" data-list="${id}" data-idx="${idx}" style="
        padding: 6px 10px;
        border: none;
        background: transparent;
        color: var(--color-danger, #e53e3e);
        cursor: pointer;
        font-size: 1rem;
      " title="Remover">&#10005;</button>
    </div>
  `).join('');

  return `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <label style="font-size: 0.813rem; font-weight: 600; color: var(--color-text, #1a1a1a);">${label}</label>
        ${getConfidenceIndicator(confidence)}
      </div>
      <div id="list-${id}">
        ${itemsHtml || '<p style="font-size: 0.813rem; color: var(--color-text-muted, #666); margin: 0;">Nenhum item encontrado</p>'}
      </div>
      <button class="list-add-btn" data-list="${id}" style="
        margin-top: 8px;
        padding: 6px 14px;
        border: 1px dashed var(--color-border, #e0e0e0);
        border-radius: 6px;
        background: transparent;
        color: var(--color-primary, #4f46e5);
        cursor: pointer;
        font-size: 0.813rem;
        font-weight: 500;
      ">+ Adicionar</button>
    </div>
  `;
}

function renderBonusEditor(bonuses: BonusItemExtraction[], confidence: number): string {
  const itemsHtml = bonuses.map((bonus, idx) => `
    <div class="bonus-item" data-idx="${idx}" style="
      padding: 12px;
      border: 1px solid var(--color-border, #e0e0e0);
      border-radius: 8px;
      margin-bottom: 8px;
      background: var(--color-surface, #fff);
    ">
      <div style="display: flex; gap: 8px; margin-bottom: 8px;">
        <input type="text" class="bonus-title" data-idx="${idx}" value="${escapeHtml(bonus.title)}" placeholder="Nome do bonus" style="
          flex: 1;
          padding: 8px 12px;
          border: 1px solid var(--color-border, #e0e0e0);
          border-radius: 6px;
          font-size: 0.813rem;
        " />
        <input type="text" class="bonus-value" data-idx="${idx}" value="${escapeHtml(bonus.value || '')}" placeholder="Valor (ex: R$ 97)" style="
          width: 120px;
          padding: 8px 12px;
          border: 1px solid var(--color-border, #e0e0e0);
          border-radius: 6px;
          font-size: 0.813rem;
        " />
        <button class="bonus-remove-btn" data-idx="${idx}" style="
          padding: 6px 10px;
          border: none;
          background: transparent;
          color: var(--color-danger, #e53e3e);
          cursor: pointer;
        " title="Remover">&#10005;</button>
      </div>
      <textarea class="bonus-desc" data-idx="${idx}" placeholder="Descricao do bonus" style="
        width: 100%;
        padding: 8px 12px;
        border: 1px solid var(--color-border, #e0e0e0);
        border-radius: 6px;
        font-size: 0.813rem;
        min-height: 50px;
        resize: vertical;
        box-sizing: border-box;
      ">${escapeHtml(bonus.description)}</textarea>
    </div>
  `).join('');

  return `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <label style="font-size: 0.813rem; font-weight: 600; color: var(--color-text, #1a1a1a);">Bonus</label>
        ${getConfidenceIndicator(confidence)}
      </div>
      <div id="bonus-list">
        ${itemsHtml || '<p style="font-size: 0.813rem; color: var(--color-text-muted, #666); margin: 0;">Nenhum bonus encontrado</p>'}
      </div>
      <button id="btn-add-bonus" style="
        margin-top: 8px;
        padding: 6px 14px;
        border: 1px dashed var(--color-border, #e0e0e0);
        border-radius: 6px;
        background: transparent;
        color: var(--color-primary, #4f46e5);
        cursor: pointer;
        font-size: 0.813rem;
        font-weight: 500;
      ">+ Adicionar bonus</button>
    </div>
  `;
}

function renderFaqEditor(faqs: FaqItemExtraction[], confidence: number): string {
  const itemsHtml = faqs.map((faq, idx) => `
    <div class="faq-item" data-idx="${idx}" style="
      padding: 12px;
      border: 1px solid var(--color-border, #e0e0e0);
      border-radius: 8px;
      margin-bottom: 8px;
      background: var(--color-surface, #fff);
    ">
      <input type="text" class="faq-question" data-idx="${idx}" value="${escapeHtml(faq.question)}" placeholder="Pergunta" style="
        width: 100%;
        padding: 8px 12px;
        border: 1px solid var(--color-border, #e0e0e0);
        border-radius: 6px;
        font-size: 0.813rem;
        margin-bottom: 8px;
        box-sizing: border-box;
      " />
      <textarea class="faq-answer" data-idx="${idx}" placeholder="Resposta" style="
        width: 100%;
        padding: 8px 12px;
        border: 1px solid var(--color-border, #e0e0e0);
        border-radius: 6px;
        font-size: 0.813rem;
        min-height: 50px;
        resize: vertical;
        box-sizing: border-box;
      ">${escapeHtml(faq.answer)}</textarea>
      <button class="faq-remove-btn" data-idx="${idx}" style="
        margin-top: 6px;
        padding: 4px 10px;
        border: none;
        background: transparent;
        color: var(--color-danger, #e53e3e);
        cursor: pointer;
        font-size: 0.75rem;
      ">Remover</button>
    </div>
  `).join('');

  return `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <label style="font-size: 0.813rem; font-weight: 600; color: var(--color-text, #1a1a1a);">FAQ - Perguntas Frequentes</label>
        ${getConfidenceIndicator(confidence)}
      </div>
      <div id="faq-list">
        ${itemsHtml || '<p style="font-size: 0.813rem; color: var(--color-text-muted, #666); margin: 0;">Nenhuma pergunta encontrada</p>'}
      </div>
      <button id="btn-add-faq" style="
        margin-top: 8px;
        padding: 6px 14px;
        border: 1px dashed var(--color-border, #e0e0e0);
        border-radius: 6px;
        background: transparent;
        color: var(--color-primary, #4f46e5);
        cursor: pointer;
        font-size: 0.813rem;
        font-weight: 500;
      ">+ Adicionar pergunta</button>
    </div>
  `;
}

function renderStepsEditor(steps: StepItemExtraction[], confidence: number): string {
  const itemsHtml = steps.map((step, idx) => `
    <div class="step-item" data-idx="${idx}" style="
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px;
      border: 1px solid var(--color-border, #e0e0e0);
      border-radius: 8px;
      margin-bottom: 8px;
      background: var(--color-surface, #fff);
    ">
      <span style="
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: var(--color-primary, #4f46e5);
        color: #fff;
        font-size: 0.75rem;
        font-weight: 700;
        flex-shrink: 0;
      ">${idx + 1}</span>
      <div style="flex: 1;">
        <input type="text" class="step-title" data-idx="${idx}" value="${escapeHtml(step.title)}" placeholder="Titulo da etapa" style="
          width: 100%;
          padding: 8px 12px;
          border: 1px solid var(--color-border, #e0e0e0);
          border-radius: 6px;
          font-size: 0.813rem;
          margin-bottom: 6px;
          box-sizing: border-box;
        " />
        <textarea class="step-desc" data-idx="${idx}" placeholder="Descricao (opcional)" style="
          width: 100%;
          padding: 8px 12px;
          border: 1px solid var(--color-border, #e0e0e0);
          border-radius: 6px;
          font-size: 0.813rem;
          min-height: 40px;
          resize: vertical;
          box-sizing: border-box;
        ">${escapeHtml(step.description)}</textarea>
      </div>
      <button class="step-remove-btn" data-idx="${idx}" style="
        padding: 4px 8px;
        border: none;
        background: transparent;
        color: var(--color-danger, #e53e3e);
        cursor: pointer;
      " title="Remover">&#10005;</button>
    </div>
  `).join('');

  return `
    <div style="margin-bottom: 20px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <label style="font-size: 0.813rem; font-weight: 600; color: var(--color-text, #1a1a1a);">Etapas / Como Funciona</label>
        ${getConfidenceIndicator(confidence)}
      </div>
      <div id="steps-list">
        ${itemsHtml || '<p style="font-size: 0.813rem; color: var(--color-text-muted, #666); margin: 0;">Nenhuma etapa encontrada</p>'}
      </div>
      <button id="btn-add-step" style="
        margin-top: 8px;
        padding: 6px 14px;
        border: 1px dashed var(--color-border, #e0e0e0);
        border-radius: 6px;
        background: transparent;
        color: var(--color-primary, #4f46e5);
        cursor: pointer;
        font-size: 0.813rem;
        font-weight: 500;
      ">+ Adicionar etapa</button>
    </div>
  `;
}

export function renderAiReviewPage(container: HTMLElement, projectId: string): void {
  // Load extraction result from localStorage
  const extractionJson = localStorage.getItem(`lpb_extraction_${projectId}`);
  if (!extractionJson) {
    container.innerHTML = `
      <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 16px;">
        <p style="font-size: 1rem; color: var(--color-text-muted, #666);">Nenhum conteudo analisado encontrado.</p>
        <a href="#/ai-generate/${escapeHtml(projectId)}" style="
          padding: 12px 24px;
          background: var(--color-primary, #4f46e5);
          color: #fff;
          border-radius: 8px;
          text-decoration: none;
          font-size: 0.875rem;
          font-weight: 600;
        ">Voltar para analise</a>
      </div>
    `;
    return;
  }

  const extraction: ExtractionResult = JSON.parse(extractionJson);

  // Calculate summary stats
  const totalFields = 15;
  let foundFields = 0;
  const missingFields: string[] = [];

  const fieldLabels: Record<string, string> = {
    productName: 'Nome do produto',
    headline: 'Titulo principal',
    subheadline: 'Subtitulo',
    productDescription: 'Descricao',
    benefits: 'Beneficios',
    painPoints: 'Dores/Problemas',
    bonuses: 'Bonus',
    basicPlan: 'Preco',
    premiumPlan: 'Plano Premium',
    guarantee: 'Garantia',
    faq: 'FAQ',
    steps: 'Etapas',
    deliveryText: 'Entrega',
    primaryCTA: 'Botao de acao',
    testimonials: 'Depoimentos',
  };

  // Count found fields
  if (extraction.productName.value) foundFields++; else missingFields.push(fieldLabels.productName);
  if (extraction.headline.value) foundFields++; else missingFields.push(fieldLabels.headline);
  if (extraction.subheadline.value) foundFields++; else missingFields.push(fieldLabels.subheadline);
  if (extraction.productDescription.value) foundFields++; else missingFields.push(fieldLabels.productDescription);
  if (extraction.benefits.value && extraction.benefits.value.length > 0) foundFields++; else missingFields.push(fieldLabels.benefits);
  if (extraction.painPoints.value && extraction.painPoints.value.length > 0) foundFields++; else missingFields.push(fieldLabels.painPoints);
  if (extraction.bonuses.value && extraction.bonuses.value.length > 0) foundFields++; else missingFields.push(fieldLabels.bonuses);
  if (extraction.basicPlan.currentPrice !== null) foundFields++; else missingFields.push(fieldLabels.basicPlan);
  if (extraction.premiumPlan.currentPrice !== null) foundFields++; else missingFields.push(fieldLabels.premiumPlan);
  if (extraction.guarantee.days !== null || extraction.guarantee.description) foundFields++; else missingFields.push(fieldLabels.guarantee);
  if (extraction.faq.value && extraction.faq.value.length > 0) foundFields++; else missingFields.push(fieldLabels.faq);
  if (extraction.steps.value && extraction.steps.value.length > 0) foundFields++; else missingFields.push(fieldLabels.steps);
  if (extraction.deliveryText.value) foundFields++; else missingFields.push(fieldLabels.deliveryText);
  if (extraction.primaryCTA.value) foundFields++; else missingFields.push(fieldLabels.primaryCTA);
  if (extraction.testimonials.value && extraction.testimonials.value.length > 0) foundFields++; else missingFields.push(fieldLabels.testimonials);

  const missingListHtml = missingFields.length > 0
    ? `<span style="font-weight: 400;"> Ainda precisamos de: ${missingFields.slice(0, 5).join(', ')}${missingFields.length > 5 ? ` e mais ${missingFields.length - 5}` : ''}</span>`
    : '';

  container.innerHTML = `
    <div class="page-ai-review" style="
      min-height: 100vh;
      background: var(--color-bg, #f8f9fa);
      padding: 32px 24px;
    ">
      <div style="max-width: 800px; margin: 0 auto;">
        <header style="margin-bottom: 24px;">
          <a href="#/ai-generate/${escapeHtml(projectId)}" style="
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 0.875rem;
            color: var(--color-primary, #4f46e5);
            text-decoration: none;
            margin-bottom: 16px;
          ">&larr; Voltar</a>
          <h1 style="margin: 0 0 8px 0; font-size: 1.75rem; font-weight: 700; color: var(--color-text, #1a1a1a);">
            Revisao das informacoes extraidas
          </h1>
        </header>

        <!-- Summary Banner -->
        <div style="
          padding: 16px 20px;
          background: ${foundFields >= 10 ? 'var(--color-success-bg, #f0fdf4)' : foundFields >= 5 ? 'var(--color-warning-bg, #fffbeb)' : 'var(--color-danger-bg, #fef2f2)'};
          border: 1px solid ${foundFields >= 10 ? 'var(--color-success-border, #bbf7d0)' : foundFields >= 5 ? 'var(--color-warning-border, #fde68a)' : 'var(--color-danger-border, #fecaca)'};
          border-radius: 10px;
          margin-bottom: 32px;
        ">
          <p style="margin: 0; font-size: 0.938rem; font-weight: 600; color: var(--color-text, #1a1a1a);">
            Encontramos ${foundFields} de ${totalFields} informacoes.${missingListHtml}
          </p>
        </div>

        <!-- Section: Informacoes Basicas -->
        <div style="margin-bottom: 32px;">
          <h2 style="margin: 0 0 16px 0; font-size: 1.125rem; font-weight: 700; color: var(--color-text, #1a1a1a); padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #e0e0e0);">
            Informacoes Basicas
          </h2>
          ${renderTextField({ key: 'productName', label: 'Nome do produto', type: 'text', value: extraction.productName.value || '', confidence: extraction.productName.confidence })}
          ${renderTextField({ key: 'headline', label: 'Titulo principal (headline)', type: 'text', value: extraction.headline.value || '', confidence: extraction.headline.confidence })}
          ${renderTextField({ key: 'subheadline', label: 'Subtitulo', type: 'text', value: extraction.subheadline.value || '', confidence: extraction.subheadline.confidence })}
          ${renderTextField({ key: 'productDescription', label: 'Descricao do produto', type: 'textarea', value: extraction.productDescription.value || '', confidence: extraction.productDescription.confidence })}
          ${renderTextField({ key: 'deliveryText', label: 'Texto de entrega', type: 'text', value: extraction.deliveryText.value || '', confidence: extraction.deliveryText.confidence })}
          ${renderTextField({ key: 'primaryCTA', label: 'Texto do botao de acao (CTA)', type: 'text', value: extraction.primaryCTA.value || '', confidence: extraction.primaryCTA.confidence })}
        </div>

        <!-- Section: Beneficios -->
        <div style="margin-bottom: 32px;">
          <h2 style="margin: 0 0 16px 0; font-size: 1.125rem; font-weight: 700; color: var(--color-text, #1a1a1a); padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #e0e0e0);">
            Beneficios
          </h2>
          ${renderListEditor('benefits', 'Lista de beneficios', extraction.benefits.value || [], extraction.benefits.confidence)}
        </div>

        <!-- Section: Dores -->
        <div style="margin-bottom: 32px;">
          <h2 style="margin: 0 0 16px 0; font-size: 1.125rem; font-weight: 700; color: var(--color-text, #1a1a1a); padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #e0e0e0);">
            Dores
          </h2>
          ${renderListEditor('painPoints', 'Problemas e dores do publico', extraction.painPoints.value || [], extraction.painPoints.confidence)}
        </div>

        <!-- Section: Bonus -->
        <div style="margin-bottom: 32px;">
          <h2 style="margin: 0 0 16px 0; font-size: 1.125rem; font-weight: 700; color: var(--color-text, #1a1a1a); padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #e0e0e0);">
            Bonus
          </h2>
          ${renderBonusEditor(extraction.bonuses.value || [], extraction.bonuses.confidence)}
        </div>

        <!-- Section: Precos -->
        <div style="margin-bottom: 32px;">
          <h2 style="margin: 0 0 16px 0; font-size: 1.125rem; font-weight: 700; color: var(--color-text, #1a1a1a); padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #e0e0e0);">
            Precos
          </h2>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div>
              <h3 style="margin: 0 0 12px 0; font-size: 0.938rem; font-weight: 600;">Plano Basico ${getConfidenceIndicator(extraction.basicPlan.confidence)}</h3>
              ${renderTextField({ key: 'basicOldPrice', label: 'Preco original (De)', type: 'text', value: extraction.basicPlan.oldPrice !== null ? String(extraction.basicPlan.oldPrice) : '', confidence: extraction.basicPlan.oldPrice !== null ? extraction.basicPlan.confidence : 0 })}
              ${renderTextField({ key: 'basicCurrentPrice', label: 'Preco atual (Por)', type: 'text', value: extraction.basicPlan.currentPrice !== null ? String(extraction.basicPlan.currentPrice) : '', confidence: extraction.basicPlan.confidence })}
            </div>
            <div>
              <h3 style="margin: 0 0 12px 0; font-size: 0.938rem; font-weight: 600;">Plano Premium ${getConfidenceIndicator(extraction.premiumPlan.confidence)}</h3>
              ${renderTextField({ key: 'premiumOldPrice', label: 'Preco original (De)', type: 'text', value: extraction.premiumPlan.oldPrice !== null ? String(extraction.premiumPlan.oldPrice) : '', confidence: extraction.premiumPlan.oldPrice !== null ? extraction.premiumPlan.confidence : 0 })}
              ${renderTextField({ key: 'premiumCurrentPrice', label: 'Preco atual (Por)', type: 'text', value: extraction.premiumPlan.currentPrice !== null ? String(extraction.premiumPlan.currentPrice) : '', confidence: extraction.premiumPlan.confidence })}
            </div>
          </div>
        </div>

        <!-- Section: Garantia -->
        <div style="margin-bottom: 32px;">
          <h2 style="margin: 0 0 16px 0; font-size: 1.125rem; font-weight: 700; color: var(--color-text, #1a1a1a); padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #e0e0e0);">
            Garantia
          </h2>
          ${renderTextField({ key: 'guaranteeDays', label: 'Dias de garantia', type: 'number', value: extraction.guarantee.days !== null ? String(extraction.guarantee.days) : '', confidence: extraction.guarantee.confidence })}
          ${renderTextField({ key: 'guaranteeText', label: 'Texto da garantia', type: 'textarea', value: extraction.guarantee.description || '', confidence: extraction.guarantee.confidence })}
        </div>

        <!-- Section: FAQ -->
        <div style="margin-bottom: 32px;">
          <h2 style="margin: 0 0 16px 0; font-size: 1.125rem; font-weight: 700; color: var(--color-text, #1a1a1a); padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #e0e0e0);">
            FAQ
          </h2>
          ${renderFaqEditor(extraction.faq.value || [], extraction.faq.confidence)}
        </div>

        <!-- Section: Etapas -->
        <div style="margin-bottom: 32px;">
          <h2 style="margin: 0 0 16px 0; font-size: 1.125rem; font-weight: 700; color: var(--color-text, #1a1a1a); padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #e0e0e0);">
            Etapas
          </h2>
          ${renderStepsEditor(extraction.steps.value || [], extraction.steps.confidence)}
        </div>

        <!-- Section: Depoimentos -->
        <div style="margin-bottom: 32px;">
          <h2 style="margin: 0 0 16px 0; font-size: 1.125rem; font-weight: 700; color: var(--color-text, #1a1a1a); padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #e0e0e0);">
            Depoimentos
          </h2>
          ${extraction.testimonials.value && extraction.testimonials.value.length > 0
            ? extraction.testimonials.value.map((t, idx) => `
              <div style="padding: 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 8px; margin-bottom: 8px; background: var(--color-surface, #fff);">
                <input type="text" class="testimonial-name" data-idx="${idx}" value="${escapeHtml(t.name)}" placeholder="Nome" style="
                  width: 100%; padding: 8px 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 6px; font-size: 0.813rem; margin-bottom: 6px; box-sizing: border-box;
                " />
                <textarea class="testimonial-content" data-idx="${idx}" placeholder="Depoimento" style="
                  width: 100%; padding: 8px 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 6px; font-size: 0.813rem; min-height: 50px; resize: vertical; box-sizing: border-box;
                ">${escapeHtml(t.content)}</textarea>
              </div>
            `).join('')
            : `<p style="font-size: 0.875rem; color: var(--color-text-muted, #666); font-style: italic; margin: 0;">Adicione depoimentos reais dos seus clientes ou alunos. Nunca invente depoimentos.</p>`
          }
        </div>

        <!-- Generate Button -->
        <div style="text-align: center; padding: 32px 0;">
          <button id="btn-generate-page" style="
            padding: 18px 48px;
            background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
            color: #fff;
            border: none;
            border-radius: 10px;
            font-size: 1.125rem;
            font-weight: 700;
            cursor: pointer;
            letter-spacing: 0.5px;
            box-shadow: 0 4px 14px rgba(22, 163, 74, 0.3);
          ">GERAR MINHA PAGINA</button>
        </div>
      </div>
    </div>
  `;

  // --- Event handlers ---
  setupListEditorHandlers(container);
  setupGenerateButton(container, projectId, extraction);
}

function setupListEditorHandlers(container: HTMLElement): void {
  // Add buttons for lists
  container.querySelectorAll('.list-add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const listId = (btn as HTMLElement).dataset.list;
      const listContainer = document.getElementById(`list-${listId}`);
      if (!listContainer) return;

      const idx = listContainer.querySelectorAll('.list-item').length;
      const itemHtml = `
        <div class="list-item" data-list="${listId}" data-idx="${idx}" style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
          <input type="text" class="list-input" data-list="${listId}" data-idx="${idx}" value="" placeholder="Novo item" style="
            flex: 1;
            padding: 8px 12px;
            border: 1px solid var(--color-border, #e0e0e0);
            border-radius: 6px;
            font-size: 0.813rem;
            background: var(--color-surface, #fff);
          " />
          <button class="list-remove-btn" data-list="${listId}" data-idx="${idx}" style="
            padding: 6px 10px;
            border: none;
            background: transparent;
            color: var(--color-danger, #e53e3e);
            cursor: pointer;
            font-size: 1rem;
          " title="Remover">&#10005;</button>
        </div>
      `;

      // Remove the "Nenhum item" message if present
      const emptyMsg = listContainer.querySelector('p');
      if (emptyMsg) emptyMsg.remove();

      listContainer.insertAdjacentHTML('beforeend', itemHtml);
    });
  });

  // Remove buttons for lists (event delegation)
  container.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains('list-remove-btn')) {
      const item = target.closest('.list-item');
      if (item) item.remove();
    }
    if (target.classList.contains('bonus-remove-btn')) {
      const item = target.closest('.bonus-item');
      if (item) item.remove();
    }
    if (target.classList.contains('faq-remove-btn')) {
      const item = target.closest('.faq-item');
      if (item) item.remove();
    }
    if (target.classList.contains('step-remove-btn')) {
      const item = target.closest('.step-item');
      if (item) item.remove();
    }
  });

  // Add bonus
  document.getElementById('btn-add-bonus')?.addEventListener('click', () => {
    const list = document.getElementById('bonus-list');
    if (!list) return;
    const emptyMsg = list.querySelector('p');
    if (emptyMsg) emptyMsg.remove();
    const idx = list.querySelectorAll('.bonus-item').length;
    list.insertAdjacentHTML('beforeend', `
      <div class="bonus-item" data-idx="${idx}" style="padding: 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 8px; margin-bottom: 8px; background: var(--color-surface, #fff);">
        <div style="display: flex; gap: 8px; margin-bottom: 8px;">
          <input type="text" class="bonus-title" data-idx="${idx}" value="" placeholder="Nome do bonus" style="flex: 1; padding: 8px 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 6px; font-size: 0.813rem;" />
          <input type="text" class="bonus-value" data-idx="${idx}" value="" placeholder="Valor (ex: R$ 97)" style="width: 120px; padding: 8px 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 6px; font-size: 0.813rem;" />
          <button class="bonus-remove-btn" data-idx="${idx}" style="padding: 6px 10px; border: none; background: transparent; color: var(--color-danger, #e53e3e); cursor: pointer;" title="Remover">&#10005;</button>
        </div>
        <textarea class="bonus-desc" data-idx="${idx}" placeholder="Descricao do bonus" style="width: 100%; padding: 8px 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 6px; font-size: 0.813rem; min-height: 50px; resize: vertical; box-sizing: border-box;"></textarea>
      </div>
    `);
  });

  // Add FAQ
  document.getElementById('btn-add-faq')?.addEventListener('click', () => {
    const list = document.getElementById('faq-list');
    if (!list) return;
    const emptyMsg = list.querySelector('p');
    if (emptyMsg) emptyMsg.remove();
    const idx = list.querySelectorAll('.faq-item').length;
    list.insertAdjacentHTML('beforeend', `
      <div class="faq-item" data-idx="${idx}" style="padding: 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 8px; margin-bottom: 8px; background: var(--color-surface, #fff);">
        <input type="text" class="faq-question" data-idx="${idx}" value="" placeholder="Pergunta" style="width: 100%; padding: 8px 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 6px; font-size: 0.813rem; margin-bottom: 8px; box-sizing: border-box;" />
        <textarea class="faq-answer" data-idx="${idx}" placeholder="Resposta" style="width: 100%; padding: 8px 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 6px; font-size: 0.813rem; min-height: 50px; resize: vertical; box-sizing: border-box;"></textarea>
        <button class="faq-remove-btn" data-idx="${idx}" style="margin-top: 6px; padding: 4px 10px; border: none; background: transparent; color: var(--color-danger, #e53e3e); cursor: pointer; font-size: 0.75rem;">Remover</button>
      </div>
    `);
  });

  // Add Step
  document.getElementById('btn-add-step')?.addEventListener('click', () => {
    const list = document.getElementById('steps-list');
    if (!list) return;
    const emptyMsg = list.querySelector('p');
    if (emptyMsg) emptyMsg.remove();
    const idx = list.querySelectorAll('.step-item').length;
    list.insertAdjacentHTML('beforeend', `
      <div class="step-item" data-idx="${idx}" style="display: flex; align-items: flex-start; gap: 12px; padding: 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 8px; margin-bottom: 8px; background: var(--color-surface, #fff);">
        <span style="display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; background: var(--color-primary, #4f46e5); color: #fff; font-size: 0.75rem; font-weight: 700; flex-shrink: 0;">${idx + 1}</span>
        <div style="flex: 1;">
          <input type="text" class="step-title" data-idx="${idx}" value="" placeholder="Titulo da etapa" style="width: 100%; padding: 8px 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 6px; font-size: 0.813rem; margin-bottom: 6px; box-sizing: border-box;" />
          <textarea class="step-desc" data-idx="${idx}" placeholder="Descricao (opcional)" style="width: 100%; padding: 8px 12px; border: 1px solid var(--color-border, #e0e0e0); border-radius: 6px; font-size: 0.813rem; min-height: 40px; resize: vertical; box-sizing: border-box;"></textarea>
        </div>
        <button class="step-remove-btn" data-idx="${idx}" style="padding: 4px 8px; border: none; background: transparent; color: var(--color-danger, #e53e3e); cursor: pointer;" title="Remover">&#10005;</button>
      </div>
    `);
  });
}

function setupGenerateButton(container: HTMLElement, projectId: string, extraction: ExtractionResult): void {
  document.getElementById('btn-generate-page')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-generate-page') as HTMLButtonElement;
    btn.disabled = true;
    btn.textContent = 'Gerando...';

    try {
      const project = await loadProject(projectId);
      if (!project) {
        alert('Erro: projeto nao encontrado');
        return;
      }

      // Collect all form data
      const content = buildProjectContent(container, extraction);

      // Update project with content
      project.content = content;
      project.updatedAt = new Date().toISOString();

      await saveProject(project);

      // Clean up extraction data
      localStorage.removeItem(`lpb_extraction_${projectId}`);

      // Navigate to editor
      window.location.hash = `#/editor/${projectId}`;
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'GERAR MINHA PAGINA';
      alert('Erro ao gerar pagina. Tente novamente.');
      console.error('Generate error:', err);
    }
  });
}

function getFieldValue(id: string): string {
  const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null;
  return el?.value?.trim() || '';
}

function getListValues(listId: string): string[] {
  const inputs = document.querySelectorAll(`.list-input[data-list="${listId}"]`) as NodeListOf<HTMLInputElement>;
  const values: string[] = [];
  inputs.forEach(input => {
    if (input.value.trim()) {
      values.push(input.value.trim());
    }
  });
  return values;
}

function buildProjectContent(container: HTMLElement, extraction: ExtractionResult): ProjectContent {
  const productName = getFieldValue('field-productName');
  const headline = getFieldValue('field-headline');
  const subheadline = getFieldValue('field-subheadline');
  const description = getFieldValue('field-productDescription');
  const deliveryText = getFieldValue('field-deliveryText');
  const primaryCTA = getFieldValue('field-primaryCTA');
  const guaranteeDays = getFieldValue('field-guaranteeDays');
  const guaranteeText = getFieldValue('field-guaranteeText');
  const basicOldPrice = getFieldValue('field-basicOldPrice');
  const basicCurrentPrice = getFieldValue('field-basicCurrentPrice');
  const premiumOldPrice = getFieldValue('field-premiumOldPrice');
  const premiumCurrentPrice = getFieldValue('field-premiumCurrentPrice');

  const benefits = getListValues('benefits');
  const painPoints = getListValues('painPoints');

  // Collect bonuses
  const bonusTitles = container.querySelectorAll('.bonus-title') as NodeListOf<HTMLInputElement>;
  const bonusDescs = container.querySelectorAll('.bonus-desc') as NodeListOf<HTMLTextAreaElement>;
  const bonusValues = container.querySelectorAll('.bonus-value') as NodeListOf<HTMLInputElement>;
  const bonuses: BonusItem[] = [];
  bonusTitles.forEach((input, idx) => {
    if (input.value.trim()) {
      bonuses.push({
        id: crypto.randomUUID(),
        image: null,
        badge: '',
        name: '',
        title: input.value.trim(),
        description: bonusDescs[idx]?.value?.trim() || '',
        oldPrice: bonusValues[idx]?.value?.trim() || '',
        currentPrice: 'Gratis',
      });
    }
  });

  // Collect FAQs
  const faqQuestions = container.querySelectorAll('.faq-question') as NodeListOf<HTMLInputElement>;
  const faqAnswers = container.querySelectorAll('.faq-answer') as NodeListOf<HTMLTextAreaElement>;
  const faqs: FaqItem[] = [];
  faqQuestions.forEach((input, idx) => {
    if (input.value.trim()) {
      faqs.push({
        id: crypto.randomUUID(),
        question: input.value.trim(),
        answer: faqAnswers[idx]?.value?.trim() || '',
      });
    }
  });

  // Collect steps
  const stepTitles = container.querySelectorAll('.step-title') as NodeListOf<HTMLInputElement>;
  const stepDescs = container.querySelectorAll('.step-desc') as NodeListOf<HTMLTextAreaElement>;
  const steps: StepItem[] = [];
  stepTitles.forEach((input, idx) => {
    if (input.value.trim()) {
      steps.push({
        id: crypto.randomUUID(),
        number: idx + 1,
        title: input.value.trim(),
        description: stepDescs[idx]?.value?.trim() || '',
      });
    }
  });

  // Collect testimonials
  const testimonialNames = container.querySelectorAll('.testimonial-name') as NodeListOf<HTMLInputElement>;
  const testimonialContents = container.querySelectorAll('.testimonial-content') as NodeListOf<HTMLTextAreaElement>;
  const testimonials: { name: string; content: string }[] = [];
  testimonialNames.forEach((input, idx) => {
    if (input.value.trim() && testimonialContents[idx]?.value?.trim()) {
      testimonials.push({
        name: input.value.trim(),
        content: testimonialContents[idx].value.trim(),
      });
    }
  });

  // Build the full content object
  const sections: Section[] = [];

  // Hero section
  const heroSection: HeroSection = {
    type: 'hero' as const,
    productBadge: '',
    headline: headline || productName || 'Sua Headline Aqui',
    subheadline: subheadline || description || '',
    deliveryText: deliveryText || '',
    cta: {
      text: primaryCTA || 'Quero comecar agora',
      url: '#comprar',
      actionType: 'open-checkout',
    },
    ctaText: primaryCTA || 'Quero comecar agora',
    ctaUrl: '#comprar',
  };
  sections.push(heroSection);

  // Benefits section
  if (benefits.length > 0) {
    const benefitItems: BenefitItem[] = benefits.map(b => ({ id: crypto.randomUUID(), title: b, description: '' }));
    sections.push({
      type: 'benefits' as const,
      headline: 'Beneficios',
      items: benefitItems,
      visible: true,
    });
  }

  // Pain section
  if (painPoints.length > 0) {
    const painItems: PainPoint[] = painPoints.map(p => ({ id: crypto.randomUUID(), title: p, description: '' }));
    sections.push({
      type: 'pain' as const,
      painHeadline: 'Voce se identifica?',
      painSubheadline: '',
      items: painItems,
      visible: true,
    });
  }

  // Bonuses section
  if (bonuses.length > 0) {
    sections.push({
      type: 'bonuses' as const,
      title: 'Bonus Exclusivos',
      items: bonuses,
      visible: true,
    });
  }

  // Steps section
  if (steps.length > 0) {
    sections.push({
      type: 'steps' as const,
      title: 'Como Funciona',
      items: steps,
      visible: true,
    });
  }

  // Pricing section
  const tiers: PricingTier[] = [];
  if (basicCurrentPrice) {
    const features: string[] = [];
    if (deliveryText) features.push(deliveryText);
    tiers.push({
      name: 'Basico',
      price: `R$ ${basicCurrentPrice}`,
      features,
      ctaText: primaryCTA || 'Quero comecar',
      ctaUrl: '#comprar',
      highlighted: tiers.length === 0,
    });
  }
  if (premiumCurrentPrice) {
    tiers.push({
      name: 'Premium',
      price: `R$ ${premiumCurrentPrice}`,
      features: [],
      ctaText: primaryCTA || 'Quero o Premium',
      ctaUrl: '#comprar',
      highlighted: true,
    });
  }
  if (tiers.length > 0) {
    sections.push({
      type: 'pricing' as const,
      offerHeadline: 'Investimento',
      currency: 'R$',
      basicPlan: {
        name: 'Basico',
        oldPrice: '',
        currentPrice: basicCurrentPrice || '0',
        features: deliveryText ? [deliveryText] : [],
        cta: { text: primaryCTA || 'Quero comecar', url: '#comprar', actionType: 'open-checkout' },
        highlighted: false,
      },
      premiumPlan: {
        name: 'Premium',
        oldPrice: '',
        currentPrice: premiumCurrentPrice || '0',
        features: [],
        cta: { text: primaryCTA || 'Quero o Premium', url: '#comprar', actionType: 'open-checkout' },
        highlighted: true,
      },
      visible: true,
      title: 'Investimento',
      tiers,
    });
  }

  // Guarantee section
  if (guaranteeText || guaranteeDays) {
    sections.push({
      type: 'guarantee' as const,
      title: 'Garantia',
      days: guaranteeDays ? parseInt(guaranteeDays, 10) || 7 : 7,
      description: guaranteeText || `Garantia de ${guaranteeDays} dias`,
      visible: true,
      duration: guaranteeDays ? `${guaranteeDays} dias` : undefined,
    });
  }

  // Testimonials section
  if (testimonials.length > 0) {
    sections.push({
      type: 'testimonials' as const,
      title: 'O que nossos clientes dizem',
      items: testimonials.map(t => ({
        id: crypto.randomUUID(),
        name: t.name,
        description: '',
        content: t.content,
        stars: 5,
      })),
      visible: true,
    });
  }

  // FAQ section
  if (faqs.length > 0) {
    sections.push({
      type: 'faq' as const,
      title: 'Perguntas Frequentes',
      items: faqs,
      visible: true,
    });
  }

  // Footer
  sections.push({
    type: 'footer' as const,
    text: `${new Date().getFullYear()} - Todos os direitos reservados`,
    companyName: productName || 'Minha Empresa',
    links: [],
    copyright: `${new Date().getFullYear()} - Todos os direitos reservados`,
    visible: true,
  });

  const content: ProjectContent = {
    hero: heroSection,
    sections,
    sectionOrder: [],
  };

  // Add optional sections to top-level too
  if (benefits.length > 0) {
    content.benefits = { type: 'benefits', headline: 'Beneficios', items: benefits.map(b => ({ id: crypto.randomUUID(), title: b, description: '' })), visible: true };
  }
  if (painPoints.length > 0) {
    content.pain = { type: 'pain', painHeadline: 'Voce se identifica?', painSubheadline: '', items: painPoints.map(p => ({ id: crypto.randomUUID(), title: p, description: '' })), visible: true };
  }
  if (bonuses.length > 0) {
    content.bonuses = { type: 'bonuses', title: 'Bonus Exclusivos', items: bonuses, visible: true };
  }
  if (steps.length > 0) {
    content.steps = { type: 'steps', title: 'Como Funciona', items: steps, visible: true };
  }
  if (tiers.length > 0) {
    content.pricing = { type: 'pricing', offerHeadline: 'Investimento', currency: 'R$', basicPlan: { name: 'Basico', oldPrice: '', currentPrice: basicCurrentPrice || '0', features: deliveryText ? [deliveryText] : [], cta: { text: primaryCTA || 'Quero comecar', url: '#comprar', actionType: 'open-checkout' }, highlighted: false }, premiumPlan: { name: 'Premium', oldPrice: '', currentPrice: premiumCurrentPrice || '0', features: [], cta: { text: primaryCTA || 'Quero o Premium', url: '#comprar', actionType: 'open-checkout' }, highlighted: true }, visible: true, title: 'Investimento', tiers };
  }
  if (guaranteeText || guaranteeDays) {
    content.guarantee = { type: 'guarantee', title: 'Garantia', days: guaranteeDays ? parseInt(guaranteeDays, 10) || 7 : 7, description: guaranteeText || `Garantia de ${guaranteeDays} dias`, visible: true, duration: guaranteeDays ? `${guaranteeDays} dias` : undefined };
  }
  if (testimonials.length > 0) {
    content.testimonials = { type: 'testimonials', title: 'O que nossos clientes dizem', items: testimonials.map(t => ({ id: crypto.randomUUID(), name: t.name, description: '', content: t.content, stars: 5 })), visible: true };
  }
  if (faqs.length > 0) {
    content.faq = { type: 'faq', title: 'Perguntas Frequentes', items: faqs, visible: true };
  }

  return content;
}
