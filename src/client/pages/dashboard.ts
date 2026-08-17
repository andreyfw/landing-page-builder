// ============================================================
// Landing Page Builder - Dashboard Page
// ============================================================

import { store } from '../store.js';
import { logout } from '../services/auth.js';
import { listProjects, deleteProject, duplicateProject, publishProject } from '../services/storage.js';
import { formatRelativeTime } from '../utils/time.js';
import { showConfirmDialog } from '../utils/dialog.js';
import type { Project } from '../../shared/types.js';

function escapeHtml(str: string): string {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function getStatusBadge(project: Project): string {
  if (project.published) {
    return `<span style="
      display: inline-block;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
      background: var(--color-success-bg, #f0fdf4);
      color: var(--color-success, #16a34a);
      border: 1px solid var(--color-success-border, #bbf7d0);
    ">Publicado</span>`;
  }
  return `<span style="
    display: inline-block;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 500;
    background: var(--color-warning-bg, #fffbeb);
    color: var(--color-warning, #d97706);
    border: 1px solid var(--color-warning-border, #fde68a);
  ">Rascunho</span>`;
}

function renderProjectCard(project: Project): string {
  return `
    <div class="project-card" data-id="${escapeHtml(project.id)}" style="
      background: var(--color-surface, #fff);
      border-radius: 12px;
      border: 1px solid var(--color-border, #e0e0e0);
      padding: 20px;
      transition: box-shadow 0.2s, transform 0.2s;
      cursor: default;
    ">
      <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px;">
        <h3 style="margin: 0; font-size: 1rem; font-weight: 600; color: var(--color-text, #1a1a1a);">
          ${escapeHtml(project.name)}
        </h3>
        ${getStatusBadge(project)}
      </div>

      <p style="margin: 0 0 16px 0; font-size: 0.813rem; color: var(--color-text-muted, #666);">
        Editado ${formatRelativeTime(project.updatedAt)}
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <button class="action-edit" data-id="${escapeHtml(project.id)}" style="
          padding: 6px 12px;
          border-radius: 6px;
          border: 1px solid var(--color-border, #e0e0e0);
          background: transparent;
          color: var(--color-text, #1a1a1a);
          font-size: 0.75rem;
          cursor: pointer;
          font-weight: 500;
        ">Editar</button>
        <button class="action-preview" data-id="${escapeHtml(project.id)}" style="
          padding: 6px 12px;
          border-radius: 6px;
          border: 1px solid var(--color-border, #e0e0e0);
          background: transparent;
          color: var(--color-text, #1a1a1a);
          font-size: 0.75rem;
          cursor: pointer;
          font-weight: 500;
        ">Visualizar</button>
        <button class="action-duplicate" data-id="${escapeHtml(project.id)}" style="
          padding: 6px 12px;
          border-radius: 6px;
          border: 1px solid var(--color-border, #e0e0e0);
          background: transparent;
          color: var(--color-text, #1a1a1a);
          font-size: 0.75rem;
          cursor: pointer;
          font-weight: 500;
        ">Duplicar</button>
        <button class="action-delete" data-id="${escapeHtml(project.id)}" style="
          padding: 6px 12px;
          border-radius: 6px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--color-danger, #e53e3e);
          font-size: 0.75rem;
          cursor: pointer;
          font-weight: 500;
        ">Excluir</button>
        ${!project.published ? `
        <button class="action-publish" data-id="${escapeHtml(project.id)}" style="
          padding: 6px 12px;
          border-radius: 6px;
          border: none;
          background: var(--color-success, #16a34a);
          color: #fff;
          font-size: 0.75rem;
          cursor: pointer;
          font-weight: 500;
        ">Publicar</button>
        ` : ''}
      </div>
    </div>
  `;
}

function renderEmptyState(): string {
  return `
    <div style="
      text-align: center;
      padding: 60px 24px;
      background: var(--color-surface, #fff);
      border-radius: 12px;
      border: 2px dashed var(--color-border, #e0e0e0);
    ">
      <div style="font-size: 3rem; margin-bottom: 16px;">🚀</div>
      <h3 style="margin: 0 0 8px 0; font-size: 1.125rem; font-weight: 600; color: var(--color-text, #1a1a1a);">
        Nenhum projeto ainda
      </h3>
      <p style="margin: 0 0 24px 0; font-size: 0.875rem; color: var(--color-text-muted, #666); max-width: 360px; margin-left: auto; margin-right: auto;">
        Crie sua primeira landing page em minutos. Voce pode criar manualmente ou usar nossa inteligencia artificial para gerar o conteudo.
      </p>
      <a href="#/new-project" style="
        display: inline-block;
        padding: 12px 24px;
        background: var(--color-primary, #4f46e5);
        color: #fff;
        border-radius: 8px;
        text-decoration: none;
        font-size: 0.875rem;
        font-weight: 600;
      ">+ Criar nova pagina</a>
    </div>
  `;
}

export function renderDashboardPage(container: HTMLElement): void {
  const state = store.getState();
  const user = state.currentUser;

  container.innerHTML = `
    <div class="page-dashboard" style="min-height: 100vh; background: var(--color-bg, #f8f9fa);">
      <header style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 24px;
        background: var(--color-surface, #fff);
        border-bottom: 1px solid var(--color-border, #e0e0e0);
      ">
        <h1 style="margin: 0; font-size: 1.25rem; font-weight: 700; color: var(--color-text, #1a1a1a);">
          Landing Page Builder
        </h1>
        <div style="display: flex; align-items: center; gap: 16px;">
          <span style="font-size: 0.875rem; color: var(--color-text-muted, #666);">
            ${escapeHtml(user?.name || user?.email || '')}
          </span>
          <button id="btn-logout" style="
            padding: 8px 16px;
            border-radius: 6px;
            border: 1px solid var(--color-border, #e0e0e0);
            background: transparent;
            color: var(--color-text, #1a1a1a);
            font-size: 0.813rem;
            cursor: pointer;
            font-weight: 500;
          ">Sair</button>
        </div>
      </header>

      <main style="max-width: 960px; margin: 0 auto; padding: 32px 24px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
          <h2 style="margin: 0; font-size: 1.25rem; font-weight: 600; color: var(--color-text, #1a1a1a);">
            Meus projetos
          </h2>
          <a href="#/new-project" id="btn-new-project" style="
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 10px 20px;
            background: var(--color-primary, #4f46e5);
            color: #fff;
            border-radius: 8px;
            text-decoration: none;
            font-size: 0.875rem;
            font-weight: 600;
          ">+ Criar nova pagina</a>
        </div>

        <div id="projects-container" style="display: grid; grid-template-columns: 1fr; gap: 16px;">
          <div style="text-align: center; padding: 40px; color: var(--color-text-muted, #666);">
            Carregando projetos...
          </div>
        </div>
      </main>
    </div>
  `;

  // Logout handler
  document.getElementById('btn-logout')?.addEventListener('click', () => {
    logout();
  });

  // Load and render projects
  loadProjects();
}

async function loadProjects(): Promise<void> {
  const projectsContainer = document.getElementById('projects-container');
  if (!projectsContainer) return;

  try {
    const projects = await listProjects();

    if (projects.length === 0) {
      projectsContainer.innerHTML = renderEmptyState();
      return;
    }

    projectsContainer.innerHTML = projects.map(renderProjectCard).join('');

    // Attach action handlers
    attachProjectActions(projectsContainer);
  } catch (err) {
    projectsContainer.innerHTML = `
      <div style="text-align: center; padding: 40px; color: var(--color-danger, #e53e3e);">
        Erro ao carregar projetos. Tente novamente.
      </div>
    `;
  }
}

function attachProjectActions(container: HTMLElement): void {
  // Edit
  container.querySelectorAll('.action-edit').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).dataset.id;
      if (id) window.location.hash = `#/editor/${id}`;
    });
  });

  // Preview
  container.querySelectorAll('.action-preview').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).dataset.id;
      if (id) window.location.hash = `#/preview/${id}`;
    });
  });

  // Duplicate
  container.querySelectorAll('.action-duplicate').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).dataset.id;
      if (!id) return;

      const result = await duplicateProject(id);
      if (result) {
        // Reload the project list
        await loadProjects();
      }
    });
  });

  // Delete
  container.querySelectorAll('.action-delete').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).dataset.id;
      if (!id) return;

      const confirmed = await showConfirmDialog({
        title: 'Excluir projeto',
        message: 'Tem certeza que deseja excluir este projeto? Esta acao nao pode ser desfeita.',
        confirmText: 'Excluir',
        cancelText: 'Cancelar',
        destructive: true,
      });

      if (confirmed) {
        await deleteProject(id);
        await loadProjects();
      }
    });
  });

  // Publish
  container.querySelectorAll('.action-publish').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).dataset.id;
      if (!id) return;

      await publishProject(id);
      await loadProjects();
    });
  });
}
