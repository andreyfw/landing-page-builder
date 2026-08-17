// ============================================================
// Page Completeness Checklist
// ============================================================

import { store } from '../../store.js';
import type { ProjectContent } from '../../../shared/types.js';

interface ChecklistItem {
  id: string;
  label: string;
  sectionId: string;
  check: (content: ProjectContent) => boolean;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'headline',
    label: 'Headline',
    sectionId: 'hero',
    check: (c) => !!(c.hero && c.hero.headline && c.hero.headline.length > 0 && c.hero.headline !== 'Seu titulo principal aqui'),
  },
  {
    id: 'description',
    label: 'Descricao',
    sectionId: 'hero',
    check: (c) => !!(c.hero && c.hero.subheadline && c.hero.subheadline.length > 0 && c.hero.subheadline !== 'Sua descricao secundaria'),
  },
  {
    id: 'price',
    label: 'Preco',
    sectionId: 'pricingIntro',
    check: (c) => !!(c.pricing && (c.pricing.basicPlan?.currentPrice || c.pricing.premiumPlan?.currentPrice)),
  },
  {
    id: 'benefits',
    label: 'Beneficios',
    sectionId: 'benefits',
    check: (c) => !!(c.benefits && c.benefits.items && c.benefits.items.length > 0),
  },
  {
    id: 'mockup',
    label: 'Mockup principal',
    sectionId: 'productMockup',
    check: (c) => !!(c.productMockup && c.productMockup.image && c.productMockup.image.src),
  },
  {
    id: 'carousel',
    label: 'Imagens do carrossel',
    sectionId: 'carousel',
    check: (c) => !!(c.carousel && c.carousel.items && c.carousel.items.length > 0),
  },
  {
    id: 'bonuses',
    label: 'Bonus',
    sectionId: 'bonuses',
    check: (c) => !!(c.bonuses && c.bonuses.items && c.bonuses.items.length > 0),
  },
  {
    id: 'testimonials',
    label: 'Depoimentos',
    sectionId: 'testimonials',
    check: (c) => !!(c.testimonials && c.testimonials.items && c.testimonials.items.length > 0),
  },
  {
    id: 'cta',
    label: 'CTA / Checkout',
    sectionId: 'hero',
    check: (c) => !!(c.hero && c.hero.cta && c.hero.cta.text && c.hero.cta.url),
  },
  {
    id: 'faq',
    label: 'FAQ',
    sectionId: 'faq',
    check: (c) => !!(c.faq && c.faq.items && c.faq.items.length > 0),
  },
  {
    id: 'guarantee',
    label: 'Garantia',
    sectionId: 'guarantee',
    check: (c) => !!(c.guarantee && c.guarantee.description && c.guarantee.description.length > 0),
  },
];

export function renderChecklist(container: HTMLElement): void {
  const state = store.getState();
  const content = state.currentProject?.content;

  if (!content) {
    container.innerHTML = '<p class="text-muted">Nenhum projeto carregado</p>';
    return;
  }

  const results = CHECKLIST_ITEMS.map(item => ({
    ...item,
    completed: item.check(content),
  }));

  const completedCount = results.filter(r => r.completed).length;
  const total = results.length;
  const percentage = Math.round((completedCount / total) * 100);

  const itemsHtml = results.map(r => `
    <div class="checklist-item ${r.completed ? 'checklist-item--done' : ''}" data-navigate-section="${r.sectionId}">
      <span class="checklist-icon">${r.completed ? '\u2713' : '\u25CB'}</span>
      <span class="checklist-label">${r.label}</span>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="checklist-panel">
      <h3 class="checklist-title">Progresso da sua pagina: ${percentage}%</h3>
      <div class="checklist-progress-bar">
        <div class="checklist-progress-fill" style="width: ${percentage}%;"></div>
      </div>
      <div class="checklist-items">
        ${itemsHtml}
      </div>
    </div>
  `;

  // Click handler to navigate to section
  container.querySelectorAll('[data-navigate-section]').forEach(el => {
    el.addEventListener('click', () => {
      const sectionId = (el as HTMLElement).dataset.navigateSection;
      if (sectionId) {
        store.setEditorState({ selectedSection: sectionId, selectedElement: null });
      }
    });
  });
}
