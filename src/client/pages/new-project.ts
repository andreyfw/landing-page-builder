// ============================================================
// Landing Page Builder - New Project Page
// ============================================================

import { createProject } from '../services/storage.js';

export function renderNewProjectPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="page-new-project" style="
      min-height: 100vh;
      background: var(--color-bg, #f8f9fa);
      padding: 32px 24px;
    ">
      <div style="max-width: 720px; margin: 0 auto;">
        <header style="margin-bottom: 40px;">
          <a href="#/dashboard" style="
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 0.875rem;
            color: var(--color-primary, #4f46e5);
            text-decoration: none;
            margin-bottom: 16px;
          ">&larr; Voltar ao Dashboard</a>
          <h1 style="margin: 0 0 8px 0; font-size: 1.75rem; font-weight: 700; color: var(--color-text, #1a1a1a);">
            Criar nova pagina
          </h1>
          <p style="margin: 0; font-size: 1rem; color: var(--color-text-muted, #666);">
            Escolha como deseja comecar
          </p>
        </header>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
          <!-- Option 1: Manual creation -->
          <button id="option-manual" style="
            padding: 32px 24px;
            background: var(--color-surface, #fff);
            border: 2px solid var(--color-border, #e0e0e0);
            border-radius: 16px;
            cursor: pointer;
            text-align: center;
            transition: border-color 0.2s, box-shadow 0.2s;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
          ">
            <div style="font-size: 2.5rem;">✏️</div>
            <h3 style="margin: 0; font-size: 1.125rem; font-weight: 600; color: var(--color-text, #1a1a1a);">
              Criar manualmente
            </h3>
            <p style="margin: 0; font-size: 0.875rem; color: var(--color-text-muted, #666); line-height: 1.5;">
              Comece do zero com um editor visual. Adicione secoes, textos e imagens no seu ritmo.
            </p>
          </button>

          <!-- Option 2: AI generation -->
          <button id="option-ai" style="
            padding: 32px 24px;
            background: linear-gradient(135deg, var(--color-primary, #4f46e5) 0%, #7c3aed 100%);
            border: 2px solid transparent;
            border-radius: 16px;
            cursor: pointer;
            text-align: center;
            transition: box-shadow 0.2s, transform 0.2s;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
            position: relative;
            overflow: visible;
          ">
            <span style="
              position: absolute;
              top: -10px;
              right: 16px;
              padding: 4px 12px;
              background: var(--color-warning, #f59e0b);
              color: #fff;
              border-radius: 12px;
              font-size: 0.688rem;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            ">Mais rapido</span>
            <div style="font-size: 2.5rem;">🤖</div>
            <h3 style="margin: 0; font-size: 1.125rem; font-weight: 600; color: #fff;">
              Gerar com Inteligencia Artificial
            </h3>
            <p style="margin: 0; font-size: 0.875rem; color: rgba(255, 255, 255, 0.85); line-height: 1.5;">
              Cole o texto do seu produto e nossa IA organiza tudo em uma landing page profissional.
            </p>
          </button>
        </div>
      </div>
    </div>
  `;

  // Option 1: Manual creation
  document.getElementById('option-manual')?.addEventListener('click', async () => {
    const btn = document.getElementById('option-manual') as HTMLButtonElement;
    btn.disabled = true;

    try {
      const project = await createProject('Novo Projeto');
      window.location.hash = `#/editor/${project.id}`;
    } catch (err) {
      btn.disabled = false;
      console.error('Failed to create project:', err);
    }
  });

  // Option 2: AI generation
  document.getElementById('option-ai')?.addEventListener('click', async () => {
    const btn = document.getElementById('option-ai') as HTMLButtonElement;
    btn.disabled = true;

    try {
      const project = await createProject('Novo Projeto (IA)');
      window.location.hash = `#/ai-generate/${project.id}`;
    } catch (err) {
      btn.disabled = false;
      console.error('Failed to create project:', err);
    }
  });
}
