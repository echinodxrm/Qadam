import { state } from '../state.js';
import { t, label, INTERESTS, INTEREST_ORDER, ANSWER_EMOJI, QUESTION_EMOJI } from '../i18n.js';
import { icon, emoji } from '../icons.js';

const QUESTIONS = ['grade', 'interests', 'time', 'goal', 'plan'];
export const QUESTION_COUNT = QUESTIONS.length;

const gradeOptions = () => [7, 8, 9, 10, 11, 12].map((g) => {
  const selected = state.grade === g;
  return `
    <button class="choice grade ${selected ? 'sel' : ''}" data-action="answer" data-field="grade" data-value="${g}" aria-pressed="${selected}">
      <b>${g}</b><span>${t('gradeWord')}</span>
    </button>`;
}).join('');

const interestOptions = () => INTEREST_ORDER.map((key) => {
  const [, , emojiName, color] = INTERESTS[key];
  const selected = state.interests.includes(key);
  return `
    <button class="choice int c-${color} ${selected ? 'sel' : ''}" data-action="toggle-interest" data-value="${key}" aria-pressed="${selected}">
      <span class="ic">${emoji(emojiName)}</span><span>${label(INTERESTS[key])}</span>
      <i class="tick">${icon('check')}</i>
    </button>`;
}).join('');

const listOptions = (field) => Object.entries(t(field)).map(([key, [title, hint]]) => {
  const selected = state[field] === key;
  return `
    <button class="choice opt ${selected ? 'sel' : ''}" data-action="answer" data-field="${field}" data-value="${key}" aria-pressed="${selected}">
      <span class="ic">${emoji(ANSWER_EMOJI[field][key])}</span>
      <span class="opt-text"><b>${title}</b><span>${hint}</span></span>
      <i class="tick">${icon('check')}</i>
    </button>`;
}).join('');

export function quizScreen() {
  const step = state.quizStep;
  const field = QUESTIONS[step - 1];
  const [title, subtitle] = t(`quiz.${field}`);

  let body;
  if (field === 'grade') body = `<div class="grades">${gradeOptions()}</div>`;
  else if (field === 'interests') body = `<div class="ints">${interestOptions()}</div><p class="count">${t('picked', { n: state.interests.length })}</p>`;
  else body = `<div class="opts">${listOptions(field)}</div>`;

  const answered = field === 'interests' ? state.interests.length > 0 : Boolean(state[field]);
  const buttonText = state.editing ? t('save') : step === QUESTION_COUNT ? t('showResults') : t('next');
  const progress = (step / QUESTION_COUNT) * 100;

  return `
    <div class="wrap">
      <div class="quiz">
        <div class="qhead">
          <button class="iconbtn" data-action="quiz-back" aria-label="${t('back')}">${icon('back')}</button>
          <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${QUESTION_COUNT}" aria-valuenow="${step}">
            <i style="width:${progress}%"></i>
          </div>
          <span class="qcount">${step}/${QUESTION_COUNT}</span>
        </div>
        <div class="qtitle">
          <span class="q-emo">${emoji(QUESTION_EMOJI[field])}</span>
          <div>
            <h1 class="disp q">${title}</h1>
            <p class="qsub">${subtitle}</p>
          </div>
        </div>
        ${body}
      </div>
    </div>
    <div class="dock"><div>
      <button class="btn" data-action="quiz-next" ${answered ? '' : 'disabled'}>${buttonText}</button>
    </div></div>`;
}
