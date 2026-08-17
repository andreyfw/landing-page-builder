// ============================================================
// Landing Page Builder - File Upload Reader
// Reads uploaded files and extracts plain text content.
// ============================================================

import { sanitizeHTML } from './html-sanitizer.js';

/**
 * Read the contents of an uploaded file and return plain text.
 * Supports: .txt, .md, .html, .pdf (basic), .docx (basic)
 */
export async function readFile(file: File): Promise<string> {
  const extension = getFileExtension(file.name);

  switch (extension) {
    case 'txt':
    case 'md':
      return await readTextFile(file);
    case 'html':
    case 'htm':
      return await readHTMLFile(file);
    case 'pdf':
      return await readPDFFile(file);
    case 'docx':
      return await readDOCXFile(file);
    default:
      throw new Error(`Formato de arquivo nao suportado: .${extension}`);
  }
}

function getFileExtension(filename: string): string {
  const parts = filename.toLowerCase().split('.');
  return parts[parts.length - 1] || '';
}

async function readTextFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = () => {
      reject(new Error('Erro ao ler arquivo de texto'));
    };
    reader.readAsText(file, 'utf-8');
  });
}

async function readHTMLFile(file: File): Promise<string> {
  const htmlContent = await readTextFile(file);
  return sanitizeHTML(htmlContent);
}

async function readPDFFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  return extractTextFromPDF(buffer);
}

async function readDOCXFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  return extractTextFromDOCX(buffer);
}

/**
 * Basic PDF text extraction.
 * Extracts readable text from PDF streams by looking for text operators
 * (BT/ET blocks, Tj, TJ, etc.) and readable ASCII content.
 */
function extractTextFromPDF(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const text: string[] = [];

  // Convert to string for pattern matching
  // We look for text between BT (begin text) and ET (end text) markers
  const content = bytesToLatin1(bytes);

  // Extract text from text objects (BT...ET blocks)
  const btEtPattern = /BT\s([\s\S]*?)ET/g;
  let match: RegExpExecArray | null;

  while ((match = btEtPattern.exec(content)) !== null) {
    const textBlock = match[1];

    // Extract text from Tj operator: (text) Tj
    const tjPattern = /\(([^)]*)\)\s*Tj/g;
    let tjMatch: RegExpExecArray | null;
    while ((tjMatch = tjPattern.exec(textBlock)) !== null) {
      const decoded = decodePDFString(tjMatch[1]);
      if (decoded.trim()) {
        text.push(decoded);
      }
    }

    // Extract text from TJ operator (array of strings): [(text)(text)] TJ
    const tjArrayPattern = /\[((?:[^]]*?))\]\s*TJ/g;
    let tjArrMatch: RegExpExecArray | null;
    while ((tjArrMatch = tjArrayPattern.exec(textBlock)) !== null) {
      const arrContent = tjArrMatch[1];
      const strPattern = /\(([^)]*)\)/g;
      let strMatch: RegExpExecArray | null;
      const lineParts: string[] = [];
      while ((strMatch = strPattern.exec(arrContent)) !== null) {
        lineParts.push(decodePDFString(strMatch[1]));
      }
      if (lineParts.length > 0) {
        text.push(lineParts.join(''));
      }
    }
  }

  // If we found text in BT/ET blocks, return that
  if (text.length > 0) {
    return text.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // Fallback: extract any readable ASCII text sequences
  return extractReadableASCII(bytes);
}

function bytesToLatin1(bytes: Uint8Array): string {
  let result = '';
  for (let i = 0; i < bytes.length; i++) {
    result += String.fromCharCode(bytes[i]);
  }
  return result;
}

function decodePDFString(str: string): string {
  // Handle basic PDF escape sequences
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
}

function extractReadableASCII(bytes: Uint8Array): string {
  const text: string[] = [];
  let currentWord = '';

  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i];
    // Printable ASCII range (32-126) and common accented chars
    if ((byte >= 32 && byte <= 126) || (byte >= 192 && byte <= 255)) {
      currentWord += String.fromCharCode(byte);
    } else {
      if (currentWord.length >= 3) {
        // Filter out binary noise - only keep words with letters
        if (/[a-zA-ZÀ-ú]{2,}/.test(currentWord)) {
          text.push(currentWord.trim());
        }
      }
      currentWord = '';
    }
  }

  if (currentWord.length >= 3 && /[a-zA-ZÀ-ú]{2,}/.test(currentWord)) {
    text.push(currentWord.trim());
  }

  return text.join(' ').replace(/\s{2,}/g, ' ').trim();
}

/**
 * Basic DOCX text extraction.
 * DOCX files are ZIP archives containing XML. We locate word/document.xml
 * and extract paragraph text from <w:t> elements.
 */
function extractTextFromDOCX(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);

  // DOCX is a ZIP file - we need to find and extract word/document.xml
  // ZIP files have local file headers starting with PK\x03\x04
  const xmlContent = findFileInZip(bytes, 'word/document.xml');

  if (!xmlContent) {
    // Try alternate path
    const altContent = findFileInZip(bytes, 'word\\document.xml');
    if (!altContent) {
      return extractReadableASCII(bytes);
    }
    return extractTextFromWordXML(altContent);
  }

  return extractTextFromWordXML(xmlContent);
}

function findFileInZip(bytes: Uint8Array, targetPath: string): string | null {
  // Simple ZIP parser - look for local file headers
  const PK_SIGNATURE = [0x50, 0x4B, 0x03, 0x04];
  let offset = 0;

  while (offset < bytes.length - 30) {
    // Check for PK signature
    if (bytes[offset] === PK_SIGNATURE[0] &&
        bytes[offset + 1] === PK_SIGNATURE[1] &&
        bytes[offset + 2] === PK_SIGNATURE[2] &&
        bytes[offset + 3] === PK_SIGNATURE[3]) {

      // Read local file header
      const compressedSize = bytes[offset + 18] | (bytes[offset + 19] << 8) |
                            (bytes[offset + 20] << 16) | (bytes[offset + 21] << 24);
      const uncompressedSize = bytes[offset + 22] | (bytes[offset + 23] << 8) |
                              (bytes[offset + 24] << 16) | (bytes[offset + 25] << 24);
      const fileNameLength = bytes[offset + 26] | (bytes[offset + 27] << 8);
      const extraLength = bytes[offset + 28] | (bytes[offset + 29] << 8);
      const compressionMethod = bytes[offset + 8] | (bytes[offset + 9] << 8);

      // Extract filename
      const fileNameBytes = bytes.slice(offset + 30, offset + 30 + fileNameLength);
      let fileName = '';
      for (let i = 0; i < fileNameBytes.length; i++) {
        fileName += String.fromCharCode(fileNameBytes[i]);
      }

      const dataOffset = offset + 30 + fileNameLength + extraLength;

      if (fileName.toLowerCase() === targetPath.toLowerCase()) {
        // Only handle uncompressed (stored) files
        if (compressionMethod === 0) {
          const size = uncompressedSize > 0 ? uncompressedSize : compressedSize;
          const fileData = bytes.slice(dataOffset, dataOffset + size);
          let result = '';
          for (let i = 0; i < fileData.length; i++) {
            result += String.fromCharCode(fileData[i]);
          }
          return result;
        } else {
          // For compressed data, try to extract readable text patterns
          const size = compressedSize > 0 ? compressedSize : uncompressedSize;
          const fileData = bytes.slice(dataOffset, dataOffset + size);
          // Return raw content for text extraction fallback
          let result = '';
          for (let i = 0; i < fileData.length; i++) {
            if (fileData[i] >= 32 && fileData[i] <= 126) {
              result += String.fromCharCode(fileData[i]);
            } else {
              result += ' ';
            }
          }
          // Check if this looks like XML
          if (result.includes('<w:t') || result.includes('<w:p')) {
            return result;
          }
          return null;
        }
      }

      // Move to next file
      const size = compressedSize > 0 ? compressedSize : uncompressedSize;
      offset = dataOffset + size;
    } else {
      offset++;
    }
  }

  return null;
}

function extractTextFromWordXML(xml: string): string {
  const paragraphs: string[] = [];

  // Extract text from <w:t> elements within paragraphs
  const paragraphPattern = /<w:p[^>]*>([\s\S]*?)<\/w:p>/g;
  let pMatch: RegExpExecArray | null;

  while ((pMatch = paragraphPattern.exec(xml)) !== null) {
    const paraContent = pMatch[1];
    const textParts: string[] = [];

    // Extract all <w:t> text within this paragraph
    const textPattern = /<w:t[^>]*>([^<]*)<\/w:t>/g;
    let tMatch: RegExpExecArray | null;
    while ((tMatch = textPattern.exec(paraContent)) !== null) {
      if (tMatch[1]) {
        textParts.push(tMatch[1]);
      }
    }

    if (textParts.length > 0) {
      paragraphs.push(textParts.join(''));
    }
  }

  if (paragraphs.length > 0) {
    return paragraphs.join('\n').trim();
  }

  // Fallback: just extract any <w:t> content
  const allText: string[] = [];
  const globalTextPattern = /<w:t[^>]*>([^<]*)<\/w:t>/g;
  let gMatch: RegExpExecArray | null;
  while ((gMatch = globalTextPattern.exec(xml)) !== null) {
    if (gMatch[1]) {
      allText.push(gMatch[1]);
    }
  }

  return allText.join(' ').trim();
}
