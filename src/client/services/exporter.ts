// ============================================================
// Landing Page Builder - Export Service
// ============================================================

import type { Project, ProjectContent } from '../../shared/types.js';
import { getDefaultSectionOrder } from '../components/section-tree.js';

// --- HTML Export ---

export function exportAsHTML(project: Project): string {
  const content = project.content;
  const title = content.seo?.title || project.name;
  const description = content.seo?.description || '';

  const templateHtml = buildPublishedTemplate(content);
  const css = getPublishedCSS();
  const js = getPublishedJS();

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  ${content.seo?.socialImage?.src ? `<meta property="og:image" content="${escapeHtml(content.seo.socialImage.src)}">` : ''}
  <style>${css}</style>
</head>
<body>
  <div id="published-page">
    ${templateHtml}
  </div>
  <script>
    window.__PROJECT_DATA__ = ${JSON.stringify(content)};
    ${js}
  </script>
</body>
</html>`;
}

// --- JSON Export ---

export function exportAsJSON(project: Project): string {
  return JSON.stringify(project, null, 2);
}

// --- Download Trigger ---

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// --- Template Builder (replicates published page rendering) ---

function buildPublishedTemplate(content: ProjectContent): string {
  const sectionOrder = content.sectionOrder || getDefaultSectionOrder();
  let html = '';

  for (const so of sectionOrder) {
    if (so.visible === false) continue;
    html += renderPublishedSection(so.id, content);
  }

  // Upgrade modal
  if (content.upgradeModal && content.upgradeModal.enabled && content.upgradeModal.visible !== false) {
    html += renderUpgradeModalPublished(content);
  }

  return html;
}

function renderPublishedSection(sectionId: string, content: ProjectContent): string {
  switch (sectionId) {
    case 'topOfferBar':
      return renderTopOfferBarPublished(content);
    case 'hero':
      return renderHeroPublished(content);
    case 'productMockup':
      return renderMockupPublished(content);
    case 'productPreview':
      return renderProductPreviewPublished(content);
    case 'carousel':
      return renderCarouselPublished(content);
    case 'bonuses':
      return renderBonusesPublished(content);
    case 'benefits':
      return renderBenefitsPublished(content);
    case 'pain':
      return renderPainPublished(content);
    case 'pricingIntro':
      return renderPricingIntroPublished(content);
    case 'pricingBasic':
      return renderPricingCardPublished(content, 'basic');
    case 'pricingPremium':
      return renderPricingCardPublished(content, 'premium');
    case 'guarantee':
      return renderGuaranteePublished(content);
    case 'testimonials':
      return renderTestimonialsPublished(content);
    case 'steps':
      return renderStepsPublished(content);
    case 'faq':
      return renderFaqPublished(content);
    case 'footer':
      return renderFooterPublished(content);
    default:
      return '';
  }
}

function renderTopOfferBarPublished(content: ProjectContent): string {
  const cfg = content.topOfferBar;
  if (!cfg || !cfg.visible || cfg.dateMode === 'hidden') return '';
  const text = cfg.text || '\u23F0 OFERTA DISPONIVEL APENAS HOJE';
  const dateAttr = cfg.dateMode === 'auto' ? ' data-auto-date="true"' : '';
  const dateStr = cfg.dateMode === 'manual' && cfg.manualDate ? cfg.manualDate : '';
  return `<div class="pub-top-offer-bar"${dateAttr}><span class="pub-top-offer-text">${escapeHtml(text)}${dateStr ? ', ' + escapeHtml(dateStr) : ''}</span></div>`;
}

function renderHeroPublished(content: ProjectContent): string {
  const hero = content.hero;
  if (!hero) return '';
  const alignment = hero.alignment || 'center';
  let html = `<section class="pub-hero" style="text-align:${alignment};" id="section-hero">`;
  if (hero.productBadge) html += `<div class="pub-hero-badge">${escapeHtml(hero.productBadge)}</div>`;
  html += `<h1 class="pub-hero-headline">${escapeHtml(hero.headline || '')}</h1>`;
  html += `<p class="pub-hero-subheadline">${escapeHtml(hero.subheadline || '')}</p>`;
  if (hero.deliveryText) html += `<p class="pub-hero-delivery">${escapeHtml(hero.deliveryText)}</p>`;
  if (hero.heroImage?.src) html += `<img src="${escapeAttr(hero.heroImage.src)}" alt="${escapeAttr(hero.heroImage.alt || '')}" class="pub-hero-image" loading="lazy">`;
  if (hero.cta) html += renderCtaPublished(hero.cta);
  html += `</section>`;
  return html;
}

function renderMockupPublished(content: ProjectContent): string {
  const m = content.productMockup;
  if (!m || m.visible === false || !m.image?.src) return '';
  return `<section class="pub-mockup" id="section-productMockup"><img src="${escapeAttr(m.image.src)}" alt="${escapeAttr(m.image.alt || 'Produto')}" class="pub-mockup-img" loading="lazy"></section>`;
}

function renderProductPreviewPublished(content: ProjectContent): string {
  const pp = content.productPreview;
  if (!pp || pp.visible === false) return '';
  let html = `<section class="pub-product-preview" id="section-productPreview">`;
  if (pp.previewHeadline) html += `<h2 class="pub-section-title">${escapeHtml(pp.previewHeadline)}</h2>`;
  if (pp.previewSubheadline) html += `<p class="pub-section-subtitle">${escapeHtml(pp.previewSubheadline)}</p>`;
  html += `</section>`;
  return html;
}

function renderCarouselPublished(content: ProjectContent): string {
  const c = content.carousel;
  if (!c || c.visible === false || !c.items || c.items.length === 0) return '';
  const autoplay = c.config?.autoplay ? 'true' : 'false';
  const loop = c.config?.loop ? 'true' : 'false';
  const lightbox = c.config?.lightbox ? 'true' : 'false';
  const speed = c.config?.speed || 'normal';

  const slides = c.items.map((item, i) =>
    `<div class="pub-carousel-slide${i === 0 ? ' active' : ''}" data-slide="${i}"><img src="${escapeAttr(item.image.src)}" alt="${escapeAttr(item.image.alt || `Slide ${i + 1}`)}" loading="lazy" class="pub-carousel-img"></div>`
  ).join('');

  const dots = c.items.map((_, i) =>
    `<span class="pub-carousel-dot${i === 0 ? ' active' : ''}" data-dot="${i}"></span>`
  ).join('');

  return `<section class="pub-carousel" id="section-carousel" data-autoplay="${autoplay}" data-loop="${loop}" data-lightbox="${lightbox}" data-speed="${speed}">
    ${c.title ? `<h2 class="pub-section-title">${escapeHtml(c.title)}</h2>` : ''}
    <div class="pub-carousel-track">${slides}</div>
    <div class="pub-carousel-controls"><button class="pub-carousel-prev" aria-label="Anterior">&#8249;</button><button class="pub-carousel-next" aria-label="Proximo">&#8250;</button></div>
    <div class="pub-carousel-indicators">${dots}</div>
  </section>`;
}

function renderBonusesPublished(content: ProjectContent): string {
  const b = content.bonuses;
  if (!b || b.visible === false || !b.items || b.items.length === 0) return '';
  const items = b.items.map(item => `
    <div class="pub-bonus-card">
      ${item.image?.src ? `<img src="${escapeAttr(item.image.src)}" alt="${escapeAttr(item.image.alt || '')}" class="pub-bonus-img" loading="lazy">` : ''}
      ${item.badge ? `<span class="pub-bonus-badge">${escapeHtml(item.badge)}</span>` : ''}
      <h3 class="pub-bonus-name">${escapeHtml(item.name || item.title)}</h3>
      <p class="pub-bonus-desc">${escapeHtml(item.description || '')}</p>
      <div class="pub-bonus-prices">
        ${item.oldPrice ? `<span class="pub-price-old">${escapeHtml(item.oldPrice)}</span>` : ''}
        <span class="pub-price-free">${escapeHtml(item.currentPrice || 'GRATIS')}</span>
      </div>
    </div>
  `).join('');
  return `<section class="pub-bonuses" id="section-bonuses"><h2 class="pub-section-title">${escapeHtml(b.title || 'Bonus')}</h2>${b.subtitle ? `<p class="pub-section-subtitle">${escapeHtml(b.subtitle)}</p>` : ''}${items}</section>`;
}

function renderBenefitsPublished(content: ProjectContent): string {
  const b = content.benefits;
  if (!b || b.visible === false || !b.items || b.items.length === 0) return '';
  const items = b.items.map(item => `
    <div class="pub-benefit-item">
      <span class="pub-benefit-icon">${item.icon || '\u2705'}</span>
      <div><h3 class="pub-benefit-title">${escapeHtml(item.title)}</h3><p class="pub-benefit-desc">${escapeHtml(item.description || '')}</p></div>
    </div>
  `).join('');
  return `<section class="pub-benefits" id="section-benefits"><h2 class="pub-section-title">${escapeHtml(b.headline || 'Beneficios')}</h2>${items}</section>`;
}

function renderPainPublished(content: ProjectContent): string {
  const p = content.pain;
  if (!p || p.visible === false || !p.items || p.items.length === 0) return '';
  const items = p.items.map(item => `
    <div class="pub-pain-item"><span class="pub-pain-icon">${item.icon || '\uD83D\uDCA2'}</span><div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description || '')}</p></div></div>
  `).join('');
  return `<section class="pub-pain" id="section-pain"><h2 class="pub-section-title">${escapeHtml(p.painHeadline || '')}</h2>${p.painSubheadline ? `<p class="pub-section-subtitle">${escapeHtml(p.painSubheadline)}</p>` : ''}${items}</section>`;
}

function renderPricingIntroPublished(content: ProjectContent): string {
  const pr = content.pricing;
  if (!pr || pr.visible === false) return '';
  return `<section class="pub-pricing-intro" id="section-pricing"><h2 class="pub-section-title">${escapeHtml(pr.offerHeadline || 'Escolha seu plano')}</h2>${pr.subtitle ? `<p class="pub-section-subtitle">${escapeHtml(pr.subtitle)}</p>` : ''}</section>`;
}

function renderPricingCardPublished(content: ProjectContent, planType: 'basic' | 'premium'): string {
  const pr = content.pricing;
  if (!pr || pr.visible === false) return '';
  const plan = planType === 'basic' ? pr.basicPlan : pr.premiumPlan;
  if (!plan) return '';
  const currency = pr.currency || 'R$';
  const highlighted = plan.highlighted || planType === 'premium';
  const features = (plan.features || []).map(f => `<li class="pub-pricing-feature"><span>\u2714</span> ${escapeHtml(f)}</li>`).join('');

  return `<div class="pub-pricing-card${highlighted ? ' pub-pricing-card--highlighted' : ''}" id="section-pricing-${planType}">
    ${highlighted ? '<div class="pub-pricing-badge">Mais popular</div>' : ''}
    <h3 class="pub-pricing-plan-name">${escapeHtml(plan.name || (planType === 'basic' ? 'Plano Basico' : 'Plano Premium'))}</h3>
    <div class="pub-pricing-prices">${plan.oldPrice ? `<span class="pub-price-old">${escapeHtml(currency)} ${escapeHtml(plan.oldPrice)}</span>` : ''}<span class="pub-price-current">${escapeHtml(currency)} ${escapeHtml(plan.currentPrice || '0')}</span></div>
    <ul class="pub-pricing-features">${features}</ul>
    ${plan.cta ? renderCtaPublished(plan.cta, planType === 'basic' ? 'open-modal' : undefined) : ''}
  </div>`;
}

function renderGuaranteePublished(content: ProjectContent): string {
  const g = content.guarantee;
  if (!g || g.visible === false) return '';
  return `<section class="pub-guarantee" id="section-guarantee">
    ${g.image?.src ? `<img src="${escapeAttr(g.image.src)}" alt="" class="pub-guarantee-img" loading="lazy">` : '<div class="pub-guarantee-icon">\uD83D\uDEE1\uFE0F</div>'}
    <h2 class="pub-section-title">${escapeHtml(g.title || 'Garantia')}</h2>
    <p class="pub-guarantee-days">${g.days || 7} dias de garantia</p>
    <p class="pub-guarantee-desc">${escapeHtml(g.description || '')}</p>
  </section>`;
}

function renderTestimonialsPublished(content: ProjectContent): string {
  const t = content.testimonials;
  if (!t || t.visible === false || !t.items || t.items.length === 0) return '';
  const items = t.items.map(item => `
    <div class="pub-testimonial">
      ${item.avatar?.src ? `<img src="${escapeAttr(item.avatar.src)}" alt="" class="pub-testimonial-avatar" loading="lazy">` : ''}
      <div class="pub-testimonial-stars">${'\u2605'.repeat(item.stars || 5)}</div>
      <p class="pub-testimonial-content">${escapeHtml(item.content || '')}</p>
      <p class="pub-testimonial-name">${escapeHtml(item.name || '')}</p>
      ${item.description ? `<p class="pub-testimonial-desc">${escapeHtml(item.description)}</p>` : ''}
    </div>
  `).join('');
  return `<section class="pub-testimonials" id="section-testimonials"><h2 class="pub-section-title">${escapeHtml(t.title || 'Depoimentos')}</h2>${items}</section>`;
}

function renderStepsPublished(content: ProjectContent): string {
  const s = content.steps;
  if (!s || s.visible === false || !s.items || s.items.length === 0) return '';
  const items = s.items.map((item, i) => `
    <div class="pub-step"><span class="pub-step-number">${item.number || i + 1}</span><div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description || '')}</p></div></div>
  `).join('');
  return `<section class="pub-steps" id="section-steps"><h2 class="pub-section-title">${escapeHtml(s.title || 'Como funciona')}</h2>${items}</section>`;
}

function renderFaqPublished(content: ProjectContent): string {
  const f = content.faq;
  if (!f || f.visible === false || !f.items || f.items.length === 0) return '';
  const items = f.items.map((item, i) => `
    <div class="pub-faq-item" data-faq-item="${i}">
      <div class="pub-faq-question" data-faq-toggle="${i}"><span>${escapeHtml(item.question)}</span><span class="pub-faq-arrow">\u25BC</span></div>
      <div class="pub-faq-answer" data-faq-answer="${i}"><p>${escapeHtml(item.answer)}</p></div>
    </div>
  `).join('');
  return `<section class="pub-faq" id="section-faq"><h2 class="pub-section-title">${escapeHtml(f.title || 'Perguntas Frequentes')}</h2><div class="pub-faq-list">${items}</div></section>`;
}

function renderFooterPublished(content: ProjectContent): string {
  const f = content.footer;
  if (!f || f.visible === false) return '';
  const links = (f.links || []).map(l => `<a href="${escapeAttr(l.url)}" class="pub-footer-link">${escapeHtml(l.label)}</a>`).join(' | ');
  return `<footer class="pub-footer" id="section-footer"><p>${escapeHtml(f.text || '')}</p>${links ? `<nav class="pub-footer-links">${links}</nav>` : ''}<p class="pub-footer-copy">${escapeHtml(f.copyright || '')}</p></footer>`;
}

function renderUpgradeModalPublished(content: ProjectContent): string {
  const m = content.upgradeModal;
  if (!m || !m.enabled || m.visible === false) return '';
  const benefits = (m.benefits || []).map(b => `<li>\u2714 ${escapeHtml(b)}</li>`).join('');
  return `<div class="pub-modal-overlay" id="upgrade-modal" style="display:none;">
    <div class="pub-modal-backdrop" data-modal-close></div>
    <div class="pub-modal-content">
      <button class="pub-modal-close" data-modal-close>&times;</button>
      ${m.image?.src ? `<img src="${escapeAttr(m.image.src)}" alt="" class="pub-modal-image" loading="lazy">` : ''}
      <h2 class="pub-modal-title">${escapeHtml(m.title || 'Oferta Especial')}</h2>
      ${m.subheadline ? `<p class="pub-modal-subtitle">${escapeHtml(m.subheadline)}</p>` : ''}
      ${m.planName ? `<p class="pub-modal-plan">${escapeHtml(m.planName)}</p>` : ''}
      <div class="pub-modal-prices">${m.oldPrice ? `<span class="pub-price-old">${escapeHtml(m.oldPrice)}</span>` : ''}<span class="pub-price-current">${escapeHtml(m.currentPrice || '')}</span></div>
      ${benefits ? `<ul class="pub-modal-benefits">${benefits}</ul>` : ''}
      ${m.cta ? `<button class="pub-cta-btn" data-action="open-checkout" data-url="${escapeAttr(m.cta.url || '')}">${escapeHtml(m.cta.text || 'Comprar')}</button>` : ''}
      <a href="#" class="pub-modal-refuse" data-modal-close>${escapeHtml(m.refuseLinkText || 'Nao, obrigado')}</a>
    </div>
  </div>`;
}

function renderCtaPublished(cta: { text: string; url?: string; actionType?: string; targetSection?: string }, overrideAction?: string): string {
  if (!cta || !cta.text) return '';
  const action = overrideAction || cta.actionType || 'open-url';
  const url = cta.url || '';
  const target = cta.targetSection || '';
  return `<button class="pub-cta-btn" data-action="${escapeAttr(action)}" data-url="${escapeAttr(url)}" data-scroll-target="${escapeAttr(target)}">${escapeHtml(cta.text)}</button>`;
}

// --- Published Page CSS ---

export function getPublishedCSS(): string {
  return `
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1a1a2e;background:#fff;max-width:430px;margin:0 auto}
img{max-width:100%;height:auto;display:block}
.pub-top-offer-bar{background:#ff6b35;color:#fff;text-align:center;padding:8px 12px;font-size:13px;font-weight:600}
.pub-hero{padding:32px 20px;background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);color:#fff}
.pub-hero-badge{display:inline-block;background:rgba(255,255,255,0.15);border-radius:20px;padding:4px 14px;font-size:12px;margin-bottom:16px}
.pub-hero-headline{font-size:28px;font-weight:800;line-height:1.2;margin-bottom:12px}
.pub-hero-subheadline{font-size:16px;opacity:0.9;margin-bottom:16px}
.pub-hero-delivery{font-size:13px;opacity:0.7;margin-bottom:20px}
.pub-hero-image{border-radius:12px;margin:16px auto}
.pub-cta-btn{display:block;width:100%;padding:16px;background:#22c55e;color:#fff;border:none;border-radius:10px;font-size:18px;font-weight:700;cursor:pointer;text-align:center;margin:12px 0;transition:background 0.2s}
.pub-cta-btn:active{background:#16a34a}
.pub-mockup{padding:20px;text-align:center;background:#f8f9fa}
.pub-mockup-img{max-width:80%;margin:0 auto;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.12)}
.pub-product-preview{padding:24px 20px;text-align:center}
.pub-section-title{font-size:22px;font-weight:700;text-align:center;margin-bottom:8px;color:#1a1a2e}
.pub-section-subtitle{font-size:14px;color:#666;text-align:center;margin-bottom:16px}
.pub-carousel{padding:20px;overflow:hidden;position:relative}
.pub-carousel-track{display:flex;transition:transform 0.3s ease}
.pub-carousel-slide{min-width:100%;flex-shrink:0;display:none}
.pub-carousel-slide.active{display:block}
.pub-carousel-img{width:100%;border-radius:8px}
.pub-carousel-controls{position:absolute;top:50%;left:0;right:0;display:flex;justify-content:space-between;padding:0 8px;transform:translateY(-50%);pointer-events:none}
.pub-carousel-prev,.pub-carousel-next{pointer-events:auto;background:rgba(255,255,255,0.9);border:none;border-radius:50%;width:36px;height:36px;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.15)}
.pub-carousel-indicators{display:flex;justify-content:center;gap:6px;margin-top:12px}
.pub-carousel-dot{width:8px;height:8px;border-radius:50%;background:#ddd;cursor:pointer;transition:background 0.2s}
.pub-carousel-dot.active{background:#1a1a2e}
.pub-bonuses{padding:24px 20px}
.pub-bonus-card{background:#f8f9fa;border-radius:12px;padding:16px;margin-bottom:12px;border:1px solid #eee}
.pub-bonus-img{width:60px;height:60px;border-radius:8px;object-fit:cover;margin-bottom:8px}
.pub-bonus-badge{display:inline-block;background:#ff6b35;color:#fff;font-size:11px;padding:2px 8px;border-radius:10px;margin-bottom:6px}
.pub-bonus-name{font-size:16px;font-weight:600;margin-bottom:4px}
.pub-bonus-desc{font-size:13px;color:#666;margin-bottom:8px}
.pub-bonus-prices{display:flex;align-items:center;gap:8px}
.pub-price-old{text-decoration:line-through;color:#999;font-size:14px}
.pub-price-free{color:#22c55e;font-weight:700;font-size:16px}
.pub-benefits{padding:24px 20px}
.pub-benefit-item{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}
.pub-benefit-icon{font-size:20px;flex-shrink:0}
.pub-benefit-title{font-size:15px;font-weight:600;margin-bottom:2px}
.pub-benefit-desc{font-size:13px;color:#666}
.pub-pain{padding:24px 20px;background:#fef2f2}
.pub-pain-item{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}
.pub-pain-icon{font-size:20px;flex-shrink:0}
.pub-pricing-intro{padding:24px 20px;text-align:center}
.pub-pricing-card{background:#f8f9fa;border:2px solid #eee;border-radius:16px;padding:24px 20px;margin:0 20px 16px;text-align:center}
.pub-pricing-card--highlighted{border-color:#22c55e;background:#f0fdf4;position:relative}
.pub-pricing-badge{position:absolute;top:-12px;left:50%;transform:translateX(-50%);background:#22c55e;color:#fff;padding:4px 16px;border-radius:20px;font-size:12px;font-weight:600}
.pub-pricing-plan-name{font-size:18px;font-weight:700;margin-bottom:12px}
.pub-pricing-prices{margin-bottom:16px}
.pub-price-current{font-size:32px;font-weight:800;color:#1a1a2e}
.pub-pricing-features{list-style:none;text-align:left;margin-bottom:20px}
.pub-pricing-feature{padding:6px 0;font-size:14px;display:flex;align-items:center;gap:8px}
.pub-guarantee{padding:32px 20px;text-align:center;background:#f0fdf4;border-radius:16px;margin:20px}
.pub-guarantee-icon{font-size:48px;margin-bottom:12px}
.pub-guarantee-img{width:80px;height:80px;margin:0 auto 12px;border-radius:50%}
.pub-guarantee-days{font-size:14px;color:#22c55e;font-weight:600;margin-bottom:8px}
.pub-guarantee-desc{font-size:14px;color:#666}
.pub-testimonials{padding:24px 20px}
.pub-testimonial{background:#f8f9fa;border-radius:12px;padding:16px;margin-bottom:12px}
.pub-testimonial-avatar{width:40px;height:40px;border-radius:50%;margin-bottom:8px}
.pub-testimonial-stars{color:#f59e0b;margin-bottom:8px}
.pub-testimonial-content{font-size:14px;color:#333;margin-bottom:8px;font-style:italic}
.pub-testimonial-name{font-size:14px;font-weight:600}
.pub-testimonial-desc{font-size:12px;color:#666}
.pub-steps{padding:24px 20px}
.pub-step{display:flex;gap:12px;align-items:flex-start;margin-bottom:16px}
.pub-step-number{width:32px;height:32px;border-radius:50%;background:#1a1a2e;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0}
.pub-faq{padding:24px 20px}
.pub-faq-list{margin-top:12px}
.pub-faq-item{border:1px solid #eee;border-radius:10px;margin-bottom:8px;overflow:hidden}
.pub-faq-question{display:flex;justify-content:space-between;align-items:center;padding:16px;cursor:pointer;font-weight:600;font-size:15px;min-height:48px;user-select:none;-webkit-tap-highlight-color:transparent}
.pub-faq-arrow{transition:transform 0.3s;font-size:12px}
.pub-faq-answer{max-height:0;overflow:hidden;transition:max-height 0.3s ease;padding:0 16px}
.pub-faq-answer.open{max-height:500px;padding:0 16px 16px}
.pub-faq-answer p{font-size:14px;color:#555;line-height:1.6}
.pub-footer{padding:24px 20px;text-align:center;background:#1a1a2e;color:#fff;font-size:13px}
.pub-footer-links{margin:12px 0}
.pub-footer-link{color:#aaa;text-decoration:none}
.pub-footer-copy{color:#666;margin-top:8px}
.pub-modal-overlay{position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;display:flex;align-items:center;justify-content:center}
.pub-modal-backdrop{position:absolute;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6)}
.pub-modal-content{position:relative;background:#fff;border-radius:16px;padding:32px 24px;max-width:360px;width:90%;max-height:90vh;overflow-y:auto;text-align:center}
.pub-modal-close{position:absolute;top:12px;right:12px;background:none;border:none;font-size:24px;cursor:pointer;color:#666}
.pub-modal-image{width:100%;border-radius:8px;margin-bottom:16px}
.pub-modal-title{font-size:22px;font-weight:700;margin-bottom:8px}
.pub-modal-subtitle{font-size:14px;color:#666;margin-bottom:12px}
.pub-modal-plan{font-size:14px;font-weight:600;color:#22c55e;margin-bottom:8px}
.pub-modal-prices{margin-bottom:12px}
.pub-modal-benefits{list-style:none;text-align:left;margin-bottom:16px;font-size:14px}
.pub-modal-benefits li{padding:4px 0}
.pub-modal-refuse{display:block;margin-top:12px;font-size:13px;color:#999;text-decoration:underline;cursor:pointer}
.pub-lightbox{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.9);z-index:9998;display:flex;align-items:center;justify-content:center}
.pub-lightbox img{max-width:95%;max-height:95%;object-fit:contain}
.pub-lightbox-close{position:absolute;top:16px;right:16px;color:#fff;font-size:32px;cursor:pointer;background:none;border:none}
`;
}

// --- Published Page JavaScript ---

export function getPublishedJS(): string {
  return `(function(){
  var data = window.__PROJECT_DATA__;
  if (!data) return;

  // --- Auto Date ---
  var dateBar = document.querySelector('[data-auto-date]');
  if (dateBar) {
    var now = new Date();
    var dd = String(now.getDate()).padStart(2,'0');
    var mm = String(now.getMonth()+1).padStart(2,'0');
    var aaaa = now.getFullYear();
    var txt = dateBar.querySelector('.pub-top-offer-text');
    if (txt) txt.textContent = txt.textContent + ', ' + dd + '/' + mm + '/' + aaaa;
  }

  // --- FAQ Accordion ---
  document.querySelectorAll('[data-faq-toggle]').forEach(function(q){
    q.addEventListener('click', function(){
      var idx = q.getAttribute('data-faq-toggle');
      var answer = document.querySelector('[data-faq-answer="'+idx+'"]');
      if(!answer) return;
      var isOpen = answer.classList.contains('open');
      // Close all
      document.querySelectorAll('.pub-faq-answer').forEach(function(a){a.classList.remove('open');});
      document.querySelectorAll('.pub-faq-arrow').forEach(function(a){a.style.transform='';});
      if(!isOpen){
        answer.classList.add('open');
        var arrow = q.querySelector('.pub-faq-arrow');
        if(arrow) arrow.style.transform='rotate(180deg)';
      }
    });
  });

  // --- Carousel ---
  var carousel = document.querySelector('.pub-carousel');
  if(carousel){
    var slides = carousel.querySelectorAll('.pub-carousel-slide');
    var dots = carousel.querySelectorAll('.pub-carousel-dot');
    var currentSlide = 0;
    var totalSlides = slides.length;
    var autoplay = carousel.getAttribute('data-autoplay') === 'true';
    var loop = carousel.getAttribute('data-loop') === 'true';
    var lightboxEnabled = carousel.getAttribute('data-lightbox') === 'true';
    var speedAttr = carousel.getAttribute('data-speed') || 'normal';
    var interval = speedAttr === 'lenta' ? 5000 : speedAttr === 'rapida' ? 2000 : 3500;
    var autoplayTimer = null;

    function showSlide(idx){
      if(idx < 0) idx = loop ? totalSlides - 1 : 0;
      if(idx >= totalSlides) idx = loop ? 0 : totalSlides - 1;
      currentSlide = idx;
      slides.forEach(function(s,i){s.classList.toggle('active',i===idx);});
      dots.forEach(function(d,i){d.classList.toggle('active',i===idx);});
    }

    var prevBtn = carousel.querySelector('.pub-carousel-prev');
    var nextBtn = carousel.querySelector('.pub-carousel-next');
    if(prevBtn) prevBtn.addEventListener('click',function(){showSlide(currentSlide-1);resetAutoplay();});
    if(nextBtn) nextBtn.addEventListener('click',function(){showSlide(currentSlide+1);resetAutoplay();});
    dots.forEach(function(dot,i){dot.addEventListener('click',function(){showSlide(i);resetAutoplay();});});

    // Touch/Swipe
    var touchStartX = 0, touchEndX = 0;
    carousel.addEventListener('touchstart',function(e){touchStartX=e.changedTouches[0].screenX;},{passive:true});
    carousel.addEventListener('touchend',function(e){
      touchEndX=e.changedTouches[0].screenX;
      var diff = touchStartX - touchEndX;
      if(Math.abs(diff) > 50){
        if(diff > 0) showSlide(currentSlide+1);
        else showSlide(currentSlide-1);
        resetAutoplay();
      }
    },{passive:true});

    // Autoplay
    function startAutoplay(){if(autoplay && totalSlides>1) autoplayTimer=setInterval(function(){showSlide(currentSlide+1);},interval);}
    function resetAutoplay(){if(autoplayTimer){clearInterval(autoplayTimer);autoplayTimer=null;} startAutoplay();}
    startAutoplay();

    // Lightbox
    if(lightboxEnabled){
      carousel.querySelectorAll('.pub-carousel-img').forEach(function(img){
        img.style.cursor='pointer';
        img.addEventListener('click',function(){
          var overlay=document.createElement('div');
          overlay.className='pub-lightbox';
          overlay.innerHTML='<button class=\"pub-lightbox-close\">&times;</button><img src=\"'+img.src+'\" alt=\"\">';
          document.body.appendChild(overlay);
          overlay.querySelector('.pub-lightbox-close').addEventListener('click',function(){document.body.removeChild(overlay);});
          overlay.addEventListener('click',function(ev){if(ev.target===overlay)document.body.removeChild(overlay);});
        });
      });
    }
  }

  // --- CTA Actions ---
  document.querySelectorAll('[data-action]').forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.preventDefault();
      var action = btn.getAttribute('data-action');
      var url = btn.getAttribute('data-url') || '';
      var target = btn.getAttribute('data-scroll-target') || '';

      if(action === 'scroll-to-section' && target){
        var el = document.getElementById('section-'+target) || document.querySelector('[id*=\"'+target+'\"]');
        if(el) el.scrollIntoView({behavior:'smooth'});
      } else if(action === 'scroll-to-offer'){
        var pricing = document.getElementById('section-pricing') || document.querySelector('.pub-pricing-intro');
        if(pricing) pricing.scrollIntoView({behavior:'smooth'});
      } else if(action === 'open-checkout' || action === 'open-url'){
        if(url) window.open(url,'_blank');
      } else if(action === 'open-modal'){
        var modal = document.getElementById('upgrade-modal');
        if(modal) modal.style.display='flex';
      }
    });
  });

  // --- Upgrade Modal ---
  document.querySelectorAll('[data-modal-close]').forEach(function(el){
    el.addEventListener('click',function(e){
      e.preventDefault();
      var modal = document.getElementById('upgrade-modal');
      if(modal) modal.style.display='none';
    });
  });

})();`;
}

// --- Utility ---

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
