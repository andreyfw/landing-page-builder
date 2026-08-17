// ============================================================
// Tests for AI Content Extraction Engine
// Uses Node.js built-in test module
// ============================================================

import { describe, test } from 'node:test';
import assert from 'node:assert';
import { extractFromText } from '../src/client/services/ai-extractor.js';

describe('AI Extractor - Price Detection', () => {
  test('extracts "De R$97 por R$19,90" pattern correctly', () => {
    const text = 'Oferta especial: De R$97 por R$19,90 apenas hoje!';
    const result = extractFromText(text);

    assert.strictEqual(result.basicPlan.oldPrice, 97);
    assert.strictEqual(result.basicPlan.currentPrice, 19.90);
    assert.ok(result.basicPlan.confidence >= 90);
  });

  test('extracts "por apenas R$X" pattern', () => {
    const text = 'Leve tudo isso por apenas R$47,00 e comece hoje mesmo.';
    const result = extractFromText(text);

    assert.strictEqual(result.basicPlan.currentPrice, 47.00);
    assert.ok(result.basicPlan.confidence >= 70);
  });

  test('extracts "investimento de R$X" pattern', () => {
    const text = 'Seu investimento de R$29,90 por mes.';
    const result = extractFromText(text);

    assert.strictEqual(result.basicPlan.currentPrice, 29.90);
    assert.ok(result.basicPlan.confidence >= 50);
  });

  test('extracts standalone R$ price', () => {
    const text = 'Valor: R$149,99 para acesso completo.';
    const result = extractFromText(text);

    assert.strictEqual(result.basicPlan.currentPrice, 149.99);
    assert.ok(result.basicPlan.confidence > 0);
  });

  test('extracts "XX reais" pattern', () => {
    const text = 'Tudo isso por apenas 39,90 reais.';
    const result = extractFromText(text);

    assert.strictEqual(result.basicPlan.currentPrice, 39.90);
    assert.ok(result.basicPlan.confidence > 0);
  });
});

describe('AI Extractor - Guarantee Detection', () => {
  test('extracts "garantia de 7 dias"', () => {
    const text = 'Voce tem garantia de 7 dias. Se nao gostar, devolvemos seu dinheiro.';
    const result = extractFromText(text);

    assert.strictEqual(result.guarantee.days, 7);
    assert.ok(result.guarantee.description !== null);
    assert.ok(result.guarantee.confidence >= 80);
  });

  test('extracts "30 dias de garantia"', () => {
    const text = 'Oferecemos 30 dias de garantia incondicional.';
    const result = extractFromText(text);

    assert.strictEqual(result.guarantee.days, 30);
    assert.ok(result.guarantee.confidence >= 80);
  });

  test('extracts "risco zero" as generic guarantee', () => {
    const text = 'Compra com risco zero. Satisfacao garantida.';
    const result = extractFromText(text);

    assert.ok(result.guarantee.description !== null);
    assert.ok(result.guarantee.confidence > 0);
  });
});

describe('AI Extractor - Benefits Detection', () => {
  test('extracts bullet point benefits', () => {
    const text = `Beneficios do programa:
- Aprenda a investir do zero
- Tenha resultados em 30 dias
- Acompanhamento exclusivo
- Material completo em video`;
    const result = extractFromText(text);

    assert.ok(result.benefits.value !== null);
    assert.ok(result.benefits.value!.length >= 3);
    assert.ok(result.benefits.confidence >= 60);
  });

  test('extracts "voce vai" pattern benefits', () => {
    const text = 'Voce vai aprender tecnicas avancadas de marketing digital e voce vai dominar o trafego pago.';
    const result = extractFromText(text);

    assert.ok(result.benefits.value !== null);
    assert.ok(result.benefits.value!.length >= 1);
  });
});

describe('AI Extractor - Pain Points Detection', () => {
  test('extracts pain points with "cansado de" pattern', () => {
    const text = 'Cansado de trabalhar muito e ganhar pouco? Cansado de nao ter tempo para a familia?';
    const result = extractFromText(text);

    assert.ok(result.painPoints.value !== null);
    assert.ok(result.painPoints.value!.length >= 1);
    assert.ok(result.painPoints.confidence > 0);
  });

  test('extracts pain points with "chega de" pattern', () => {
    const text = 'Chega de perder dinheiro com estrategias que nao funcionam.';
    const result = extractFromText(text);

    assert.ok(result.painPoints.value !== null);
    assert.ok(result.painPoints.value!.length >= 1);
  });
});

describe('AI Extractor - Missing Information', () => {
  test('returns null for missing information (does not invent data)', () => {
    const text = 'Ola mundo.';
    const result = extractFromText(text);

    assert.strictEqual(result.basicPlan.currentPrice, null);
    assert.strictEqual(result.basicPlan.oldPrice, null);
    assert.strictEqual(result.basicPlan.confidence, 0);
    assert.strictEqual(result.guarantee.days, null);
    assert.strictEqual(result.guarantee.description, null);
    assert.strictEqual(result.guarantee.confidence, 0);
    assert.strictEqual(result.testimonials.value, null);
    assert.strictEqual(result.testimonials.confidence, 0);
  });

  test('returns empty result for empty input', () => {
    const result = extractFromText('');

    assert.strictEqual(result.productName.value, null);
    assert.strictEqual(result.productName.confidence, 0);
    assert.strictEqual(result.headline.value, null);
    assert.strictEqual(result.basicPlan.currentPrice, null);
    assert.strictEqual(result.guarantee.days, null);
  });

  test('never invents testimonials', () => {
    const text = `Ebook de Marketing Digital
De R$97 por R$19,90
Garantia de 7 dias
Beneficios:
- Aprenda marketing
- Gere leads
Este produto e incrivel!`;
    const result = extractFromText(text);

    // No quotes with attribution exist in the text, so testimonials should be null
    assert.strictEqual(result.testimonials.value, null);
    assert.strictEqual(result.testimonials.confidence, 0);
  });
});

describe('AI Extractor - Full Sample Text', () => {
  test('extracts multiple fields from a complete product text', () => {
    const sampleText = `Ebook: 80 Atividades para Criancas

Descubra como entreter seus filhos com atividades educativas

Voce esta cansado de nao saber o que fazer com as criancas em casa?
Chega de gastar dinheiro com brinquedos caros!

Beneficios:
- 80 atividades testadas e aprovadas
- Material pronto para imprimir
- Atividades para todas as idades
- Facil de aplicar em casa

De R$97 por R$19,90

Bonus 1: Guia de Brincadeiras ao Ar Livre
Bonus 2: Calendario de Atividades Mensal

Garantia incondicional de 7 dias.
Se nao gostar, devolvemos 100% do seu dinheiro.

Acesso imediato apos a confirmacao do pagamento.

Quero garantir minha copia agora

Como funciona:
1. Faca sua compra
2. Receba o acesso por email
3. Comece a aplicar hoje mesmo

Perguntas frequentes:
P: Para que idade sao as atividades?
R: De 2 a 12 anos, com opcoes para cada faixa etaria.
P: Recebo em formato fisico?
R: Nao, o acesso e 100% digital.`;

    const result = extractFromText(sampleText);

    // Product name
    assert.ok(result.productName.value !== null);
    assert.ok(result.productName.confidence > 0);

    // Price
    assert.strictEqual(result.basicPlan.oldPrice, 97);
    assert.strictEqual(result.basicPlan.currentPrice, 19.90);
    assert.ok(result.basicPlan.confidence >= 90);

    // Guarantee
    assert.strictEqual(result.guarantee.days, 7);
    assert.ok(result.guarantee.confidence >= 80);

    // Benefits
    assert.ok(result.benefits.value !== null);
    assert.ok(result.benefits.value!.length >= 3);

    // Pain points
    assert.ok(result.painPoints.value !== null);
    assert.ok(result.painPoints.value!.length >= 1);

    // Bonuses
    assert.ok(result.bonuses.value !== null);
    assert.ok(result.bonuses.value!.length >= 1);

    // Delivery text
    assert.ok(result.deliveryText.value !== null);
    assert.ok(result.deliveryText.confidence > 0);

    // CTA
    assert.ok(result.primaryCTA.value !== null);
    assert.ok(result.primaryCTA.confidence > 0);

    // Steps
    assert.ok(result.steps.value !== null);
    assert.ok(result.steps.value!.length >= 2);

    // FAQ
    assert.ok(result.faq.value !== null);
    assert.ok(result.faq.value!.length >= 2);

    // Testimonials should NOT be invented
    assert.strictEqual(result.testimonials.value, null);
  });
});

describe('AI Extractor - Bonus Detection', () => {
  test('extracts numbered bonus items', () => {
    const text = `Bonus 1: Guia Completo de Marketing
Bonus 2: Planilha de Controle Financeiro
Bonus 3: Acesso ao Grupo VIP`;
    const result = extractFromText(text);

    assert.ok(result.bonuses.value !== null);
    assert.ok(result.bonuses.value!.length >= 2);
    assert.ok(result.bonuses.confidence > 0);
  });
});

describe('AI Extractor - Steps Detection', () => {
  test('extracts numbered steps', () => {
    const text = `Como funciona:
1. Faca seu cadastro
2. Acesse o conteudo
3. Aplique as tecnicas
4. Veja os resultados`;
    const result = extractFromText(text);

    assert.ok(result.steps.value !== null);
    assert.ok(result.steps.value!.length >= 3);
    assert.ok(result.steps.confidence > 0);
  });
});

describe('AI Extractor - FAQ Detection', () => {
  test('extracts P: / R: format FAQ', () => {
    const text = `Perguntas frequentes:
P: Posso parcelar?
R: Sim, em ate 12x no cartao.
P: Tem garantia?
R: Sim, 7 dias de garantia incondicional.`;
    const result = extractFromText(text);

    assert.ok(result.faq.value !== null);
    assert.ok(result.faq.value!.length >= 2);
    assert.strictEqual(result.faq.value![0].question, 'Posso parcelar?');
    assert.ok(result.faq.value![0].answer.includes('12x'));
  });
});

describe('AI Extractor - CTA Detection', () => {
  test('extracts "quero" CTA pattern', () => {
    const text = 'Clique no botao abaixo: Quero meu acesso agora';
    const result = extractFromText(text);

    assert.ok(result.primaryCTA.value !== null);
    assert.ok(result.primaryCTA.value!.toLowerCase().includes('quero'));
    assert.ok(result.primaryCTA.confidence > 0);
  });

  test('extracts "comprar agora" CTA pattern', () => {
    const text = 'Aproveite e clique em Comprar agora!';
    const result = extractFromText(text);

    assert.ok(result.primaryCTA.value !== null);
    assert.ok(result.primaryCTA.confidence > 0);
  });
});

describe('AI Extractor - Delivery Text Detection', () => {
  test('extracts "acesso imediato" delivery pattern', () => {
    const text = 'Apos o pagamento voce recebe acesso imediato ao conteudo.';
    const result = extractFromText(text);

    assert.ok(result.deliveryText.value !== null);
    assert.ok(result.deliveryText.value!.toLowerCase().includes('acesso imediato'));
    assert.ok(result.deliveryText.confidence >= 70);
  });
});

describe('AI Extractor - Premium Plan Detection', () => {
  test('extracts premium plan pricing', () => {
    const text = 'Plano Premium: R$197,00 com acesso vitalicio.';
    const result = extractFromText(text);

    assert.strictEqual(result.premiumPlan.currentPrice, 197.00);
    assert.ok(result.premiumPlan.confidence > 0);
  });
});
