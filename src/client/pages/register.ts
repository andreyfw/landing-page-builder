// ============================================================
// Landing Page Builder - Register Page
// ============================================================

import { register, isAuthenticated } from '../services/auth.js';

export function renderRegisterPage(container: HTMLElement): void {
  // If already authenticated, redirect to dashboard
  if (isAuthenticated()) {
    window.location.hash = '#/dashboard';
    return;
  }

  container.innerHTML = `
    <div class="page-register" style="
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: var(--color-bg, #f8f9fa);
    ">
      <div style="
        background: var(--color-surface, #fff);
        border-radius: 16px;
        padding: 40px;
        width: 100%;
        max-width: 420px;
        box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
      ">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="font-size: 1.5rem; font-weight: 700; color: var(--color-text, #1a1a1a); margin: 0 0 8px 0;">
            Criar conta
          </h1>
          <p style="font-size: 0.875rem; color: var(--color-text-muted, #666); margin: 0;">
            Crie sua conta para comecar a construir landing pages
          </p>
        </div>

        <form id="register-form" style="display: flex; flex-direction: column; gap: 16px;">
          <div>
            <label for="register-name" style="display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 6px; color: var(--color-text, #1a1a1a);">
              Nome
            </label>
            <input
              type="text"
              id="register-name"
              name="name"
              placeholder="Seu nome completo"
              required
              style="
                width: 100%;
                padding: 10px 14px;
                border: 1px solid var(--color-border, #e0e0e0);
                border-radius: 8px;
                font-size: 0.875rem;
                outline: none;
                box-sizing: border-box;
              "
            >
          </div>

          <div>
            <label for="register-email" style="display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 6px; color: var(--color-text, #1a1a1a);">
              Email
            </label>
            <input
              type="email"
              id="register-email"
              name="email"
              placeholder="seu@email.com"
              required
              style="
                width: 100%;
                padding: 10px 14px;
                border: 1px solid var(--color-border, #e0e0e0);
                border-radius: 8px;
                font-size: 0.875rem;
                outline: none;
                box-sizing: border-box;
              "
            >
          </div>

          <div>
            <label for="register-password" style="display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 6px; color: var(--color-text, #1a1a1a);">
              Senha
            </label>
            <input
              type="password"
              id="register-password"
              name="password"
              placeholder="Crie uma senha"
              required
              minlength="6"
              style="
                width: 100%;
                padding: 10px 14px;
                border: 1px solid var(--color-border, #e0e0e0);
                border-radius: 8px;
                font-size: 0.875rem;
                outline: none;
                box-sizing: border-box;
              "
            >
          </div>

          <div id="register-error" style="
            display: none;
            padding: 10px 14px;
            background: var(--color-danger-bg, #fef2f2);
            border: 1px solid var(--color-danger-border, #fecaca);
            border-radius: 8px;
            color: var(--color-danger, #e53e3e);
            font-size: 0.813rem;
          "></div>

          <button type="submit" id="register-submit" style="
            width: 100%;
            padding: 12px;
            background: var(--color-primary, #4f46e5);
            color: #fff;
            border: none;
            border-radius: 8px;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
          ">
            Criar conta
          </button>
        </form>

        <div style="margin-top: 20px; text-align: center;">
          <p style="font-size: 0.875rem; color: var(--color-text-muted, #666); margin: 0;">
            Ja tem uma conta?
            <a href="#/login" style="color: var(--color-primary, #4f46e5); text-decoration: none; font-weight: 500;">
              Entrar
            </a>
          </p>
        </div>
      </div>
    </div>
  `;

  // Attach form handler
  const form = document.getElementById('register-form') as HTMLFormElement;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('register-name') as HTMLInputElement;
    const emailInput = document.getElementById('register-email') as HTMLInputElement;
    const passwordInput = document.getElementById('register-password') as HTMLInputElement;
    const errorEl = document.getElementById('register-error') as HTMLElement;
    const submitBtn = document.getElementById('register-submit') as HTMLButtonElement;

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!name || !email || !password) {
      errorEl.textContent = 'Preencha todos os campos.';
      errorEl.style.display = 'block';
      return;
    }

    if (password.length < 6) {
      errorEl.textContent = 'A senha deve ter pelo menos 6 caracteres.';
      errorEl.style.display = 'block';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Criando conta...';

    try {
      await register(email, password, name);
      window.location.hash = '#/dashboard';
    } catch (err) {
      errorEl.textContent = err instanceof Error ? err.message : 'Falha ao criar conta. Tente novamente.';
      errorEl.style.display = 'block';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Criar conta';
    }
  });
}
