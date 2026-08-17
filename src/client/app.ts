// ============================================================
// Landing Page Builder - Main SPA Entry Point & Router
// ============================================================

import { store } from './store.js';
import { getCurrentUser, isAuthenticated } from './services/auth.js';

// --- Route definitions ---

interface Route {
  pattern: RegExp;
  name: string;
  handler: (params: Record<string, string>) => void;
  requiresAuth: boolean;
}

const routes: Route[] = [
  {
    pattern: /^#\/login$/,
    name: 'login',
    handler: () => renderLoginPage(),
    requiresAuth: false,
  },
  {
    pattern: /^#\/register$/,
    name: 'register',
    handler: () => renderRegisterPage(),
    requiresAuth: false,
  },
  {
    pattern: /^#\/dashboard$/,
    name: 'dashboard',
    handler: () => renderDashboardPage(),
    requiresAuth: true,
  },
  {
    pattern: /^#\/new-project$/,
    name: 'new-project',
    handler: () => renderNewProjectPage(),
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
      // Check auth requirement
      if (route.requiresAuth && !isAuthenticated()) {
        navigate('#/login');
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

// --- Page Renderers (placeholder implementations) ---

function getApp(): HTMLElement {
  const app = document.getElementById('app');
  if (!app) throw new Error('App mount point not found');
  return app;
}

function renderLoginPage(): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-login flex-center min-h-screen">
      <div class="card p-8 w-full max-w-md">
        <h1 class="text-2xl font-bold mb-6 text-center">Landing Page Builder</h1>
        <form id="login-form" class="flex flex-col gap-4">
          <div class="form-group">
            <label class="label" for="email">Email</label>
            <input class="input" type="email" id="email" name="email" placeholder="you@example.com" required>
          </div>
          <div class="form-group">
            <label class="label" for="password">Password</label>
            <input class="input" type="password" id="password" name="password" placeholder="Password" required>
          </div>
          <button class="btn btn-primary w-full" type="submit">Sign In</button>
          <p class="text-center text-sm text-muted">
            Don't have an account? <a href="#/register" class="link">Register</a>
          </p>
        </form>
        <div id="login-error" class="error-message hidden mt-4"></div>
      </div>
    </div>
  `;

  const form = document.getElementById('login-form') as HTMLFormElement;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = (document.getElementById('email') as HTMLInputElement).value;
    const password = (document.getElementById('password') as HTMLInputElement).value;

    try {
      const { login } = await import('./services/auth.js');
      await login(email, password);
      navigate('#/dashboard');
    } catch (err) {
      const errorEl = document.getElementById('login-error');
      if (errorEl) {
        errorEl.textContent = err instanceof Error ? err.message : 'Login failed';
        errorEl.classList.remove('hidden');
      }
    }
  });
}

function renderRegisterPage(): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-register flex-center min-h-screen">
      <div class="card p-8 w-full max-w-md">
        <h1 class="text-2xl font-bold mb-6 text-center">Create Account</h1>
        <form id="register-form" class="flex flex-col gap-4">
          <div class="form-group">
            <label class="label" for="name">Name</label>
            <input class="input" type="text" id="name" name="name" placeholder="Your name" required>
          </div>
          <div class="form-group">
            <label class="label" for="email">Email</label>
            <input class="input" type="email" id="email" name="email" placeholder="you@example.com" required>
          </div>
          <div class="form-group">
            <label class="label" for="password">Password</label>
            <input class="input" type="password" id="password" name="password" placeholder="Password" required>
          </div>
          <button class="btn btn-primary w-full" type="submit">Create Account</button>
          <p class="text-center text-sm text-muted">
            Already have an account? <a href="#/login" class="link">Sign In</a>
          </p>
        </form>
        <div id="register-error" class="error-message hidden mt-4"></div>
      </div>
    </div>
  `;

  const form = document.getElementById('register-form') as HTMLFormElement;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (document.getElementById('name') as HTMLInputElement).value;
    const email = (document.getElementById('email') as HTMLInputElement).value;
    const password = (document.getElementById('password') as HTMLInputElement).value;

    try {
      const { register } = await import('./services/auth.js');
      await register(email, password, name);
      navigate('#/dashboard');
    } catch (err) {
      const errorEl = document.getElementById('register-error');
      if (errorEl) {
        errorEl.textContent = err instanceof Error ? err.message : 'Registration failed';
        errorEl.classList.remove('hidden');
      }
    }
  });
}

function renderDashboardPage(): void {
  const app = getApp();
  const state = store.getState();
  const user = state.currentUser;

  app.innerHTML = `
    <div class="page-dashboard">
      <header class="dashboard-header flex items-center justify-between p-4 border-b">
        <h1 class="text-xl font-bold">My Landing Pages</h1>
        <div class="flex items-center gap-4">
          <span class="text-sm text-muted">${user?.name || user?.email || ''}</span>
          <button id="btn-logout" class="btn btn-ghost btn-sm">Logout</button>
        </div>
      </header>
      <main class="p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-medium">Projects</h2>
          <a href="#/new-project" class="btn btn-primary">+ New Project</a>
        </div>
        <div id="projects-grid" class="grid grid-cols-3 gap-4">
          <p class="text-muted col-span-3 text-center py-12">Loading projects...</p>
        </div>
      </main>
    </div>
  `;

  document.getElementById('btn-logout')?.addEventListener('click', async () => {
    const { logout } = await import('./services/auth.js');
    logout();
  });

  // Load projects
  loadDashboardProjects();
}

async function loadDashboardProjects(): Promise<void> {
  const { listProjects } = await import('./services/storage.js');
  const projects = await listProjects();
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  if (projects.length === 0) {
    grid.innerHTML = `
      <div class="col-span-3 text-center py-12">
        <p class="text-muted mb-4">No projects yet. Create your first landing page!</p>
        <a href="#/new-project" class="btn btn-primary">+ New Project</a>
      </div>
    `;
    return;
  }

  grid.innerHTML = projects.map(p => `
    <div class="card project-card p-4 cursor-pointer" data-id="${p.id}">
      <div class="project-card-thumbnail mb-3 bg-muted rounded" style="height:120px;"></div>
      <h3 class="font-medium text-sm mb-1">${escapeHtml(p.name)}</h3>
      <p class="text-xs text-muted">Updated ${new Date(p.updatedAt).toLocaleDateString()}</p>
      <div class="flex items-center gap-2 mt-2">
        ${p.published ? '<span class="badge badge-success">Published</span>' : '<span class="badge">Draft</span>'}
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-id');
      if (id) navigate(`#/editor/${id}`);
    });
  });
}

function renderNewProjectPage(): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-new-project p-6">
      <header class="mb-6">
        <a href="#/dashboard" class="link text-sm">&larr; Back to Dashboard</a>
        <h1 class="text-2xl font-bold mt-2">Create New Project</h1>
      </header>
      <form id="new-project-form" class="max-w-md">
        <div class="form-group mb-4">
          <label class="label" for="project-name">Project Name</label>
          <input class="input" type="text" id="project-name" placeholder="My Landing Page" required>
        </div>
        <button class="btn btn-primary" type="submit">Create Project</button>
      </form>
    </div>
  `;

  const form = document.getElementById('new-project-form') as HTMLFormElement;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (document.getElementById('project-name') as HTMLInputElement).value;
    const { createProject } = await import('./services/storage.js');
    const project = await createProject(name);
    navigate(`#/ai-generate/${project.id}`);
  });
}

function renderAiGeneratePage(id: string): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-ai-generate p-6">
      <header class="mb-6">
        <a href="#/dashboard" class="link text-sm">&larr; Back to Dashboard</a>
        <h1 class="text-2xl font-bold mt-2">AI Content Generation</h1>
        <p class="text-muted mt-1">Paste your product description or sales text to auto-generate sections.</p>
      </header>
      <div class="max-w-2xl">
        <textarea id="ai-input" class="input w-full" rows="10" placeholder="Paste your product description, sales page text, or any content here..."></textarea>
        <div class="flex gap-3 mt-4">
          <button id="btn-generate" class="btn btn-primary">Generate Sections</button>
          <a href="#/editor/${escapeHtml(id)}" class="btn btn-ghost">Skip to Editor</a>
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
        <a href="#/ai-generate/${escapeHtml(id)}" class="link text-sm">&larr; Back to Generate</a>
        <h1 class="text-2xl font-bold mt-2">Review Generated Content</h1>
        <p class="text-muted mt-1">Review and edit the extracted content before proceeding to the editor.</p>
      </header>
      <div id="review-sections" class="max-w-3xl">
        <p class="text-muted">No content generated yet.</p>
      </div>
      <div class="flex gap-3 mt-6">
        <a href="#/editor/${escapeHtml(id)}" class="btn btn-primary">Continue to Editor</a>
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
          <span id="editor-project-name" class="font-medium text-sm">Loading...</span>
        </div>
        <div class="flex items-center gap-2">
          <button id="btn-undo" class="btn btn-ghost btn-sm" title="Undo">&#8630;</button>
          <button id="btn-redo" class="btn btn-ghost btn-sm" title="Redo">&#8631;</button>
          <div class="preview-toggle flex gap-1">
            <button class="btn btn-ghost btn-sm preview-btn active" data-width="desktop">Desktop</button>
            <button class="btn btn-ghost btn-sm preview-btn" data-width="tablet">Tablet</button>
            <button class="btn btn-ghost btn-sm preview-btn" data-width="mobile">Mobile</button>
          </div>
          <button id="btn-preview" class="btn btn-ghost btn-sm">Preview</button>
          <button id="btn-save" class="btn btn-primary btn-sm">Save</button>
          <button id="btn-publish" class="btn btn-success btn-sm">Publish</button>
        </div>
      </header>
      <div class="editor-body flex">
        <aside class="editor-sidebar" id="editor-sidebar">
          <div class="p-3 border-b">
            <h3 class="text-sm font-medium">Sections</h3>
          </div>
          <div id="sections-list" class="p-3">
            <p class="text-xs text-muted">Loading sections...</p>
          </div>
        </aside>
        <main class="editor-canvas flex-1 p-6 overflow-auto">
          <div id="editor-preview" class="editor-preview-frame mx-auto">
            <p class="text-muted text-center py-12">Loading editor...</p>
          </div>
        </main>
        <aside class="editor-properties" id="editor-properties">
          <div class="p-3 border-b">
            <h3 class="text-sm font-medium">Properties</h3>
          </div>
          <div id="properties-panel" class="p-3">
            <p class="text-xs text-muted">Select a section to edit properties</p>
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
        <a href="#/editor/${escapeHtml(id)}" class="btn btn-ghost btn-sm">&larr; Back to Editor</a>
        <h2 class="font-medium">Preview</h2>
        <div class="flex gap-2">
          <button class="btn btn-ghost btn-sm preview-btn" data-width="desktop">Desktop</button>
          <button class="btn btn-ghost btn-sm preview-btn" data-width="tablet">Tablet</button>
          <button class="btn btn-ghost btn-sm preview-btn" data-width="mobile">Mobile</button>
        </div>
      </header>
      <main class="preview-container p-6 flex-center">
        <div id="preview-frame" class="preview-frame-desktop">
          <p class="text-muted text-center py-12">Preview of project ${escapeHtml(id)}</p>
        </div>
      </main>
    </div>
  `;
}

function renderPublishedPage(slug: string): void {
  const app = getApp();
  app.innerHTML = `
    <div class="page-published">
      <p class="text-center py-12">Redirecting to published page...</p>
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
