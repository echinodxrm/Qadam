import { state, steps } from '../state.js';
import { t } from '../i18n.js';
import { findItem, localized, cityName } from '../catalog.js';
import { icon, emoji } from '../icons.js';
import { esc, plural } from '../utils.js';
import { topbar, emptyState, colorClass, categoryEmoji } from './common.js';

const groupOf = (step) => (step.status === 'saved' ? 'saved' : step.status === 'done' ? 'done' : 'prog');

function stepCard(step) {
  const item = findItem(step.id);
  if (!item) return '';
  const done = step.status === 'done';
  const statusButtons = ['sent', 'replied', 'done'].map((status) => `
    <button class="${step.status === status ? 'on' : ''}" data-action="set-status" data-value="${esc(step.id)}" data-status="${status}">
      ${t(`stepStatus.${status}`)}
    </button>`).join('');

  return `
    <div class="step ${done ? 'done' : ''} ${colorClass(item)}">
      <button class="check" role="checkbox" aria-checked="${done}" data-action="toggle-done" data-value="${esc(step.id)}" aria-label="${t('stepStatus.done')}">${icon('check')}</button>
      <div class="bd">
        <button class="step-open" data-action="open" data-value="${esc(item.id)}">
          <span class="step-emo">${emoji(categoryEmoji(item))}</span>
          <span>
            <span class="t">${esc(localized(item, 'title'))}</span>
            <span class="o">${esc(item.org)}, ${esc(cityName(item.city))}</span>
          </span>
        </button>
        <div class="track">${statusButtons}</div>
      </div>
    </div>`;
}

export function stepsScreen() {
  const header = `${topbar()}<h1 class="disp page-h">${t('stepsTitle')}</h1>`;
  if (!steps.length) {
    return header + emptyState('footprints', t('noSteps'), t('noStepsText'),
      `<button class="btn" data-action="tab" data-value="home">${t('toHome')}</button>`);
  }

  const groups = { saved: [], prog: [], done: [] };
  steps.forEach((s) => groups[groupOf(s)].push(s));
  if (!groups[state.stepsTab].length) {
    state.stepsTab = ['prog', 'saved', 'done'].find((key) => groups[key].length) ?? 'prog';
  }

  const bar = steps.map((s) => `<i class="${s.status === 'done' ? 'on' : s.status === 'saved' ? '' : 'mid'}"></i>`).join('');
  const tabs = Object.keys(groups).map((key) => `
    <button data-action="steps-tab" data-value="${key}" aria-pressed="${state.stepsTab === key}">
      ${t(`stepsTabs.${key}`)} <span>${groups[key].length}</span>
    </button>`).join('');

  return `
    ${header}
    <section class="meter">
      <div class="meter-text">
        <div class="num">${groups.done.length}<span> / ${steps.length}</span></div>
        <p>${plural(groups.done.length, t('stepsDone'))}</p>
      </div>
      ${emoji(groups.done.length ? 'trophy' : 'footprints', 'emo meter-emo')}
      <div class="pbar">${bar}</div>
      <p class="hint">${t('stepsHint')}</p>
    </section>
    <div class="segs" role="group">${tabs}</div>
    ${groups[state.stepsTab].slice().reverse().map(stepCard).join('')}`;
}

export function celebration() {
  const pieces = Array.from({ length: 18 }, (_, i) => {
    const left = (i * 53) % 100;
    const delay = (i % 6) * 0.06;
    const hue = ['#6C3CFF', '#FF3D8B', '#FFD23F', '#22C35E', '#1E88FF', '#FF7A00'][i % 6];
    return `<i style="left:${left}%;animation-delay:${delay}s;background:${hue}"></i>`;
  }).join('');
  return `
    <div class="celebrate" role="status" data-action="dismiss-celebrate">
      <div class="confetti">${pieces}</div>
      <div class="celebrate-card">
        ${emoji('party', 'emo celebrate-emo')}
        <b>${t('celebrate')}</b>
        <span>${t('celebrateText')}</span>
      </div>
    </div>`;
}
