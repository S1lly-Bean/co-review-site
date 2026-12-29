// 主题切换系统：支持 浅色(light) / 夜间(dark) / 跟随系统(system) 三态，并持久化
import { icon } from './icons.js';

const MODE_KEY = 'co_theme_mode';
const LEGACY_KEY = 'co_theme';
const MODES = ['system', 'light', 'dark'];
const META = {
  system: { label: '跟随系统', ico: 'monitor', nextTip: '当前：跟随系统（点击切换为浅色模式）' },
  light:  { label: '浅色',     ico: 'sun',     nextTip: '当前：浅色模式（点击切换为夜间模式）' },
  dark:   { label: '夜间',     ico: 'moon',    nextTip: '当前：夜间模式（点击切换为跟随系统）' }
};

function getSavedMode() {
  try {
    const m = localStorage.getItem(MODE_KEY);
    if (MODES.includes(m)) return m;
    const old = localStorage.getItem(LEGACY_KEY);
    if (old === 'dark' || old === 'light') return old;
  } catch {}
  return 'system';
}

function resolveTheme(mode) {
  if (mode === 'dark' || mode === 'light') return mode;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(mode = getSavedMode()) {
  const actual = resolveTheme(mode);
  const isDark = actual === 'dark';
  document.documentElement.dataset.theme = actual;
  document.documentElement.dataset.themeMode = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = isDark ? '#0e1522' : '#ffffff';

  const btn = document.getElementById('themeToggle');
  if (btn) {
    const info = META[mode] || META.system;
    btn.setAttribute('aria-pressed', String(isDark));
    btn.title = info.nextTip;
    const icoEl = document.getElementById('themeIcon');
    const lblEl = document.getElementById('themeLabel');
    if (icoEl) icoEl.innerHTML = icon(info.ico, 16);
    if (lblEl) lblEl.textContent = info.label;
  }
}

export function initThemeToggle() {
  applyTheme(getSavedMode());
  const btn = document.getElementById('themeToggle');
  if (btn) {
    btn.onclick = () => {
      const cur = getSavedMode();
      const next = MODES[(MODES.indexOf(cur) + 1) % MODES.length];
      try {
        localStorage.setItem(MODE_KEY, next);
        if (next === 'system') localStorage.removeItem(LEGACY_KEY);
        else localStorage.setItem(LEGACY_KEY, next);
      } catch {}
      applyTheme(next);
    };
  }
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (getSavedMode() === 'system') applyTheme('system');
  });
}
