// ============================================================
// Landing Page Builder - Relative Time Formatter (pt-BR)
// ============================================================

/**
 * Formats a date string or timestamp into a human-readable relative time in Portuguese.
 * Examples: 'agora', 'ha 5 minutos', 'ha 2 horas', 'ontem', 'ha 3 dias'
 */
export function formatRelativeTime(dateInput: string | number | Date): string {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();

  if (diffMs < 0) {
    return 'agora';
  }

  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) {
    return 'agora';
  }

  if (diffMinutes < 60) {
    return diffMinutes === 1 ? 'ha 1 minuto' : `ha ${diffMinutes} minutos`;
  }

  if (diffHours < 24) {
    return diffHours === 1 ? 'ha 1 hora' : `ha ${diffHours} horas`;
  }

  if (diffDays === 1) {
    return 'ontem';
  }

  if (diffDays < 30) {
    return `ha ${diffDays} dias`;
  }

  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return months === 1 ? 'ha 1 mes' : `ha ${months} meses`;
  }

  const years = Math.floor(diffDays / 365);
  return years === 1 ? 'ha 1 ano' : `ha ${years} anos`;
}
