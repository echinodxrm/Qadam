import { state, ui } from '../state.js';
import { t } from '../i18n.js';
import { cities, items, itemsInCity, normalize } from '../catalog.js';
import { icon, emoji } from '../icons.js';
import { esc, plural } from '../utils.js';
import { topbar, emptyState, plate, cityPhoto } from './common.js';

const HERO_EMOJI = ['robot', 'palette', 'gradcap', 'soccer', 'rocket', 'microscope'];
const HOW_EMOJI = ['map', 'bulb', 'mobile'];

const countText = (n) => `${n} ${plural(n, t('places'))}`;

function tiles() {
  return `<div class="tiles" aria-hidden="true">${HERO_EMOJI.map((name) => `<span class="tile">${emoji(name)}</span>`).join('')}</div>`;
}

function howItWorks() {
  const steps = t('how.steps').map(([title, text], i) => `
    <li class="how-step">
      <span class="how-emo">${emoji(HOW_EMOJI[i])}<i>${i + 1}</i></span>
      <span><b>${title}</b><small>${text}</small></span>
    </li>`).join('');
  return `<ol class="how" aria-label="${t('how.title')}">${steps}</ol>`;
}

function pilotCard() {
  const city = cities.find((c) => c.pilot);
  if (!city) return '';
  const list = itemsInCity(city.id);
  const verified = list.filter((item) => item.verified).length;

  return `
    <section class="pilot">
      <div class="pilot-photo">
        ${cityPhoto(city.id, 'pilot-img')}
        <span class="pilot-badge">${emoji('star')}${t('pilot.badge')}</span>
      </div>
      <div class="pilot-body">
        <div class="pilot-name">${plate(city.id, 'lg')}<h2>${esc(city[state.lang])}</h2></div>
        <p>${t('pilot.text', { p: countText(list.length) })}</p>
        ${verified ? `<p class="pilot-ok">${icon('shield')}${t('pilot.verified', { n: verified })}</p>` : ''}
        <button class="btn" data-action="pick-city" data-value="${city.id}">${t('pilot.button')}${icon('arrow')}</button>
      </div>
    </section>`;
}

function cityRow(city) {
  return `
    <button class="cityrow" data-action="pick-city" data-value="${city.id}">
      ${plate(city.id, 'sm')}
      <span><b>${esc(city[state.lang])}</b><small>${countText(itemsInCity(city.id).length)}</small></span>
    </button>`;
}

export function cityList() {
  const query = normalize(ui.cityQuery.trim());
  const found = cities.filter((c) => (query
    ? normalize(`${c.ru} ${c.kk} ${c.region_ru} ${c.region_kk} ${c.plate}`).includes(query)
    : !c.pilot));
  if (!found.length) return emptyState('magnifier', t('cityNotFound'), '');
  return `<div class="cityrows">${found.map(cityRow).join('')}</div>`;
}

export function startScreen() {
  const others = cities.filter((c) => !c.pilot);
  const otherItems = items.filter((item) => others.some((c) => c.id === item.city)).length;

  return `
    <div class="wrap start">
      ${topbar()}
      <section class="hero-start">
        <div class="hs-text">
          <h1 class="disp">${t('hero.a')} <span class="accent">${t('hero.b')}</span></h1>
          <p>${t('heroText')}</p>
        </div>
        ${tiles()}
      </section>
      ${pilotCard()}
      ${howItWorks()}
      <section class="others">
        ${ui.showCities ? `
          <h2 class="h2">${t('otherCities.title')}</h2>
          <p class="muted">${t('otherCities.note', { p: countText(otherItems), c: others.length })}</p>
          <label class="field">
            ${icon('search')}
            <input id="city-search" type="search" autocomplete="off" placeholder="${t('findCity')}" value="${esc(ui.cityQuery)}">
          </label>
          <div id="city-list">${cityList()}</div>`
        : `<button class="btn ghost" data-action="toggle-cities">${icon('pin')}${t('otherCities.button')}</button>`}
      </section>
      <p class="privacy">${icon('shield')}${t('privacy')}</p>
    </div>`;
}
