// ============================================================
// Landing Page Builder - Visual Editor Page
// ============================================================

import { store } from '../store.js';
import type { AppState } from '../../shared/types.js';
import { renderSectionTree, getDefaultSectionOrder } from '../components/section-tree.js';
import { renderMobilePreview } from '../components/mobile-preview.js';
import { renderPropertiesPanel } from '../components/properties-panel.js';
import { loadProject, saveProject } from '../services/storage.js';

let autoSaveTimeout: ReturnType<typeof setTimeout> | null = null;
let storeSubscription: string | null = null;

export function renderEditorPage(container: HTMLElement, projectId: string): void {
  // Cleanup previous subscription
  if (storeSubscription) {
    store.unsubscribe(storeSubscription);
    storeSubscription = null;
  }

  container.innerHTML = `
    <div class="editor-page">
      <header class="editor-toolbar">
        <div class="editor-toolbar-left">
          <a href="#/dashboard" class="editor-back-btn" title="Voltar ao painel">&larr;</a>
          <span class="editor-project-name" id="editor-project-name" contenteditable="true">Carregando...</span>
          <span class="editor-save-status" id="editor-save-status"></span>
        </div>
        <div class="editor-toolbar-center">
          <button class="editor-tool-btn" id="btn-undo" title="Desfazer (Ctrl+Z)" disabled>&#8630;</button>
          <button class="editor-tool-btn" id="btn-redo" title="Refazer (Ctrl+Y)" disabled>&#8631;</button>
          <div class="editor-width-selector">
            <button class="editor-width-btn" data-width="360">360</button>
            <button class="editor-width-btn active" data-width="390">390</button>
            <button class="editor-width-btn" data-width="375">375</button>
            <button class="editor-width-btn" data-width="412">412</button>
            <button class="editor-width-btn" data-width="430">430</button>
          </div>
        </div>
        <div class="editor-toolbar-right">
          <button class="editor-tool-btn" id="btn-preview" title="Visualizar">Preview</button>
          <button class="editor-tool-btn editor-tool-btn--primary" id="btn-publish">Publicar</button>
        </div>
      </header>
      <div class="editor-body">
        <aside class="editor-sidebar" id="editor-sidebar">
          <div class="editor-sidebar-header">
            <h3>Secoes</h3>
          </div>
          <div class="editor-sidebar-content" id="sections-list"></div>
        </aside>
        <main class="editor-canvas" id="editor-canvas">
          <div class="editor-canvas-inner" id="editor-preview"></div>
        </main>
        <aside class="editor-properties" id="editor-properties">
          <div class="editor-properties-content" id="properties-panel">
            <div class="properties-empty">
              <p class="text-muted text-sm">Selecione um elemento para editar</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  // Load the project
  initEditor(projectId);
}

async function initEditor(projectId: string): Promise<void> {
  const project = await loadProject(projectId);
  if (!project) {
    window.location.hash = '#/dashboard';
    return;
  }

  // Ensure content has sectionOrder
  if (!project.content.sectionOrder || project.content.sectionOrder.length === 0) {
    project.content.sectionOrder = getDefaultSectionOrder();
    store.setCurrentProject(project);
  }

  // Set project name
  const nameEl = document.getElementById('editor-project-name');
  if (nameEl) {
    nameEl.textContent = project.name;
    nameEl.addEventListener('blur', () => {
      const newName = nameEl.textContent || project.name;
      if (newName !== project.name) {
        const current = store.getState().currentProject;
        if (current) {
          store.setCurrentProject({ ...current, name: newName });
          triggerAutoSave();
        }
      }
    });
  }

  // Render initial state
  renderAllPanels();

  // Subscribe to store changes to re-render
  storeSubscription = store.subscribe(onStateChange);

  // Setup toolbar events
  setupToolbarEvents(projectId);

  // Setup keyboard shortcuts
  setupKeyboardShortcuts();
}

function onStateChange(_state: AppState): void {
  renderAllPanels();
  updateToolbarState();
  triggerAutoSave();
}

function renderAllPanels(): void {
  const sectionsContainer = document.getElementById('sections-list');
  const previewContainer = document.getElementById('editor-preview');
  const propertiesContainer = document.getElementById('properties-panel');

  if (sectionsContainer) renderSectionTree(sectionsContainer);
  if (previewContainer) renderMobilePreview(previewContainer);
  if (propertiesContainer) renderPropertiesPanel(propertiesContainer);
}

function updateToolbarState(): void {
  const state = store.getState();
  const undoBtn = document.getElementById('btn-undo') as HTMLButtonElement | null;
  const redoBtn = document.getElementById('btn-redo') as HTMLButtonElement | null;

  if (undoBtn) {
    undoBtn.disabled = state.historyIndex <= 0;
  }
  if (redoBtn) {
    redoBtn.disabled = state.historyIndex >= state.history.length - 1;
  }
}

function setupToolbarEvents(projectId: string): void {
  // Undo / Redo
  document.getElementById('btn-undo')?.addEventListener('click', () => store.undo());
  document.getElementById('btn-redo')?.addEventListener('click', () => store.redo());

  // Preview
  document.getElementById('btn-preview')?.addEventListener('click', () => {
    window.location.hash = `#/preview/${projectId}`;
  });

  // Publish
  document.getElementById('btn-publish')?.addEventListener('click', async () => {
    const { publishProject } = await import('../services/storage.js');
    await publishProject(projectId);
    store.showNotification('Pagina publicada com sucesso!');
  });

  // Width selector
  document.querySelectorAll('.editor-width-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const width = parseInt((btn as HTMLElement).dataset.width || '390', 10);
      store.setEditorState({ previewWidth: width });
      document.querySelectorAll('.editor-width-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

function setupKeyboardShortcuts(): void {
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        store.redo();
      } else {
        store.undo();
      }
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
      e.preventDefault();
      store.redo();
    }
  });
}

function triggerAutoSave(): void {
  if (autoSaveTimeout) {
    clearTimeout(autoSaveTimeout);
  }

  const statusEl = document.getElementById('editor-save-status');
  if (statusEl) statusEl.textContent = '';

  autoSaveTimeout = setTimeout(async () => {
    const project = store.getState().currentProject;
    if (!project) return;

    const statusElement = document.getElementById('editor-save-status');
    if (statusElement) statusElement.textContent = 'Salvando...';

    try {
      await saveProject(project);
      if (statusElement) statusElement.textContent = 'Salvo \u2713';
      setTimeout(() => {
        if (statusElement) statusElement.textContent = '';
      }, 2000);
    } catch {
      if (statusElement) statusElement.textContent = 'Erro ao salvar';
    }
  }, 1000);
}
