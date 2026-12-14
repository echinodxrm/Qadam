import { state, steps } from '../state.js';
import { t } from '../i18n.js';
import { cityName } from '../catalog.js';
import { icon } from '../icons.js';
import { esc } from '../utils.js';
import { logo, langSwitch, plate, cityPhoto } from './common.js';

const TABS = [
  ['home', 'home'],
  ['search', 'search'],
  ['steps', 'steps'],
  ['profile', 'user'],
];

function navButtons(className) {
  const openSteps = steps.filter((s) => s.status !== 'done').length;
  return TABS.map(([tab, iconName]) => {
    const current = state.tab === tab && !state.category;
    const badge = tab === 'steps' && openSteps ? `<i class="badge">${openSteps}</i>` : '';
    return `
      <button class="${className}" data-action="tab" data-value="${tab}" ${current ? 'aria-current="page"' : ''}>
        ${icon(iconName)}<span>${t(`nav.${tab}`)}</span>${badge}
      </button>`;
  }).join('');
}

export function withNavigation(content) {
  return `
    <div class="shell">
      <aside class="side">
        ${logo()}
        ${navButtons('sb')}
        <button class="cityb" data-action="change-city">
          ${cityPhoto(state.city, 'cityb-photo')}
          <span class="cityb-body">
            ${plate(state.city, 'sm')}
            <span>${esc(cityName())}<small>${t('profileSub', { g: state.grade })}</small></span>
          </span>
        </button>
        ${langSwitch()}
      </aside>
      <div class="main">${content}</div>
    </div>
    <nav class="bottom">${navButtons('nb')}</nav>`;
}
