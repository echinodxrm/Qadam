import { state, ui, findStep } from '../state.js';
import { t } from '../i18n.js';
import { findItem, localized, cityName } from '../catalog.js';
import { scoreItem } from '../match.js';
import { icon, emoji } from '../icons.js';
import { esc, formatPhone, mapLink, hostOf } from '../utils.js';
import {
  user, messageFor, matchBadge, typeBadge, colorClass, categoryEmoji, plate, kindOf,
  whatsappNumber, whatsappButton, callButton, verifiedText, hoursText, priceText,
} from './common.js';

const placeQuery = (item) => [item.org, item.address, cityName(item.city)].filter(Boolean).join(', ');

function facts(item) {
  const hours = hoursText(item);
  const price = priceText(item);
  const grades = item.type === 'college' ? t('afterGrades') : `${item.grades[0]}–${item.grades[1]}`;
  const cells = [
    [t('info.grades'), grades],
    [t('info.type'), t(`types.${item.type}`)],
    [t('info.price'), price],
    [t('info.time'), hours],
  ].filter(([, value]) => value);

  return `
    <dl class="facts">${cells.map(([name, value]) => `
      <div class="${value.length > 16 ? 'wide' : ''}"><dt>${name}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    ${hours && price ? '' : `<p class="hint2">${t('unknownFacts')}</p>`}`;
}

function badges(item) {
  const list = [item.verified
    ? `<span class="tag ok">${icon('shield')}${esc(verifiedText(item))}</span>`
    : `<span class="tag">${icon('info')}${t('baseCard')}</span>`];
  if (item.contact.wa) list.push(`<span class="tag wa">${icon('wa')}WhatsApp</span>`);
  return `<div class="tags">${list.join('')}</div>`;
}

function links(item) {
  const id = esc(item.id);
  const list = [];
  if (item.contact.tg) list.push(`<a class="chip" data-action="contact" data-value="${id}" href="https://t.me/${esc(item.contact.tg)}" target="_blank" rel="noopener">${icon('tg')}${t('telegram')}</a>`);
  if (item.url) list.push(`<a class="chip" href="${esc(item.url)}" target="_blank" rel="noopener">${icon('globe')}${t('site')}</a>`);
  list.push(`<a class="chip" href="${esc(mapLink(placeQuery(item)))}" target="_blank" rel="noopener">${icon('pin')}${t('route')}</a>`);
  list.push(`<button class="chip" data-action="share" data-value="${id}">${icon('share')}${t('share')}</button>`);
  return `<div class="links">${list.join('')}</div>`;
}

function actionBar(item) {
  const { wa, phone } = item.contact;
  const id = esc(item.id);
  const buttons = [];

  if (wa) {
    buttons.push(whatsappButton(item, 'btn wa'));
    if (phone) buttons.push(callButton(item, 'square', true));
  } else if (phone) {
    buttons.push(callButton(item, 'btn'));
    if (whatsappNumber(item)) buttons.push(whatsappButton(item, 'square wa-try', true));
  } else {
    buttons.push(`<a class="btn" href="${esc(mapLink(placeQuery(item)))}" target="_blank" rel="noopener">${icon('pin')}<span>${t('route')}</span></a>`);
  }

  const saved = Boolean(findStep(item.id));
  buttons.push(`
    <button class="square save" data-action="save" data-value="${id}" aria-pressed="${saved}"
      aria-label="${saved ? t('saved') : t('save')}">${icon('bookmark')}</button>`);
  return `<div class="actionbar">${buttons.join('')}</div>`;
}

export function sheetView() {
  const item = findItem(ui.openItem);
  if (!item) return '';

  const { percent, reasons } = scoreItem(item, user());
  const { wa, phone } = item.contact;
  const kind = kindOf(item);
  const canWrite = Boolean(whatsappNumber(item));

  const joinSteps = t(`join.${kind}`).map((text) => `<li>${text}</li>`).join('');
  const questions = t(`questions.${kind}`).map((q) => {
    const text = q.replace('{g}', state.grade);
    return `<button class="qchip" data-action="add-question" data-value="${esc(text)}">${icon('plus')}${esc(text)}</button>`;
  }).join('');

  return `
    <div class="scrim" data-action="close"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(localized(item, 'title'))}">
      <div class="cover ${colorClass(item)}">
        <span class="big">${emoji(categoryEmoji(item), 'emo big-emo')}</span>
        <span class="grab"></span>
        <button class="x" data-action="close" aria-label="${t('close')}">${icon('close')}</button>
        <div class="bar">${typeBadge(item)}${matchBadge(percent)}</div>
      </div>
      <div class="in">
        <section>
          <h2>${esc(localized(item, 'title'))}</h2>
          <p class="where">${plate(item.city, 'sm')}<span>${esc(cityName(item.city))} · ${esc(item.org)}${item.address ? `, ${esc(item.address)}` : ''}</span></p>
          ${badges(item)}
        </section>

        <section>
          ${facts(item)}
          ${phone || wa ? `<p class="phone">${icon('phone')}${esc(formatPhone(phone || wa))}</p>` : ''}
        </section>

        <section>
          <h3>${t('about')}</h3>
          <p class="desc">${esc(localized(item, 'desc'))}</p>
        </section>

        ${reasons.length ? `
          <section>
            <h3>${t('why')}</h3>
            <ul class="why">${reasons.map((r) => `<li>${icon('check')}<span>${esc(r)}</span></li>`).join('')}</ul>
          </section>` : ''}

        <section>
          <h3>${t('howToJoin')}</h3>
          <ol class="join">${joinSteps}</ol>
        </section>

        <section>
          <h3>${t('questionsTitle')}</h3>
          <div class="qchips">${questions}</div>
          ${canWrite ? `<p class="hint2">${t('questionsHint')}</p>` : ''}
        </section>

        ${canWrite ? `
          <section>
            <h3>${t('message')}</h3>
            <textarea class="msg" id="message" aria-label="${t('message')}">${esc(messageFor(item))}</textarea>
            <p class="hint2">${t('messageHint')}</p>
          </section>` : ''}

        <section>
          ${links(item)}
          ${item.src ? `<p class="src">${t('source')}: <a href="${esc(item.src)}" target="_blank" rel="noopener">${esc(hostOf(item.src))}</a></p>` : ''}
        </section>
      </div>
      ${actionBar(item)}
    </div>`;
}
