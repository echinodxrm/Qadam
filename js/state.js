const STATE_KEY = 'qadam:state';
const STEPS_KEY = 'qadam:steps';

const defaults = () => ({
  lang: 'ru',
  city: '',
  grade: 0,
  interests: [],
  time: '',
  goal: '',
  plan: '',
  quizStep: 0,
  onboarded: false,
  editing: false,
  tab: 'home',
  category: null,
  search: '',
  recentSearches: [],
  searchCategory: 'all',
  filters: {},
  stepsTab: 'prog',
});

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export const state = { ...defaults(), ...read(STATE_KEY, {}) };
export const steps = read(STEPS_KEY, []);

export const ui = {
  openItem: null,
  heroAnimated: false,
  cityQuery: '',
  confirmReset: false,
  searchScope: 'city',
  showCities: false,
};

export function save() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    localStorage.setItem(STEPS_KEY, JSON.stringify(steps));
  } catch {
  }
}

export function resetAll() {
  const lang = state.lang;
  Object.assign(state, defaults(), { lang });
  steps.length = 0;
  save();
}

export function rememberSearch(query) {
  const value = query.trim();
  if (value.length < 3) return;
  const list = state.recentSearches.filter((q) => q.toLowerCase() !== value.toLowerCase());
  state.recentSearches = [value, ...list].slice(0, 6);
}

export const hasAllAnswers = () =>
  state.grade && state.interests.length && state.time && state.goal && state.plan;

const STATUS_ORDER = ['saved', 'sent', 'replied', 'done'];

export const findStep = (id) => steps.find((s) => s.id === id);

export function advanceStep(id, status) {
  const step = findStep(id);
  if (!step) {
    steps.push({ id, status, createdAt: Date.now() });
  } else if (STATUS_ORDER.indexOf(status) > STATUS_ORDER.indexOf(step.status)) {
    step.status = status;
  }
}

export function setStepStatus(id, status) {
  const step = findStep(id);
  if (step) step.status = status;
}

export function removeStep(id) {
  const index = steps.findIndex((s) => s.id === id);
  if (index > -1) steps.splice(index, 1);
}
