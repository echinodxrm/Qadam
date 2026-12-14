import { state } from '../state.js';
import { t, label, CATEGORIES } from '../i18n.js';
import { cityName } from '../catalog.js';
import { icon, emoji } from '../icons.js';
import { esc } from '../utils.js';
import { emptyState, itemRow, plate } from './common.js';
import { rankedForCity } from './home.js';

export function categoryScreen() {
  const key = state.category;
  const [, , emojiName] = CATEGORIES[key];
  const list = rankedForCity().filter((r) => r.item.cat === key);

  return `
    <div class="qhead">
      <button class="iconbtn" data-action="back" aria-label="${t('back')}">${icon('back')}</button>
      <div class="grow"></div>
      ${plate(state.city, 'sm')}
    </div>
    <section class="banner c-${key}">
      <span class="banner-emo">${emoji(emojiName)}</span>
      <h1 class="disp">${label(CATEGORIES[key])}</h1>
      <p>${esc(cityName())}, ${t('inCity', { n: list.length }).toLowerCase()}</p>
    </section>
    ${list.length
      ? `<div class="list two">${list.map((r) => itemRow(r)).join('')}</div>`
      : emptyState(emojiName, t('emptyTitle'), t('emptyText'))}`;
}
