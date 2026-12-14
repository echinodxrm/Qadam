import { t, label, isKazakh, INTERESTS } from './i18n.js';
import { findCity } from './catalog.js';

export const WEIGHTS = { interests: 40, grade: 20, time: 15, goal: 15, plan: 10 };

const GOAL_TYPES = {
  try: ['club', 'event'],
  skill: ['club', 'practice'],
  practice: ['college', 'practice', 'job'],
  mentor: ['mentor', 'event', 'college'],
};

const PLAN_FIT = {
  stay: { college: 1, practice: 1, job: 1, club: 0.8, mentor: 0.8, event: 0.6 },
  back: { mentor: 1, practice: 0.8, event: 0.8, college: 0.6, club: 0.6, job: 0.6 },
  leave: { event: 1, mentor: 1, club: 0.6, practice: 0.5, college: 0.3, job: 0.3 },
  unsure: { practice: 1, event: 1, mentor: 1, college: 0.8, club: 0.8, job: 0.6 },
};

const MAX_WITH_WRONG_GRADE = 25;

function interestScore(item, user) {
  const shared = item.tags.filter((tag) => user.interests.includes(tag));
  const needed = Math.min(2, Math.max(1, user.interests.length));
  return { shared, value: Math.min(1, shared.length / needed) };
}

function timeScore(item, user) {
  if (user.time === 'any' || item.when === 'any') return 1;
  if (!item.when) return 0.5;
  return item.when === user.time ? 1 : 0;
}

function cityForm(cityId) {
  const city = findCity(cityId);
  return isKazakh() ? city.kk : city.from_ru;
}

export function scoreItem(item, user) {
  const interests = interestScore(item, user);
  const [minGrade, maxGrade] = item.grades;
  const gradeFits = user.grade >= minGrade && user.grade <= maxGrade;
  const time = timeScore(item, user);
  const goalFits = GOAL_TYPES[user.goal]?.includes(item.type) ?? false;
  const plan = PLAN_FIT[user.plan]?.[item.type] ?? 0.6;

  let percent = WEIGHTS.interests * interests.value
    + WEIGHTS.grade * (gradeFits ? 1 : 0)
    + WEIGHTS.time * time
    + WEIGHTS.goal * (goalFits ? 1 : 0)
    + WEIGHTS.plan * plan;
  if (!gradeFits) percent = Math.min(percent, MAX_WITH_WRONG_GRADE);
  percent = Math.min(99, Math.round(percent));

  const reasons = [];
  if (interests.shared.length) {
    const names = interests.shared.map((tag) => label(INTERESTS[tag])).join(', ');
    reasons.push(t(interests.shared.length > 1 ? 'reasons.interestsMany' : 'reasons.interestsOne', { x: names }));
  }
  if (gradeFits) reasons.push(t('reasons.grade', { g: user.grade }));
  if (time === 1 && user.time !== 'any' && item.when) reasons.push(t(`reasons.time.${user.time}`));
  if (plan >= 0.8) reasons.push(t(`reasons.plan.${user.plan}`, { c: cityForm(item.city) }));
  if (goalFits) reasons.push(t(`reasons.goal.${user.goal}`));

  return { item, percent, reasons: reasons.slice(0, 4) };
}

const contactRank = (item) => (item.verified ? 4 : 0) + (item.contact.wa ? 2 : 0) + (item.contact.phone ? 1 : 0);

export function rankItems(items, user) {
  return items
    .map((item) => scoreItem(item, user))
    .sort((a, b) => b.percent - a.percent || contactRank(b.item) - contactRank(a.item));
}
