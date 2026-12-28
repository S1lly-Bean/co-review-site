// 夜间模式 / 深色模式切换与持久化（支持跟随系统偏好 + 手动覆盖）
const THEME_KEY = 'co_theme';

function getPreferredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {}
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = isDark ? '#0f172a' : '#ffffff';
  const btn = document.getElementById('themeToggle');
  if (btn) {
    btn.setAttribute('aria-pressed', String(isDark));
    btn.title = isDark ? '切换为浅色模式' : '切换为夜间模式';
    const lbl = btn.querySelector('.theme-label');
    if (lbl) lbl.textContent = isDark ? '浅色' : '夜间';
  }
}

export function initThemeToggle() {
  applyTheme(getPreferredTheme());
  const btn = document.getElementById('themeToggle');
  if (btn) {
    btn.onclick = () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, next); } catch {}
      applyTheme(next);
    };
  }
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', e => {
    try { if (localStorage.getItem(THEME_KEY)) return; } catch {}
    applyTheme(e.matches ? 'dark' : 'light');
  });
}
