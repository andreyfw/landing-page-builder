// ============================================================
// Landing Page Builder - Confirmation Dialog Utility
// ============================================================

export interface DialogOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
}

/**
 * Shows a modal confirmation dialog and returns a Promise that resolves
 * to true if confirmed, false if cancelled.
 */
export function showConfirmDialog(options: DialogOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const {
      title,
      message,
      confirmText = 'Confirmar',
      cancelText = 'Cancelar',
      destructive = false,
    } = options;

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'dialog-overlay';
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: fadeIn 0.15s ease;
    `;

    // Create dialog
    const dialog = document.createElement('div');
    dialog.className = 'dialog-card';
    dialog.style.cssText = `
      background: var(--color-surface, #fff);
      border-radius: 12px;
      padding: 24px;
      max-width: 400px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: scaleIn 0.15s ease;
    `;

    dialog.innerHTML = `
      <h3 style="margin: 0 0 8px 0; font-size: 1.125rem; font-weight: 600; color: var(--color-text, #1a1a1a);">${escapeHtml(title)}</h3>
      <p style="margin: 0 0 24px 0; font-size: 0.875rem; color: var(--color-text-muted, #666); line-height: 1.5;">${escapeHtml(message)}</p>
      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button class="dialog-cancel" style="
          padding: 8px 16px;
          border-radius: 6px;
          border: 1px solid var(--color-border, #e0e0e0);
          background: transparent;
          color: var(--color-text, #1a1a1a);
          font-size: 0.875rem;
          cursor: pointer;
          font-weight: 500;
        ">${escapeHtml(cancelText)}</button>
        <button class="dialog-confirm" style="
          padding: 8px 16px;
          border-radius: 6px;
          border: none;
          background: ${destructive ? 'var(--color-danger, #e53e3e)' : 'var(--color-primary, #4f46e5)'};
          color: #fff;
          font-size: 0.875rem;
          cursor: pointer;
          font-weight: 500;
        ">${escapeHtml(confirmText)}</button>
      </div>
    `;

    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    function cleanup(result: boolean): void {
      overlay.remove();
      resolve(result);
    }

    // Event listeners
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        cleanup(false);
      }
    });

    dialog.querySelector('.dialog-cancel')?.addEventListener('click', () => {
      cleanup(false);
    });

    dialog.querySelector('.dialog-confirm')?.addEventListener('click', () => {
      cleanup(true);
    });

    // Escape key
    function onKeydown(e: KeyboardEvent): void {
      if (e.key === 'Escape') {
        document.removeEventListener('keydown', onKeydown);
        cleanup(false);
      }
    }
    document.addEventListener('keydown', onKeydown);
  });
}

function escapeHtml(str: string): string {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
