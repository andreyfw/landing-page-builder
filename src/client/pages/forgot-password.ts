// ============================================================
// Landing Page Builder - Forgot Password Page
// ============================================================

export function renderForgotPasswordPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="page-forgot-password" style="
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
            Recuperar senha
          </h1>
          <p style="font-size: 0.875rem; color: var(--color-text-muted, #666); margin: 0;">
            Informe seu email e enviaremos um link para redefinir sua senha
          </p>
        </div>

        <form id="forgot-form" style="display: flex; flex-direction: column; gap: 16px;">
          <div>
            <label for="forgot-email" style="display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 6px; color: var(--color-text, #1a1a1a);">
              Email
            </label>
            <input
              type="email"
              id="forgot-email"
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

          <div id="forgot-error" style="
            display: none;
            padding: 10px 14px;
            background: var(--color-danger-bg, #fef2f2);
            border: 1px solid var(--color-danger-border, #fecaca);
            border-radius: 8px;
            color: var(--color-danger, #e53e3e);
            font-size: 0.813rem;
          "></div>

          <div id="forgot-success" style="
            display: none;
            padding: 10px 14px;
            background: var(--color-success-bg, #f0fdf4);
            border: 1px solid var(--color-success-border, #bbf7d0);
            border-radius: 8px;
            color: var(--color-success, #16a34a);
            font-size: 0.813rem;
          "></div>

          <button type="submit" id="forgot-submit" style="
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
            Enviar link de recuperacao
          </button>
        </form>

        <div style="margin-top: 20px; text-align: center;">
          <a href="#/login" style="
            font-size: 0.875rem;
            color: var(--color-primary, #4f46e5);
            text-decoration: none;
            font-weight: 500;
          ">
            Voltar para o login
          </a>
        </div>
      </div>
    </div>
  `;

  // Attach form handler
  const form = document.getElementById('forgot-form') as HTMLFormElement;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const emailInput = document.getElementById('forgot-email') as HTMLInputElement;
    const errorEl = document.getElementById('forgot-error') as HTMLElement;
    const successEl = document.getElementById('forgot-success') as HTMLElement;
    const submitBtn = document.getElementById('forgot-submit') as HTMLButtonElement;

    const email = emailInput.value.trim();

    if (!email) {
      errorEl.textContent = 'Informe seu email.';
      errorEl.style.display = 'block';
      successEl.style.display = 'none';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    // Mock: simulate sending recovery email
    await new Promise((resolve) => setTimeout(resolve, 800));

    errorEl.style.display = 'none';
    successEl.textContent = `Link de recuperacao enviado para ${email}. Verifique sua caixa de entrada.`;
    successEl.style.display = 'block';
    submitBtn.disabled = false;
    submitBtn.textContent = 'Enviar link de recuperacao';
  });
}
