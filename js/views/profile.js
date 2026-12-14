import { state, ui, steps } from '../state.js';
import { t, label, INTERESTS, ANSWER_EMOJI } from '../i18n.js';
import { cities, cityName, findCity } from '../catalog.js';
import { summary, report } from '../metrics.js';
import { icon, emoji } from '../icons.js';
import { esc, plural } from '../utils.js';
import { topbar, plate, cityPhoto } from './common.js';

function settingRow({ action, value = '', emojiName, iconName, title, text, danger = false }) {
  const visual = emojiName ? emoji(emojiName) : icon(iconName);
  return `
    <button class="rowb ${danger ? 'danger' : ''}" data-action="${action}" data-value="${value}">
      <span class="ic">${visual}</span>
      <span class="l"><small>${title}</small><span>${text}</span></span>
      ${icon('chevron', 'class="chev"')}
    </button>`;
}

function photoCredits() {
  const rows = cities.filter((c) => c.photo).map((c) => `
    <li>
      <b>${esc(c[state.lang])}</b>:
      <a href="${esc(c.photo.page)}" target="_blank" rel="noopener">${esc(c.photo.artist)}</a>,
      ${c.photo.licenseUrl ? `<a href="${esc(c.photo.licenseUrl)}" target="_blank" rel="noopener">${esc(c.photo.license)}</a>` : esc(c.photo.license)}
    </li>`).join('');
  return `<ul class="credits">${rows}</ul>`;
}

function testPanel() {
  const { quiz, contact, done, conversion } = summary();
  const cells = [
    [t('test.quiz'), quiz],
    [t('test.contact'), contact],
    [t('test.done'), done],
    [t('test.conversion'), `${conversion}%`],
  ];
  return `
    <details class="panel">
      <summary>${emoji('chart')}<b>${t('test.title')}</b>${icon('chevron', 'class="chev"')}</summary>
      <p>${t('test.text')}</p>
      <dl class="facts">${cells.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <div class="panel-acts">
        <button class="btn sm" data-action="next-participant">${icon('users')}${t('test.next')}</button>
        <button class="btn ghost sm" data-action="copy-report">${icon('copy')}${t('test.copy')}</button>
        <a class="btn wa sm panel-wide" href="https://wa.me/?text=${encodeURIComponent(report())}" target="_blank" rel="noopener">${icon('wa')}${t('test.send')}</a>
      </div>
    </details>`;
}

export function profileScreen() {
  const doneCount = steps.filter((s) => s.status === 'done').length;
  const answerText = (field) => t(`${field}.${state[field]}`)?.[0] ?? '';
  const city = findCity();

  const answers = [
    { action: 'change-city', emojiName: 'pin', title: t('answers.city'), text: esc(cityName()) },
    { action: 'edit-answer', value: 1, emojiName: 'backpack', title: t('answers.grade'), text: `${state.grade} ${t('gradeWord')}` },
    { action: 'edit-answer', value: 2, emojiName: 'sparkles', title: t('answers.interests'), text: state.interests.map((k) => label(INTERESTS[k])).join(', ') },
    { action: 'edit-answer', value: 3, emojiName: ANSWER_EMOJI.time[state.time] ?? 'alarm', title: t('answers.time'), text: answerText('time') },
    { action: 'edit-answer', value: 4, emojiName: ANSWER_EMOJI.goal[state.goal] ?? 'rocket', title: t('answers.goal'), text: answerText('goal') },
    { action: 'edit-answer', value: 5, emojiName: ANSWER_EMOJI.plan[state.plan] ?? 'compass', title: t('answers.plan'), text: answerText('plan') },
  ];

  const settings = [
    { action: 'lang', value: state.lang === 'ru' ? 'kk' : 'ru', iconName: 'lang', title: t('language'), text: t('languageName') },
    { action: 'reset', iconName: 'trash', title: t('resetAll'), text: ui.confirmReset ? t('resetConfirm') : '', danger: true },
  ];

  return `
    ${topbar()}
    <section class="me">
      ${cityPhoto(state.city, 'me-photo')}
      <div class="me-shade"></div>
      <div class="me-body">
        ${plate(state.city, 'lg')}
        <div>
          <b>${esc(cityName())}</b>
          <small>${esc(city?.[`region_${state.lang}`] ?? '')}</small>
        </div>
      </div>
      <div class="me-stats">
        <span>${emoji('backpack')}<b>${state.grade}</b> ${t('gradeWord')}</span>
        <span>${emoji('trophy')}<b>${doneCount}</b> ${plural(doneCount, t('stepsDone'))}</span>
      </div>
    </section>
    <div class="sec first"><h2 class="h2">${t('myAnswers')}</h2></div>
    <div class="rows">${answers.map(settingRow).join('')}</div>
    <div class="sec first"><h2 class="h2">${t('settings')}</h2></div>
    <div class="rows">${settings.map(settingRow).join('')}</div>

    <div class="sec first"><h2 class="h2">${t('aboutProject')}</h2></div>
    <div class="info">${emoji('bulb')}<span>${t('aboutText')}</span></div>
    <details class="panel">
      <summary>${emoji('palette')}<b>${t('creditsTitle')}</b>${icon('chevron', 'class="chev"')}</summary>
      <p>${t('creditsText')}</p>
      ${photoCredits()}
    </details>
    ${testPanel()}
    <p class="privacy">${icon('shield')}${t('privacy')}</p>`;
}
