// ============================================================
// Mobile Preview - Center Panel
// ============================================================

import type { ProjectContent } from '../../shared/types.js';
import { store } from '../store.js';
import { getDefaultSectionOrder } from './section-tree.js';
import { renderTopOfferBar } from './template/TopOfferBar.js';
import { renderHeroSection } from './template/HeroSection.js';
import { renderProductMockup } from './template/ProductMockup.js';
import { renderProductPreview } from './template/ProductPreview.js';
import { renderProductCarousel } from './template/ProductCarousel.js';
import { renderBonusesSection } from './template/BonusesSection.js';
import { renderBenefitsSection } from './template/BenefitsSection.js';
import { renderPainSection } from './template/PainSection.js';
import { renderPricingSection } from './template/PricingSection.js';
import { renderPricingCard } from './template/PricingCard.js';
import { renderGuaranteeSection } from './template/GuaranteeSection.js';
import { renderTestimonialsSection } from './template/TestimonialsSection.js';
import { renderStepsSection } from './template/StepsSection.js';
import { renderFAQSection } from './template/FAQSection.js';
import { renderFooter } from './template/Footer.js';
import { renderUpgradeModal } from './template/UpgradeModal.js';

export function renderMobilePreview(container: HTMLElement): void {
  const state = store.getState();
  const content = state.currentProject?.content;
  const previewWidth = state.editorState.previewWidth || 390;

  if (!content) {
    container.innerHTML = '<p class="text-muted text-center py-12">Carregando...</p>';
    return;
  }

  const templateHtml = buildTemplate(content);

  container.innerHTML = `
    <div class="mobile-preview-frame" style="width: ${previewWidth}px;">
      <div class="mobile-preview-notch"></div>
      <div class="mobile-preview-screen">
        ${templateHtml}
      </div>
    </div>
  `;

  // Attach click-to-select and inline editing events
  attachPreviewEvents(container);
  attachFaqToggle(container);
}

function buildTemplate(content: ProjectContent): string {
  const sectionOrder = content.sectionOrder || getDefaultSectionOrder();
  let html = '';

  for (const so of sectionOrder) {
    if (so.visible === false) continue;
    html += renderSection(so.id, content);
  }

  // Upgrade Modal (rendered at end, hidden by default)
  html += renderUpgradeModal(content.upgradeModal);

  return html;
}

function renderSection(sectionId: string, content: ProjectContent): string {
  switch (sectionId) {
    case 'topOfferBar':
      return renderTopOfferBar(content.topOfferBar);
    case 'hero':
      return renderHeroSection(content.hero);
    case 'productMockup':
      return renderProductMockup(content.productMockup);
    case 'productPreview':
      return renderProductPreview(content.productPreview);
    case 'carousel':
      return renderProductCarousel(content.carousel);
    case 'bonuses':
      return renderBonusesSection(content.bonuses);
    case 'benefits':
      return renderBenefitsSection(content.benefits);
    case 'pain':
      return renderPainSection(content.pain);
    case 'pricingIntro':
      return renderPricingSection(content.pricing);
    case 'pricingBasic':
      return renderPricingCard(content.pricing?.basicPlan, 'basic', content.pricing?.currency || 'R$');
    case 'pricingPremium':
      return renderPricingCard(content.pricing?.premiumPlan, 'premium', content.pricing?.currency || 'R$');
    case 'guarantee':
      return renderGuaranteeSection(content.guarantee);
    case 'testimonials':
      return renderTestimonialsSection(content.testimonials);
    case 'steps':
      return renderStepsSection(content.steps);
    case 'faq':
      return renderFAQSection(content.faq);
    case 'footer':
      return renderFooter(content.footer);
    default:
      return '';
  }
}

function attachPreviewEvents(container: HTMLElement): void {
  const screen = container.querySelector('.mobile-preview-screen');
  if (!screen) return;

  // Click to select
  screen.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const sectionEl = target.closest('[data-section]') as HTMLElement;
    if (!sectionEl) return;

    const sectionId = sectionEl.dataset.section || null;
    const fieldName = sectionEl.dataset.field || null;

    // Remove previous selection highlights
    screen.querySelectorAll('.tpl-selected').forEach(el => el.classList.remove('tpl-selected'));
    sectionEl.classList.add('tpl-selected');

    store.setEditorState({
      selectedSection: sectionId,
      selectedElement: fieldName,
    });
  });

  // Hover highlight
  screen.addEventListener('mouseover', (e) => {
    const target = e.target as HTMLElement;
    const sectionEl = target.closest('[data-section]') as HTMLElement;
    screen.querySelectorAll('.tpl-hover').forEach(el => el.classList.remove('tpl-hover'));
    if (sectionEl) {
      sectionEl.classList.add('tpl-hover');
    }
  });

  screen.addEventListener('mouseout', () => {
    screen.querySelectorAll('.tpl-hover').forEach(el => el.classList.remove('tpl-hover'));
  });

  // Double-click for inline editing
  screen.addEventListener('dblclick', (e) => {
    const target = e.target as HTMLElement;
    const sectionEl = target.closest('[data-field]') as HTMLElement;
    if (!sectionEl) return;

    const field = sectionEl.dataset.field;
    const section = sectionEl.dataset.section;

    // Only allow inline editing on text content (not images, not complex sections)
    if (!field || !section) return;
    if (field === 'image' || field === 'items' || field === 'cta') return;

    // Make editable
    sectionEl.setAttribute('contenteditable', 'true');
    sectionEl.classList.add('tpl-inline-editing');
    sectionEl.focus();

    const finishEdit = () => {
      sectionEl.removeAttribute('contenteditable');
      sectionEl.classList.remove('tpl-inline-editing');
      const newValue = sectionEl.textContent || '';
      updateFieldValue(section, field, newValue);
    };

    sectionEl.addEventListener('blur', finishEdit, { once: true });
    sectionEl.addEventListener('keydown', (ke) => {
      if ((ke as KeyboardEvent).key === 'Enter') {
        (ke as KeyboardEvent).preventDefault();
        sectionEl.blur();
      }
    });
  });
}

function attachFaqToggle(container: HTMLElement): void {
  container.querySelectorAll('[data-faq-toggle]').forEach(question => {
    question.addEventListener('click', () => {
      const index = (question as HTMLElement).dataset.faqToggle;
      const answer = container.querySelector(`[data-faq-answer="${index}"]`) as HTMLElement;
      if (answer) {
        const isOpen = answer.classList.contains('tpl-faq-answer--open');
        answer.classList.toggle('tpl-faq-answer--open', !isOpen);
        const arrow = question.querySelector('.tpl-faq-arrow') as HTMLElement;
        if (arrow) {
          arrow.style.transform = isOpen ? '' : 'rotate(180deg)';
        }
      }
    });
  });
}

function updateFieldValue(sectionId: string, field: string, value: string): void {
  const state = store.getState();
  const project = state.currentProject;
  if (!project) return;

  const content = JSON.parse(JSON.stringify(project.content)) as ProjectContent;

  // Use type-safe indexing approach
  const sectionMap: Record<string, keyof ProjectContent> = {
    topOfferBar: 'topOfferBar',
    hero: 'hero',
    productPreview: 'productPreview',
    carousel: 'carousel',
    productMockup: 'productMockup',
    bonuses: 'bonuses',
    benefits: 'benefits',
    pain: 'pain',
    pricing: 'pricing',
    guarantee: 'guarantee',
    testimonials: 'testimonials',
    steps: 'steps',
    faq: 'faq',
    footer: 'footer',
    upgradeModal: 'upgradeModal',
  };

  const key = sectionMap[sectionId];
  if (key && content[key]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (content[key] as any)[field] = value;
  }

  store.updateProjectContent(content);
}
