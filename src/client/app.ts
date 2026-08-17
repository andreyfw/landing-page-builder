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
import { renderAiGeneratePage as renderAiGeneratePageComponent } from './pages/ai-generate.js';
import { renderAiReviewPage as renderAiReviewPageComponent } from './pages/ai-review.js';
import { renderEditorPage as renderEditorPageComponent } from './pages/editor.js';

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
  app.innerHTML = '';
  renderAiGeneratePageComponent(app, id);
}

function renderAiReviewPage(id: string): void {
  const app = getApp();
  app.innerHTML = '';
  renderAiReviewPageComponent(app, id);
}

function renderEditorPage(id: string): void {
  const app = getApp();
  app.innerHTML = '';
  renderEditorPageComponent(app, id);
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
