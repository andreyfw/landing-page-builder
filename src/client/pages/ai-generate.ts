// ============================================================
// Landing Page Builder - AI Content Generation Input Page
// Three tabs: Paste Text, Upload File, Paste HTML
// ============================================================

import { extractFromText } from '../services/ai-extractor.js';
import { sanitizeHTML } from '../services/html-sanitizer.js';
import { readFile } from '../services/file-reader.js';
import { loadProject, saveProject } from '../services/storage.js';
import type { ExtractionResult } from '../services/ai-extractor.js';

function escapeHtml(str: string): string {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

export function renderAiGeneratePage(container: HTMLElement, projectId: string): void {
  container.innerHTML = `
    <div class="page-ai-generate" style="
      min-height: 100vh;
      background: var(--color-bg, #f8f9fa);
      padding: 32px 24px;
    ">
      <div style="max-width: 720px; margin: 0 auto;">
        <header style="margin-bottom: 32px;">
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
            Conte-nos sobre o seu produto
          </h1>
          <p style="margin: 0; font-size: 1rem; color: var(--color-text-muted, #666);">
            Forneca as informacoes do seu produto e nossa IA organizara tudo automaticamente.
          </p>
        </header>

        <!-- Tabs -->
        <div style="display: flex; gap: 0; margin-bottom: 24px; border-bottom: 2px solid var(--color-border, #e0e0e0);">
          <button class="tab-btn active" data-tab="text" style="
            padding: 12px 20px;
            background: transparent;
            border: none;
            border-bottom: 2px solid var(--color-primary, #4f46e5);
            margin-bottom: -2px;
            font-size: 0.875rem;
            font-weight: 600;
            color: var(--color-primary, #4f46e5);
            cursor: pointer;
          ">Colar Texto</button>
          <button class="tab-btn" data-tab="file" style="
            padding: 12px 20px;
            background: transparent;
            border: none;
            border-bottom: 2px solid transparent;
            margin-bottom: -2px;
            font-size: 0.875rem;
            font-weight: 600;
            color: var(--color-text-muted, #666);
            cursor: pointer;
          ">Upload de Arquivo</button>
          <button class="tab-btn" data-tab="html" style="
            padding: 12px 20px;
            background: transparent;
            border: none;
            border-bottom: 2px solid transparent;
            margin-bottom: -2px;
            font-size: 0.875rem;
            font-weight: 600;
            color: var(--color-text-muted, #666);
            cursor: pointer;
          ">Colar HTML</button>
        </div>

        <!-- Tab Content: Paste Text -->
        <div id="tab-content-text" class="tab-content" style="display: block;">
          <textarea id="input-text" style="
            width: 100%;
            min-height: 280px;
            padding: 16px;
            border: 1px solid var(--color-border, #e0e0e0);
            border-radius: 8px;
            font-size: 0.875rem;
            font-family: inherit;
            line-height: 1.6;
            resize: vertical;
            background: var(--color-surface, #fff);
            color: var(--color-text, #1a1a1a);
            box-sizing: border-box;
          " placeholder="Cole aqui todas as informacoes que voce possui sobre seu produto, oferta, bonus, preco, publico, beneficios etc."></textarea>
          <button id="btn-analyze-text" style="
            margin-top: 16px;
            padding: 14px 28px;
            background: linear-gradient(135deg, var(--color-primary, #4f46e5) 0%, #7c3aed 100%);
            color: #fff;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
          ">🤖 Analisar com IA</button>
        </div>

        <!-- Tab Content: Upload File -->
        <div id="tab-content-file" class="tab-content" style="display: none;">
          <div id="drop-zone" style="
            border: 2px dashed var(--color-border, #e0e0e0);
            border-radius: 12px;
            padding: 48px 24px;
            text-align: center;
            background: var(--color-surface, #fff);
            transition: border-color 0.2s, background 0.2s;
            cursor: pointer;
          ">
            <div style="font-size: 3rem; margin-bottom: 16px;">📄</div>
            <p style="margin: 0 0 8px 0; font-size: 1rem; font-weight: 600; color: var(--color-text, #1a1a1a);">
              Arraste um arquivo aqui ou clique para selecionar
            </p>
            <p style="margin: 0 0 16px 0; font-size: 0.813rem; color: var(--color-text-muted, #666);">
              Formatos aceitos: .pdf, .docx, .txt, .md, .html
            </p>
            <input type="file" id="file-input" accept=".pdf,.docx,.txt,.md,.html,.htm" style="display: none;" />
            <div id="file-selected" style="display: none; margin-top: 16px; padding: 12px; background: var(--color-success-bg, #f0fdf4); border-radius: 8px; border: 1px solid var(--color-success-border, #bbf7d0);">
              <span id="file-name" style="font-size: 0.875rem; font-weight: 500; color: var(--color-success, #16a34a);"></span>
            </div>
          </div>
          <button id="btn-analyze-file" style="
            margin-top: 16px;
            padding: 14px 28px;
            background: linear-gradient(135deg, var(--color-primary, #4f46e5) 0%, #7c3aed 100%);
            color: #fff;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            opacity: 0.5;
          " disabled>🤖 Analisar com IA</button>
        </div>

        <!-- Tab Content: Paste HTML -->
        <div id="tab-content-html" class="tab-content" style="display: none;">
          <label style="display: block; margin-bottom: 8px; font-size: 0.875rem; font-weight: 600; color: var(--color-text, #1a1a1a);">
            Importar conteudo de uma pagina existente
          </label>
          <p style="margin: 0 0 12px 0; font-size: 0.813rem; color: var(--color-text-muted, #666);">
            Cole o codigo HTML de uma pagina de vendas existente. Vamos extrair apenas o conteudo de texto, removendo scripts e elementos perigosos.
          </p>
          <textarea id="input-html" style="
            width: 100%;
            min-height: 280px;
            padding: 16px;
            border: 1px solid var(--color-border, #e0e0e0);
            border-radius: 8px;
            font-size: 0.813rem;
            font-family: monospace;
            line-height: 1.5;
            resize: vertical;
            background: var(--color-surface, #fff);
            color: var(--color-text, #1a1a1a);
            box-sizing: border-box;
          " placeholder="<html>...</html>"></textarea>
          <button id="btn-analyze-html" style="
            margin-top: 16px;
            padding: 14px 28px;
            background: linear-gradient(135deg, var(--color-primary, #4f46e5) 0%, #7c3aed 100%);
            color: #fff;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
          ">🤖 Analisar com IA</button>
        </div>

        <!-- Loading Overlay -->
        <div id="loading-overlay" style="
          display: none;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          z-index: 9999;
          display: none;
          align-items: center;
          justify-content: center;
        ">
          <div style="
            background: var(--color-surface, #fff);
            border-radius: 16px;
            padding: 48px;
            text-align: center;
            max-width: 400px;
          ">
            <div id="spinner" style="
              width: 48px;
              height: 48px;
              border: 4px solid var(--color-border, #e0e0e0);
              border-top-color: var(--color-primary, #4f46e5);
              border-radius: 50%;
              margin: 0 auto 24px auto;
              animation: spin 1s linear infinite;
            "></div>
            <p style="margin: 0; font-size: 1.125rem; font-weight: 600; color: var(--color-text, #1a1a1a);">
              Analisando seu material...
            </p>
            <p style="margin: 8px 0 0 0; font-size: 0.875rem; color: var(--color-text-muted, #666);">
              Extraindo informacoes do seu produto
            </p>
          </div>
        </div>

        <style>
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        </style>
      </div>
    </div>
  `;

  // --- Tab switching ---
  const tabBtns = container.querySelectorAll('.tab-btn');
  const tabContents = container.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = (btn as HTMLElement).dataset.tab;

      // Update button styles
      tabBtns.forEach(b => {
        (b as HTMLElement).style.borderBottomColor = 'transparent';
        (b as HTMLElement).style.color = 'var(--color-text-muted, #666)';
      });
      (btn as HTMLElement).style.borderBottomColor = 'var(--color-primary, #4f46e5)';
      (btn as HTMLElement).style.color = 'var(--color-primary, #4f46e5)';

      // Show/hide content
      tabContents.forEach(content => {
        (content as HTMLElement).style.display = 'none';
      });
      const activeContent = document.getElementById(`tab-content-${tab}`);
      if (activeContent) activeContent.style.display = 'block';
    });
  });

  // --- File upload handling ---
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input') as HTMLInputElement | null;
  const fileSelected = document.getElementById('file-selected');
  const fileName = document.getElementById('file-name');
  const btnAnalyzeFile = document.getElementById('btn-analyze-file') as HTMLButtonElement | null;
  let selectedFile: File | null = null;

  if (dropZone && fileInput) {
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.style.borderColor = 'var(--color-primary, #4f46e5)';
      dropZone.style.background = 'var(--color-primary-bg, #eef2ff)';
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.style.borderColor = 'var(--color-border, #e0e0e0)';
      dropZone.style.background = 'var(--color-surface, #fff)';
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.style.borderColor = 'var(--color-border, #e0e0e0)';
      dropZone.style.background = 'var(--color-surface, #fff)';

      const files = (e as DragEvent).dataTransfer?.files;
      if (files && files.length > 0) {
        handleFileSelect(files[0]);
      }
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files.length > 0) {
        handleFileSelect(fileInput.files[0]);
      }
    });
  }

  function handleFileSelect(file: File): void {
    selectedFile = file;
    if (fileSelected && fileName) {
      fileSelected.style.display = 'block';
      fileName.textContent = `Arquivo selecionado: ${file.name}`;
    }
    if (btnAnalyzeFile) {
      btnAnalyzeFile.disabled = false;
      btnAnalyzeFile.style.opacity = '1';
    }
  }

  // --- Analysis handlers ---

  async function runAnalysis(getText: () => Promise<string>): Promise<void> {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.style.display = 'flex';

    try {
      const text = await getText();
      if (!text || text.trim().length < 10) {
        if (overlay) overlay.style.display = 'none';
        alert('Por favor, forneca mais conteudo para analise.');
        return;
      }

      // Simulate some processing time for UX
      await new Promise(resolve => setTimeout(resolve, 800));

      const result = extractFromText(text);

      // Save extraction result to project
      await saveExtractionResult(projectId, result);

      // Navigate to review page
      window.location.hash = `#/ai-review/${projectId}`;
    } catch (err) {
      if (overlay) overlay.style.display = 'none';
      alert('Erro ao analisar o conteudo. Tente novamente.');
      console.error('Analysis error:', err);
    }
  }

  // Text tab
  document.getElementById('btn-analyze-text')?.addEventListener('click', () => {
    const textarea = document.getElementById('input-text') as HTMLTextAreaElement | null;
    runAnalysis(async () => textarea?.value || '');
  });

  // File tab
  document.getElementById('btn-analyze-file')?.addEventListener('click', () => {
    runAnalysis(async () => {
      if (!selectedFile) return '';
      return await readFile(selectedFile);
    });
  });

  // HTML tab
  document.getElementById('btn-analyze-html')?.addEventListener('click', () => {
    const textarea = document.getElementById('input-html') as HTMLTextAreaElement | null;
    runAnalysis(async () => {
      const html = textarea?.value || '';
      return sanitizeHTML(html);
    });
  });
}

async function saveExtractionResult(projectId: string, result: ExtractionResult): Promise<void> {
  const project = await loadProject(projectId);
  if (!project) return;

  // Store extraction result in project for the review page to use
  // We store it as a temporary property in localStorage
  const extractionData = JSON.stringify(result);
  localStorage.setItem(`lpb_extraction_${projectId}`, extractionData);

  await saveProject(project);
}
