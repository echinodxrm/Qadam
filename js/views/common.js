import { state, findStep } from '../state.js';
import { t, isKazakh, CATEGORIES } from '../i18n.js';
import { findCity, cityName, localized } from '../catalog.js';
import { icon, emoji, logoMark } from '../icons.js';
import { esc, whatsappLink, isMobile } from '../utils.js';

export const user = () => ({
  grade: state.grade,
  interests: state.interests,
  time: state.time,
  goal: state.goal,
  plan: state.plan,
});

const TITLE_EMOJI = [
  [/робот/i, 'robot'],
  [/программ|компьютер|IT-|IT |веб|кибер|цифров|информати/i, 'laptop'],
  [/журнал|медиа|блог|видео|фото|кино/i, 'megaphone'],
  [/медицин|медколледж|фармац|сестрин/i, 'stethoscope'],
  [/лётчик|летчик|авиа/i, 'airplane'],
  [/косм|ракет|астроном/i, 'rocket'],
  [/музык|вокал|гитар|домбр|оркестр|хор|искусств|хореограф|танц/i, 'guitar'],
  [/рисов|художеств|изобраз|дизайн|декоратив|ремесл|рукодел|творч/i, 'palette'],
  [/футбол/i, 'soccer'],
  [/баскетбол|волейбол/i, 'basketball'],
  [/шахмат|тогыз/i, 'bulb'],
  [/плаван|бокс|борьб|дзюдо|самбо|тхэквондо|спорт|олимпийск|ДЮСШ|секци|хоккей|коньк/i, 'medal'],
  [/эколог|юннат|натурал|аграр|сельск|агро|лесн/i, 'seedling'],
  [/турист|туризм|краевед|поход/i, 'camping'],
  [/олимпиад|конкурс/i, 'trophy'],
  [/биолог/i, 'microscope'],
  [/физик|хими|наук|научн|исследов/i, 'testtube'],
  [/язык|англ/i, 'speech'],
  [/бизнес|экономик|финанс|бухгалт|предприним|професси/i, 'briefcase'],
  [/педагог|гуманитар|вожат/i, 'books'],
  [/нефт|газ|энерг|горн|металл|машин|техни|строит|транспорт|сварщ|электр/i, 'gear'],
  [/колледж|училищ|университет/i, 'gradcap'],
  [/дворц|дворец|кружки|центр/i, 'school'],
];

export const categoryOf = (item) => (CATEGORIES[item.cat] ? item.cat : 'tech');
export function categoryEmoji(item) {
  const rule = TITLE_EMOJI.find(([pattern]) => pattern.test(item.title_ru));
  return rule ? rule[1] : CATEGORIES[categoryOf(item)][2];
}
export const categoryIcon = (item) => CATEGORIES[categoryOf(item)][3];
export const colorClass = (item) => `c-${categoryOf(item)}`;

export function kindOf(item) {
  if (item.type === 'college') return 'college';
  if (item.type === 'event') return 'event';
  if (item.cat === 'sport') return 'sport';
  return 'club';
}

const quoted = (text) => (text.includes('«') ? text : `«${text}»`);

export function messageFor(item) {
  const city = findCity(item.city);
  return t(`messageText.${kindOf(item)}`, {
    g: state.grade,
    c: isKazakh() ? city.kk : city.from_ru,
    t: quoted(localized(item, 'title')),
  });
}

export const whatsappNumber = (item) => item.contact.wa || (isMobile(item.contact.phone) ? item.contact.phone : '');

export function verifiedText(item) {
  if (!item.verified) return '';
  const [year, month] = item.verified.split('-').map(Number);
  return t('verified', { d: `${t('months')[month - 1]} ${year}` });
}

export function hoursText(item) {
  const days = t('days');
  if (item.hours?.length) {
    return item.hours.map(([first, last, from, to]) => {
      const range = first === last ? days[first - 1] : `${days[first - 1]}–${days[last - 1]}`;
      return `${range} ${from}–${to}`;
    }).join(', ');
  }
  return item.when ? t(`timeShort.${item.when}`) : '';
}

export function priceText(item) {
  if (item.free === true) return t('free');
  if (item.price) return t('pricePerMonth', { n: item.price.toLocaleString('ru-RU') });
  if (item.free === false) return t('paid');
  return '';
}

export function plate(cityId = state.city, size = '') {
  const code = findCity(cityId)?.plate ?? '';
  return `<span class="plate ${size}" aria-label="Регион ${code}"><i></i><b>${code}</b></span>`;
}

export function cityPhoto(cityId = state.city, className = 'photo') {
  const photo = findCity(cityId)?.photo;
  return photo ? `<img class="${className}" src="${photo.src}" alt="" loading="lazy" decoding="async">` : '';
}

export function photoCredit(cityId = state.city) {
  const photo = findCity(cityId)?.photo;
  if (!photo) return '';
  const text = t('photoBy', { a: esc(photo.artist), l: esc(photo.license) });
  return `<a class="credit" href="${esc(photo.page)}" target="_blank" rel="noopener">${text}</a>`;
}

export const logo = () => `<div class="logo">${logoMark()}qadam</div>`;

export const langSwitch = () => `
  <div class="seg-lang" role="group" aria-label="Язык">
    <button data-action="lang" data-value="ru" aria-pressed="${state.lang === 'ru'}">RU</button>
    <button data-action="lang" data-value="kk" aria-pressed="${state.lang === 'kk'}">ҚАЗ</button>
  </div>`;

export function topbar() {
  const right = state.onboarded
    ? `<button class="citychip" data-action="change-city">${plate(state.city, 'sm')}<span>${esc(cityName())}</span></button>`
    : langSwitch();
  return `<header class="top">${logo()}<div class="grow"></div>${right}</header>`;
}

export const matchBadge = (percent) =>
  `<span class="match">${percent}%<small>${t('match')}</small></span>`;

export const typeBadge = (item) =>
  `<span class="kindw">${icon(categoryIcon(item))}${t(`types.${item.type}`)}</span>`;

export function emptyState(emojiName, title, text, button = '') {
  return `
    <div class="empty">
      <div class="blob">${emoji(emojiName)}</div>
      <h3>${title}</h3>
      <p>${text}</p>
      ${button}
    </div>`;
}

export function highlight(text, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return esc(text);
  const pattern = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return text.split(pattern).map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join('');
}

export function itemRow({ item, percent }, { showPercent = true, query = '', showCity = false } = {}) {
  const step = findStep(item.id);
  let side = '';
  if (step?.status === 'done') side = `<span class="side-r ok">${icon('check')}</span>`;
  else if (step) side = `<span class="side-r fav">${icon('bookmark', 'fill="currentColor"')}</span>`;
  else if (showPercent && percent >= 30) side = `<span class="side-r">${percent}%</span>`;

  const sub = showCity ? `${esc(cityName(item.city))} · ${esc(item.org)}` : esc(item.org);
  return `
    <button class="item ${colorClass(item)}" data-action="open" data-value="${esc(item.id)}">
      <span class="thumb">${emoji(categoryEmoji(item))}</span>
      <span class="txt">
        <span class="t">${highlight(localized(item, 'title'), query)}</span>
        <span class="o">${sub}</span>
      </span>
      ${side}
    </button>`;
}

export function whatsappButton(item, className = 'btn wa', compact = false) {
  const number = whatsappNumber(item);
  return `<a class="${className}" data-action="contact" data-value="${esc(item.id)}" data-wa="${number}"
    href="${esc(whatsappLink(number, messageFor(item)))}" target="_blank" rel="noopener"
    ${compact ? `aria-label="${t('whatsapp')}"` : ''}>${icon('wa')}${compact ? '' : `<span>${t('whatsapp')}</span>`}</a>`;
}

export const callButton = (item, className = 'btn', compact = false) =>
  `<a class="${className}" data-action="contact" data-value="${esc(item.id)}" href="tel:+${item.contact.phone}"
    ${compact ? `aria-label="${t('call')}"` : ''}>${icon('phone')}${compact ? '' : `<span>${t('call')}</span>`}</a>`;

export function mainAction(item) {
  if (item.contact.wa) return whatsappButton(item);
  if (item.contact.phone) return callButton(item);
  return `<button class="btn" data-action="open" data-value="${esc(item.id)}">${t('more')}</button>`;
}

export function saveButton(item) {
  const saved = Boolean(findStep(item.id));
  return `
    <button class="save" data-action="save" data-value="${esc(item.id)}" aria-pressed="${saved}"
      aria-label="${saved ? t('saved') : t('save')}">${icon('bookmark')}</button>`;
}
