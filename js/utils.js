const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

export function plural(n, [one, few, many]) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function formatPhone(digits = '') {
  if (digits.length !== 11) return digits;
  const isCityNumber = /^7(71|72)/.test(digits);
  if (isCityNumber) {
    return `+7 (${digits.slice(1, 5)}) ${digits.slice(5, 7)}-${digits.slice(7, 9)}-${digits.slice(9)}`;
  }
  return `+7 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9)}`;
}

export const isMobile = (digits = '') => /^77[04567]\d{8}$/.test(digits);

export const whatsappLink = (phone, text) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
export const mapLink = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
export const hostOf = (url) => url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
