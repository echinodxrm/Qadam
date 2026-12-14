const KEY = 'qadam:metrics';
const EVENTS = { quiz_complete: 'quiz', contact_click: 'contact', step_done: 'done' };

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? { sessions: [] };
  } catch {
    return { sessions: [] };
  }
}

const data = load();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
  }
}

const newSession = () => ({ quiz: false, contact: false, done: false, day: new Date().toISOString().slice(0, 10) });

function currentSession() {
  if (!data.sessions.length) data.sessions.push(newSession());
  return data.sessions[data.sessions.length - 1];
}

export function track(event) {
  const field = EVENTS[event];
  if (!field) return;
  currentSession()[field] = true;
  persist();
}

export function startNextParticipant() {
  if (data.sessions.length && !currentSession().quiz) data.sessions.pop();
  data.sessions.push(newSession());
  persist();
}

export function summary() {
  const finished = data.sessions.filter((s) => s.quiz);
  const acted = finished.filter((s) => s.contact || s.done);
  return {
    quiz: finished.length,
    contact: finished.filter((s) => s.contact).length,
    done: finished.filter((s) => s.done).length,
    conversion: finished.length ? Math.round((acted.length / finished.length) * 100) : 0,
  };
}

export function report() {
  const { quiz, contact, done, conversion } = summary();
  const rows = data.sessions
    .filter((s) => s.quiz)
    .map((s, i) => `${i + 1}. ${s.day}: анкета да, написал/позвонил ${s.contact ? 'да' : 'нет'}, сходил ${s.done ? 'да' : 'нет'}`);
  return [
    'Qadam — счётчик для тестов',
    `Прошли 5 вопросов: ${quiz}`,
    `Написали или позвонили: ${contact}`,
    `Отметили «Сходил(а)»: ${done}`,
    `Конверсия в действие: ${conversion}%`,
    '',
    ...rows,
  ].join('\n');
}
