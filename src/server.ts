import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

// ============================================================
// Landing Page Builder - Node.js HTTP Server
// ============================================================

const PORT = 3000;
const DATA_DIR = path.join(__dirname, '..', 'data');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const CLIENT_DIR = path.join(__dirname, 'client');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// --- MIME types ---
const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
};

// --- Helper functions ---

function generateId(): string {
  return crypto.randomUUID();
}

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function readJsonFile(filePath: string): unknown {
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

function writeJsonFile(filePath: string, data: unknown): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function getProjectsFile(): string {
  return path.join(DATA_DIR, 'projects.json');
}

function getUsersFile(): string {
  return path.join(DATA_DIR, 'users.json');
}

function getTokensFile(): string {
  return path.join(DATA_DIR, 'tokens.json');
}

interface StoredUser {
  id: string;
  email: string;
  name: string;
  password: string;
  createdAt: string;
}

interface StoredToken {
  token: string;
  userId: string;
  createdAt: string;
}

interface StoredProject {
  id: string;
  userId: string;
  name: string;
  slug: string;
  content: unknown;
  published: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  thumbnail?: string;
}

function getUsers(): StoredUser[] {
  return (readJsonFile(getUsersFile()) as StoredUser[]) || [];
}

function saveUsers(users: StoredUser[]): void {
  writeJsonFile(getUsersFile(), users);
}

function getTokens(): StoredToken[] {
  return (readJsonFile(getTokensFile()) as StoredToken[]) || [];
}

function saveTokens(tokens: StoredToken[]): void {
  writeJsonFile(getTokensFile(), tokens);
}

function getProjects(): StoredProject[] {
  return (readJsonFile(getProjectsFile()) as StoredProject[]) || [];
}

function saveProjects(projects: StoredProject[]): void {
  writeJsonFile(getProjectsFile(), projects);
}

function getUserFromToken(authHeader: string | string[] | undefined): StoredUser | null {
  const header = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7);
  const tokens = getTokens();
  const tokenEntry = tokens.find(t => t.token === token);
  if (!tokenEntry) return null;
  const users = getUsers();
  return users.find(u => u.id === tokenEntry.userId) || null;
}

function parseBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk: Buffer) => {
      body += chunk.toString();
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function sendJson(res: http.ServerResponse, statusCode: number, data: unknown): void {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function sendError(res: http.ServerResponse, statusCode: number, message: string): void {
  sendJson(res, statusCode, { success: false, error: message });
}

// --- Static file serving ---

function serveStaticFile(res: http.ServerResponse, filePath: string): void {
  const ext = path.extname(filePath).toLowerCase();
  const mimeType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeType });
    res.end(data);
  });
}

// --- Published page serving ---

function servePublishedPage(res: http.ServerResponse, slug: string): void {
  const projects = getProjects();
  const project = projects.find(p => p.slug === slug && p.published);

  if (!project) {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<html><body><h1>Page not found</h1></body></html>');
    return;
  }

  const content = project.content as { seo?: { title?: string; description?: string }; sections?: unknown[] };
  const title = content?.seo?.title || project.name;
  const description = content?.seo?.description || '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="stylesheet" href="/styles.css">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; }
  </style>
</head>
<body>
  <div id="published-page" data-project-id="${escapeHtml(project.id)}">
    <p>Published page: ${escapeHtml(project.name)}</p>
  </div>
  <script>
    window.__PROJECT_DATA__ = ${JSON.stringify(project.content)};
  </script>
</body>
</html>`;

  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(html);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// --- Route handlers ---

async function handleAuthLogin(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
  const body = await parseBody(req);
  let parsed: { email?: string; password?: string };
  try {
    parsed = JSON.parse(body);
  } catch {
    sendError(res, 400, 'Invalid JSON');
    return;
  }

  const { email, password } = parsed;
  if (!email || !password) {
    sendError(res, 400, 'Email and password required');
    return;
  }

  // Mock auth - find or create user
  let users = getUsers();
  let user = users.find(u => u.email === email);

  if (!user) {
    // Auto-create user for mock auth
    user = {
      id: generateId(),
      email,
      name: email.split('@')[0],
      password,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    saveUsers(users);
  }

  // Generate token
  const token = generateToken();
  const tokens = getTokens();
  tokens.push({ token, userId: user.id, createdAt: new Date().toISOString() });
  saveTokens(tokens);

  sendJson(res, 200, {
    success: true,
    data: {
      token,
      user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt },
    },
  });
}

async function handleAuthRegister(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
  const body = await parseBody(req);
  let parsed: { email?: string; password?: string; name?: string };
  try {
    parsed = JSON.parse(body);
  } catch {
    sendError(res, 400, 'Invalid JSON');
    return;
  }

  const { email, password, name } = parsed;
  if (!email || !password) {
    sendError(res, 400, 'Email and password required');
    return;
  }

  const users = getUsers();
  if (users.find(u => u.email === email)) {
    sendError(res, 409, 'User already exists');
    return;
  }

  const user: StoredUser = {
    id: generateId(),
    email,
    name: name || email.split('@')[0],
    password,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);

  const token = generateToken();
  const tokens = getTokens();
  tokens.push({ token, userId: user.id, createdAt: new Date().toISOString() });
  saveTokens(tokens);

  sendJson(res, 201, {
    success: true,
    data: {
      token,
      user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt },
    },
  });
}

function handleAuthMe(req: http.IncomingMessage, res: http.ServerResponse): void {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  sendJson(res, 200, {
    success: true,
    data: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt },
  });
}

function handleGetProjects(req: http.IncomingMessage, res: http.ServerResponse): void {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const projects = getProjects().filter(p => p.userId === user.id);
  sendJson(res, 200, { success: true, data: projects });
}

function handleGetProject(req: http.IncomingMessage, res: http.ServerResponse, id: string): void {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const projects = getProjects();
  const project = projects.find(p => p.id === id && p.userId === user.id);
  if (!project) {
    sendError(res, 404, 'Project not found');
    return;
  }

  sendJson(res, 200, { success: true, data: project });
}

async function handleCreateProject(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const body = await parseBody(req);
  let parsed: { name?: string; content?: unknown };
  try {
    parsed = JSON.parse(body);
  } catch {
    sendError(res, 400, 'Invalid JSON');
    return;
  }

  const { name, content } = parsed;
  if (!name) {
    sendError(res, 400, 'Project name is required');
    return;
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') + '-' + generateId().slice(0, 8);

  const project: StoredProject = {
    id: generateId(),
    userId: user.id,
    name,
    slug,
    content: content || { sections: [] },
    published: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const projects = getProjects();
  projects.push(project);
  saveProjects(projects);

  sendJson(res, 201, { success: true, data: project });
}

async function handleUpdateProject(req: http.IncomingMessage, res: http.ServerResponse, id: string): Promise<void> {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const body = await parseBody(req);
  let parsed: Partial<StoredProject>;
  try {
    parsed = JSON.parse(body);
  } catch {
    sendError(res, 400, 'Invalid JSON');
    return;
  }

  const projects = getProjects();
  const index = projects.findIndex(p => p.id === id && p.userId === user.id);
  if (index === -1) {
    sendError(res, 404, 'Project not found');
    return;
  }

  projects[index] = {
    ...projects[index],
    ...parsed,
    id: projects[index].id,
    userId: projects[index].userId,
    updatedAt: new Date().toISOString(),
  };
  saveProjects(projects);

  sendJson(res, 200, { success: true, data: projects[index] });
}

function handleDeleteProject(req: http.IncomingMessage, res: http.ServerResponse, id: string): void {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const projects = getProjects();
  const index = projects.findIndex(p => p.id === id && p.userId === user.id);
  if (index === -1) {
    sendError(res, 404, 'Project not found');
    return;
  }

  projects.splice(index, 1);
  saveProjects(projects);

  sendJson(res, 200, { success: true, data: { deleted: true } });
}

async function handlePublishProject(req: http.IncomingMessage, res: http.ServerResponse, id: string): Promise<void> {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const projects = getProjects();
  const index = projects.findIndex(p => p.id === id && p.userId === user.id);
  if (index === -1) {
    sendError(res, 404, 'Project not found');
    return;
  }

  projects[index].published = true;
  projects[index].publishedAt = new Date().toISOString();
  projects[index].updatedAt = new Date().toISOString();
  saveProjects(projects);

  sendJson(res, 200, { success: true, data: projects[index] });
}

async function handleDuplicateProject(req: http.IncomingMessage, res: http.ServerResponse, id: string): Promise<void> {
  const user = getUserFromToken(req.headers.authorization);
  if (!user) {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const projects = getProjects();
  const source = projects.find(p => p.id === id && p.userId === user.id);
  if (!source) {
    sendError(res, 404, 'Project not found');
    return;
  }

  const newProject: StoredProject = {
    ...JSON.parse(JSON.stringify(source)),
    id: generateId(),
    name: source.name + ' - Copia',
    slug: source.slug + '-copia-' + generateId().slice(0, 8),
    published: false,
    publishedAt: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  projects.push(newProject);
  saveProjects(projects);

  sendJson(res, 201, { success: true, data: newProject });
}

// --- Main request handler ---

const server = http.createServer(async (req: http.IncomingMessage, res: http.ServerResponse) => {
  const url = req.url || '/';
  const method = req.method || 'GET';

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Parse URL path
  const urlParts = url.split('?');
  const pathname = urlParts[0];

  try {
    // --- API Routes ---
    if (pathname === '/api/auth/login' && method === 'POST') {
      await handleAuthLogin(req, res);
      return;
    }

    if (pathname === '/api/auth/register' && method === 'POST') {
      await handleAuthRegister(req, res);
      return;
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      handleAuthMe(req, res);
      return;
    }

    // Projects API
    if (pathname === '/api/projects' && method === 'GET') {
      handleGetProjects(req, res);
      return;
    }

    if (pathname === '/api/projects' && method === 'POST') {
      await handleCreateProject(req, res);
      return;
    }

    // Project by ID routes
    const projectMatch = pathname.match(/^\/api\/projects\/([^/]+)$/);
    if (projectMatch) {
      const projectId = projectMatch[1];
      if (method === 'GET') {
        handleGetProject(req, res, projectId);
        return;
      }
      if (method === 'PUT') {
        await handleUpdateProject(req, res, projectId);
        return;
      }
      if (method === 'DELETE') {
        handleDeleteProject(req, res, projectId);
        return;
      }
    }

    // Publish project
    const publishMatch = pathname.match(/^\/api\/projects\/([^/]+)\/publish$/);
    if (publishMatch && method === 'POST') {
      await handlePublishProject(req, res, publishMatch[1]);
      return;
    }

    // Duplicate project
    const duplicateMatch = pathname.match(/^\/api\/projects\/([^/]+)\/duplicate$/);
    if (duplicateMatch && method === 'POST') {
      await handleDuplicateProject(req, res, duplicateMatch[1]);
      return;
    }

    // --- Published pages ---
    const publishedMatch = pathname.match(/^\/p\/([^/]+)$/);
    if (publishedMatch) {
      servePublishedPage(res, publishedMatch[1]);
      return;
    }

    // --- Static file serving ---
    // Try to serve from dist/client/ first (compiled JS)
    if (pathname.startsWith('/client/') || pathname.endsWith('.js') || pathname.endsWith('.js.map')) {
      const clientPath = pathname.startsWith('/client/')
        ? path.join(CLIENT_DIR, pathname.slice(8))
        : path.join(CLIENT_DIR, pathname);
      if (fs.existsSync(clientPath)) {
        serveStaticFile(res, clientPath);
        return;
      }
    }

    // Serve from public/
    let filePath: string;
    if (pathname === '/' || pathname === '/index.html') {
      filePath = path.join(PUBLIC_DIR, 'index.html');
    } else {
      filePath = path.join(PUBLIC_DIR, pathname);
    }

    // Security: prevent path traversal
    const resolvedPath = path.resolve(filePath);
    if (!resolvedPath.startsWith(path.resolve(PUBLIC_DIR)) && !resolvedPath.startsWith(path.resolve(CLIENT_DIR))) {
      sendError(res, 403, 'Forbidden');
      return;
    }

    if (fs.existsSync(resolvedPath)) {
      serveStaticFile(res, resolvedPath);
      return;
    }

    // SPA fallback - serve index.html for non-API, non-file routes
    if (!pathname.startsWith('/api/') && !pathname.startsWith('/p/')) {
      const indexPath = path.join(PUBLIC_DIR, 'index.html');
      if (fs.existsSync(indexPath)) {
        serveStaticFile(res, indexPath);
        return;
      }
    }

    sendError(res, 404, 'Not found');
  } catch (error) {
    console.error('Server error:', error);
    sendError(res, 500, 'Internal server error');
  }
});

server.listen(PORT, () => {
  console.log(`Landing Page Builder server running at http://localhost:${PORT}`);
});
