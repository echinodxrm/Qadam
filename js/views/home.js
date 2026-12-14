import { state, ui, steps } from '../state.js';
import { t, label, CATEGORIES } from '../i18n.js';
import { cityName, itemsInCity, localized } from '../catalog.js';
import { rankItems } from '../match.js';
import { icon, emoji } from '../icons.js';
import { esc, plural } from '../utils.js';
import {
  user, topbar, emptyState, itemRow, mainAction, saveButton, plate, cityPhoto,
  matchBadge, typeBadge, colorClass, categoryEmoji,
} from './common.js';

const CATEGORY_ORDER = Object.keys(CATEGORIES);
const PICKS = 6;

export const rankedForCity = () => rankItems(itemsInCity(state.city), user());

function hero(ranked, categories) {
  const fits = ranked.filter((r) => r.percent >= 50).length;
  const animate = !ui.heroAnimated;
  ui.heroAnimated = true;

  return `
    <section class="hero ${animate ? 'reveal' : ''}">
      ${cityPhoto(state.city, 'hero-photo')}
      <div class="hero-shade"></div>
      <div class="deco" aria-hidden="true">
        <span class="sticker s1">${emoji('star')}</span>
        <span class="sticker s2">${emoji('sparkles')}</span>
      </div>
      <div class="row1">${plate(state.city)}<span class="pill">${icon('target')}${t('forGrade', { g: state.grade })}</span></div>
      <h1 id="hero-title">${esc(cityName()).replace('-', '-<br>')}</h1>
      <div class="stats">
        <div class="stat"><b>${ranked.length}</b>${plural(ranked.length, t('statPlaces'))}</div>
        <div class="stat"><b>${fits}</b>${plural(fits, t('statFits'))}</div>
        <div class="stat"><b>${categories.length}</b>${plural(categories.length, t('statSections'))}</div>
      </div>
    </section>`;
}

function banners(ranked) {
  const list = [];
  const firstWithContact = ranked.find((r) => r.item.contact.wa || r.item.contact.phone);
  if (firstWithContact) list.push({ key: 'first', color: 'b-green', art: ['mobile', 'sparkles'], action: 'open', value: firstWithContact.item.id });
  if (ranked.some((r) => r.item.cat === 'career')) list.push({ key: 'college', color: 'b-blue', art: ['gradcap', 'books'], action: 'open-category', value: 'career' });
  if (ranked.some((r) => r.item.free === true)) list.push({ key: 'free', color: 'b-yellow', art: ['gift', 'star'], action: 'show-free', value: '' });
  list.push({ key: 'steps', color: 'b-pink', art: ['trophy', 'footprints'], action: 'tab', value: 'steps' });

  const cards = list.map(({ key, color, art: [main, extra], action, value }) => {
    const [title, text, cta] = t(`banners.${key}`);
    return `
      <button class="banner-card ${color}" data-action="${action}" data-value="${value}">
        <span class="b-text">
          <b>${title}</b>
          <span>${text}</span>
          <span class="b-cta">${cta}${icon('arrow')}</span>
        </span>
        <span class="b-art" aria-hidden="true">
          <span class="b-glow"></span>
          ${emoji(main, 'emo b-main')}
          ${emoji(extra, 'emo b-extra')}
        </span>
      </button>`;
  }).join('');

  return `<div class="banners">${cards}</div>`;
}

function pickCard({ item, percent, reasons }) {
  return `
    <article class="pick ${colorClass(item)}">
      <div class="cover">
        <span class="cover-emo">${emoji(categoryEmoji(item))}</span>
        ${typeBadge(item)}${matchBadge(percent)}
      </div>
      <div class="body">
        <button class="pick-title" data-action="open" data-value="${esc(item.id)}"><h3>${esc(localized(item, 'title'))}</h3></button>
        <div class="org">${icon('pin')}${esc(item.org)}</div>
        <p class="desc">${esc(localized(item, 'desc'))}</p>
        ${reasons[0] ? `<div class="reason">${icon('check')}<span>${esc(reasons[0])}</span></div>` : ''}
        <div class="row">${mainAction(item)}${saveButton(item)}</div>
      </div>
    </article>`;
}

function categoryTiles(ranked, categories) {
  return categories.map((key) => {
    const count = ranked.filter((r) => r.item.cat === key).length;
    return `
      <button class="cat c-${key}" data-action="open-category" data-value="${key}">
        <b>${label(CATEGORIES[key])}</b>
        <small>${t('inCity', { n: count })}</small>
        <span class="cat-emo">${emoji(CATEGORIES[key][2])}</span>
      </button>`;
  }).join('');
}

function progressStrip() {
  if (!steps.length) return '';
  const done = steps.filter((s) => s.status === 'done').length;
  return `
    <button class="progress-strip" data-action="tab" data-value="steps">
      ${emoji(done ? 'trophy' : 'footprints')}
      <span><b>${done} / ${steps.length}</b> ${plural(done, t('stepsDone'))}</span>
      ${icon('chevron')}
    </button>`;
}

export function homeScreen() {
  const ranked = rankedForCity();
  if (!ranked.length) return topbar() + emptyState('compass', t('emptyTitle'), t('emptyText'));

  const categories = CATEGORY_ORDER.filter((key) => ranked.some((r) => r.item.cat === key));
  const rest = ranked.slice(PICKS, PICKS + 6);

  return `
    ${topbar()}
    ${hero(ranked, categories)}
    ${progressStrip()}
    ${state.plan === 'leave' ? `<div class="note">${emoji('airplane')}<span>${t('leaveNote')}</span></div>` : ''}
    ${banners(ranked)}

    <div class="sec"><h2 class="h2">${t('bestForYou')}</h2></div>
    <div class="rail">${ranked.slice(0, PICKS).map(pickCard).join('')}</div>

    <div class="sec"><h2 class="h2">${t('sections')}</h2></div>
    <div class="cats">${categoryTiles(ranked, categories)}</div>

    ${rest.length ? `
      <div class="sec">
        <h2 class="h2">${t('moreInCity')}</h2>
        <button class="more" data-action="tab" data-value="search">${t('showAll')}</button>
      </div>
      <div class="list two">${rest.map((r) => itemRow(r)).join('')}</div>` : ''}`;
}
