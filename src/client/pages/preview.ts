// ============================================================
// Landing Page Builder - Full-Screen Preview Page
// ============================================================

import { store } from '../store.js';
import type { ProjectContent } from '../../shared/types.js';
import { loadProject } from '../services/storage.js';
import { getDefaultSectionOrder } from '../components/section-tree.js';
import { renderTopOfferBar } from '../components/template/TopOfferBar.js';
import { renderHeroSection } from '../components/template/HeroSection.js';
import { renderProductMockup } from '../components/template/ProductMockup.js';
import { renderProductPreview } from '../components/template/ProductPreview.js';
import { renderProductCarousel } from '../components/template/ProductCarousel.js';
import { renderBonusesSection } from '../components/template/BonusesSection.js';
import { renderBenefitsSection } from '../components/template/BenefitsSection.js';
import { renderPainSection } from '../components/template/PainSection.js';
import { renderPricingSection } from '../components/template/PricingSection.js';
import { renderPricingCard } from '../components/template/PricingCard.js';
import { renderGuaranteeSection } from '../components/template/GuaranteeSection.js';
import { renderTestimonialsSection } from '../components/template/TestimonialsSection.js';
import { renderStepsSection } from '../components/template/StepsSection.js';
import { renderFAQSection } from '../components/template/FAQSection.js';
import { renderFooter } from '../components/template/Footer.js';
import { renderUpgradeModal } from '../components/template/UpgradeModal.js';

const WIDTHS = [360, 375, 390, 412, 430];

export function renderPreviewPage(container: HTMLElement, projectId: string): void {
  container.innerHTML = `
    <div class="preview-page">
      <header class="preview-toolbar">
        <div class="preview-toolbar-left">
          <a href="#/editor/${escapeHtml(projectId)}" class="btn btn-ghost btn-sm">&#8592; Voltar ao editor</a>
        </div>
        <div class="preview-toolbar-center">
          <div class="preview-width-selector" id="preview-width-selector">
            ${WIDTHS.map(w => `<button class="preview-width-btn${w === 390 ? ' active' : ''}" data-width="${w}">${w}</button>`).join('')}
          </div>
        </div>
        <div class="preview-toolbar-right">
          <button class="btn btn-ghost btn-sm" id="btn-open-new-tab">Abrir em nova aba</button>
        </div>
      </header>
      <main class="preview-body" id="preview-body">
        <div class="preview-phone-frame" id="preview-phone-frame" style="width: 390px;">
          <div class="preview-phone-notch"></div>
          <div class="preview-phone-screen" id="preview-phone-screen">
            <p class="text-muted text-center py-12">Carregando...</p>
          </div>
        </div>
      </main>
    </div>
  `;

  initPreview(projectId);
}

async function initPreview(projectId: string): Promise<void> {
  const project = await loadProject(projectId);
  if (!project) {
    window.location.hash = '#/dashboard';
    return;
  }

  renderPreviewContent(project.content);
  setupPreviewEvents(projectId);
}

function renderPreviewContent(content: ProjectContent): void {
  const screen = document.getElementById('preview-phone-screen');
  if (!screen) return;

  const sectionOrder = content.sectionOrder || getDefaultSectionOrder();
  let html = '';

  for (const so of sectionOrder) {
    if (so.visible === false) continue;
    html += renderSectionClean(so.id, content);
  }

  html += renderUpgradeModal(content.upgradeModal);

  screen.innerHTML = `<div class="preview-content">${html}</div>`;

  // Attach FAQ toggle for preview
  attachPreviewFaqToggle(screen);
}

function renderSectionClean(sectionId: string, content: ProjectContent): string {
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

function attachPreviewFaqToggle(container: HTMLElement): void {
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

function setupPreviewEvents(projectId: string): void {
  // Width selector
  document.querySelectorAll('.preview-width-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const width = parseInt((btn as HTMLElement).dataset.width || '390', 10);
      const frame = document.getElementById('preview-phone-frame');
      if (frame) frame.style.width = `${width}px`;
      document.querySelectorAll('.preview-width-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Open in new tab - navigate to published URL or show in separate window
  document.getElementById('btn-open-new-tab')?.addEventListener('click', () => {
    const project = store.getState().currentProject;
    if (project && project.published && project.slug) {
      window.open(`/p/${project.slug}`, '_blank');
    } else {
      // Open a data URL preview
      window.open(`#/preview/${projectId}`, '_blank');
    }
  });
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
