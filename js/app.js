// 主入口：双端导航（顶栏 + 移动端底栏）、视图路由、全局搜索与记录同步
import { overviewData } from './data/overview.js';
import { ch1Data } from './data/ch1.js';
import { ch2Data } from './data/ch2.js';
import { ch3Data } from './data/ch3.js';
import { ch4Data } from './data/ch4.js';
import { ch5Data } from './data/ch5.js';
import { ch6Data } from './data/ch6.js';
import { formulasData } from './data/formulas.js';
import { BANK, CHAPTER_BY_ID } from './bank.js';
import { state, saveState, applyServerState, updateSyncIndicator } from './state.js';
import { fetchSession } from './auth.js';
import { openSyncModal } from './sync_modal.js';
import { openSlideReader, renderSlidesGalleryHTML } from './slides_viewer.js';
import { renderHomeHTML, renderChapterHTML, renderStaticDocHTML, bindHeroPipelineAnim, stopHeroAnim } from './home_view.js';
import { bankUI, renderBankDirectory, renderSolveQuestion } from './past_exams.js';
import { renderWrongBookHTML, bindWrongBookActions } from './wrongbook.js';
import { renderLabsHTML, bindLabEvents } from './tools.js';

const PAGES = { overview: overviewData, ch1: ch1Data, ch2: ch2Data, ch3: ch3Data, ch4: ch4Data, ch5: ch5Data, ch6: ch6Data, formulas: formulasData };
const ALL_SECTION_IDS = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'].flatMap(id => PAGES[id].sections.map(s => s.id));
const main = document.getElementById('mainContent');

const NAV_ITEMS = [
  { id: 0, label: '章节学习', short: '章节', svg: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" stroke="currentColor" stroke-width="1.8"/>' },
  { id: 1, label: '必背公式', short: '公式', svg: '<path d="M5 4h14M8 4v16M16 4v16M5 20h14M10 10h4M10 14h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
  { id: 2, label: '历年题库', short: '题库', svg: '<rect x="4" y="3" width="16" height="18" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
  { id: 3, label: '交互实验', short: '实验', svg: '<rect x="3" y="4" width="18" height="13" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M10 8.5l4.5 2.5-4.5 2.5v-5Z" fill="currentColor"/><path d="M8 20h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
  { id: 4, label: '课件总馆', short: '课件', svg: '<path d="M6 3h8l4 4v14H6V3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3v4h4M9 12h6M9 16h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
  { id: 5, label: '错题本', short: '错题', svg: '<path d="M12 4.5l2.3 4.7 5.2.7-3.8 3.6.9 5.2L12 16.2 7.4 18.7l.9-5.2-3.8-3.6 5.2-.7L12 4.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' }
];

let curRoute = { tab: 0, sub: '' };

function renderNav(activeTab) {
  const top = document.getElementById('topNav');
  const bot = document.getElementById('bottomNav');
  if (!top.dataset.ready) {
    top.innerHTML = NAV_ITEMS.map(it => `<button type="button" data-tab="${it.id}">${it.label}</button>`).join('');
    bot.innerHTML = NAV_ITEMS.map(it => `<button type="button" data-tab="${it.id}"><svg viewBox="0 0 24 24" fill="none">${it.svg}</svg><span>${it.short}</span></button>`).join('');
    top.dataset.ready = '1';
    document.querySelectorAll('#topNav button, #bottomNav button').forEach(b => {
      b.onclick = () => go(Number(b.dataset.tab));
    });
  }
  document.querySelectorAll('#topNav button, #bottomNav button').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.tab) === activeTab);
  });
}

function drill(ch = '', status = '') {
  bankUI.filter = { ch, kind: '', source: '', status, query: '' };
  bankUI.offset = 0;
  go(2);
}

function resumeOrDrill(ch) {
  if (state.recentQid) {
    bankUI.filter = state.lastFilter ? { ...state.lastFilter } : { ch: '', kind: '', source: '', status: '', query: '' };
    go(2);
    const idx = bankUI.set.findIndex(q => q.id === state.recentQid);
    if (idx >= 0) renderSolveQuestion(main, idx, id => go(0, id));
    return;
  }
  drill(ch);
}

function bindCommonClicks() {
  main.querySelectorAll('[data-go-ch]').forEach(el => el.onclick = () => go(0, el.dataset.goCh));
  main.querySelectorAll('[data-nav-tab]').forEach(el => el.onclick = () => go(Number(el.dataset.navTab)));
  main.querySelectorAll('[data-nav-view]').forEach(el => el.onclick = () => go(0, el.dataset.navView));
  main.querySelectorAll('[data-open-deck]').forEach(el => el.onclick = () => openSlideReader(el.dataset.openDeck));
  main.querySelectorAll('[data-drill-ch]').forEach(el => el.onclick = () => drill(el.dataset.drillCh, el.dataset.drillStatus || ''));
}

function go(tab, sub = '', scrollId = '') {
  stopHeroAnim();
  curRoute = { tab, sub };
  renderNav(tab);

  if (tab === 0) {
    if (sub === 'overview') {
      main.innerHTML = renderStaticDocHTML(PAGES.overview);
    } else if (sub && CHAPTER_BY_ID[sub]) {
      state.lastChapter = sub;
      saveState();
      main.innerHTML = renderChapterHTML(sub, PAGES[sub]);
      main.querySelectorAll('[data-mastery]').forEach(cb => {
        cb.onchange = () => {
          const set = new Set(state.mastery);
          cb.checked ? set.add(cb.dataset.mastery) : set.delete(cb.dataset.mastery);
          state.mastery = [...set];
          saveState();
        };
      });
      main.querySelector('#btnFinishCh')?.addEventListener('click', e => {
        const { ch, next } = e.currentTarget.dataset;
        state.doneChapters[ch] = true;
        saveState();
        next ? go(0, next) : go(0);
      });
    } else {
      main.innerHTML = renderHomeHTML(PAGES, ALL_SECTION_IDS);
      bindHeroPipelineAnim();
      main.querySelector('#heroQuickDrill')?.addEventListener('click', () => resumeOrDrill(state.lastChapter || 'ch1'));
    }
    bindCommonClicks();
  } else if (tab === 1) {
    main.innerHTML = renderStaticDocHTML(PAGES.formulas);
    bindCommonClicks();
  } else if (tab === 2) {
    renderBankDirectory(main, id => go(0, id));
  } else if (tab === 3) {
    main.innerHTML = renderLabsHTML();
    bindLabEvents();
  } else if (tab === 4) {
    main.innerHTML = renderSlidesGalleryHTML();
    bindCommonClicks();
  } else if (tab === 5) {
    main.innerHTML = renderWrongBookHTML();
    bindCommonClicks();
    bindWrongBookActions(main, {
      onDrill: (ch, st) => drill(ch, st),
      onOpenQid: qid => {
        bankUI.filter = { ch: '', kind: '', source: '', status: '', query: '' };
        go(2);
        const idx = bankUI.set.findIndex(q => q.id === qid);
        if (idx >= 0) renderSolveQuestion(main, idx, id => go(0, id));
      },
      onRefresh: () => go(5)
    });
  }

  if (scrollId) {
    setTimeout(() => document.getElementById(scrollId)?.scrollIntoView({ behavior: 'smooth' }), 40);
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

// 全站实时搜索
const SEARCH_INDEX = [
  ...Object.values(PAGES).flatMap(p =>
    p.sections.map(s => ({ kind: 'doc', pageId: p.id, pageTitle: p.title, secId: s.id, title: s.title, text: s.html.replace(/<[^>]+>/g, ' ').toLowerCase() }))
  ),
  ...BANK.map(q => ({ kind: 'q', qid: q.id, pageTitle: `${q.source} · ${q.kind}`, title: q.title, text: q._search }))
];

function initSearch() {
  const input = document.getElementById('globalSearch');
  const box = document.getElementById('searchResults');
  if (!input || !box) return;
  input.oninput = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { box.hidden = true; return; }
    const hits = SEARCH_INDEX.filter(it => it.title.toLowerCase().includes(q) || it.text.includes(q)).slice(0, 10);
    box.innerHTML = hits.length
      ? hits.map((h, i) => `<button type="button" class="search-hit" data-hi="${i}"><strong>${h.title}</strong><small>${h.pageTitle}</small></button>`).join('')
      : `<div class="search-empty">未找到与“${q}”匹配的考点或真题</div>`;
    box.hidden = false;
    box.querySelectorAll('.search-hit').forEach(btn => {
      btn.onclick = () => {
        const h = hits[Number(btn.dataset.hi)];
        box.hidden = true; input.value = '';
        if (h.kind === 'q') {
          bankUI.filter = { ch: '', kind: '', source: '', status: '', query: '' };
          go(2);
          const idx = bankUI.set.findIndex(x => x.id === h.qid);
          if (idx >= 0) renderSolveQuestion(main, idx, id => go(0, id));
        } else if (h.pageId === 'formulas') {
          go(1, '', h.secId);
        } else {
          go(0, h.pageId, h.secId);
        }
      };
    });
  };
  document.addEventListener('click', e => { if (!e.target.closest('.header-search')) box.hidden = true; });
}

document.getElementById('brandHomeBtn').onclick = () => go(0);
document.getElementById('syncBtn').onclick = () => openSyncModal({
  totalSections: ALL_SECTION_IDS.length,
  onRefresh: () => go(curRoute.tab, curRoute.sub)
});

initSearch();
updateSyncIndicator();
go(0);

// 静默检查云端会话
fetchSession().then(res => {
  if (res.authenticated && res.data) {
    applyServerState(res.data);
    updateSyncIndicator();
    go(curRoute.tab, curRoute.sub);
  }
});
