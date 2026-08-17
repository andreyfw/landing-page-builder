// ============================================================
// Landing Page Builder - HTML Sanitizer
// Removes dangerous/unwanted content and extracts clean text.
// ============================================================

/**
 * Sanitizes HTML content by removing scripts, styles, iframes,
 * event handlers, tracking pixels, and external resources.
 * Returns clean text organized by document structure.
 */
export function sanitizeHTML(html: string): string {
  if (!html || html.trim().length === 0) {
    return '';
  }

  let cleaned = html;

  // Remove script tags and their content
  cleaned = cleaned.replace(/<script[\s\S]*?<\/script>/gi, '');

  // Remove style tags and their content
  cleaned = cleaned.replace(/<style[\s\S]*?<\/style>/gi, '');

  // Remove iframe tags
  cleaned = cleaned.replace(/<iframe[\s\S]*?(?:<\/iframe>|\/?>)/gi, '');

  // Remove noscript tags
  cleaned = cleaned.replace(/<noscript[\s\S]*?<\/noscript>/gi, '');

  // Remove object/embed tags
  cleaned = cleaned.replace(/<(?:object|embed)[\s\S]*?(?:<\/(?:object|embed)>|\/?>)/gi, '');

  // Remove tracking pixels (img with 1x1 or tracking params)
  cleaned = cleaned.replace(/<img[^>]*(?:width\s*=\s*["']?1["']?|height\s*=\s*["']?1["']?|tracking|pixel|analytics|beacon)[^>]*\/?>/gi, '');

  // Remove all event handlers (onclick, onload, onerror, etc.)
  cleaned = cleaned.replace(/\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Remove data attributes
  cleaned = cleaned.replace(/\s+data-\w[\w-]*\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Sanitize javascript: URLs in href/src attributes
  cleaned = cleaned.replace(/\b(href|src|action)\s*=\s*(?:"[^"]*javascript:[^"]*"|'[^']*javascript:[^']*')/gi, '$1=""');
  cleaned = cleaned.replace(/\b(href|src|action)\s*=\s*(?:"[^"]*data:[^"]*"|'[^']*data:[^']*')/gi, '$1=""');
  cleaned = cleaned.replace(/\b(href|src|action)\s*=\s*(?:"[^"]*vbscript:[^"]*"|'[^']*vbscript:[^']*')/gi, '$1=""');

  // Remove all attributes from remaining tags except text content
  // Process headings (h1-h6) - preserve as labeled sections
  const sections: string[] = [];

  // Extract headings
  const headingPattern = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = headingPattern.exec(cleaned)) !== null) {
    const level = match[1];
    const content = stripTags(match[2]).trim();
    if (content) {
      const prefix = level === '1' ? '# ' : level === '2' ? '## ' : '### ';
      sections.push(prefix + content);
    }
  }

  // Extract paragraphs
  const paragraphPattern = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  while ((match = paragraphPattern.exec(cleaned)) !== null) {
    const content = stripTags(match[1]).trim();
    if (content && content.length > 2) {
      sections.push(content);
    }
  }

  // Extract list items
  const listItemPattern = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  while ((match = listItemPattern.exec(cleaned)) !== null) {
    const content = stripTags(match[1]).trim();
    if (content && content.length > 2) {
      sections.push('- ' + content);
    }
  }

  // Extract link text (useful for CTA buttons)
  const linkPattern = /<a[^>]*>([\s\S]*?)<\/a>/gi;
  while ((match = linkPattern.exec(cleaned)) !== null) {
    const content = stripTags(match[1]).trim();
    if (content && content.length > 2 && !sections.includes(content)) {
      // Only add link text if it wasn't already captured
      const isDuplicate = sections.some(s => s.includes(content));
      if (!isDuplicate) {
        sections.push(content);
      }
    }
  }

  // Extract div/span text that wasn't in the above
  const blockPattern = /<(?:div|span|strong|em|b|i|blockquote|td|th)[^>]*>([\s\S]*?)<\/(?:div|span|strong|em|b|i|blockquote|td|th)>/gi;
  while ((match = blockPattern.exec(cleaned)) !== null) {
    const content = stripTags(match[1]).trim();
    if (content && content.length > 5) {
      const isDuplicate = sections.some(s => s.includes(content) || content.includes(s));
      if (!isDuplicate) {
        sections.push(content);
      }
    }
  }

  // If we got structured content, return it
  if (sections.length > 0) {
    return sections.join('\n\n');
  }

  // Fallback: strip all tags and return raw text
  return stripTags(cleaned)
    .replace(/\s+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Strip all HTML tags from a string, preserving text content.
 */
function stripTags(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|h[1-6]|tr|blockquote)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&([a-z]+);/gi, ' ')
    .trim();
}
