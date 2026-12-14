import { state, ui } from '../state.js';
import { t, label, CATEGORIES, INTERESTS } from '../i18n.js';
import { items, findCity, normalize } from '../catalog.js';
import { rankItems } from '../match.js';
import { icon, emoji } from '../icons.js';
import { esc } from '../utils.js';
import { topbar, emptyState, itemRow, user, plate } from './common.js';
import { rankedForCity } from './home.js';

const FILTERS = [
  ['free', 'coin', (item) => item.free === true],
  ['wa', 'wa', (item) => Boolean(item.contact.wa)],
  ['verified', 'shield', (item) => Boolean(item.verified)],
];

const searchIndex = new Map();

function indexText(item) {
  if (!searchIndex.has(item.id)) {
    const city = findCity(item.city);
    const parts = [
      item.title_ru, item.title_kk, item.org, item.address, item.desc_ru, item.desc_kk,
      ...item.tags.flatMap((tag) => INTERESTS[tag]?.slice(0, 2) ?? []),
      ...(CATEGORIES[item.cat]?.slice(0, 2) ?? []),
      city?.ru, city?.kk, city?.region_ru, city?.region_kk,
    ];
    searchIndex.set(item.id, normalize(parts.join(' ')));
  }
  return searchIndex.get(item.id);
}

function matchesQuery(item, words) {
  if (!words.length) return true;
  const text = indexText(item);
  return words.every((word) => text.includes(word));
}

function baseList() {
  return ui.searchScope === 'all' ? rankItems(items, user()) : rankedForCity();
}

function filteredResults() {
  const words = normalize(state.search).trim().split(/\s+/).filter(Boolean);
  const activeFilters = FILTERS.filter(([key]) => state.filters[key]);

  return baseList().filter(({ item }) =>
    (state.searchCategory === 'all' || item.cat === state.searchCategory)
    && activeFilters.every(([, , test]) => test(item))
    && matchesQuery(item, words));
}

function groupedByCity(results) {
  const groups = new Map();
  for (const result of results) {
    if (!groups.has(result.item.city)) groups.set(result.item.city, []);
    groups.get(result.item.city).push(result);
  }
  const ordered = [...groups.entries()].sort(([a, listA], [b, listB]) =>
    (b === state.city) - (a === state.city) || listB.length - listA.length);

  return ordered.map(([cityId, list]) => `
    <section class="result-group">
      <h3 class="group-h">${plate(cityId, 'sm')}${esc(findCity(cityId)?.[state.lang] ?? '')}<span>${list.length}</span></h3>
      <div class="list two">${list.map((r) => itemRow(r, { query: state.search })).join('')}</div>
    </section>`).join('');
}

function suggestions() {
  if (state.search.trim()) return '';
  const popular = t('popularQueries').map((q) =>
    `<button class="chip ghosty" data-action="use-query" data-value="${esc(q)}">${icon('search')}${esc(q)}</button>`).join('');
  const recent = state.recentSearches.map((q) =>
    `<button class="chip ghosty" data-action="use-query" data-value="${esc(q)}">${icon('history')}${esc(q)}</button>`).join('');

  return `
    <div class="suggest">
      <div class="suggest-h">${emoji('fire')}<b>${t('popular')}</b></div>
      <div class="chips wrapchips">${popular}</div>
      ${recent ? `
        <div class="suggest-h">${emoji('magnifier')}<b>${t('recent')}</b>
          <button class="link" data-action="clear-recent">${t('clearRecent')}</button>
        </div>
        <div class="chips wrapchips">${recent}</div>` : ''}
    </div>`;
}

export function searchResults() {
  const results = filteredResults();
  const head = suggestions();
  if (!results.length) {
    return head + emptyState('magnifier', t('nothingFound'), t('nothingFoundText'),
      `<button class="btn ghost" data-action="reset-filters">${t('resetFilters')}</button>`);
  }
  const where = ui.searchScope === 'all' ? ` ${t('everywhere')}` : '';
  const list = ui.searchScope === 'all'
    ? groupedByCity(results)
    : `<div class="list two">${results.map((r) => itemRow(r, { query: state.search })).join('')}</div>`;

  return `${head}<p class="found">${t('found', { n: results.length })}${where}</p>${list}`;
}

export function searchScreen() {
  const pool = ui.searchScope === 'all' ? items : rankedForCity().map((r) => r.item);
  const categories = Object.keys(CATEGORIES).filter((key) => pool.some((item) => item.cat === key));

  const categoryChips = ['all', ...categories].map((key) => {
    const selected = state.searchCategory === key;
    const text = key === 'all' ? t('all') : `${emoji(CATEGORIES[key][2], 'emo chip-emo')}${label(CATEGORIES[key])}`;
    return `<button class="chip ${key === 'all' ? '' : `c-${key}`} ${selected ? 'sel' : ''}" data-action="search-category" data-value="${key}" aria-pressed="${selected}">${text}</button>`;
  }).join('');

  const filterChips = FILTERS.filter(([key, , test]) => state.filters[key] || pool.some(test)).map(([key, iconName]) => {
    const on = Boolean(state.filters[key]);
    return `<button class="chip ${on ? 'sel' : ''}" data-action="toggle-filter" data-value="${key}" aria-pressed="${on}">${icon(iconName)}${t(`filters.${key}`)}</button>`;
  }).join('');

  return `
    ${topbar()}
    <h1 class="disp page-h">${t('searchTitle')}</h1>
    <label class="field search-field">
      ${icon('search')}
      <input id="search" type="search" autocomplete="off" enterkeyhint="search" placeholder="${t('searchPlaceholder')}" value="${esc(state.search)}">
      <button class="clear" data-action="clear-search" aria-label="${t('clearSearch')}">${icon('close')}</button>
    </label>
    <div class="chips" role="group">${categoryChips}</div>
    ${filterChips ? `<div class="chips" role="group">${filterChips}</div>` : ''}
    <div id="results">${searchResults()}</div>`;
}

