// ============================================================
// Landing Page Builder - AI Content Extraction Engine
// Rule-based text parser using regex patterns and heuristics
// for Portuguese (Brazilian) product/sales text.
// ============================================================

// --- Types ---

export interface FieldExtraction<T> {
  value: T | null;
  confidence: number; // 0-100
}

export interface PriceExtraction {
  currentPrice: number | null;
  oldPrice: number | null;
  confidence: number;
}

export interface GuaranteeExtraction {
  days: number | null;
  description: string | null;
  confidence: number;
}

export interface FaqItemExtraction {
  question: string;
  answer: string;
}

export interface StepItemExtraction {
  title: string;
  description: string;
}

export interface BonusItemExtraction {
  title: string;
  description: string;
  value: string | null;
}

export interface TestimonialExtraction {
  name: string;
  content: string;
}

export interface ExtractionResult {
  productName: FieldExtraction<string>;
  headline: FieldExtraction<string>;
  subheadline: FieldExtraction<string>;
  productDescription: FieldExtraction<string>;
  benefits: FieldExtraction<string[]>;
  painPoints: FieldExtraction<string[]>;
  bonuses: FieldExtraction<BonusItemExtraction[]>;
  basicPlan: PriceExtraction;
  premiumPlan: PriceExtraction;
  guarantee: GuaranteeExtraction;
  faq: FieldExtraction<FaqItemExtraction[]>;
  steps: FieldExtraction<StepItemExtraction[]>;
  deliveryText: FieldExtraction<string>;
  primaryCTA: FieldExtraction<string>;
  testimonials: FieldExtraction<TestimonialExtraction[]>;
}

// --- Helper functions ---

function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function extractLines(text: string): string[] {
  return text.split(/\n+/).map(l => l.trim()).filter(l => l.length > 0);
}

function parsePrice(priceStr: string): number | null {
  // Handle formats: R$19,90 / R$ 19.90 / 19,90 / 97
  const cleaned = priceStr.replace(/[R$\s]/g, '').replace(/\./g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

// --- Extraction functions ---

function extractProductName(text: string): FieldExtraction<string> {
  const lines = extractLines(text);

  // Look for explicit product name patterns
  const namePatterns = [
    /(?:nome\s*(?:do\s*)?(?:produto|curso|ebook|e-book|treinamento|programa))\s*[:\-]?\s*(.+)/i,
    /(?:apresent(?:o|amos)|conhe(?:ca|cer))\s+(?:o|a|os|as)\s+(.+?)(?:[.!,]|$)/i,
    /(?:produto|curso|ebook|e-book|treinamento|programa)\s*[:\-]\s*(.+?)(?:[.!,]|$)/i,
  ];

  for (const pattern of namePatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return { value: cleanText(match[1]).substring(0, 100), confidence: 85 };
    }
  }

  // Fallback: use first short, impactful line (likely a title)
  for (const line of lines.slice(0, 5)) {
    const trimmed = line.replace(/^[#\-*]+\s*/, '').trim();
    if (trimmed.length >= 3 && trimmed.length <= 80 && !trimmed.match(/^(cole|voce|como|por|de|em|para|com|sem|nao|aqui)/i)) {
      return { value: trimmed, confidence: 50 };
    }
  }

  return { value: null, confidence: 0 };
}

function extractHeadline(text: string): FieldExtraction<string> {
  const lines = extractLines(text);

  // Look for H1 markdown patterns
  const h1Match = text.match(/^#\s+(.+)$/m);
  if (h1Match) {
    return { value: cleanText(h1Match[1]), confidence: 90 };
  }

  // Look for strong value propositions
  const headlinePatterns = [
    /(?:descubra|aprenda|domine|transforme|conquiste|desbloqueie|garanta|alcance)\s+.{10,80}/i,
    /(?:o\s+(?:metodo|sistema|segredo|guia|passo.a.passo))\s+.{5,60}/i,
    /(?:como\s+(?:eu|voce|nos))\s+.{10,80}/i,
  ];

  for (const pattern of headlinePatterns) {
    const match = text.match(pattern);
    if (match) {
      const headline = cleanText(match[0]).substring(0, 120);
      return { value: headline, confidence: 75 };
    }
  }

  // Fallback: first line that looks compelling (sentence-like, not too long)
  for (const line of lines.slice(0, 8)) {
    const trimmed = line.replace(/^[#\-*]+\s*/, '').trim();
    if (trimmed.length >= 15 && trimmed.length <= 120) {
      return { value: trimmed, confidence: 40 };
    }
  }

  return { value: null, confidence: 0 };
}

function extractSubheadline(text: string): FieldExtraction<string> {
  const lines = extractLines(text);

  // Look for H2 markdown patterns
  const h2Match = text.match(/^##\s+(.+)$/m);
  if (h2Match) {
    return { value: cleanText(h2Match[1]), confidence: 85 };
  }

  // Second or third meaningful line (supporting statement)
  let foundFirst = false;
  for (const line of lines.slice(0, 10)) {
    const trimmed = line.replace(/^[#\-*]+\s*/, '').trim();
    if (trimmed.length >= 15 && trimmed.length <= 150) {
      if (foundFirst) {
        return { value: trimmed, confidence: 45 };
      }
      foundFirst = true;
    }
  }

  return { value: null, confidence: 0 };
}

function extractDescription(text: string): FieldExtraction<string> {
  // Look for explicit description patterns
  const descPatterns = [
    /(?:descri(?:cao|cao)|sobre\s+(?:o|a)\s+(?:produto|curso|programa|ebook))\s*[:\-]?\s*(.{30,500})/i,
    /(?:o\s+que\s+(?:e|voce\s+vai\s+(?:aprender|receber|encontrar)))\s*[:\-]?\s*(.{20,400})/i,
  ];

  for (const pattern of descPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return { value: cleanText(match[1]).substring(0, 500), confidence: 80 };
    }
  }

  // Find longest paragraph as description
  const lines = extractLines(text);
  let longest = '';
  for (const line of lines) {
    if (line.length > longest.length && line.length >= 50 && line.length <= 600) {
      longest = line;
    }
  }

  if (longest) {
    return { value: cleanText(longest).substring(0, 500), confidence: 35 };
  }

  return { value: null, confidence: 0 };
}

function extractBenefits(text: string): FieldExtraction<string[]> {
  const benefits: string[] = [];
  const lines = extractLines(text);

  // Look for benefit section
  const benefitSectionPattern = /(?:beneficio|vantage[nm]|voce\s+vai|o\s+que\s+voce\s+(?:vai|ira)\s+(?:aprender|receber|ganhar|conseguir)|aprenda|resultado)/i;

  let inBenefitSection = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (benefitSectionPattern.test(line)) {
      inBenefitSection = true;
      // The line itself might have a benefit if it's a bullet
      const bulletContent = line.match(/^[\-\*✓✔•►▸]\s*(.+)/);
      if (bulletContent && bulletContent[1].length > 5) {
        benefits.push(cleanText(bulletContent[1]));
      }
      continue;
    }

    if (inBenefitSection) {
      // Look for bullet points or numbered items
      const bulletMatch = line.match(/^[\-\*✓✔•►▸]\s*(.+)/);
      const numberedMatch = line.match(/^\d+[\.\)]\s*(.+)/);
      if (bulletMatch && bulletMatch[1].length > 5) {
        benefits.push(cleanText(bulletMatch[1]));
      } else if (numberedMatch && numberedMatch[1].length > 5) {
        benefits.push(cleanText(numberedMatch[1]));
      } else if (line.length < 5 || /^(?:#{1,3}\s|dor|problem|preco|garant|bonus|passo|etapa|faq|pergunt)/i.test(line)) {
        inBenefitSection = false;
      }
    }
  }

  // Also extract standalone benefit patterns anywhere
  const benefitPatterns = [
    /(?:voce\s+vai\s+)(.{10,100})/gi,
    /(?:aprenda\s+(?:a\s+)?)(.{10,80})/gi,
  ];

  for (const pattern of benefitPatterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      const benefit = cleanText(match[1]);
      if (benefit.length > 5 && !benefits.includes(benefit)) {
        benefits.push(benefit.substring(0, 150));
      }
    }
  }

  // Extract bullet points that look like benefits
  for (const line of lines) {
    const bulletMatch = line.match(/^[\-\*✓✔•►▸]\s*(.{10,150})/);
    if (bulletMatch && !benefits.includes(cleanText(bulletMatch[1]))) {
      const content = cleanText(bulletMatch[1]);
      // Only if it sounds like a benefit (not a pain point or other)
      if (!content.match(/^(?:problem|dificuldade|cansado|chega\s+de)/i)) {
        if (benefits.length < 10) {
          benefits.push(content);
        }
      }
    }
  }

  if (benefits.length > 0) {
    const confidence = benefits.length >= 3 ? 80 : benefits.length >= 1 ? 60 : 0;
    return { value: benefits.slice(0, 10), confidence };
  }

  return { value: null, confidence: 0 };
}

function extractPainPoints(text: string): FieldExtraction<string[]> {
  const painPoints: string[] = [];
  const lines = extractLines(text);

  // Look for pain point section
  const painSectionPattern = /(?:problema|dificuldade|dor(?:es)?|frustra|cansado\s+de|chega\s+de|voce\s+ainda|voce\s+(?:ja\s+)?(?:sofre|sente|esta))/i;

  let inPainSection = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (painSectionPattern.test(line)) {
      inPainSection = true;
      // Check if the line itself is a pain point
      const bulletContent = line.match(/^[\-\*•►▸]\s*(.+)/);
      if (bulletContent && bulletContent[1].length > 5) {
        painPoints.push(cleanText(bulletContent[1]));
      } else if (line.match(/(?:cansado\s+de|chega\s+de|voce\s+ainda)/i)) {
        painPoints.push(cleanText(line).substring(0, 150));
      }
      continue;
    }

    if (inPainSection) {
      const bulletMatch = line.match(/^[\-\*•►▸]\s*(.+)/);
      const numberedMatch = line.match(/^\d+[\.\)]\s*(.+)/);
      if (bulletMatch && bulletMatch[1].length > 5) {
        painPoints.push(cleanText(bulletMatch[1]));
      } else if (numberedMatch && numberedMatch[1].length > 5) {
        painPoints.push(cleanText(numberedMatch[1]));
      } else if (line.length < 5 || /^(?:#{1,3}\s|beneficio|vantage|preco|garant|bonus|solucao)/i.test(line)) {
        inPainSection = false;
      }
    }
  }

  // Extract standalone pain patterns
  const painPatterns = [
    /(?:cansado\s+de\s+)(.{5,100})/gi,
    /(?:chega\s+de\s+)(.{5,100})/gi,
    /(?:voce\s+ainda\s+)(.{5,100})/gi,
  ];

  for (const pattern of painPatterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      const pain = cleanText(match[0]);
      if (!painPoints.includes(pain)) {
        painPoints.push(pain.substring(0, 150));
      }
    }
  }

  if (painPoints.length > 0) {
    const confidence = painPoints.length >= 3 ? 80 : painPoints.length >= 1 ? 60 : 0;
    return { value: painPoints.slice(0, 8), confidence };
  }

  return { value: null, confidence: 0 };
}

function extractBonuses(text: string): FieldExtraction<BonusItemExtraction[]> {
  const bonuses: BonusItemExtraction[] = [];

  // Look for bonus section
  const bonusPattern = /(?:bonus|b[oô]nus|gratis|gratuitamente|brinde|voce\s+tambem\s+recebe|alem\s+disso\s+voce\s+recebe)/i;
  const lines = extractLines(text);

  let inBonusSection = false;
  let currentBonus: Partial<BonusItemExtraction> | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (bonusPattern.test(line) && !inBonusSection) {
      inBonusSection = true;

      // Check if this line contains a bonus title (e.g. "Bonus 1: titulo")
      const bonusTitleMatch = line.match(/b[oô]nus\s*\d*\s*[:\-]\s*(.+)/i);
      if (bonusTitleMatch) {
        currentBonus = { title: cleanText(bonusTitleMatch[1]) };
      }
      continue;
    }

    if (inBonusSection) {
      // Look for bonus items
      const bonusItemMatch = line.match(/^(?:b[oô]nus\s*\d*|[\-\*•►▸]\s*(?:b[oô]nus\s*\d*)?)\s*[:\-]?\s*(.+)/i);
      const numberedBonusMatch = line.match(/^\d+[\.\)]\s*(.+)/);
      const valueMatch = line.match(/(?:valor|de)\s*(?:R\$|r\$)\s*([\d.,]+)/i);

      if (bonusItemMatch) {
        if (currentBonus && currentBonus.title) {
          bonuses.push({
            title: currentBonus.title,
            description: currentBonus.description || '',
            value: currentBonus.value || null,
          });
        }
        currentBonus = { title: cleanText(bonusItemMatch[1]).substring(0, 100) };
      } else if (numberedBonusMatch && !currentBonus) {
        currentBonus = { title: cleanText(numberedBonusMatch[1]).substring(0, 100) };
      } else if (currentBonus && !currentBonus.description && line.length > 10) {
        currentBonus.description = cleanText(line).substring(0, 200);
        if (valueMatch) {
          currentBonus.value = `R$ ${valueMatch[1]}`;
        }
      } else if (valueMatch && currentBonus) {
        currentBonus.value = `R$ ${valueMatch[1]}`;
      } else if (line.length < 3 || /^(?:#{1,3}\s|preco|garant|faq|pergunt|passo|depoimento)/i.test(line)) {
        if (currentBonus && currentBonus.title) {
          bonuses.push({
            title: currentBonus.title,
            description: currentBonus.description || '',
            value: currentBonus.value || null,
          });
          currentBonus = null;
        }
        inBonusSection = false;
      }
    }
  }

  // Flush remaining bonus
  if (currentBonus && currentBonus.title) {
    bonuses.push({
      title: currentBonus.title,
      description: currentBonus.description || '',
      value: currentBonus.value || null,
    });
  }

  if (bonuses.length > 0) {
    return { value: bonuses.slice(0, 10), confidence: 75 };
  }

  // Try simpler pattern: count mentions of "bonus"
  const bonusMentions = text.match(/\d+\s*b[oô]nus/i);
  if (bonusMentions) {
    return { value: [{ title: 'Bonus mencionado', description: cleanText(bonusMentions[0]), value: null }], confidence: 30 };
  }

  return { value: null, confidence: 0 };
}

function extractBasicPlan(text: string): PriceExtraction {
  // Pattern: De R$X por R$Y
  const deForPattern = /de\s*R\$\s*([\d.,]+)\s*por\s*(?:apenas\s*)?R\$\s*([\d.,]+)/i;
  const deForMatch = text.match(deForPattern);
  if (deForMatch) {
    const oldPrice = parsePrice(deForMatch[1]);
    const currentPrice = parsePrice(deForMatch[2]);
    if (currentPrice !== null) {
      return { currentPrice, oldPrice, confidence: 95 };
    }
  }

  // Pattern: por apenas R$X
  const porApenasPattern = /por\s+apenas\s*R\$\s*([\d.,]+)/i;
  const porApenasMatch = text.match(porApenasPattern);
  if (porApenasMatch) {
    const currentPrice = parsePrice(porApenasMatch[1]);
    if (currentPrice !== null) {
      return { currentPrice, oldPrice: null, confidence: 80 };
    }
  }

  // Pattern: investimento de R$X or investimento: R$X
  const investPattern = /investimento\s*(?:de\s*)?[:\-]?\s*R\$\s*([\d.,]+)/i;
  const investMatch = text.match(investPattern);
  if (investMatch) {
    const currentPrice = parsePrice(investMatch[1]);
    if (currentPrice !== null) {
      return { currentPrice, oldPrice: null, confidence: 75 };
    }
  }

  // Pattern: R$X,XX (standalone price mentions)
  const pricePattern = /R\$\s*([\d]+[.,]\d{2})/i;
  const priceMatch = text.match(pricePattern);
  if (priceMatch) {
    const currentPrice = parsePrice(priceMatch[1]);
    if (currentPrice !== null) {
      return { currentPrice, oldPrice: null, confidence: 55 };
    }
  }

  // Pattern: XX,XX reais or XX reais
  const reaisPattern = /([\d]+[.,]?\d*)\s*reais/i;
  const reaisMatch = text.match(reaisPattern);
  if (reaisMatch) {
    const currentPrice = parsePrice(reaisMatch[1]);
    if (currentPrice !== null) {
      return { currentPrice, oldPrice: null, confidence: 50 };
    }
  }

  return { currentPrice: null, oldPrice: null, confidence: 0 };
}

function extractPremiumPlan(text: string): PriceExtraction {
  // Look for premium/completo/vip tier mentions
  const premiumPatterns = [
    /(?:premium|completo|vip|profissional|avancado|pro)\s*[:\-]?\s*(?:de\s*)?R\$\s*([\d.,]+)\s*(?:por\s*R\$\s*([\d.,]+))?/i,
    /(?:plano|pacote)\s+(?:premium|completo|vip|profissional|avancado|pro)\s*[:\-]?\s*R\$\s*([\d.,]+)/i,
  ];

  for (const pattern of premiumPatterns) {
    const match = text.match(pattern);
    if (match) {
      if (match[2]) {
        // Has old and new price
        const oldPrice = parsePrice(match[1]);
        const currentPrice = parsePrice(match[2]);
        return { currentPrice, oldPrice, confidence: 85 };
      } else {
        const currentPrice = parsePrice(match[1]);
        return { currentPrice, oldPrice: null, confidence: 70 };
      }
    }
  }

  return { currentPrice: null, oldPrice: null, confidence: 0 };
}

function extractGuarantee(text: string): GuaranteeExtraction {
  // Pattern: garantia de X dias
  const guaranteeDaysPattern = /garantia\s+(?:incondicional\s+)?(?:de\s+)?(\d+)\s*dias/i;
  const daysMatch = text.match(guaranteeDaysPattern);
  if (daysMatch) {
    const days = parseInt(daysMatch[1], 10);
    // Try to get more context for description
    const contextPattern = new RegExp(`.{0,50}garantia.{0,100}`, 'i');
    const contextMatch = text.match(contextPattern);
    const description = contextMatch ? cleanText(contextMatch[0]) : `Garantia de ${days} dias`;
    return { days, description, confidence: 90 };
  }

  // Pattern: X dias de garantia
  const daysBeforePattern = /(\d+)\s*dias\s+de\s+garantia/i;
  const daysBeforeMatch = text.match(daysBeforePattern);
  if (daysBeforeMatch) {
    const days = parseInt(daysBeforeMatch[1], 10);
    return { days, description: `${days} dias de garantia`, confidence: 90 };
  }

  // Pattern: risco zero / satisfacao garantida / devolucao
  const genericGuaranteePatterns = [
    /risco\s+zero/i,
    /satisfa(?:cao|ção)\s+garantida/i,
    /devolu(?:cao|ção)\s+(?:do\s+)?(?:seu\s+)?(?:dinheiro|investimento)/i,
    /garantia\s+(?:total|incondicional|completa)/i,
  ];

  for (const pattern of genericGuaranteePatterns) {
    const match = text.match(pattern);
    if (match) {
      const contextPattern = new RegExp(`.{0,30}${match[0]}.{0,80}`, 'i');
      const contextMatch = text.match(contextPattern);
      return {
        days: null,
        description: contextMatch ? cleanText(contextMatch[0]) : cleanText(match[0]),
        confidence: 60,
      };
    }
  }

  return { days: null, description: null, confidence: 0 };
}

function extractFAQ(text: string): FieldExtraction<FaqItemExtraction[]> {
  const faqs: FaqItemExtraction[] = [];
  const lines = extractLines(text);

  // Look for FAQ section
  const faqSectionPattern = /(?:faq|perguntas?\s+frequentes?|duvidas?\s+(?:frequentes?|comuns)|perguntas?\s+(?:e\s+)?respostas?)/i;

  let inFaqSection = false;
  let currentQuestion: string | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (faqSectionPattern.test(line)) {
      inFaqSection = true;
      continue;
    }

    if (inFaqSection) {
      // P: / R: format
      const qMatch = line.match(/^(?:P|Q|Pergunta)\s*[:\-]\s*(.+)/i);
      const aMatch = line.match(/^(?:R|A|Resposta)\s*[:\-]\s*(.+)/i);

      if (qMatch) {
        if (currentQuestion && faqs.length < 20) {
          // Previous question without answer
          faqs.push({ question: currentQuestion, answer: '' });
        }
        currentQuestion = cleanText(qMatch[1]);
      } else if (aMatch && currentQuestion) {
        faqs.push({ question: currentQuestion, answer: cleanText(aMatch[1]) });
        currentQuestion = null;
      } else if (line.includes('?')) {
        // A line with a question mark
        if (currentQuestion) {
          faqs.push({ question: currentQuestion, answer: '' });
        }
        currentQuestion = cleanText(line);
      } else if (currentQuestion && line.length > 10) {
        // This is likely the answer
        faqs.push({ question: currentQuestion, answer: cleanText(line) });
        currentQuestion = null;
      } else if (line.length < 3 || /^(?:#{1,3}\s|preco|garant|bonus|passo|depoimento|beneficio)/i.test(line)) {
        if (currentQuestion) {
          faqs.push({ question: currentQuestion, answer: '' });
          currentQuestion = null;
        }
        inFaqSection = false;
      }
    }
  }

  // Flush remaining question
  if (currentQuestion) {
    faqs.push({ question: currentQuestion, answer: '' });
  }

  if (faqs.length > 0) {
    return { value: faqs.slice(0, 15), confidence: 75 };
  }

  return { value: null, confidence: 0 };
}

function extractSteps(text: string): FieldExtraction<StepItemExtraction[]> {
  const steps: StepItemExtraction[] = [];
  const lines = extractLines(text);

  // Look for steps section
  const stepsSectionPattern = /(?:como\s+funciona|passo\s+a\s+passo|etapa|passos|funcionamento)/i;

  let inStepsSection = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (stepsSectionPattern.test(line)) {
      inStepsSection = true;
      continue;
    }

    if (inStepsSection) {
      // Numbered steps: 1. Title or Passo 1: Title
      const numberedMatch = line.match(/^(?:passo\s+)?(\d+)\s*[\.\):\-]\s*(.+)/i);
      if (numberedMatch) {
        const title = cleanText(numberedMatch[2]);
        let description = '';
        // Check if next line is a description (non-numbered)
        if (i + 1 < lines.length && !lines[i + 1].match(/^(?:passo\s+)?\d+\s*[\.\):\-]/i)) {
          const nextLine = lines[i + 1];
          if (nextLine.length > 10 && !stepsSectionPattern.test(nextLine)) {
            description = cleanText(nextLine);
          }
        }
        steps.push({ title, description });
      } else if (line.length < 3 || /^(?:#{1,3}\s|preco|garant|bonus|faq|pergunt|beneficio|depoimento)/i.test(line)) {
        inStepsSection = false;
      }
    }
  }

  // Also try generic numbered lists anywhere
  if (steps.length === 0) {
    const numberedPattern = /^\d+[\.\)]\s*(.{5,100})/gm;
    let match: RegExpExecArray | null;
    const numberedItems: string[] = [];
    while ((match = numberedPattern.exec(text)) !== null) {
      numberedItems.push(cleanText(match[1]));
    }
    if (numberedItems.length >= 3) {
      for (const item of numberedItems.slice(0, 8)) {
        steps.push({ title: item, description: '' });
      }
    }
  }

  if (steps.length > 0) {
    return { value: steps.slice(0, 10), confidence: 70 };
  }

  return { value: null, confidence: 0 };
}

function extractDeliveryText(text: string): FieldExtraction<string> {
  const deliveryPatterns = [
    /(?:acesso\s+imediato|receba\s+(?:agora|imediatamente|hoje)|entrega\s+(?:imediata|digital)|envio\s+(?:imediato|automatico)|acesso\s+(?:instantaneo|na\s+hora|liberado))\s*.{0,100}/i,
    /(?:voce\s+recebe|recebera)\s+(?:por\s+e-?mail|no\s+seu\s+e-?mail|acesso).{0,80}/i,
    /(?:apos\s+(?:a\s+)?(?:compra|confirmacao|pagamento)).{0,100}/i,
  ];

  for (const pattern of deliveryPatterns) {
    const match = text.match(pattern);
    if (match) {
      return { value: cleanText(match[0]).substring(0, 200), confidence: 80 };
    }
  }

  return { value: null, confidence: 0 };
}

function extractPrimaryCTA(text: string): FieldExtraction<string> {
  const ctaPatterns = [
    /(?:quero\s+(?:(?:meu|minha|o|a|comecar|garantir|adquirir|comprar).{0,50}))/i,
    /(?:comprar\s+agora|compre\s+agora|adquirir\s+agora|garantir\s+(?:agora|minha?\s+vaga))/i,
    /(?:comecar\s+agora|quero\s+comecar|iniciar\s+agora|inscreva-se|cadastre-se)/i,
    /(?:sim,?\s*(?:eu\s+)?quero|sim,?\s*(?:eu\s+)?aceito)/i,
    /(?:clique\s+(?:aqui|no\s+botao)|(?:bot[aã]o|cta)\s*[:\-]\s*.+)/i,
  ];

  for (const pattern of ctaPatterns) {
    const match = text.match(pattern);
    if (match) {
      return { value: cleanText(match[0]).substring(0, 60), confidence: 85 };
    }
  }

  return { value: null, confidence: 0 };
}

function extractTestimonials(text: string): FieldExtraction<TestimonialExtraction[]> {
  // NEVER invent testimonials. Only extract if clearly present with names/quotes
  const testimonials: TestimonialExtraction[] = [];

  // Look for quoted text with attribution
  const quotePatterns = [
    /"([^"]{20,300})"\s*[-–—]\s*([A-Z][a-zA-ZÀ-ú\s]{2,30})/g,
    /"([^"]{20,300})"\s*[-–—]\s*([A-Z][a-zA-ZÀ-ú\s]{2,30})/g,
    /["']([^"']{20,300})["']\s*[-–—]\s*([A-Z][a-zA-ZÀ-ú\s]{2,30})/g,
  ];

  for (const pattern of quotePatterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      testimonials.push({
        content: cleanText(match[1]),
        name: cleanText(match[2]),
      });
    }
  }

  // Look for testimonial section with explicit names
  const testimonialSectionPattern = /(?:depoimento|testemunho|o\s+que\s+(?:nossos\s+)?(?:alunos|clientes)\s+(?:dizem|falam))/i;
  const lines = extractLines(text);
  let inTestimonialSection = false;

  for (let i = 0; i < lines.length; i++) {
    if (testimonialSectionPattern.test(lines[i])) {
      inTestimonialSection = true;
      continue;
    }

    if (inTestimonialSection) {
      // Look for name attribution pattern
      const nameMatch = lines[i].match(/^(?:[-–—]\s*)?([A-Z][a-zA-ZÀ-ú\s]{2,30})(?:\s*[-,]|$)/);
      if (nameMatch && i > 0 && lines[i - 1].length > 20) {
        const alreadyHasName = testimonials.some(t => t.name === cleanText(nameMatch[1]));
        if (!alreadyHasName) {
          testimonials.push({
            content: cleanText(lines[i - 1]),
            name: cleanText(nameMatch[1]),
          });
        }
      }

      if (lines[i].length < 3 || /^(?:#{1,3}\s|preco|garant|bonus|faq)/i.test(lines[i])) {
        inTestimonialSection = false;
      }
    }
  }

  if (testimonials.length > 0) {
    return { value: testimonials.slice(0, 10), confidence: 70 };
  }

  return { value: null, confidence: 0 };
}

// --- Main extraction function ---

export function extractFromText(text: string): ExtractionResult {
  if (!text || text.trim().length === 0) {
    return getEmptyResult();
  }

  return {
    productName: extractProductName(text),
    headline: extractHeadline(text),
    subheadline: extractSubheadline(text),
    productDescription: extractDescription(text),
    benefits: extractBenefits(text),
    painPoints: extractPainPoints(text),
    bonuses: extractBonuses(text),
    basicPlan: extractBasicPlan(text),
    premiumPlan: extractPremiumPlan(text),
    guarantee: extractGuarantee(text),
    faq: extractFAQ(text),
    steps: extractSteps(text),
    deliveryText: extractDeliveryText(text),
    primaryCTA: extractPrimaryCTA(text),
    testimonials: extractTestimonials(text),
  };
}

function getEmptyResult(): ExtractionResult {
  return {
    productName: { value: null, confidence: 0 },
    headline: { value: null, confidence: 0 },
    subheadline: { value: null, confidence: 0 },
    productDescription: { value: null, confidence: 0 },
    benefits: { value: null, confidence: 0 },
    painPoints: { value: null, confidence: 0 },
    bonuses: { value: null, confidence: 0 },
    basicPlan: { currentPrice: null, oldPrice: null, confidence: 0 },
    premiumPlan: { currentPrice: null, oldPrice: null, confidence: 0 },
    guarantee: { days: null, description: null, confidence: 0 },
    faq: { value: null, confidence: 0 },
    steps: { value: null, confidence: 0 },
    deliveryText: { value: null, confidence: 0 },
    primaryCTA: { value: null, confidence: 0 },
    testimonials: { value: null, confidence: 0 },
  };
}
