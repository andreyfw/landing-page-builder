// ============================================================
// Landing Page Builder - Login Page
// ============================================================

import { login, isAuthenticated } from '../services/auth.js';

function escapeHtml(str: string): string {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

export function renderLoginPage(container: HTMLElement): void {
  // If already authenticated, redirect to dashboard
  if (isAuthenticated()) {
    window.location.hash = '#/dashboard';
    return;
  }

  container.innerHTML = `
    <div class="page-login" style="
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
            Landing Page Builder
          </h1>
          <p style="font-size: 0.875rem; color: var(--color-text-muted, #666); margin: 0;">
            Entre na sua conta para continuar
          </p>
        </div>

        <form id="login-form" style="display: flex; flex-direction: column; gap: 16px;">
          <div>
            <label for="login-email" style="display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 6px; color: var(--color-text, #1a1a1a);">
              Email
            </label>
            <input
              type="email"
              id="login-email"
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
                transition: border-color 0.2s;
              "
            >
          </div>

          <div>
            <label for="login-password" style="display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 6px; color: var(--color-text, #1a1a1a);">
              Senha
            </label>
            <input
              type="password"
              id="login-password"
              name="password"
              placeholder="Sua senha"
              required
              style="
                width: 100%;
                padding: 10px 14px;
                border: 1px solid var(--color-border, #e0e0e0);
                border-radius: 8px;
                font-size: 0.875rem;
                outline: none;
                box-sizing: border-box;
                transition: border-color 0.2s;
              "
            >
          </div>

          <div id="login-error" style="
            display: none;
            padding: 10px 14px;
            background: var(--color-danger-bg, #fef2f2);
            border: 1px solid var(--color-danger-border, #fecaca);
            border-radius: 8px;
            color: var(--color-danger, #e53e3e);
            font-size: 0.813rem;
          "></div>

          <button type="submit" id="login-submit" style="
            width: 100%;
            padding: 12px;
            background: var(--color-primary, #4f46e5);
            color: #fff;
            border: none;
            border-radius: 8px;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.2s;
          ">
            Entrar
          </button>
        </form>

        <div style="margin-top: 20px; text-align: center; display: flex; flex-direction: column; gap: 12px;">
          <a href="#/forgot-password" style="
            font-size: 0.813rem;
            color: var(--color-primary, #4f46e5);
            text-decoration: none;
          ">
            Esqueci minha senha
          </a>
          <p style="font-size: 0.875rem; color: var(--color-text-muted, #666); margin: 0;">
            Nao tem uma conta?
            <a href="#/register" style="color: var(--color-primary, #4f46e5); text-decoration: none; font-weight: 500;">
              Criar conta
            </a>
          </p>
        </div>
      </div>
    </div>
  `;

  // Attach form handler
  const form = document.getElementById('login-form') as HTMLFormElement;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const emailInput = document.getElementById('login-email') as HTMLInputElement;
    const passwordInput = document.getElementById('login-password') as HTMLInputElement;
    const errorEl = document.getElementById('login-error') as HTMLElement;
    const submitBtn = document.getElementById('login-submit') as HTMLButtonElement;

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      errorEl.textContent = 'Preencha todos os campos.';
      errorEl.style.display = 'block';
      return;
    }

    // Disable button during request
    submitBtn.disabled = true;
    submitBtn.textContent = 'Entrando...';

    try {
      await login(email, password);
      window.location.hash = '#/dashboard';
    } catch (err) {
      errorEl.textContent = err instanceof Error ? err.message : 'Falha no login. Tente novamente.';
      errorEl.style.display = 'block';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Entrar';
    }
  });
}
