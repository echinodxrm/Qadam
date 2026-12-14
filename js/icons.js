import { ICONS, BRANDS } from './icon-paths.js';

const BRAND_NAMES = { wa: 'whatsapp', tg: 'telegram', instagram: 'instagram', maps: 'googlemaps' };

export function icon(name, attrs = '') {
  if (BRAND_NAMES[name]) {
    return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" ${attrs}>${BRANDS[BRAND_NAMES[name]] ?? ''}</svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${attrs}>${ICONS[name] ?? ''}</svg>`;
}

export const emoji = (name, className = 'emo') =>
  `<img class="${className}" src="assets/emoji/${name}.webp" width="320" height="320" alt="" loading="lazy" decoding="async">`;

export const logoMark = () => `
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="10" fill="#6C3CFF"/>
    <path d="M8 23h5.5v-5.5H19V12h5.5" fill="none" stroke="#FFD23F" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
