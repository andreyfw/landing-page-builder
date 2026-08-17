// ============================================================
// Section Tree - Left Panel
// ============================================================

import type { SectionOrder } from '../../shared/types.js';
import { store } from '../store.js';

export interface SectionDef {
  id: string;
  label: string;
  icon: string;
}

export const SECTION_DEFINITIONS: SectionDef[] = [
  { id: 'topOfferBar', label: 'Oferta do dia', icon: '\u23F0' },
  { id: 'hero', label: 'Hero', icon: '\u2B50' },
  { id: 'productMockup', label: 'Mockup principal', icon: '\uD83D\uDCF7' },
  { id: 'productPreview', label: 'Apresentacao', icon: '\uD83D\uDCDD' },
  { id: 'carousel', label: 'Carrossel', icon: '\uD83C\uDFA0' },
  { id: 'bonuses', label: 'Bonus', icon: '\uD83C\uDF81' },
  { id: 'benefits', label: 'Beneficios', icon: '\u2705' },
  { id: 'pain', label: 'Dor', icon: '\uD83D\uDCA2' },
  { id: 'pricingIntro', label: 'Oferta', icon: '\uD83D\uDCB0' },
  { id: 'pricingBasic', label: 'Plano basico', icon: '\uD83D\uDCE6' },
  { id: 'pricingPremium', label: 'Plano premium', icon: '\uD83D\uDC8E' },
  { id: 'guarantee', label: 'Garantia', icon: '\uD83D\uDEE1' },
  { id: 'testimonials', label: 'Depoimentos', icon: '\uD83D\uDCAC' },
  { id: 'steps', label: 'Como funciona', icon: '\uD83D\uDC63' },
  { id: 'faq', label: 'FAQ', icon: '\u2753' },
  { id: 'footer', label: 'Rodape', icon: '\uD83D\uDCC3' },
];

export function renderSectionTree(container: HTMLElement): void {
  const state = store.getState();
  const content = state.currentProject?.content;
  const selectedSection = state.editorState.selectedSection;
  const sectionOrder = content?.sectionOrder || getDefaultSectionOrder();

  let html = '<div class="section-tree">';

  sectionOrder.forEach((so, index) => {
    const def = SECTION_DEFINITIONS.find(d => d.id === so.id);
    if (!def) return;

    const isSelected = selectedSection === so.id;
    const isVisible = so.visible !== false;
    const selectedClass = isSelected ? 'section-tree-item--selected' : '';
    const hiddenClass = !isVisible ? 'section-tree-item--hidden' : '';

    html += `
      <div class="section-tree-item ${selectedClass} ${hiddenClass}" 
           data-section-id="${def.id}" 
           data-index="${index}"
           draggable="true">
        <span class="section-tree-drag">&#9776;</span>
        <span class="section-tree-icon">${def.icon}</span>
        <span class="section-tree-label">${def.label}</span>
        <button class="section-tree-visibility" data-toggle-id="${def.id}" title="${isVisible ? 'Ocultar' : 'Mostrar'}">
          ${isVisible ? '&#128065;' : '&#128064;'}
        </button>
      </div>
    `;
  });

  html += '</div>';
  container.innerHTML = html;

  // Attach events
  attachSectionTreeEvents(container);
}

function attachSectionTreeEvents(container: HTMLElement): void {
  // Click to select section
  container.querySelectorAll('.section-tree-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('section-tree-visibility')) return;

      const sectionId = (item as HTMLElement).dataset.sectionId;
      if (sectionId) {
        store.setEditorState({ selectedSection: sectionId, selectedElement: null });
        // Scroll preview to section
        const previewEl = document.querySelector(`[data-section="${sectionId}"]`);
        if (previewEl) {
          previewEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    });
  });

  // Visibility toggle
  container.querySelectorAll('.section-tree-visibility').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const toggleId = (btn as HTMLElement).dataset.toggleId;
      if (toggleId) {
        toggleSectionVisibility(toggleId);
      }
    });
  });

  // Drag and drop reorder
  let draggedIndex: number | null = null;

  container.querySelectorAll('.section-tree-item').forEach(item => {
    item.addEventListener('dragstart', (e) => {
      draggedIndex = parseInt((item as HTMLElement).dataset.index || '0', 10);
      (item as HTMLElement).classList.add('section-tree-item--dragging');
      (e as DragEvent).dataTransfer!.effectAllowed = 'move';
    });

    item.addEventListener('dragend', () => {
      (item as HTMLElement).classList.remove('section-tree-item--dragging');
      draggedIndex = null;
      container.querySelectorAll('.section-tree-item--dragover').forEach(el => {
        el.classList.remove('section-tree-item--dragover');
      });
    });

    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      (item as HTMLElement).classList.add('section-tree-item--dragover');
    });

    item.addEventListener('dragleave', () => {
      (item as HTMLElement).classList.remove('section-tree-item--dragover');
    });

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      (item as HTMLElement).classList.remove('section-tree-item--dragover');
      const dropIndex = parseInt((item as HTMLElement).dataset.index || '0', 10);
      if (draggedIndex !== null && draggedIndex !== dropIndex) {
        reorderSections(draggedIndex, dropIndex);
      }
    });
  });
}

function toggleSectionVisibility(sectionId: string): void {
  const state = store.getState();
  const project = state.currentProject;
  if (!project) return;

  const content = { ...project.content };
  const sectionOrder = [...(content.sectionOrder || getDefaultSectionOrder())];
  const index = sectionOrder.findIndex(s => s.id === sectionId);
  if (index >= 0) {
    sectionOrder[index] = { ...sectionOrder[index], visible: !sectionOrder[index].visible };
  }
  content.sectionOrder = sectionOrder;
  store.updateProjectContent(content);
}

function reorderSections(fromIndex: number, toIndex: number): void {
  const state = store.getState();
  const project = state.currentProject;
  if (!project) return;

  const content = { ...project.content };
  const sectionOrder = [...(content.sectionOrder || getDefaultSectionOrder())];
  const [moved] = sectionOrder.splice(fromIndex, 1);
  sectionOrder.splice(toIndex, 0, moved);
  content.sectionOrder = sectionOrder;
  store.updateProjectContent(content);
}

export function getDefaultSectionOrder(): SectionOrder[] {
  return SECTION_DEFINITIONS.map(def => ({
    id: def.id,
    visible: true,
  }));
}
