import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

// ============================================================
// Landing Page Builder - Node.js HTTP Server
// ============================================================

const PORT = parseInt(process.env.PORT || '3000', 10);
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
    res.end('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Pagina nao encontrada</title></head><body style="font-family:sans-serif;text-align:center;padding:60px 20px;"><h1>404</h1><p>Pagina nao encontrada</p></body></html>');
    return;
  }

  const content = project.content as {
    seo?: { title?: string; description?: string; socialImage?: { src?: string } };
    topOfferBar?: { text?: string; dateMode?: string; manualDate?: string; visible?: boolean };
    hero?: { productBadge?: string; headline?: string; subheadline?: string; deliveryText?: string; alignment?: string; heroImage?: { src?: string; alt?: string }; cta?: { text?: string; url?: string; actionType?: string; targetSection?: string } };
    productMockup?: { image?: { src?: string; alt?: string }; visible?: boolean };
    productPreview?: { previewHeadline?: string; previewSubheadline?: string; visible?: boolean };
    carousel?: { title?: string; items?: { image: { src: string; alt?: string }; caption?: string }[]; config?: { autoplay?: boolean; loop?: boolean; speed?: string; lightbox?: boolean }; visible?: boolean };
    bonuses?: { title?: string; subtitle?: string; items?: { image?: { src?: string; alt?: string }; badge?: string; name?: string; title?: string; description?: string; oldPrice?: string; currentPrice?: string }[]; visible?: boolean };
    benefits?: { headline?: string; subtitle?: string; items?: { icon?: string; title: string; description?: string }[]; visible?: boolean };
    pain?: { painHeadline?: string; painSubheadline?: string; items?: { icon?: string; title: string; description?: string }[]; visible?: boolean };
    pricing?: { offerHeadline?: string; subtitle?: string; currency?: string; basicPlan?: { name?: string; oldPrice?: string; currentPrice?: string; features?: string[]; cta?: { text?: string; url?: string; actionType?: string; targetSection?: string }; highlighted?: boolean }; premiumPlan?: { name?: string; oldPrice?: string; currentPrice?: string; features?: string[]; cta?: { text?: string; url?: string; actionType?: string; targetSection?: string }; highlighted?: boolean }; visible?: boolean };
    guarantee?: { title?: string; days?: number; description?: string; image?: { src?: string; alt?: string }; visible?: boolean };
    testimonials?: { title?: string; subtitle?: string; items?: { name?: string; description?: string; content?: string; stars?: number; avatar?: { src?: string; alt?: string } }[]; visible?: boolean };
    steps?: { title?: string; subtitle?: string; items?: { number?: number; title: string; description?: string }[]; visible?: boolean };
    faq?: { title?: string; subtitle?: string; items?: { question: string; answer: string }[]; visible?: boolean };
    footer?: { text?: string; links?: { label: string; url: string }[]; copyright?: string; visible?: boolean };
    upgradeModal?: { enabled?: boolean; title?: string; subheadline?: string; image?: { src?: string; alt?: string }; planName?: string; oldPrice?: string; currentPrice?: string; benefits?: string[]; cta?: { text?: string; url?: string; actionType?: string }; refuseLinkText?: string; visible?: boolean };
    sectionOrder?: { id: string; visible: boolean }[];
    sections?: unknown[];
  };

  const title = content?.seo?.title || project.name;
  const description = content?.seo?.description || '';
  const ogImage = content?.seo?.socialImage?.src || '';

  // Build the template HTML
  const templateHtml = buildPublishedPageHtml(content);

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  ${ogImage ? `<meta property="og:image" content="${escapeHtml(ogImage)}">` : ''}
  <style>${getPublishedPageCSS()}</style>
</head>
<body>
  <div id="published-page">
    ${templateHtml}
  </div>
  <script>
    window.__PROJECT_DATA__ = ${JSON.stringify(project.content).replace(/<\//g, '<\\/')};
    ${getPublishedPageJS()}
  </script>
</body>
</html>`;

  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(html);
}

function buildPublishedPageHtml(content: Record<string, unknown>): string {
  const defaultOrder = [
    { id: 'topOfferBar', visible: true },
    { id: 'hero', visible: true },
    { id: 'productMockup', visible: true },
    { id: 'productPreview', visible: true },
    { id: 'carousel', visible: true },
    { id: 'bonuses', visible: true },
    { id: 'benefits', visible: true },
    { id: 'pain', visible: true },
    { id: 'pricingIntro', visible: true },
    { id: 'pricingBasic', visible: true },
    { id: 'pricingPremium', visible: true },
    { id: 'guarantee', visible: true },
    { id: 'testimonials', visible: true },
    { id: 'steps', visible: true },
    { id: 'faq', visible: true },
    { id: 'footer', visible: true },
  ];

  const sectionOrder = (content.sectionOrder as { id: string; visible: boolean }[]) || defaultOrder;
  let html = '';

  for (const so of sectionOrder) {
    if (so.visible === false) continue;
    html += renderPublishedSectionServer(so.id, content);
  }

  // Upgrade modal
  const modal = content.upgradeModal as Record<string, unknown> | undefined;
  if (modal && modal.enabled && modal.visible !== false) {
    html += renderUpgradeModalServer(modal);
  }

  return html;
}

function renderPublishedSectionServer(sectionId: string, content: Record<string, unknown>): string {
  switch (sectionId) {
    case 'topOfferBar': return renderTopOfferBarServer(content.topOfferBar as Record<string, unknown> | undefined);
    case 'hero': return renderHeroServer(content.hero as Record<string, unknown> | undefined);
    case 'productMockup': return renderMockupServer(content.productMockup as Record<string, unknown> | undefined);
    case 'productPreview': return renderProductPreviewServer(content.productPreview as Record<string, unknown> | undefined);
    case 'carousel': return renderCarouselServer(content.carousel as Record<string, unknown> | undefined);
    case 'bonuses': return renderBonusesServer(content.bonuses as Record<string, unknown> | undefined);
    case 'benefits': return renderBenefitsServer(content.benefits as Record<string, unknown> | undefined);
    case 'pain': return renderPainServer(content.pain as Record<string, unknown> | undefined);
    case 'pricingIntro': return renderPricingIntroServer(content.pricing as Record<string, unknown> | undefined);
    case 'pricingBasic': return renderPricingCardServer(content.pricing as Record<string, unknown> | undefined, 'basic');
    case 'pricingPremium': return renderPricingCardServer(content.pricing as Record<string, unknown> | undefined, 'premium');
    case 'guarantee': return renderGuaranteeServer(content.guarantee as Record<string, unknown> | undefined);
    case 'testimonials': return renderTestimonialsServer(content.testimonials as Record<string, unknown> | undefined);
    case 'steps': return renderStepsServer(content.steps as Record<string, unknown> | undefined);
    case 'faq': return renderFaqServer(content.faq as Record<string, unknown> | undefined);
    case 'footer': return renderFooterServer(content.footer as Record<string, unknown> | undefined);
    default: return '';
  }
}

function renderTopOfferBarServer(cfg: Record<string, unknown> | undefined): string {
  if (!cfg || !cfg.visible || cfg.dateMode === 'hidden') return '';
  const text = (cfg.text as string) || '\u23F0 OFERTA DISPONIVEL APENAS HOJE';
  const dateAttr = cfg.dateMode === 'auto' ? ' data-auto-date="true"' : '';
  const dateStr = cfg.dateMode === 'manual' && cfg.manualDate ? (cfg.manualDate as string) : '';
  return `<div class="pub-top-offer-bar"${dateAttr}><span class="pub-top-offer-text">${escapeHtml(text)}${dateStr ? ', ' + escapeHtml(dateStr) : ''}</span></div>`;
}

function renderHeroServer(hero: Record<string, unknown> | undefined): string {
  if (!hero) return '';
  const alignment = (hero.alignment as string) || 'center';
  const heroImage = hero.heroImage as Record<string, unknown> | undefined;
  const cta = hero.cta as Record<string, unknown> | undefined;
  let html = `<section class="pub-hero" style="text-align:${alignment};" id="section-hero">`;
  if (hero.productBadge) html += `<div class="pub-hero-badge">${escapeHtml(hero.productBadge as string)}</div>`;
  html += `<h1 class="pub-hero-headline">${escapeHtml((hero.headline as string) || '')}</h1>`;
  html += `<p class="pub-hero-subheadline">${escapeHtml((hero.subheadline as string) || '')}</p>`;
  if (hero.deliveryText) html += `<p class="pub-hero-delivery">${escapeHtml(hero.deliveryText as string)}</p>`;
  if (heroImage && heroImage.src) html += `<img src="${escapeHtml(heroImage.src as string)}" alt="${escapeHtml((heroImage.alt as string) || '')}" class="pub-hero-image" loading="lazy">`;
  if (cta && cta.text) html += renderCtaServer(cta);
  html += `</section>`;
  return html;
}

function renderMockupServer(m: Record<string, unknown> | undefined): string {
  if (!m || m.visible === false) return '';
  const image = m.image as Record<string, unknown> | undefined;
  if (!image || !image.src) return '';
  return `<section class="pub-mockup" id="section-productMockup"><img src="${escapeHtml(image.src as string)}" alt="${escapeHtml((image.alt as string) || 'Produto')}" class="pub-mockup-img" loading="lazy"></section>`;
}

function renderProductPreviewServer(pp: Record<string, unknown> | undefined): string {
  if (!pp || pp.visible === false) return '';
  let html = `<section class="pub-product-preview" id="section-productPreview">`;
  if (pp.previewHeadline) html += `<h2 class="pub-section-title">${escapeHtml(pp.previewHeadline as string)}</h2>`;
  if (pp.previewSubheadline) html += `<p class="pub-section-subtitle">${escapeHtml(pp.previewSubheadline as string)}</p>`;
  html += `</section>`;
  return html;
}

function renderCarouselServer(c: Record<string, unknown> | undefined): string {
  if (!c || c.visible === false) return '';
  const items = c.items as { image: { src: string; alt?: string } }[] | undefined;
  if (!items || items.length === 0) return '';
  const config = c.config as Record<string, unknown> | undefined;
  const autoplay = config?.autoplay ? 'true' : 'false';
  const loop = config?.loop ? 'true' : 'false';
  const lightbox = config?.lightbox ? 'true' : 'false';
  const speed = (config?.speed as string) || 'normal';

  const slides = items.map((item, i) =>
    `<div class="pub-carousel-slide${i === 0 ? ' active' : ''}" data-slide="${i}"><img src="${escapeHtml(item.image.src)}" alt="${escapeHtml(item.image.alt || `Slide ${i + 1}`)}" loading="lazy" class="pub-carousel-img"></div>`
  ).join('');
  const dots = items.map((_, i) =>
    `<span class="pub-carousel-dot${i === 0 ? ' active' : ''}" data-dot="${i}"></span>`
  ).join('');

  return `<section class="pub-carousel" id="section-carousel" data-autoplay="${autoplay}" data-loop="${loop}" data-lightbox="${lightbox}" data-speed="${speed}">
    ${c.title ? `<h2 class="pub-section-title">${escapeHtml(c.title as string)}</h2>` : ''}
    <div class="pub-carousel-track">${slides}</div>
    <div class="pub-carousel-controls"><button class="pub-carousel-prev" aria-label="Anterior">&#8249;</button><button class="pub-carousel-next" aria-label="Proximo">&#8250;</button></div>
    <div class="pub-carousel-indicators">${dots}</div>
  </section>`;
}

function renderBonusesServer(b: Record<string, unknown> | undefined): string {
  if (!b || b.visible === false) return '';
  const items = b.items as Record<string, unknown>[] | undefined;
  if (!items || items.length === 0) return '';
  const itemsHtml = items.map(item => {
    const image = item.image as Record<string, unknown> | undefined;
    return `<div class="pub-bonus-card">
      ${image && image.src ? `<img src="${escapeHtml(image.src as string)}" alt="${escapeHtml((image.alt as string) || '')}" class="pub-bonus-img" loading="lazy">` : ''}
      ${item.badge ? `<span class="pub-bonus-badge">${escapeHtml(item.badge as string)}</span>` : ''}
      <h3 class="pub-bonus-name">${escapeHtml((item.name as string) || (item.title as string) || '')}</h3>
      <p class="pub-bonus-desc">${escapeHtml((item.description as string) || '')}</p>
      <div class="pub-bonus-prices">${item.oldPrice ? `<span class="pub-price-old">${escapeHtml(item.oldPrice as string)}</span>` : ''}<span class="pub-price-free">${escapeHtml((item.currentPrice as string) || 'GRATIS')}</span></div>
    </div>`;
  }).join('');
  return `<section class="pub-bonuses" id="section-bonuses"><h2 class="pub-section-title">${escapeHtml((b.title as string) || 'Bonus')}</h2>${b.subtitle ? `<p class="pub-section-subtitle">${escapeHtml(b.subtitle as string)}</p>` : ''}${itemsHtml}</section>`;
}

function renderBenefitsServer(b: Record<string, unknown> | undefined): string {
  if (!b || b.visible === false) return '';
  const items = b.items as Record<string, unknown>[] | undefined;
  if (!items || items.length === 0) return '';
  const itemsHtml = items.map(item =>
    `<div class="pub-benefit-item"><span class="pub-benefit-icon">${(item.icon as string) || '\u2705'}</span><div><h3 class="pub-benefit-title">${escapeHtml((item.title as string) || '')}</h3><p class="pub-benefit-desc">${escapeHtml((item.description as string) || '')}</p></div></div>`
  ).join('');
  return `<section class="pub-benefits" id="section-benefits"><h2 class="pub-section-title">${escapeHtml((b.headline as string) || 'Beneficios')}</h2>${itemsHtml}</section>`;
}

function renderPainServer(p: Record<string, unknown> | undefined): string {
  if (!p || p.visible === false) return '';
  const items = p.items as Record<string, unknown>[] | undefined;
  if (!items || items.length === 0) return '';
  const itemsHtml = items.map(item =>
    `<div class="pub-pain-item"><span class="pub-pain-icon">${(item.icon as string) || '\uD83D\uDCA2'}</span><div><h3>${escapeHtml((item.title as string) || '')}</h3><p>${escapeHtml((item.description as string) || '')}</p></div></div>`
  ).join('');
  return `<section class="pub-pain" id="section-pain"><h2 class="pub-section-title">${escapeHtml((p.painHeadline as string) || '')}</h2>${p.painSubheadline ? `<p class="pub-section-subtitle">${escapeHtml(p.painSubheadline as string)}</p>` : ''}${itemsHtml}</section>`;
}

function renderPricingIntroServer(pr: Record<string, unknown> | undefined): string {
  if (!pr || pr.visible === false) return '';
  return `<section class="pub-pricing-intro" id="section-pricing"><h2 class="pub-section-title">${escapeHtml((pr.offerHeadline as string) || 'Escolha seu plano')}</h2>${pr.subtitle ? `<p class="pub-section-subtitle">${escapeHtml(pr.subtitle as string)}</p>` : ''}</section>`;
}

function renderPricingCardServer(pr: Record<string, unknown> | undefined, planType: 'basic' | 'premium'): string {
  if (!pr || pr.visible === false) return '';
  const plan = (planType === 'basic' ? pr.basicPlan : pr.premiumPlan) as Record<string, unknown> | undefined;
  if (!plan) return '';
  const currency = (pr.currency as string) || 'R$';
  const highlighted = plan.highlighted || planType === 'premium';
  const features = (plan.features as string[]) || [];
  const featuresHtml = features.map(f => `<li class="pub-pricing-feature"><span>\u2714</span> ${escapeHtml(f)}</li>`).join('');
  const cta = plan.cta as Record<string, unknown> | undefined;

  return `<div class="pub-pricing-card${highlighted ? ' pub-pricing-card--highlighted' : ''}" id="section-pricing-${planType}">
    ${highlighted ? '<div class="pub-pricing-badge">Mais popular</div>' : ''}
    <h3 class="pub-pricing-plan-name">${escapeHtml((plan.name as string) || (planType === 'basic' ? 'Plano Basico' : 'Plano Premium'))}</h3>
    <div class="pub-pricing-prices">${plan.oldPrice ? `<span class="pub-price-old">${escapeHtml(currency)} ${escapeHtml(plan.oldPrice as string)}</span>` : ''}<span class="pub-price-current">${escapeHtml(currency)} ${escapeHtml((plan.currentPrice as string) || '0')}</span></div>
    <ul class="pub-pricing-features">${featuresHtml}</ul>
    ${cta && cta.text ? renderCtaServer(cta, planType === 'basic' ? 'open-modal' : undefined) : ''}
  </div>`;
}

function renderGuaranteeServer(g: Record<string, unknown> | undefined): string {
  if (!g || g.visible === false) return '';
  const image = g.image as Record<string, unknown> | undefined;
  return `<section class="pub-guarantee" id="section-guarantee">
    ${image && image.src ? `<img src="${escapeHtml(image.src as string)}" alt="" class="pub-guarantee-img" loading="lazy">` : '<div class="pub-guarantee-icon">\uD83D\uDEE1\uFE0F</div>'}
    <h2 class="pub-section-title">${escapeHtml((g.title as string) || 'Garantia')}</h2>
    <p class="pub-guarantee-days">${(g.days as number) || 7} dias de garantia</p>
    <p class="pub-guarantee-desc">${escapeHtml((g.description as string) || '')}</p>
  </section>`;
}

function renderTestimonialsServer(t: Record<string, unknown> | undefined): string {
  if (!t || t.visible === false) return '';
  const items = t.items as Record<string, unknown>[] | undefined;
  if (!items || items.length === 0) return '';
  const itemsHtml = items.map(item => {
    const avatar = item.avatar as Record<string, unknown> | undefined;
    return `<div class="pub-testimonial">
      ${avatar && avatar.src ? `<img src="${escapeHtml(avatar.src as string)}" alt="" class="pub-testimonial-avatar" loading="lazy">` : ''}
      <div class="pub-testimonial-stars">${'\u2605'.repeat((item.stars as number) || 5)}</div>
      <p class="pub-testimonial-content">${escapeHtml((item.content as string) || '')}</p>
      <p class="pub-testimonial-name">${escapeHtml((item.name as string) || '')}</p>
      ${item.description ? `<p class="pub-testimonial-desc">${escapeHtml(item.description as string)}</p>` : ''}
    </div>`;
  }).join('');
  return `<section class="pub-testimonials" id="section-testimonials"><h2 class="pub-section-title">${escapeHtml((t.title as string) || 'Depoimentos')}</h2>${itemsHtml}</section>`;
}

function renderStepsServer(s: Record<string, unknown> | undefined): string {
  if (!s || s.visible === false) return '';
  const items = s.items as Record<string, unknown>[] | undefined;
  if (!items || items.length === 0) return '';
  const itemsHtml = items.map((item, i) =>
    `<div class="pub-step"><span class="pub-step-number">${(item.number as number) || i + 1}</span><div><h3>${escapeHtml((item.title as string) || '')}</h3><p>${escapeHtml((item.description as string) || '')}</p></div></div>`
  ).join('');
  return `<section class="pub-steps" id="section-steps"><h2 class="pub-section-title">${escapeHtml((s.title as string) || 'Como funciona')}</h2>${itemsHtml}</section>`;
}

function renderFaqServer(f: Record<string, unknown> | undefined): string {
  if (!f || f.visible === false) return '';
  const items = f.items as { question: string; answer: string }[] | undefined;
  if (!items || items.length === 0) return '';
  const itemsHtml = items.map((item, i) =>
    `<div class="pub-faq-item" data-faq-item="${i}"><div class="pub-faq-question" data-faq-toggle="${i}"><span>${escapeHtml(item.question)}</span><span class="pub-faq-arrow">\u25BC</span></div><div class="pub-faq-answer" data-faq-answer="${i}"><p>${escapeHtml(item.answer)}</p></div></div>`
  ).join('');
  return `<section class="pub-faq" id="section-faq"><h2 class="pub-section-title">${escapeHtml((f.title as string) || 'Perguntas Frequentes')}</h2><div class="pub-faq-list">${itemsHtml}</div></section>`;
}

function renderFooterServer(f: Record<string, unknown> | undefined): string {
  if (!f || f.visible === false) return '';
  const links = (f.links as { label: string; url: string }[]) || [];
  const linksHtml = links.map(l => `<a href="${escapeHtml(l.url)}" class="pub-footer-link">${escapeHtml(l.label)}</a>`).join(' | ');
  return `<footer class="pub-footer" id="section-footer"><p>${escapeHtml((f.text as string) || '')}</p>${linksHtml ? `<nav class="pub-footer-links">${linksHtml}</nav>` : ''}<p class="pub-footer-copy">${escapeHtml((f.copyright as string) || '')}</p></footer>`;
}

function renderUpgradeModalServer(m: Record<string, unknown>): string {
  const image = m.image as Record<string, unknown> | undefined;
  const cta = m.cta as Record<string, unknown> | undefined;
  const benefits = (m.benefits as string[]) || [];
  const benefitsHtml = benefits.map(b => `<li>\u2714 ${escapeHtml(b)}</li>`).join('');
  return `<div class="pub-modal-overlay" id="upgrade-modal" style="display:none;">
    <div class="pub-modal-backdrop" data-modal-close></div>
    <div class="pub-modal-content">
      <button class="pub-modal-close" data-modal-close>&times;</button>
      ${image && image.src ? `<img src="${escapeHtml(image.src as string)}" alt="" class="pub-modal-image" loading="lazy">` : ''}
      <h2 class="pub-modal-title">${escapeHtml((m.title as string) || 'Oferta Especial')}</h2>
      ${m.subheadline ? `<p class="pub-modal-subtitle">${escapeHtml(m.subheadline as string)}</p>` : ''}
      ${m.planName ? `<p class="pub-modal-plan">${escapeHtml(m.planName as string)}</p>` : ''}
      <div class="pub-modal-prices">${m.oldPrice ? `<span class="pub-price-old">${escapeHtml(m.oldPrice as string)}</span>` : ''}<span class="pub-price-current">${escapeHtml((m.currentPrice as string) || '')}</span></div>
      ${benefitsHtml ? `<ul class="pub-modal-benefits">${benefitsHtml}</ul>` : ''}
      ${cta && cta.text ? `<button class="pub-cta-btn" data-action="open-checkout" data-url="${escapeHtml((cta.url as string) || '')}">${escapeHtml(cta.text as string)}</button>` : ''}
      <a href="#" class="pub-modal-refuse" data-modal-close>${escapeHtml((m.refuseLinkText as string) || 'Nao, obrigado')}</a>
    </div>
  </div>`;
}

function renderCtaServer(cta: Record<string, unknown>, overrideAction?: string): string {
  if (!cta || !cta.text) return '';
  const action = overrideAction || (cta.actionType as string) || 'open-url';
  const url = (cta.url as string) || '';
  const target = (cta.targetSection as string) || '';
  return `<button class="pub-cta-btn" data-action="${escapeHtml(action)}" data-url="${escapeHtml(url)}" data-scroll-target="${escapeHtml(target)}">${escapeHtml(cta.text as string)}</button>`;
}

function getPublishedPageCSS(): string {
  return `*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1a2e;background:#fff;max-width:430px;margin:0 auto}img{max-width:100%;height:auto;display:block}.pub-top-offer-bar{background:#ff6b35;color:#fff;text-align:center;padding:8px 12px;font-size:13px;font-weight:600}.pub-hero{padding:32px 20px;background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);color:#fff}.pub-hero-badge{display:inline-block;background:rgba(255,255,255,0.15);border-radius:20px;padding:4px 14px;font-size:12px;margin-bottom:16px}.pub-hero-headline{font-size:28px;font-weight:800;line-height:1.2;margin-bottom:12px}.pub-hero-subheadline{font-size:16px;opacity:0.9;margin-bottom:16px}.pub-hero-delivery{font-size:13px;opacity:0.7;margin-bottom:20px}.pub-hero-image{border-radius:12px;margin:16px auto}.pub-cta-btn{display:block;width:100%;padding:16px;background:#22c55e;color:#fff;border:none;border-radius:10px;font-size:18px;font-weight:700;cursor:pointer;text-align:center;margin:12px 0;transition:background 0.2s}.pub-cta-btn:active{background:#16a34a}.pub-mockup{padding:20px;text-align:center;background:#f8f9fa}.pub-mockup-img{max-width:80%;margin:0 auto;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.12)}.pub-product-preview{padding:24px 20px;text-align:center}.pub-section-title{font-size:22px;font-weight:700;text-align:center;margin-bottom:8px;color:#1a1a2e}.pub-section-subtitle{font-size:14px;color:#666;text-align:center;margin-bottom:16px}.pub-carousel{padding:20px;overflow:hidden;position:relative}.pub-carousel-track{display:flex;transition:transform 0.3s ease}.pub-carousel-slide{min-width:100%;flex-shrink:0;display:none}.pub-carousel-slide.active{display:block}.pub-carousel-img{width:100%;border-radius:8px}.pub-carousel-controls{position:absolute;top:50%;left:0;right:0;display:flex;justify-content:space-between;padding:0 8px;transform:translateY(-50%);pointer-events:none}.pub-carousel-prev,.pub-carousel-next{pointer-events:auto;background:rgba(255,255,255,0.9);border:none;border-radius:50%;width:36px;height:36px;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.15)}.pub-carousel-indicators{display:flex;justify-content:center;gap:6px;margin-top:12px}.pub-carousel-dot{width:8px;height:8px;border-radius:50%;background:#ddd;cursor:pointer;transition:background 0.2s}.pub-carousel-dot.active{background:#1a1a2e}.pub-bonuses{padding:24px 20px}.pub-bonus-card{background:#f8f9fa;border-radius:12px;padding:16px;margin-bottom:12px;border:1px solid #eee}.pub-bonus-img{width:60px;height:60px;border-radius:8px;object-fit:cover;margin-bottom:8px}.pub-bonus-badge{display:inline-block;background:#ff6b35;color:#fff;font-size:11px;padding:2px 8px;border-radius:10px;margin-bottom:6px}.pub-bonus-name{font-size:16px;font-weight:600;margin-bottom:4px}.pub-bonus-desc{font-size:13px;color:#666;margin-bottom:8px}.pub-bonus-prices{display:flex;align-items:center;gap:8px}.pub-price-old{text-decoration:line-through;color:#999;font-size:14px}.pub-price-free{color:#22c55e;font-weight:700;font-size:16px}.pub-benefits{padding:24px 20px}.pub-benefit-item{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}.pub-benefit-icon{font-size:20px;flex-shrink:0}.pub-benefit-title{font-size:15px;font-weight:600;margin-bottom:2px}.pub-benefit-desc{font-size:13px;color:#666}.pub-pain{padding:24px 20px;background:#fef2f2}.pub-pain-item{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}.pub-pain-icon{font-size:20px;flex-shrink:0}.pub-pricing-intro{padding:24px 20px;text-align:center}.pub-pricing-card{background:#f8f9fa;border:2px solid #eee;border-radius:16px;padding:24px 20px;margin:0 20px 16px;text-align:center}.pub-pricing-card--highlighted{border-color:#22c55e;background:#f0fdf4;position:relative}.pub-pricing-badge{position:absolute;top:-12px;left:50%;transform:translateX(-50%);background:#22c55e;color:#fff;padding:4px 16px;border-radius:20px;font-size:12px;font-weight:600}.pub-pricing-plan-name{font-size:18px;font-weight:700;margin-bottom:12px}.pub-pricing-prices{margin-bottom:16px}.pub-price-current{font-size:32px;font-weight:800;color:#1a1a2e}.pub-pricing-features{list-style:none;text-align:left;margin-bottom:20px}.pub-pricing-feature{padding:6px 0;font-size:14px;display:flex;align-items:center;gap:8px}.pub-guarantee{padding:32px 20px;text-align:center;background:#f0fdf4;border-radius:16px;margin:20px}.pub-guarantee-icon{font-size:48px;margin-bottom:12px}.pub-guarantee-img{width:80px;height:80px;margin:0 auto 12px;border-radius:50%}.pub-guarantee-days{font-size:14px;color:#22c55e;font-weight:600;margin-bottom:8px}.pub-guarantee-desc{font-size:14px;color:#666}.pub-testimonials{padding:24px 20px}.pub-testimonial{background:#f8f9fa;border-radius:12px;padding:16px;margin-bottom:12px}.pub-testimonial-avatar{width:40px;height:40px;border-radius:50%;margin-bottom:8px}.pub-testimonial-stars{color:#f59e0b;margin-bottom:8px}.pub-testimonial-content{font-size:14px;color:#333;margin-bottom:8px;font-style:italic}.pub-testimonial-name{font-size:14px;font-weight:600}.pub-testimonial-desc{font-size:12px;color:#666}.pub-steps{padding:24px 20px}.pub-step{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}.pub-step-number{width:32px;height:32px;border-radius:50%;background:#1a1a2e;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0}.pub-faq{padding:24px 20px}.pub-faq-list{margin-top:12px}.pub-faq-item{border:1px solid #eee;border-radius:10px;margin-bottom:8px;overflow:hidden}.pub-faq-question{display:flex;justify-content:space-between;align-items:center;padding:16px;cursor:pointer;font-weight:600;font-size:15px;min-height:48px;user-select:none;-webkit-tap-highlight-color:transparent}.pub-faq-arrow{transition:transform 0.3s;font-size:12px}.pub-faq-answer{max-height:0;overflow:hidden;transition:max-height 0.3s ease;padding:0 16px}.pub-faq-answer.open{max-height:500px;padding:0 16px 16px}.pub-faq-answer p{font-size:14px;color:#555;line-height:1.6}.pub-footer{padding:24px 20px;text-align:center;background:#1a1a2e;color:#fff;font-size:13px}.pub-footer-links{margin:12px 0}.pub-footer-link{color:#aaa;text-decoration:none}.pub-footer-copy{color:#666;margin-top:8px}.pub-modal-overlay{position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;display:flex;align-items:center;justify-content:center}.pub-modal-backdrop{position:absolute;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6)}.pub-modal-content{position:relative;background:#fff;border-radius:16px;padding:32px 24px;max-width:360px;width:90%;max-height:90vh;overflow-y:auto;text-align:center}.pub-modal-close{position:absolute;top:12px;right:12px;background:none;border:none;font-size:24px;cursor:pointer;color:#666}.pub-modal-image{width:100%;border-radius:8px;margin-bottom:16px}.pub-modal-title{font-size:22px;font-weight:700;margin-bottom:8px}.pub-modal-subtitle{font-size:14px;color:#666;margin-bottom:12px}.pub-modal-plan{font-size:14px;font-weight:600;color:#22c55e;margin-bottom:8px}.pub-modal-prices{margin-bottom:12px}.pub-modal-benefits{list-style:none;text-align:left;margin-bottom:16px;font-size:14px}.pub-modal-benefits li{padding:4px 0}.pub-modal-refuse{display:block;margin-top:12px;font-size:13px;color:#999;text-decoration:underline;cursor:pointer}.pub-lightbox{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.9);z-index:9998;display:flex;align-items:center;justify-content:center}.pub-lightbox img{max-width:95%;max-height:95%;object-fit:contain}.pub-lightbox-close{position:absolute;top:16px;right:16px;color:#fff;font-size:32px;cursor:pointer;background:none;border:none}`;
}

function getPublishedPageJS(): string {
  return `(function(){var data=window.__PROJECT_DATA__;if(!data)return;var dateBar=document.querySelector('[data-auto-date]');if(dateBar){var now=new Date();var dd=String(now.getDate()).padStart(2,'0');var mm=String(now.getMonth()+1).padStart(2,'0');var aaaa=now.getFullYear();var txt=dateBar.querySelector('.pub-top-offer-text');if(txt)txt.textContent=txt.textContent+', '+dd+'/'+mm+'/'+aaaa;}document.querySelectorAll('[data-faq-toggle]').forEach(function(q){q.addEventListener('click',function(){var idx=q.getAttribute('data-faq-toggle');var answer=document.querySelector('[data-faq-answer="'+idx+'"]');if(!answer)return;var isOpen=answer.classList.contains('open');document.querySelectorAll('.pub-faq-answer').forEach(function(a){a.classList.remove('open');});document.querySelectorAll('.pub-faq-arrow').forEach(function(a){a.style.transform='';});if(!isOpen){answer.classList.add('open');var arrow=q.querySelector('.pub-faq-arrow');if(arrow)arrow.style.transform='rotate(180deg)';}});});var carousel=document.querySelector('.pub-carousel');if(carousel){var slides=carousel.querySelectorAll('.pub-carousel-slide');var dots=carousel.querySelectorAll('.pub-carousel-dot');var currentSlide=0;var totalSlides=slides.length;var autoplay=carousel.getAttribute('data-autoplay')==='true';var loop=carousel.getAttribute('data-loop')==='true';var lightboxEnabled=carousel.getAttribute('data-lightbox')==='true';var speedAttr=carousel.getAttribute('data-speed')||'normal';var interval=speedAttr==='lenta'?5000:speedAttr==='rapida'?2000:3500;var autoplayTimer=null;function showSlide(idx){if(idx<0)idx=loop?totalSlides-1:0;if(idx>=totalSlides)idx=loop?0:totalSlides-1;currentSlide=idx;slides.forEach(function(s,i){s.classList.toggle('active',i===idx);});dots.forEach(function(d,i){d.classList.toggle('active',i===idx);});}var prevBtn=carousel.querySelector('.pub-carousel-prev');var nextBtn=carousel.querySelector('.pub-carousel-next');if(prevBtn)prevBtn.addEventListener('click',function(){showSlide(currentSlide-1);resetAutoplay();});if(nextBtn)nextBtn.addEventListener('click',function(){showSlide(currentSlide+1);resetAutoplay();});dots.forEach(function(dot,i){dot.addEventListener('click',function(){showSlide(i);resetAutoplay();});});var touchStartX=0,touchEndX=0;carousel.addEventListener('touchstart',function(e){touchStartX=e.changedTouches[0].screenX;},{passive:true});carousel.addEventListener('touchend',function(e){touchEndX=e.changedTouches[0].screenX;var diff=touchStartX-touchEndX;if(Math.abs(diff)>50){if(diff>0)showSlide(currentSlide+1);else showSlide(currentSlide-1);resetAutoplay();}},{passive:true});function startAutoplay(){if(autoplay&&totalSlides>1)autoplayTimer=setInterval(function(){showSlide(currentSlide+1);},interval);}function resetAutoplay(){if(autoplayTimer){clearInterval(autoplayTimer);autoplayTimer=null;}startAutoplay();}startAutoplay();if(lightboxEnabled){carousel.querySelectorAll('.pub-carousel-img').forEach(function(img){img.style.cursor='pointer';img.addEventListener('click',function(){var overlay=document.createElement('div');overlay.className='pub-lightbox';overlay.innerHTML='<button class=\"pub-lightbox-close\">&times;</button><img src=\"'+img.src+'\" alt=\"\">';document.body.appendChild(overlay);overlay.querySelector('.pub-lightbox-close').addEventListener('click',function(){document.body.removeChild(overlay);});overlay.addEventListener('click',function(ev){if(ev.target===overlay)document.body.removeChild(overlay);});});});}}document.querySelectorAll('[data-action]').forEach(function(btn){btn.addEventListener('click',function(e){e.preventDefault();var action=btn.getAttribute('data-action');var url=btn.getAttribute('data-url')||'';var target=btn.getAttribute('data-scroll-target')||'';if(action==='scroll-to-section'&&target){var el=document.getElementById('section-'+target)||document.querySelector('[id*=\"'+target+'\"]');if(el)el.scrollIntoView({behavior:'smooth'});}else if(action==='scroll-to-offer'){var pricing=document.getElementById('section-pricing')||document.querySelector('.pub-pricing-intro');if(pricing)pricing.scrollIntoView({behavior:'smooth'});}else if(action==='open-checkout'||action==='open-url'){if(url)window.open(url,'_blank');}else if(action==='open-modal'){var modal=document.getElementById('upgrade-modal');if(modal)modal.style.display='flex';}});});document.querySelectorAll('[data-modal-close]').forEach(function(el){el.addEventListener('click',function(e){e.preventDefault();var modal=document.getElementById('upgrade-modal');if(modal)modal.style.display='none';});});})();`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// --- Password hashing ---

function hashPassword(password: string, salt: string): string {
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return derivedKey.toString('hex');
}

function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

function createPasswordHash(password: string): string {
  const salt = generateSalt();
  const hash = hashPassword(password, salt);
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const derivedHash = hashPassword(password, salt);
  // Use timing-safe comparison to prevent timing attacks
  const hashBuffer = Buffer.from(hash, 'hex');
  const derivedBuffer = Buffer.from(derivedHash, 'hex');
  if (hashBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, derivedBuffer);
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

  const users = getUsers();
  const user = users.find(u => u.email === email);

  if (!user) {
    sendError(res, 401, 'Invalid email or password');
    return;
  }

  // Verify password
  const passwordValid = verifyPassword(password, user.password);
  if (!passwordValid) {
    sendError(res, 401, 'Invalid email or password');
    return;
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

  const hashedPassword = createPasswordHash(password);

  const user: StoredUser = {
    id: generateId(),
    email,
    name: name || email.split('@')[0],
    password: hashedPassword,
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

  const body = await parseBody(req);
  let parsed: { slug?: string } = {};
  try {
    if (body) parsed = JSON.parse(body);
  } catch {
    // No body is fine - uses existing slug
  }

  const projects = getProjects();
  const index = projects.findIndex(p => p.id === id && p.userId === user.id);
  if (index === -1) {
    sendError(res, 404, 'Project not found');
    return;
  }

  if (parsed.slug) {
    projects[index].slug = parsed.slug;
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
    if (publishMatch && (method === 'POST' || method === 'PUT')) {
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
