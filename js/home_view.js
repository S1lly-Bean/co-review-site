// 章节精讲阅读器（右侧实时高亮目录 + 阅读进度 + 字号/行距调节 + 专注阅读）与考纲总览
import { CHAPTER_META, CHAPTER_BY_ID, getChapterQuestions, countMastered } from './bank.js';
import { state, saveState } from './state.js';
import { chapterHead, scope, sectionLinks } from './learn.js';
import { icon } from './icons.js';

export function renderChapterHTML(chId, page) {
  const meta = CHAPTER_BY_ID[chId];
  const idx = CHAPTER_META.findIndex(c => c.id === chId);
  const prev = idx > 0 ? CHAPTER_META[idx - 1] : null;
  const next = idx + 1 < 5 ? CHAPTER_META[idx + 1] : null;
  const qs = getChapterQuestions(chId);
  const masteredQ = countMastered(qs, state.log);
  const trackable = chId !== 'ch6';
  const focused = document.body.classList.contains('focus-mode');

  return `<div class="read-progress" id="readProgress" style="width:0%"></div>
  <div class="chapter-shell">
    <div class="page" style="margin:0;max-width:none">
      <div class="line" style="margin-bottom:8px">
        <button type="button" class="btn-outline btn-sm" data-nav-tab="0">${icon('arrowLeft', 15)} 学习路线</button>
        <small class="end">第 ${meta.num} 章 / 含选读共 6 章</small>
      </div>
      <div class="line" style="gap:10px">
        <h1>${page.title}</h1>
        <span class="tag ${chId === 'ch6' ? 'tag-gray' : ''}">${meta.badge}</span>
      </div>
      <p class="sub" style="margin:0 0 14px;font-size:14.5px">${page.subtitle}</p>

      <div class="read-toolbar" aria-label="阅读设置">
        <span class="sub" style="display:inline-flex;align-items:center;gap:5px">${icon('type', 15)} 字号</span>
        <button type="button" class="btn-outline btn-sm" data-rsize="14.5">小</button>
        <button type="button" class="btn-outline btn-sm" data-rsize="15.5">标准</button>
        <button type="button" class="btn-outline btn-sm" data-rsize="17.5">大</button>
        <span class="sub" style="margin-left:6px">行距</span>
        <button type="button" class="btn-outline btn-sm" data-rlh="1.65">标准</button>
        <button type="button" class="btn-outline btn-sm" data-rlh="1.95">宽松</button>
        <button type="button" class="btn-outline btn-sm end" id="btnFocusCh">${icon(focused ? 'minimize' : 'maximize', 15)} ${focused ? '退出专注' : '专注阅读'}</button>
      </div>

      ${trackable ? chapterHead(meta.num) : ''}
      <div class="exam-banner"><b>本章考情：</b>${meta.exam}</div>

      <div class="panel line" style="margin-top:14px;justify-content:space-between">
        <div>
          <b>本章配套课件与真题进度</b><br>
          <small>练习已掌握 ${masteredQ} / ${qs.length} 题 · 支持页内查看本章课件</small>
        </div>
        <div class="line" style="gap:8px">
          <button type="button" class="btn-outline btn-sm" data-open-deck="${chId}">${icon('slides', 15)} 本章 PPT 课件</button>
          ${qs.length ? `<button type="button" class="primary btn-sm" data-drill-ch="${chId}">刷本章练习 →</button>` : ''}
        </div>
      </div>

      ${page.sections.map((sec, i) => `<article class="panel study" id="${sec.id}">
        <div class="line" style="justify-content:space-between;gap:10px">
          <h2 style="flex:1;min-width:0">${sec.title}</h2>
          ${trackable ? `<label class="mastery-toggle"><input type="checkbox" data-mastery="${sec.id}" ${state.mastery.includes(sec.id) ? 'checked' : ''}> 已掌握</label>` : ''}
        </div>
        <div class="rule"></div>
        ${sec.html}
        ${sectionLinks(chId, i)}
      </article>`).join('')}

      ${qs.length ? `<section class="panel" style="border-color:var(--primary-border);background:var(--primary-soft)">
        <h2>学完第 ${meta.num} 章，立即刷历年真题</h2>
        <p style="color:var(--ink-2)">选择题即时判分、错题自动进错题本；综合大题与简答题可在草稿区推演后核对完整分步详解。</p>
        <div class="line">
          <button type="button" class="primary btn-sm" data-drill-ch="${chId}">刷本章全部 ${qs.length} 题 →</button>
          <button type="button" class="btn-outline btn-sm" data-drill-ch="${chId}" data-drill-status="未做">只做未练题</button>
          <button type="button" class="btn-outline btn-sm" data-drill-ch="${chId}" data-drill-status="错题">重练本章错题</button>
        </div>
      </section>` : ''}

      <div class="line" style="margin-top:20px">
        <button type="button" class="btn-outline" ${prev ? `data-go-ch="${prev.id}"` : 'disabled'}>← 上一章</button>
        <button type="button" class="end primary" id="btnFinishCh" data-ch="${chId}" data-next="${next ? next.id : ''}">
          ${state.doneChapters[chId] ? '✓ 本章已学完' : '标记学完'}${next ? ' · 下一章 →' : ' · 回首页'}
        </button>
      </div>
    </div>

    <aside class="chapter-toc" aria-label="本章小节目录">
      <h4>本章目录（${page.sections.length} 节）</h4>
      <div id="tocList">
        ${page.sections.map((sec, i) => `<button type="button" class="toc-btn${i === 0 ? ' active' : ''}" data-toc-id="${sec.id}">${sec.title}</button>`).join('')}
      </div>
      <div class="rule" style="margin:10px 0"></div>
      <button type="button" class="link" id="btnBackTop" style="font-size:12.5px">${icon('arrowUp', 14)} 返回顶部</button>
    </aside>
  </div>`;
}

let activeScrollHandler = null;
export function bindChapterReader(container, chId) {
  const applyPrefs = () => {
    const p = state.readPrefs || { size: 15.5, lh: 1.82 };
    document.documentElement.style.setProperty('--read-size', p.size + 'px');
    document.documentElement.style.setProperty('--read-lh', String(p.lh));
    container.querySelectorAll('[data-rsize]').forEach(b => {
      const on = Number(b.dataset.rsize) === p.size;
      b.style.borderColor = on ? 'var(--primary)' : '';
      b.style.color = on ? 'var(--primary)' : '';
    });
    container.querySelectorAll('[data-rlh]').forEach(b => {
      const on = Number(b.dataset.rlh) === p.lh;
      b.style.borderColor = on ? 'var(--primary)' : '';
      b.style.color = on ? 'var(--primary)' : '';
    });
  };
  applyPrefs();

  container.querySelectorAll('[data-rsize]').forEach(btn => {
    btn.onclick = () => {
      state.readPrefs = { ...(state.readPrefs || { lh: 1.82 }), size: Number(btn.dataset.rsize) };
      saveState(); applyPrefs();
    };
  });
  container.querySelectorAll('[data-rlh]').forEach(btn => {
    btn.onclick = () => {
      state.readPrefs = { ...(state.readPrefs || { size: 15.5 }), lh: Number(btn.dataset.rlh) };
      saveState(); applyPrefs();
    };
  });
  container.querySelector('#btnFocusCh')?.addEventListener('click', e => {
    const on = document.body.classList.toggle('focus-mode');
    e.currentTarget.innerHTML = `${icon(on ? 'minimize' : 'maximize', 15)} ${on ? '退出专注' : '专注阅读'}`;
  });
  container.querySelectorAll('[data-toc-id]').forEach(btn => {
    btn.onclick = () => document.getElementById(btn.dataset.tocId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  container.querySelector('#btnBackTop')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  if (activeScrollHandler) window.removeEventListener('scroll', activeScrollHandler);
  const bar = container.querySelector('#readProgress');
  const articles = [...container.querySelectorAll('article[id]')];
  const tocBtns = [...container.querySelectorAll('.toc-btn')];
  activeScrollHandler = () => {
    if (!document.body.contains(container)) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar && h > 0) bar.style.width = Math.min(100, Math.max(0, (window.scrollY / h) * 100)) + '%';
    let curId = articles[0]?.id;
    for (const a of articles) {
      if (a.getBoundingClientRect().top <= 130) curId = a.id;
    }
    tocBtns.forEach(b => b.classList.toggle('active', b.dataset.tocId === curId));
  };
  window.addEventListener('scroll', activeScrollHandler, { passive: true });
}

export function renderStaticDocHTML(page, backLabel = '学习路线') {
  const badgesHtml = (page.badges || []).map(b => `<span class="badge badge-${b.type}">${b.text}</span>`).join('');
  return `<div class="page">
    <div class="line" style="margin-bottom:8px">
      <button type="button" class="btn-outline btn-sm" data-nav-tab="0">${icon('arrowLeft', 15)} ${backLabel}</button>
    </div>
    <h1>${page.title}</h1>
    ${page.id === 'overview' ? scope() : '<button type="button" class="link" data-nav-tab="3">带入数字试算 →</button>'}
    <p class="sub" style="margin:6px 0 12px">${page.subtitle}</p>
    <div class="line" style="gap:8px;margin-bottom:16px">${badgesHtml}</div>
    ${page.sections.map(sec => `<article class="panel study" id="${sec.id}">
      <h2>${sec.title}</h2>
      <div class="rule"></div>
      ${sec.html}
    </article>`).join('')}
  </div>`;
}
