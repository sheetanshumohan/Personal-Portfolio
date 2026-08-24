/**
 * Ensures a URL has an absolute protocol (https:// or http://)
 * Prevents browsers from treating 'www.example.com' or 'example.com' as relative local routes.
 *
 * @param {string} url
 * @returns {string}
 */
export const ensureAbsoluteUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  
  // Already has absolute protocol or mailto/tel
  if (/^(?:https?:\/\/|mailto:|tel:|\/\/)/i.test(trimmed)) {
    return trimmed;
  }

  // Prepend https://
  return `https://${trimmed}`;
};
