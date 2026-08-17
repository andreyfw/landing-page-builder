// ============================================================
// Properties Panel - Right Panel
// ============================================================

import { store } from '../store.js';
import { renderHeroEditor } from './editors/HeroEditor.js';
import { renderPricingEditor } from './editors/PricingEditor.js';
import { renderImageEditor } from './editors/ImageEditor.js';
import { renderCarouselEditor } from './editors/CarouselEditor.js';
import { renderBonusEditor } from './editors/BonusEditor.js';
import { renderBenefitEditor } from './editors/BenefitEditor.js';
import { renderPainEditor } from './editors/PainEditor.js';
import { renderTestimonialEditor } from './editors/TestimonialEditor.js';
import { renderFAQEditor } from './editors/FAQEditor.js';
import { renderStepsEditor } from './editors/StepsEditor.js';
import { renderGuaranteeEditor } from './editors/GuaranteeEditor.js';
import { renderDateEditor } from './editors/DateEditor.js';
import { renderFooterEditor } from './editors/FooterEditor.js';
import { renderUpgradeModalEditor } from './editors/UpgradeModalEditor.js';
import { renderSEOEditor } from './editors/SEOEditor.js';

export function renderPropertiesPanel(container: HTMLElement): void {
  const state = store.getState();
  const selectedSection = state.editorState.selectedSection;
  const content = state.currentProject?.content;

  if (!selectedSection || !content) {
    container.innerHTML = `
      <div class="properties-empty">
        <p class="text-muted text-sm">Selecione um elemento para editar</p>
      </div>
    `;
    return;
  }

  let editorHtml = '';
  let title = '';

  switch (selectedSection) {
    case 'topOfferBar':
      title = 'Oferta do dia';
      editorHtml = renderDateEditor(content.topOfferBar);
      break;
    case 'hero':
      title = 'Hero';
      editorHtml = renderHeroEditor(content.hero);
      break;
    case 'productMockup':
      title = 'Mockup Principal';
      editorHtml = renderImageEditor(content.productMockup?.image || null, 'productMockup', 1080, 1350);
      break;
    case 'productPreview':
      title = 'Apresentacao';
      editorHtml = renderProductPreviewEditor(content.productPreview);
      break;
    case 'carousel':
      title = 'Carrossel';
      editorHtml = renderCarouselEditor(content.carousel);
      break;
    case 'bonuses':
      title = 'Bonus';
      editorHtml = renderBonusEditor(content.bonuses);
      break;
    case 'benefits':
      title = 'Beneficios';
      editorHtml = renderBenefitEditor(content.benefits);
      break;
    case 'pain':
      title = 'Dor';
      editorHtml = renderPainEditor(content.pain);
      break;
    case 'pricingIntro':
    case 'pricingBasic':
    case 'pricingPremium':
    case 'pricing-basic':
    case 'pricing-premium':
      title = 'Precos';
      editorHtml = renderPricingEditor(content.pricing);
      break;
    case 'guarantee':
      title = 'Garantia';
      editorHtml = renderGuaranteeEditor(content.guarantee);
      break;
    case 'testimonials':
      title = 'Depoimentos';
      editorHtml = renderTestimonialEditor(content.testimonials);
      break;
    case 'steps':
      title = 'Como funciona';
      editorHtml = renderStepsEditor(content.steps);
      break;
    case 'faq':
      title = 'FAQ';
      editorHtml = renderFAQEditor(content.faq);
      break;
    case 'footer':
      title = 'Rodape';
      editorHtml = renderFooterEditor(content.footer);
      break;
    case 'upgradeModal':
      title = 'Modal de Upgrade';
      editorHtml = renderUpgradeModalEditor(content.upgradeModal);
      break;
    case 'seo':
      title = 'SEO';
      editorHtml = renderSEOEditor(content.seo);
      break;
    default:
      editorHtml = '<p class="text-muted text-sm">Editor nao disponivel para esta secao</p>';
      title = 'Propriedades';
  }

  container.innerHTML = `
    <div class="properties-header">
      <h3 class="properties-title">${title}</h3>
    </div>
    <div class="properties-body">
      ${editorHtml}
    </div>
  `;

  // Attach events for the rendered editor
  attachEditorEvents(container, selectedSection);
}

function renderProductPreviewEditor(section: { previewHeadline?: string; previewSubheadline?: string } | undefined): string {
  const headline = section?.previewHeadline || '';
  const subheadline = section?.previewSubheadline || '';

  return `
    <div class="editor-field">
      <label class="editor-label">Titulo</label>
      <input type="text" class="editor-input" data-field="previewHeadline" value="${escapeAttr(headline)}" />
    </div>
    <div class="editor-field">
      <label class="editor-label">Subtitulo</label>
      <textarea class="editor-textarea" data-field="previewSubheadline">${escapeHtml(subheadline)}</textarea>
    </div>
  `;
}

function attachEditorEvents(container: HTMLElement, sectionId: string): void {
  // Generic input/textarea change handler
  container.querySelectorAll('.editor-input, .editor-textarea, .editor-select').forEach(input => {
    const handler = () => {
      const field = (input as HTMLElement).dataset.field;
      if (!field) return;
      const value = (input as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
      updateSectionField(sectionId, field, value);
    };
    input.addEventListener('input', handler);
    input.addEventListener('change', handler);
  });

  // Checkbox handlers
  container.querySelectorAll('.editor-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      const field = (checkbox as HTMLElement).dataset.field;
      if (!field) return;
      const value = (checkbox as HTMLInputElement).checked;
      updateSectionField(sectionId, field, value);
    });
  });

  // Image upload handlers
  container.querySelectorAll('.editor-file-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const fileInput = e.target as HTMLInputElement;
      const file = fileInput.files?.[0];
      if (!file) return;

      const field = fileInput.dataset.field || 'image';
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        handleImageUpload(sectionId, field, base64, file.name);
      };
      reader.readAsDataURL(file);
    });
  });

  // Remove image handlers
  container.querySelectorAll('.editor-remove-image').forEach(btn => {
    btn.addEventListener('click', () => {
      const field = (btn as HTMLElement).dataset.field || 'image';
      handleImageRemove(sectionId, field);
    });
  });

  // List item add/remove handlers
  container.querySelectorAll('[data-action="add-item"]').forEach(btn => {
    btn.addEventListener('click', () => {
      addListItem(sectionId);
    });
  });

  container.querySelectorAll('[data-action="remove-item"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = parseInt((btn as HTMLElement).dataset.index || '0', 10);
      removeListItem(sectionId, index);
    });
  });
}

function updateSectionField(sectionId: string, field: string, value: string | boolean | number): void {
  const state = store.getState();
  const project = state.currentProject;
  if (!project) return;

  const content = JSON.parse(JSON.stringify(project.content));

  // Map editor section IDs to content properties
  const sectionKey = getSectionKey(sectionId);

  if (sectionKey && content[sectionKey]) {
    content[sectionKey][field] = value;
  } else if (sectionId === 'productPreview') {
    if (!content.productPreview) {
      content.productPreview = { type: 'productPreview', previewHeadline: '', previewSubheadline: '', visible: true };
    }
    content.productPreview[field] = value;
  }

  store.updateProjectContent(content);
}

function getSectionKey(sectionId: string): string | null {
  const map: Record<string, string> = {
    topOfferBar: 'topOfferBar',
    hero: 'hero',
    productMockup: 'productMockup',
    productPreview: 'productPreview',
    carousel: 'carousel',
    bonuses: 'bonuses',
    benefits: 'benefits',
    pain: 'pain',
    pricingIntro: 'pricing',
    pricingBasic: 'pricing',
    pricingPremium: 'pricing',
    'pricing-basic': 'pricing',
    'pricing-premium': 'pricing',
    guarantee: 'guarantee',
    testimonials: 'testimonials',
    steps: 'steps',
    faq: 'faq',
    footer: 'footer',
    upgradeModal: 'upgradeModal',
    seo: 'seo',
  };
  return map[sectionId] || null;
}

function handleImageUpload(sectionId: string, field: string, base64: string, filename: string): void {
  const state = store.getState();
  const project = state.currentProject;
  if (!project) return;

  const content = JSON.parse(JSON.stringify(project.content));

  // Validate file type from the base64 header
  const img = new Image();
  img.onload = () => {
    const imageConfig = {
      src: base64,
      alt: filename,
      width: img.width,
      height: img.height,
    };

    if (sectionId === 'productMockup') {
      if (!content.productMockup) {
        content.productMockup = { type: 'productMockup', image: null, visible: true };
      }
      content.productMockup.image = imageConfig;

      // Show proportion warning if needed
      const expectedRatio = 1080 / 1350;
      const actualRatio = img.width / img.height;
      if (Math.abs(actualRatio - expectedRatio) > 0.1) {
        store.showNotification('Aviso: A proporcao da imagem difere do recomendado (1080x1350)');
      }
    } else {
      const sectionKey = getSectionKey(sectionId);
      if (sectionKey && content[sectionKey]) {
        content[sectionKey][field] = imageConfig;
      }
    }

    store.updateProjectContent(content);
  };
  img.src = base64;
}

function handleImageRemove(sectionId: string, _field: string): void {
  const state = store.getState();
  const project = state.currentProject;
  if (!project) return;

  const content = JSON.parse(JSON.stringify(project.content));

  if (sectionId === 'productMockup' && content.productMockup) {
    content.productMockup.image = null;
  }

  store.updateProjectContent(content);
}

function addListItem(sectionId: string): void {
  const state = store.getState();
  const project = state.currentProject;
  if (!project) return;

  const content = JSON.parse(JSON.stringify(project.content));
  const sectionKey = getSectionKey(sectionId);
  if (!sectionKey || !content[sectionKey]) return;

  const section = content[sectionKey];
  if (!section.items) section.items = [];

  const id = crypto.randomUUID();

  switch (sectionId) {
    case 'benefits':
      section.items.push({ id, title: 'Novo beneficio', description: '' });
      break;
    case 'pain':
      section.items.push({ id, title: 'Novo ponto de dor', description: '' });
      break;
    case 'testimonials':
      section.items.push({ id, name: 'Nome', description: '', content: 'Depoimento', stars: 5 });
      break;
    case 'steps':
      section.items.push({ id, title: 'Nova etapa', description: '' });
      break;
    case 'faq':
      section.items.push({ id, question: 'Nova pergunta', answer: 'Resposta' });
      break;
    case 'bonuses':
      section.items.push({ id, image: null, badge: '', name: 'Novo bonus', title: '', description: '', oldPrice: '', currentPrice: 'Gratis' });
      break;
    default:
      break;
  }

  store.updateProjectContent(content);
}

function removeListItem(sectionId: string, index: number): void {
  const state = store.getState();
  const project = state.currentProject;
  if (!project) return;

  const content = JSON.parse(JSON.stringify(project.content));
  const sectionKey = getSectionKey(sectionId);
  if (!sectionKey || !content[sectionKey]) return;

  const section = content[sectionKey];
  if (section.items && index >= 0 && index < section.items.length) {
    section.items.splice(index, 1);
  }

  store.updateProjectContent(content);
}

function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
