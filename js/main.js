import {
  state, ui, save, resetAll, hasAllAnswers,
  findStep, advanceStep, setStepStatus, removeStep, rememberSearch,
} from './state.js';
import { t } from './i18n.js';
import { findItem, localized, cityName } from './catalog.js';
import { icon, emoji } from './icons.js';
import { track, startNextParticipant, report } from './metrics.js';
import { esc, formatPhone, whatsappLink } from './utils.js';
import { startScreen, cityList } from './views/start.js';
import { quizScreen, QUESTION_COUNT } from './views/quiz.js';
import { homeScreen } from './views/home.js';
import { categoryScreen } from './views/category.js';
import { searchScreen, searchResults } from './views/search.js';
import { stepsScreen, celebration } from './views/steps.js';
import { profileScreen } from './views/profile.js';
import { sheetView } from './views/sheet.js';
import { withNavigation } from './views/layout.js';

const app = document.getElementById('app');
const layer = document.getElementById('layer');
const toastBox = document.getElementById('toast');
const fx = document.getElementById('fx');

const TAB_SCREENS = {
  home: homeScreen,
  search: searchScreen,
  steps: stepsScreen,
  profile: profileScreen,
};

function currentScreen() {
  if (!state.onboarded) return state.quizStep === 0 ? startScreen() : quizScreen();
  if (state.category) return withNavigation(categoryScreen());
  return withNavigation((TAB_SCREENS[state.tab] ?? homeScreen)());
}

function render({ scrollTop = false } = {}) {
  const scrollY = window.scrollY;
  document.documentElement.lang = state.lang;

  app.innerHTML = currentScreen();
  layer.innerHTML = ui.openItem ? sheetView() : '';
  document.body.style.overflow = ui.openItem ? 'hidden' : '';

  fitHeroTitle();
  window.scrollTo(0, scrollTop ? 0 : scrollY);
  save();
}

const goTo = () => render({ scrollTop: true });

function fitHeroTitle() {
  const title = document.getElementById('hero-title');
  if (!title) return;
  let size = window.innerWidth >= 960 ? 110 : 64;
  title.style.fontSize = `${size}px`;
  while (title.scrollWidth > title.clientWidth && size > 22) {
    size -= 2;
    title.style.fontSize = `${size}px`;
  }
}

let celebrateTimer;
function celebrate() {
  fx.innerHTML = celebration();
  clearTimeout(celebrateTimer);
  celebrateTimer = setTimeout(() => { fx.innerHTML = ''; }, 2400);
}

function markStep(id, status) {
  const wasDone = findStep(id)?.status === 'done';
  setStepStatus(id, status);
  render();
  if (status === 'done' && !wasDone) {
    track('step_done');
    celebrate();
  }
}

let toastTimer;
function toast(text) {
  toastBox.innerHTML = `<div class="toast" role="status">${icon('check')}${esc(text)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastBox.innerHTML = ''; }, 2200);
}

function notify([title, text]) {
  toastBox.innerHTML = `<div class="toast big" role="status">${emoji('rocket')}<span><b>${esc(title)}</b>${esc(text)}</span></div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastBox.innerHTML = ''; }, 4500);
}

function pushHistory() {
  history.pushState({ overlay: true }, '');
}

function goBack() {
  if (history.state?.overlay) {
    history.back();
    return;
  }
  closeTopLayer();
}

function closeTopLayer() {
  if (ui.openItem) {
    ui.openItem = null;
    render();
  } else if (state.category) {
    state.category = null;
    goTo();
  }
}

function finishQuiz() {
  state.onboarded = true;
  state.editing = false;
  goTo();
}

const actions = {
  lang(value) {
    state.lang = value;
    render();
  },

  'pick-city'(value) {
    state.city = value;
    state.tab = 'home';
    state.category = null;
    ui.heroAnimated = false;
    if (hasAllAnswers()) {
      state.onboarded = true;
    } else {
      state.quizStep = 1;
    }
    goTo();
  },

  'change-city'() {
    state.onboarded = false;
    state.quizStep = 0;
    state.category = null;
    ui.cityQuery = '';
    goTo();
  },

  answer(value, el) {
    const field = el.dataset.field;
    state[field] = field === 'grade' ? Number(value) : value;
    render();
  },

  'toggle-interest'(value) {
    const list = state.interests;
    if (list.includes(value)) list.splice(list.indexOf(value), 1);
    else if (list.length < 4) list.push(value);
    render();
  },

  'quiz-next'() {
    if (state.editing) {
      state.tab = 'profile';
      finishQuiz();
    } else if (state.quizStep < QUESTION_COUNT) {
      state.quizStep += 1;
      goTo();
    } else {
      state.tab = 'home';
      ui.heroAnimated = false;
      track('quiz_complete');
      finishQuiz();
    }
  },

  'quiz-back'() {
    if (state.editing) {
      state.tab = 'profile';
      finishQuiz();
      return;
    }
    state.quizStep = Math.max(0, state.quizStep - 1);
    goTo();
  },

  'edit-answer'(value) {
    state.quizStep = Number(value);
    state.editing = true;
    state.onboarded = false;
    goTo();
  },

  tab(value) {
    state.tab = value;
    state.category = null;
    ui.confirmReset = false;
    goTo();
  },

  'open-category'(value) {
    state.category = value;
    pushHistory();
    goTo();
  },

  'show-free'() {
    state.tab = 'search';
    ui.searchScope = 'city';
    state.searchCategory = 'all';
    state.filters = { free: true };
    goTo();
  },

  back: goBack,
  close: goBack,

  open(value) {
    if (state.tab === 'search' && !state.category) rememberSearch(state.search);
    ui.openItem = value;
    pushHistory();
    render();
    document.querySelector('.sheet .x')?.focus();
  },

  save(value) {
    const step = findStep(value);
    if (step?.status === 'saved') {
      removeStep(value);
      toast(t('removed'));
    } else if (!step) {
      advanceStep(value, 'saved');
      toast(t('addedSaved'));
    }
    render();
  },

  contact(value, el) {
    const textarea = document.getElementById('message');
    if (el.dataset.wa && textarea) el.href = whatsappLink(el.dataset.wa, textarea.value);
    advanceStep(value, 'sent');
    track('contact_click');
    setTimeout(() => {
      render();
      notify(t('stepStarted'));
    }, 60);
    return true;
  },

  'add-question'(value, el) {
    const textarea = document.getElementById('message');
    if (!textarea || textarea.value.includes(value)) return;
    textarea.value = `${textarea.value.trim()} ${value}`;
    el.classList.add('used');
  },

  share(value) {
    const item = findItem(value);
    const phone = item.contact.phone || item.contact.wa;
    const lines = [
      localized(item, 'title'),
      [item.org, item.address, cityName(item.city)].filter(Boolean).join(', '),
      phone ? formatPhone(phone) : '',
    ].filter(Boolean);
    navigator.clipboard?.writeText(lines.join('\n')).then(() => toast(t('copied')), () => {});
  },

  'search-category'(value) {
    state.searchCategory = value;
    render();
  },

  'toggle-filter'(value) {
    state.filters[value] = !state.filters[value];
    render();
  },

  'reset-filters'() {
    state.searchCategory = 'all';
    state.filters = {};
    state.search = '';
    render();
  },

  'steps-tab'(value) {
    state.stepsTab = value;
    render();
  },

  'toggle-done'(value) {
    markStep(value, findStep(value).status === 'done' ? 'sent' : 'done');
  },

  'set-status'(value, el) {
    markStep(value, el.dataset.status);
  },

  'dismiss-celebrate'() {
    fx.innerHTML = '';
  },

  'toggle-cities'() {
    ui.showCities = true;
    render();
    document.getElementById('city-search')?.focus();
  },

  'set-scope'(value) {
    ui.searchScope = value;
    state.searchCategory = 'all';
    render();
  },

  'use-query'(value) {
    state.search = value;
    rememberSearch(value);
    render();
  },

  'clear-search'() {
    state.search = '';
    render();
    document.getElementById('search')?.focus();
  },

  'clear-recent'() {
    state.recentSearches = [];
    render();
  },

  'next-participant'() {
    startNextParticipant();
    resetAll();
    toast(t('test.started'));
    goTo();
  },

  'copy-report'() {
    navigator.clipboard?.writeText(report()).then(() => toast(t('test.copied')), () => {});
  },

  reset() {
    if (!ui.confirmReset) {
      ui.confirmReset = true;
      render();
      return;
    }
    ui.confirmReset = false;
    resetAll();
    goTo();
  },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (!handler) return;

  const keepDefault = handler(el.dataset.value, el);
  if (!keepDefault && el.tagName !== 'A') event.preventDefault();
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'search') {
    state.search = event.target.value;
    document.getElementById('results').innerHTML = searchResults();
    save();
  }
  if (event.target.id === 'city-search') {
    ui.cityQuery = event.target.value;
    document.getElementById('city-list').innerHTML = cityList();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && (ui.openItem || state.category)) goBack();
  if (event.key === 'Enter' && event.target.id === 'search') {
    rememberSearch(state.search);
    save();
    event.target.blur();
  }
});

window.addEventListener('popstate', closeTopLayer);
window.addEventListener('resize', fitHeroTitle);
document.fonts?.ready.then(fitHeroTitle);

function stylesReady() {
  const css = document.getElementById('app-css');
  if (css) css.rel = 'stylesheet';
  return new Promise((resolve) => {
    const check = () => (getComputedStyle(document.documentElement).getPropertyValue('--pri')
      ? resolve()
      : requestAnimationFrame(check));
    check();
    setTimeout(resolve, 4000);
  });
}

stylesReady().then(() => render());

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
