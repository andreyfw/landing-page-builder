// ============================================================
// Landing Page Builder - Main SPA Entry Point & Router
// ============================================================

import { store } from './store.js';
import { getCurrentUser, isAuthenticated } from './services/auth.js';
import { renderLoginPage } from './pages/login.js';
import { renderRegisterPage } from './pages/register.js';
import { renderForgotPasswordPage } from './pages/forgot-password.js';
import { renderDashboardPage } from './pages/dashboard.js';
import { renderNewProjectPage } from './pages/new-project.js';

// --- Route definitions ---

interface Route {
  pattern: RegExp;
  name: string;
  handler: (params: Record<string, string>) => void;
  requiresAuth: boolean;
  guestOnly?: boolean;
}

const routes: Route[] = [
  {
    pattern: /^#\/login$/,
    name: 'login',
    handler: () => mountPage(renderLoginPage),
    requiresAuth: false,
    guestOnly: true,
  },
  {
    pattern: /^#\/register$/,
    name: 'register',
    handler: () => mountPage(renderRegisterPage),
    requiresAuth: false,
    guestOnly: true,
  },
  {
    pattern: /^#\/forgot-password$/,
    name: 'forgot-password',
    handler: () => mountPage(renderForgotPasswordPage),
    requiresAuth: false,
  },
  {
    pattern: /^#\/dashboard$/,
    name: 'dashboard',
    handler: () => mountPage(renderDashboardPage),
    requiresAuth: true,
  },
  {
    pattern: /^#\/new-project$/,
    name: 'new-project',
    handler: () => mountPage(renderNewProjectPage),
    requiresAuth: true,
  },
  {
    pattern: /^#\/ai-generate\/(.+)$/,
    name: 'ai-generate',
    handler: (params) => renderAiGeneratePage(params.id),
    requiresAuth: true,
  },
  {
    pattern: /^#\/ai-review\/(.+)$/,
    name: 'ai-review',
    handler: (params) => renderAiReviewPage(params.id),
    requiresAuth: true,
  },
  {
    pattern: /^#\/editor\/(.+)$/,
    name: 'editor',
    handler: (params) => renderEditorPage(params.id),
    requiresAuth: true,
  },
  {
    pattern: /^#\/preview\/(.+)$/,
    name: 'preview',
    handler: (params) => renderPreviewPage(params.id),
    requiresAuth: true,
  },
  {
    pattern: /^#\/published\/(.+)$/,
    name: 'published',
    handler: (params) => renderPublishedPage(params.slug),
    requiresAuth: false,
  },
];

// --- Router ---

function getRouteParams(pattern: RegExp, hash: string): Record<string, string> {
  const match = hash.match(pattern);
  if (!match) return {};

  const paramNames = ['id', 'slug', 'action'];
  const params: Record<string, string> = {};
  for (let i = 1; i < match.length; i++) {
    params[paramNames[i - 1] || `param${i}`] = match[i];
  }
  return params;
}

function navigate(hash: string): void {
  window.location.hash = hash;
}

async function handleRoute(): Promise<void> {
  const hash = window.location.hash || '#/login';

  for (const route of routes) {
    if (route.pattern.test(hash)) {
      // Navigation guard: redirect to login if auth required
      if (route.requiresAuth && !isAuthenticated()) {
        navigate('#/login');
        return;
      }

      // Navigation guard: redirect authenticated users away from guest-only pages
      if (route.guestOnly && isAuthenticated()) {
        navigate('#/dashboard');
        return;
      }

      const params = getRouteParams(route.pattern, hash);
      route.handler(params);
      return;
    }
  }

  // Default: redirect to dashboard or login
  if (isAuthenticated()) {
    navigate('#/dashboard');
  } else {
    navigate('#/login');
  }
}

// --- Page Mount Helper ---

function getApp(): HTMLElement {
  const app = document.getElementById('app');
  if (!app) throw new Error('App mount point not found');
  return app;
}

function mountPage(renderer: (container: HTMLElement) => void): void {
  const app = getApp();
  app.innerHTML = '';
  renderer(app);
}

// --- Page Renderers (placeholder implementations for features not yet built) ---

function renderAiGeneratePage(id: string): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-ai-generate p-6">
      <header class="mb-6">
        <a href="#/dashboard" class="link text-sm">&larr; Voltar ao Dashboard</a>
        <h1 class="text-2xl font-bold mt-2">Gerar Conteudo com IA</h1>
        <p class="text-muted mt-1">Cole a descricao do seu produto ou texto de vendas para gerar secoes automaticamente.</p>
      </header>
      <div class="max-w-2xl">
        <textarea id="ai-input" class="input w-full" rows="10" placeholder="Cole aqui a descricao do seu produto, texto de vendas ou qualquer conteudo..."></textarea>
        <div class="flex gap-3 mt-4">
          <button id="btn-generate" class="btn btn-primary">Gerar Secoes</button>
          <a href="#/editor/${escapeHtml(id)}" class="btn btn-ghost">Ir para o Editor</a>
        </div>
      </div>
      <div id="ai-output" class="mt-6 hidden"></div>
    </div>
  `;
}

function renderAiReviewPage(id: string): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-ai-review p-6">
      <header class="mb-6">
        <a href="#/ai-generate/${escapeHtml(id)}" class="link text-sm">&larr; Voltar</a>
        <h1 class="text-2xl font-bold mt-2">Revisar Conteudo Gerado</h1>
        <p class="text-muted mt-1">Revise e edite o conteudo extraido antes de ir ao editor.</p>
      </header>
      <div id="review-sections" class="max-w-3xl">
        <p class="text-muted">Nenhum conteudo gerado ainda.</p>
      </div>
      <div class="flex gap-3 mt-6">
        <a href="#/editor/${escapeHtml(id)}" class="btn btn-primary">Continuar para o Editor</a>
      </div>
    </div>
  `;
}

function renderEditorPage(id: string): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-editor editor-layout">
      <header class="editor-toolbar flex items-center justify-between px-4 py-2 border-b">
        <div class="flex items-center gap-3">
          <a href="#/dashboard" class="btn btn-ghost btn-sm">&larr;</a>
          <span id="editor-project-name" class="font-medium text-sm">Carregando...</span>
        </div>
        <div class="flex items-center gap-2">
          <button id="btn-undo" class="btn btn-ghost btn-sm" title="Desfazer">&#8630;</button>
          <button id="btn-redo" class="btn btn-ghost btn-sm" title="Refazer">&#8631;</button>
          <div class="preview-toggle flex gap-1">
            <button class="btn btn-ghost btn-sm preview-btn active" data-width="desktop">Desktop</button>
            <button class="btn btn-ghost btn-sm preview-btn" data-width="tablet">Tablet</button>
            <button class="btn btn-ghost btn-sm preview-btn" data-width="mobile">Mobile</button>
          </div>
          <button id="btn-preview" class="btn btn-ghost btn-sm">Visualizar</button>
          <button id="btn-save" class="btn btn-primary btn-sm">Salvar</button>
          <button id="btn-publish" class="btn btn-success btn-sm">Publicar</button>
        </div>
      </header>
      <div class="editor-body flex">
        <aside class="editor-sidebar" id="editor-sidebar">
          <div class="p-3 border-b">
            <h3 class="text-sm font-medium">Secoes</h3>
          </div>
          <div id="sections-list" class="p-3">
            <p class="text-xs text-muted">Carregando secoes...</p>
          </div>
        </aside>
        <main class="editor-canvas flex-1 p-6 overflow-auto">
          <div id="editor-preview" class="editor-preview-frame mx-auto">
            <p class="text-muted text-center py-12">Carregando editor...</p>
          </div>
        </main>
        <aside class="editor-properties" id="editor-properties">
          <div class="p-3 border-b">
            <h3 class="text-sm font-medium">Propriedades</h3>
          </div>
          <div id="properties-panel" class="p-3">
            <p class="text-xs text-muted">Selecione uma secao para editar</p>
          </div>
        </aside>
      </div>
    </div>
  `;

  // Load project data
  loadEditorProject(id);
}

async function loadEditorProject(id: string): Promise<void> {
  const { loadProject } = await import('./services/storage.js');
  const project = await loadProject(id);
  if (!project) {
    navigate('#/dashboard');
    return;
  }

  const nameEl = document.getElementById('editor-project-name');
  if (nameEl) nameEl.textContent = project.name;

  // Setup toolbar buttons
  document.getElementById('btn-preview')?.addEventListener('click', () => {
    navigate(`#/preview/${id}`);
  });

  document.getElementById('btn-undo')?.addEventListener('click', () => store.undo());
  document.getElementById('btn-redo')?.addEventListener('click', () => store.redo());

  document.getElementById('btn-save')?.addEventListener('click', async () => {
    const { saveProject } = await import('./services/storage.js');
    const current = store.getState().currentProject;
    if (current) await saveProject(current);
  });

  document.getElementById('btn-publish')?.addEventListener('click', async () => {
    const { publishProject } = await import('./services/storage.js');
    await publishProject(id);
  });
}

function renderPreviewPage(id: string): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-preview">
      <header class="flex items-center justify-between p-4 border-b">
        <a href="#/editor/${escapeHtml(id)}" class="btn btn-ghost btn-sm">&larr; Voltar ao Editor</a>
        <h2 class="font-medium">Visualizacao</h2>
        <div class="flex gap-2">
          <button class="btn btn-ghost btn-sm preview-btn" data-width="desktop">Desktop</button>
          <button class="btn btn-ghost btn-sm preview-btn" data-width="tablet">Tablet</button>
          <button class="btn btn-ghost btn-sm preview-btn" data-width="mobile">Mobile</button>
        </div>
      </header>
      <main class="preview-container p-6 flex-center">
        <div id="preview-frame" class="preview-frame-desktop">
          <p class="text-muted text-center py-12">Visualizacao do projeto ${escapeHtml(id)}</p>
        </div>
      </main>
    </div>
  `;
}

function renderPublishedPage(slug: string): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-published">
      <p class="text-center py-12">Redirecionando para a pagina publicada...</p>
    </div>
  `;
  // Redirect to server-rendered published page
  window.location.href = `/p/${slug}`;
}

// --- Utility ---

function escapeHtml(str: string): string {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// --- Initialize ---

async function init(): Promise<void> {
  // Check if user is already logged in
  if (isAuthenticated()) {
    await getCurrentUser();
  }

  // Listen for hash changes
  window.addEventListener('hashchange', handleRoute);

  // Handle initial route
  await handleRoute();
}

// Start the application
init().catch(console.error);
