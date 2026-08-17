// ============================================================
// Landing Page Builder - Visual Editor Page
// ============================================================

import { store } from '../store.js';
import type { AppState } from '../../shared/types.js';
import { renderSectionTree, getDefaultSectionOrder } from '../components/section-tree.js';
import { renderMobilePreview } from '../components/mobile-preview.js';
import { renderPropertiesPanel } from '../components/properties-panel.js';
import { loadProject, saveProject, publishProject as publishProjectService } from '../services/storage.js';
import { renderChecklist } from '../components/editors/checklist.js';
import { exportAsHTML, exportAsJSON, downloadFile } from '../services/exporter.js';

let autoSaveTimeout: ReturnType<typeof setTimeout> | null = null;
let storeSubscription: string | null = null;
let isSaving = false;
let keydownHandler: ((e: KeyboardEvent) => void) | null = null;

export function renderEditorPage(container: HTMLElement, projectId: string): void {
  // Cleanup previous subscription
  if (storeSubscription) {
    store.unsubscribe(storeSubscription);
    storeSubscription = null;
  }
  // Cleanup previous keyboard shortcut listener
  if (keydownHandler) {
    document.removeEventListener('keydown', keydownHandler);
    keydownHandler = null;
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
          <button class="editor-tool-btn" id="btn-checklist" title="Checklist">Checklist</button>
          <button class="editor-tool-btn" id="btn-export" title="Exportar">Exportar</button>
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
  if (!isSaving) {
    triggerAutoSave();
  }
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

  // Checklist
  document.getElementById('btn-checklist')?.addEventListener('click', () => {
    showChecklistModal();
  });

  // Export
  document.getElementById('btn-export')?.addEventListener('click', () => {
    showExportModal();
  });

  // Publish
  document.getElementById('btn-publish')?.addEventListener('click', () => {
    showPublishDialog(projectId);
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

function showChecklistModal(): void {
  const existing = document.getElementById('checklist-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'checklist-modal';
  modal.className = 'editor-modal-overlay';
  modal.innerHTML = `
    <div class="editor-modal-backdrop"></div>
    <div class="editor-modal-content editor-modal-sm">
      <div class="editor-modal-header">
        <h3>Checklist da Pagina</h3>
        <button class="editor-modal-close">&times;</button>
      </div>
      <div class="editor-modal-body" id="checklist-content"></div>
    </div>
  `;
  document.body.appendChild(modal);

  const checklistContent = modal.querySelector('#checklist-content') as HTMLElement;
  if (checklistContent) {
    renderChecklist(checklistContent);
  }

  modal.querySelector('.editor-modal-close')?.addEventListener('click', () => modal.remove());
  modal.querySelector('.editor-modal-backdrop')?.addEventListener('click', () => modal.remove());
}

function showExportModal(): void {
  const existing = document.getElementById('export-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'export-modal';
  modal.className = 'editor-modal-overlay';
  modal.innerHTML = `
    <div class="editor-modal-backdrop"></div>
    <div class="editor-modal-content editor-modal-sm">
      <div class="editor-modal-header">
        <h3>Exportar Projeto</h3>
        <button class="editor-modal-close">&times;</button>
      </div>
      <div class="editor-modal-body">
        <p class="text-muted text-sm" style="margin-bottom:16px;">Escolha o formato de exportacao:</p>
        <button class="btn btn-primary" id="export-html" style="width:100%;margin-bottom:8px;">Exportar HTML</button>
        <button class="btn btn-secondary" id="export-json" style="width:100%;">Exportar JSON</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('.editor-modal-close')?.addEventListener('click', () => modal.remove());
  modal.querySelector('.editor-modal-backdrop')?.addEventListener('click', () => modal.remove());

  modal.querySelector('#export-html')?.addEventListener('click', () => {
    const project = store.getState().currentProject;
    if (project) {
      const html = exportAsHTML(project);
      downloadFile(html, `${project.slug || project.name}.html`, 'text/html');
      store.showNotification('HTML exportado com sucesso!');
    }
    modal.remove();
  });

  modal.querySelector('#export-json')?.addEventListener('click', () => {
    const project = store.getState().currentProject;
    if (project) {
      const json = exportAsJSON(project);
      downloadFile(json, `${project.slug || project.name}.json`, 'application/json');
      store.showNotification('JSON exportado com sucesso!');
    }
    modal.remove();
  });
}

function showPublishDialog(projectId: string): void {
  const existing = document.getElementById('publish-modal');
  if (existing) existing.remove();

  const project = store.getState().currentProject;
  if (!project) return;

  const currentSlug = project.slug || slugify(project.name);
  const baseUrl = window.location.origin;

  const modal = document.createElement('div');
  modal.id = 'publish-modal';
  modal.className = 'editor-modal-overlay';
  modal.innerHTML = `
    <div class="editor-modal-backdrop"></div>
    <div class="editor-modal-content editor-modal-sm">
      <div class="editor-modal-header">
        <h3>Publicar Pagina</h3>
        <button class="editor-modal-close">&times;</button>
      </div>
      <div class="editor-modal-body">
        <label class="form-label" style="margin-bottom:4px;">Slug da URL:</label>
        <input type="text" class="form-input" id="publish-slug" value="${escapeHtmlAttr(currentSlug)}" style="margin-bottom:8px;">
        <p class="text-muted text-sm" id="publish-url-preview" style="margin-bottom:16px;">${escapeHtmlAttr(baseUrl)}/p/${escapeHtmlAttr(currentSlug)}</p>
        <button class="btn btn-primary" id="publish-confirm" style="width:100%;">Confirmar publicacao</button>
        <p class="text-muted text-sm" id="publish-status" style="margin-top:8px;text-align:center;"></p>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const slugInput = modal.querySelector('#publish-slug') as HTMLInputElement;
  const urlPreview = modal.querySelector('#publish-url-preview') as HTMLElement;
  const statusEl = modal.querySelector('#publish-status') as HTMLElement;

  slugInput?.addEventListener('input', () => {
    const slug = slugInput.value.trim();
    urlPreview.textContent = `${baseUrl}/p/${slug}`;
  });

  modal.querySelector('.editor-modal-close')?.addEventListener('click', () => modal.remove());
  modal.querySelector('.editor-modal-backdrop')?.addEventListener('click', () => modal.remove());

  modal.querySelector('#publish-confirm')?.addEventListener('click', async () => {
    const newSlug = slugInput.value.trim();
    if (!newSlug) {
      statusEl.textContent = 'Slug nao pode ser vazio.';
      return;
    }

    statusEl.textContent = 'Publicando...';

    // Update slug if different
    if (newSlug !== project.slug) {
      const updatedProject = { ...project, slug: newSlug };
      store.setCurrentProject(updatedProject);
      await saveProject(updatedProject);
    }

    const result = await publishProjectService(projectId);
    if (result) {
      const publishedUrl = `${baseUrl}/p/${newSlug}`;
      statusEl.innerHTML = `<span style="color:#22c55e;">Pagina publicada!</span><br><a href="${publishedUrl}" target="_blank" style="color:#3b82f6;">${publishedUrl}</a>`;
      store.showNotification('Pagina publicada com sucesso!');
    } else {
      statusEl.textContent = 'Erro ao publicar. Tente novamente.';
    }
  });
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function setupKeyboardShortcuts(): void {
  // Remove any existing handler to prevent stacking
  if (keydownHandler) {
    document.removeEventListener('keydown', keydownHandler);
  }

  keydownHandler = (e: KeyboardEvent) => {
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
  };

  document.addEventListener('keydown', keydownHandler);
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

    isSaving = true;
    try {
      await saveProject(project);
      if (statusElement) statusElement.textContent = 'Salvo \u2713';
      setTimeout(() => {
        if (statusElement) statusElement.textContent = '';
      }, 2000);
    } catch {
      if (statusElement) statusElement.textContent = 'Erro ao salvar';
    } finally {
      isSaving = false;
    }
  }, 1000);
}
