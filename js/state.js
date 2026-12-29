// 统一学习状态管理（兼容旧版 localStorage、云端账号同步、离线同步码与 JSON 导入导出）
import { authState, syncProgressToServer } from './auth.js';

const STATE_KEY = 'co_review_state_v2';
const LEGACY_MASTERY = 'co_review_mastery_v1';
const LEGACY_QUIZ = 'co_review_quiz_v1';

export function emptyState() {
  return {
    mastery: [],
    log: {},          // { [qid]: { pass: boolean, answer: string|number, t: number } }
    stars: {},        // { [qid]: true }
    notes: {},        // { [key]: string }
    doneChapters: {}, // { ch1: true, ... }
    lastChapter: 'ch1',
    recentQid: '',
    lastFilter: null,
    quizAnswers: {},
    wrongIds: [],
    formulaStars: {},
    formulaWeak: {},
    wrongMeta: {},    // { [qid]: { firstAnswer, wrongCount, cause } }
    recallPassed: {}, // { [lessonId]: true }
    readPrefs: { size: 15.5, lh: 1.82 },
    updatedAt: 0
  };
}

export function normalizeState(raw = {}) {
  const s = emptyState();
  if (!raw || typeof raw !== 'object') return s;
  if (Array.isArray(raw.mastery)) s.mastery = [...new Set(raw.mastery.filter(x => typeof x === 'string'))];
  if (raw.log && typeof raw.log === 'object') s.log = { ...raw.log };
  if (raw.stars && typeof raw.stars === 'object') s.stars = { ...raw.stars };
  if (raw.notes && typeof raw.notes === 'object') s.notes = { ...raw.notes };
  if (raw.doneChapters && typeof raw.doneChapters === 'object') s.doneChapters = { ...raw.doneChapters };
  if (typeof raw.lastChapter === 'string') s.lastChapter = raw.lastChapter;
  if (typeof raw.recentQid === 'string') s.recentQid = raw.recentQid;
  if (raw.lastFilter && typeof raw.lastFilter === 'object') s.lastFilter = { ...raw.lastFilter };
  if (raw.quizAnswers && typeof raw.quizAnswers === 'object') s.quizAnswers = { ...raw.quizAnswers };
  if (Array.isArray(raw.wrongIds)) s.wrongIds = [...new Set(raw.wrongIds.filter(x => typeof x === 'string'))];
  if (raw.formulaStars && typeof raw.formulaStars === 'object') s.formulaStars = { ...raw.formulaStars };
  if (raw.formulaWeak && typeof raw.formulaWeak === 'object') s.formulaWeak = { ...raw.formulaWeak };
  if (raw.wrongMeta && typeof raw.wrongMeta === 'object') s.wrongMeta = { ...raw.wrongMeta };
  if (raw.recallPassed && typeof raw.recallPassed === 'object') s.recallPassed = { ...raw.recallPassed };
  if (raw.readPrefs && typeof raw.readPrefs === 'object') {
    s.readPrefs = {
      size: Number(raw.readPrefs.size) || 15.5,
      lh: Number(raw.readPrefs.lh) || 1.82
    };
  }
  // 兼容旧版 wrongIds -> log
  for (const wid of s.wrongIds) {
    if (!s.log[wid]) s.log[wid] = { pass: false, answer: '', t: 1 };
  }
  // Retain old attempts and notes, but don't count superseded questions as mastered.
  const revised = ['p19a-9','p19b-10','p21b-6','q3','pb-21-7','pb-21b-6','pb-15-cache']
  for(const id of revised){
    const old=s.log[id]
    if(old && !old.revision){
      s.log[id]={...old,previousPass:old.pass,pass:false,needsReview:true,revision:2}
    }
  }
  s.wrongIds=Object.keys(s.log).filter(id=>s.log[id]?.pass===false)
  s.updatedAt = Number(raw.updatedAt || 0);
  return s;
}

export function recordAttempt(qid, { pass, answer }) {
  const meta = state.wrongMeta[qid] || { firstAnswer: undefined, wrongCount: 0, cause: '' };
  if (meta.firstAnswer === undefined && answer !== undefined && answer !== '') {
    meta.firstAnswer = answer;
  }
  if (!pass) meta.wrongCount = (meta.wrongCount || 0) + 1;
  state.wrongMeta[qid] = meta;
  state.log[qid] = { answer, pass: !!pass, revision: 2, t: Date.now() };
  if (typeof answer === 'number') state.quizAnswers[qid] = answer;
  saveState();
}

export function getMasteryLevel(q) {
  const rec = state.log[q.id];
  if (q.unit != null) {
    if (state.recallPassed[q.id] && rec?.pass) return 4;
    if (rec?.pass) return 3;
    if (rec) return 2;
    return 0;
  }
  if (rec?.pass) return 3;
  if (rec) return 2;
  return 0;
}

export let state = emptyState();

export function loadLocalState() {
  try {
    const v2 = localStorage.getItem(STATE_KEY);
    if (v2) {
      state = normalizeState(JSON.parse(v2));
      return state;
    }
    const oldM = JSON.parse(localStorage.getItem(LEGACY_MASTERY) || '[]');
    const oldQ = JSON.parse(localStorage.getItem(LEGACY_QUIZ) || '{}');
    state = normalizeState({
      mastery: oldM,
      quizAnswers: oldQ.quizAnswers || {},
      wrongIds: oldQ.wrongIds || []
    });
  } catch {
    state = emptyState();
  }
  return state;
}

export function applyServerState(data) {
  state = mergeStates(loadLocalState(), normalizeState(data));
  persistLocalOnly();
  return state;
}

export function mergeStates(a, b) {
  const m = normalizeState(a);
  const inc = normalizeState(b);
  m.mastery = [...new Set([...m.mastery, ...inc.mastery])];
  for (const [k, v] of Object.entries(inc.log)) {
    if (!m.log[k] || (v.t || 0) >= (m.log[k].t || 0)) m.log[k] = v;
  }
  for (const [k, v] of Object.entries(inc.stars)) if (v) m.stars[k] = true;
  for (const [k, v] of Object.entries(inc.notes)) if (v && (!m.notes[k] || v.length > m.notes[k].length)) m.notes[k] = v;
  for (const [k, v] of Object.entries(inc.doneChapters)) if (v) m.doneChapters[k] = true;
  for (const [k, v] of Object.entries(inc.formulaStars || {})) if (v) m.formulaStars[k] = true;
  for (const [k, v] of Object.entries(inc.formulaWeak || {})) if (v) m.formulaWeak[k] = true;
  for (const [k, v] of Object.entries(inc.recallPassed || {})) if (v) m.recallPassed[k] = true;
  for (const [k, v] of Object.entries(inc.wrongMeta || {})) {
    if (!v) continue;
    const prev = m.wrongMeta[k] || {};
    m.wrongMeta[k] = {
      firstAnswer: prev.firstAnswer !== undefined ? prev.firstAnswer : v.firstAnswer,
      wrongCount: Math.max(prev.wrongCount || 0, v.wrongCount || 0),
      cause: v.cause || prev.cause || ''
    };
  }
  m.quizAnswers = { ...m.quizAnswers, ...inc.quizAnswers };
  m.wrongIds = Object.entries(m.log).filter(([, v]) => v && v.pass === false).map(([k]) => k);
  if (inc.recentQid) m.recentQid = inc.recentQid;
  if (inc.lastChapter) m.lastChapter = inc.lastChapter;
  m.updatedAt = Math.max(m.updatedAt, inc.updatedAt, Date.now());
  return m;
}

function persistLocalOnly() {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch {}
}

let syncTimer = null;
export function saveState() {
  state.updatedAt = Date.now();
  state.wrongIds = Object.entries(state.log).filter(([, v]) => v && v.pass === false).map(([k]) => k);
  persistLocalOnly();
  updateSyncIndicator();
  if (authState.user) {
    setSyncDot('saving');
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
      await syncProgressToServer(state);
      updateSyncIndicator();
    }, 350);
  }
}

export function setSyncDot(mode) {
  const dot = document.getElementById('syncDot');
  if (!dot) return;
  dot.className = 'sync-dot' + (mode === 'ok' ? ' ok' : mode === 'saving' ? ' saving' : '');
}

export function updateSyncIndicator() {
  const lbl = document.getElementById('syncBtnLabel');
  if (authState.user) {
    setSyncDot(authState.syncStatus === 'synced' ? 'ok' : '');
    if (lbl) lbl.textContent = authState.user.username;
  } else {
    setSyncDot('');
    if (lbl) lbl.textContent = '记录同步';
  }
}

export function encodeSyncCode(s = state) {
  const json = JSON.stringify(s);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return 'CO1:' + btoa(bin);
}

export function decodeSyncCode(code) {
  const raw = String(code || '').trim().replace(/^CO1:/, '');
  const bin = atob(raw);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return normalizeState(JSON.parse(new TextDecoder().decode(bytes)));
}

loadLocalState();
