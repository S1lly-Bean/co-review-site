import {tracks,directory,workshop,bindTraining} from './training.js'
import {renderFormulas,openFormula} from './formula_view.js'
import {bindReplay} from './replay.js'
import { icon } from './icons.js';
import { hydrateAudioCards, bindImageFallbacks } from './math_render.js';
// 主入口：左侧可折叠学习导航 + 移动端底栏 + 视图路由 + 全局搜索 + 记录同步
import { overviewData } from './data/overview.js';
import { ch1Data } from './data/ch1.js';
import { ch2Data } from './data/ch2.js';
import { ch3Data } from './data/ch3.js';
import { ch4Data } from './data/ch4.js';
import { ch5Data } from './data/ch5.js';
import { ch6Data } from './data/ch6.js';
import { formulasData } from './data/formulas.js';
import { BANK, CHAPTER_BY_ID, CHAPTER_META, countMastered } from './bank.js';
import { state, saveState, applyServerState, updateSyncIndicator } from './state.js';
import { fetchSession } from './auth.js';
import { openSyncModal } from './sync_modal.js';
import { initThemeToggle } from './theme.js';
import { openSlideReader, renderSlidesGalleryHTML } from './slides_viewer.js';
import { renderChapterHTML, bindChapterReader, renderStaticDocHTML } from './home_view.js';
import { bankUI, renderBankDirectory, renderSolveQuestion } from './past_exams.js';
import { renderWrongBookHTML, bindWrongBookActions } from './wrongbook.js';
import { renderLabsHTML, bindLabEvents } from './tools.js';

import {home,bits,lesson,bindLesson,paper,library,analysis} from './learn.js'
import {labs,bindMachines} from './machines.js'
import {mock} from './mock.js'
import {steps} from './data/path.js'
const PAGES = { overview: overviewData, ch1: ch1Data, ch2: ch2Data, ch3: ch3Data, ch4: ch4Data, ch5: ch5Data, ch6: ch6Data, formulas: formulasData };
const ALL_SECTION_IDS = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'].flatMap(id => PAGES[id].sections.map(s => s.id));
const main = document.getElementById('mainContent');

bindReplay(main)

const NAV_ITEMS = [
  { id: 0, label: '学习路线', short: '学习', ico: 'book' },
  { id: 1, label: '公式中心', short: '公式', ico: 'sigma' },
  { id: 2, label: '题库练习', short: '题库', ico: 'listChecks' },
  { id: 3, label: '交互实验', short: '实验', ico: 'flask' },
  { id: 4, label: '课件与原卷', short: '课件', ico: 'slides' },
  { id: 5, label: '错题与掌握', short: '错题', ico: 'bookmark' }
];

let curRoute = { tab: 0, sub: '' };

function updateBreadcrumb(tab, sub) {
  const crumb = document.getElementById('headerCrumb');
  if (!crumb) return;
  const tabName = NAV_ITEMS.find(x => x.id === tab)?.label || '学习路线';
  let detail = '';
  if (tab === 0) {
    if (!sub) detail = '首页总览';
    else if (sub === 'overview') detail = '考试大纲与范围';
    else if (sub === 'training') detail = '14 组大题专项训练';
    else if (sub.startsWith('training-')) detail = `专项训练 #${sub.slice(9)}`;
    else if (sub.startsWith('step-')) {
      const q = BANK.find(x => x.id === sub);
      detail = q ? `第 ${q.number - 22} 课 · ${q.title}` : '零基础入门课';
    } else if (sub === 'mock') detail = '闭卷模拟考试';
    else if (CHAPTER_BY_ID[sub]) detail = `第 ${CHAPTER_BY_ID[sub].num} 章 · ${CHAPTER_BY_ID[sub].short}`;
  } else if (tab === 2 && sub.startsWith('q/')) {
    detail = `单题精练 #${sub.slice(2)}`;
  }
  crumb.innerHTML = detail ? `<span>${tabName}</span>${icon('chevronRight', 13)}<strong>${detail}</strong>` : `<strong>${tabName}</strong>`;
}

function renderNav(activeTab) {
  const side = document.getElementById('appSidebar');
  const bot = document.getElementById('bottomNav');
  const wrongCnt = BANK.filter(q => state.log[q.id]?.pass === false).length;
  const masteredCnt = countMastered(BANK, state.log);
  const lessonDone = steps.filter(s => state.log[s.id]?.pass).length;
  const pct = Math.round((masteredCnt / BANK.length) * 100);

  if (side) {
    side.innerHTML = `
      <div>
        <div class="nav-group-title">核心学习</div>
        <div class="side-nav-list">
          ${NAV_ITEMS.map(it => {
            let badge = '';
            if (it.id === 0) badge = `<span class="side-badge">${lessonDone}/${steps.length}</span>`;
            if (it.id === 2) badge = `<span class="side-badge">${masteredCnt}/${BANK.length}</span>`;
            if (it.id === 5 && wrongCnt > 0) badge = `<span class="side-badge warn">${wrongCnt}</span>`;
            const active = it.id === activeTab && !(activeTab === 0 && (curRoute.sub === 'training' || curRoute.sub.startsWith('training-') || curRoute.sub === 'mock' || CHAPTER_BY_ID[curRoute.sub]));
            return `<button type="button" class="side-item${active ? ' active' : ''}" data-side-tab="${it.id}">${icon(it.ico, 17)}<span>${it.label}</span>${badge}</button>`;
          }).join('')}
        </div>
      </div>
      <div>
        <div class="nav-group-title">专项与冲刺</div>
        <div class="side-nav-list">
          <button type="button" class="side-item${curRoute.tab === 0 && (curRoute.sub === 'training' || curRoute.sub.startsWith('training-')) ? ' active' : ''}" data-side-sub="training">${icon('target', 17)}<span>大题专项训练</span><span class="side-badge">14组</span></button>
          <button type="button" class="side-item${curRoute.tab === 0 && curRoute.sub === 'mock' ? ' active' : ''}" data-side-sub="mock">${icon('award', 17)}<span>模拟考试</span></button>
          <button type="button" class="side-item${curRoute.tab === 0 && curRoute.sub === 'overview' ? ' active' : ''}" data-side-sub="overview">${icon('fileText', 17)}<span>考纲与范围</span></button>
        </div>
      </div>
      <div>
        <div class="nav-group-title">五章知识精讲</div>
        <div class="side-nav-list">
          ${CHAPTER_META.slice(0, 5).map(c => `<button type="button" class="side-item${curRoute.tab === 0 && curRoute.sub === c.id ? ' active' : ''}" data-side-ch="${c.id}">${icon('layers', 16)}<span>第${c.num}章 · ${c.short}</span>${state.doneChapters[c.id] ? `<span class="side-badge">${icon('check', 12)}</span>` : ''}</button>`).join('')}
        </div>
      </div>
      <div class="side-progress">
        <div class="line" style="justify-content:space-between;gap:6px">
          <b>总体掌握进度</b><span>${pct}%</span>
        </div>
        <div class="side-progress-bar"><div style="width:${pct}%"></div></div>
        <div>入门课 ${lessonDone}/${steps.length} · 题库 ${masteredCnt}/${BANK.length}</div>
      </div>`;
    side.querySelectorAll('[data-side-tab]').forEach(b => b.onclick = () => { closeMobileSidebar(); go(Number(b.dataset.sideTab)); });
    side.querySelectorAll('[data-side-sub]').forEach(b => b.onclick = () => { closeMobileSidebar(); go(0, b.dataset.sideSub); });
    side.querySelectorAll('[data-side-ch]').forEach(b => b.onclick = () => { closeMobileSidebar(); go(0, b.dataset.sideCh); });
  }

  if (bot && !bot.dataset.ready) {
    bot.innerHTML = NAV_ITEMS.map(it => `<button type="button" data-tab="${it.id}">${icon(it.ico, 20)}<span>${it.short}</span></button>`).join('');
    bot.dataset.ready = '1';
    bot.querySelectorAll('button').forEach(b => { b.onclick = () => go(Number(b.dataset.tab)); });
  }
  bot?.querySelectorAll('button').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.tab) === activeTab);
  });
  updateBreadcrumb(activeTab, curRoute.sub);
}

function closeMobileSidebar() {
  document.body.classList.remove('sidebar-open');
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

  main.querySelectorAll('[data-nav-view]').forEach(el => el.onclick = () => go(0, el.dataset.navView));
  main.querySelectorAll('[data-open-deck]').forEach(el => el.onclick = () => openSlideReader(el.dataset.openDeck,+el.dataset.page||1));
  main.querySelectorAll('[data-drill-ch]').forEach(el => el.onclick = () => drill(el.dataset.drillCh, el.dataset.drillStatus || ''));
}

function routeToHash(tab, sub = '') {
  if (tab === 0) {
    if (!sub) return '';
    if (sub.startsWith('step-')) {
      const q = BANK.find(x => x.id === sub);
      return q ? 'lesson-' + (q.number - 22) : '';
    }
    return sub;
  }
  if (tab === 1) return sub || 'formulas';
  if (tab === 2) return sub || 'bank';
  if (tab === 3) return 'labs';
  if (tab === 4) return 'slides';
  if (tab === 5) return 'wrong';
  return '';
}

function syncHash(anchor, push = true) {
  const cur = location.hash.slice(1);
  if (cur === anchor) return;
  const url = location.pathname + location.search + (anchor ? '#' + anchor : '');
  if (push) history.pushState(null, '', url);
  else history.replaceState(null, '', url);
}

function go(tab, sub = '', scrollId = '', { push = true } = {}) {
  syncHash(tab===3 && ['core','pipe'].includes(scrollId) ? 'labs/'+scrollId : routeToHash(tab, sub), push);

  curRoute = { tab, sub };
  renderNav(tab);

  if (tab === 0) {
    if(sub==='training')main.innerHTML=directory()
    else if(sub.startsWith('training-')){
      const i=Number(sub.slice(9))-1
      main.innerHTML=workshop(i)
      bindTraining(i)
    }else if(sub.startsWith('step-')){
      main.innerHTML=lesson(sub);bindLesson(sub)
    } else if(sub==='mock'){mock(main)}
    else if (sub === 'overview') {
      main.innerHTML = renderStaticDocHTML(PAGES.overview);
    } else if (sub && CHAPTER_BY_ID[sub]) {
      state.lastChapter = sub;
      saveState();
      main.innerHTML = renderChapterHTML(sub, PAGES[sub]);
      bindChapterReader(main, sub);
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
      main.innerHTML = home();
      bits();
      main.querySelector('#heroQuickDrill')?.addEventListener('click', () => resumeOrDrill(state.lastChapter || 'ch1'));
    }
    bindCommonClicks();
  } else if (tab === 1) {
    renderFormulas(main,sub,id=>{
      curRoute.sub=id
      history.replaceState(null,'','#'+id)
    });
  } else if (tab === 2) {
    if (sub.startsWith('q/')) {
      const num = Number(sub.slice(2));
      bankUI.filter = { ch: '', kind: '', source: '', status: '', query: '' };
      bankUI.set = [...BANK];
      const idx = bankUI.set.findIndex(q => q.number === num);
      if (idx >= 0) renderSolveQuestion(main, idx, id => go(0, id), '', { pushHash: false });
      else renderBankDirectory(main, id => go(0, id));
    } else {
      renderBankDirectory(main, id => go(0, id));
    }
  } else if (tab === 3) {
    main.innerHTML = (sub.startsWith('step-')?'<button class="link" data-step="'+sub+'">← 回到刚才的课</button>':'')+labs(scrollId);
    bindMachines(scrollId);
    bindLabEvents();
  } else if (tab === 4) {
    main.innerHTML = renderSlidesGalleryHTML()+'<section class="page wide"><h2>近年原卷与参考解答</h2><p class="sub">卷中可能包含 MIPS、输入输出等非本次重点内容。标有答案的文件会直接展示解答。</p><div id="paperShelf"></div></section>';library();
    bindCommonClicks();
  } else if (tab === 5) {
    main.innerHTML = renderWrongBookHTML();main.querySelector(".page")?.insertAdjacentHTML("beforeend",analysis());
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

  if (tab !== 0 || (!sub.startsWith('step-') && !CHAPTER_BY_ID[sub])) {
    document.body.classList.remove('focus-mode');
  }
  hydrateAudioCards(main);
  bindImageFallbacks(main);

  if (scrollId && tab !== 3) {
    setTimeout(() => document.getElementById(scrollId)?.scrollIntoView({ behavior: 'smooth' }), 40);
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

main.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 const training=main.querySelector('.practicePage .backToPractice')?.dataset.track
 const resumeTraining=training==null?'':'training-'+(Number(training)+1)
 if(d.track!=null){
   const inQuestion=!!main.querySelector('.practicePage')&&!b.classList.contains('backToPractice')
   const index=bankUI.index
   go(0,d.track==='all'?'training':'training-'+(Number(d.track)+1))
   if(inQuestion){
     const back=document.createElement('button')
     back.className='link backToPractice'
     back.textContent='← 回到 '+bankUI.set[index].code+' 继续做题'
     back.onclick=()=>{
       curRoute={tab:2,sub:''};renderNav(2)
       history.replaceState(null,'',location.pathname+location.search)
       renderSolveQuestion(main,index,id=>go(0,id),resumeTraining)
     }
     main.prepend(back)
   }
 }else if(d.practice||d.review){
   const sub=curRoute.sub, y=scrollY
   if(d.review)go(0,BANK[Number(d.review)+21].id)
   else{
     drill()
     const group=tracks[Number(sub.slice(9))-1]
     const order=group.warm.concat(group.exam)
     bankUI.set=order.map(n=>BANK[n-1])
     renderSolveQuestion(main,order.indexOf(Number(d.practice)),id=>go(0,id),sub)
   }
   if(d.practice)return
   const back=document.createElement('button')
   back.className='link backToPractice'
   back.textContent='← 回到本组训练'
   back.onclick=()=>{go(0,sub);window.scrollTo(0,y)}
   main.prepend(back)
 }else if(d.basics){
   const idx=bankUI.index
   go(0,d.basics)
   const back=document.createElement('button')
   back.className='link backToPractice'
   back.textContent='← 回到 '+bankUI.set[idx].code+' 继续做题'
   back.onclick=()=>{
     history.replaceState(null,'',location.pathname+location.search)
     curRoute={tab:2,sub:''}
     renderNav(2)
     renderSolveQuestion(main,idx,id=>go(0,id),resumeTraining)
   }
   main.prepend(back)
 }
 else if(d.sectionJump){
   const target=document.getElementById(d.sectionJump)
   if(target?.tagName==='DETAILS')target.open=true
   target?.scrollIntoView()
 }
 else if(d.lookup)openFormula(d.lookup)
 else if(d.navTab!=null)go(+d.navTab)
 else if('shelf' in d)go(4,'','paperShelf')
 else if(d.question){
  const returnTo=curRoute.tab===1?curRoute.sub:null
  drill()
  const idx=bankUI.set.findIndex(q=>q.id===d.question)
  renderSolveQuestion(main,idx,id=>go(0,id))
  if(returnTo){
    const back=document.createElement('button')
    back.className='link backToPractice'
    back.textContent='← 返回刚才的公式'
    back.onclick=()=>go(1,returnTo)
    main.prepend(back)
  }
 }else if(d.step)go(0,d.step)
 else if('mock' in d)go(0,'mock')
 else if(d.paper)paper(d.paper,+d.page)
 else if(d.lab){
  if(curRoute.tab!==3)go(3,curRoute.sub,d.lab)
  else { main.querySelector('[data-pick-lab="'+d.lab+'"]')?.click(); document.getElementById(d.lab)?.scrollIntoView() }
 }else if(d.openDeck&&curRoute.tab===3)openSlideReader(d.openDeck,+d.page)
})
// 全站实时搜索
const SEARCH_INDEX = [
  ...[formulasData,...Object.values(PAGES).filter(p=>p!==formulasData)].flatMap(p =>
    p.sections.map(s => ({ kind: 'doc', pageId: p.id, pageTitle: p.title, secId: s.id, title: s.title, text: s.html.replace(/<[^>]+>/g, ' ').toLowerCase() }))
  ),
  ...BANK.map(q => ({ kind: 'q', qid: q.id, pageTitle: `${q.source} · ${q.kind}`, title: q.title, text: q._search }))
];

function bindSearchPair(inputId, boxId, onDone) {
  const input = document.getElementById(inputId);
  const box = document.getElementById(boxId);
  if (!input || !box) return;
  input.oninput = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { box.hidden = true; return; }
    const hits = SEARCH_INDEX.filter(it => /^#\d+$/.test(q) ? it.kind==='q' && it.qid===BANK[Number(q.slice(1))-1]?.id : it.title.toLowerCase().includes(q) || it.text.includes(q)).slice(0, 10);
    box.innerHTML = hits.length
      ? hits.map((h, i) => `<button type="button" class="search-hit" data-hi="${i}"><strong>${h.title}</strong><small>${h.pageTitle}</small></button>`).join('')
      : `<div class="search-empty">未找到匹配的考点或真题</div>`;
    box.hidden = false;
    box.querySelectorAll('.search-hit').forEach(btn => {
      btn.onclick = () => {
        const h = hits[Number(btn.dataset.hi)];
        box.hidden = true; input.value = '';
        onDone?.();
        if (h.kind === 'q') {
          bankUI.filter = { ch: '', kind: '', source: '', status: '', query: '' };
          go(2);
          const idx = bankUI.set.findIndex(x => x.id === h.qid);
          if (idx >= 0) renderSolveQuestion(main, idx, id => go(0, id));
        } else if (h.pageId === 'formulas') {
          go(1, h.secId);
        } else {
          go(0, h.pageId, h.secId);
        }
      };
    });
  };
}

function initSearch() {
  bindSearchPair('globalSearch', 'searchResults');
  const mobBar = document.getElementById('mobileSearchBar');
  const mobBtn = document.getElementById('mobileSearchBtn');
  bindSearchPair('mobileGlobalSearch', 'mobileSearchResults', () => {
    mobBar?.classList.remove('open');
    mobBtn?.setAttribute('aria-expanded', 'false');
  });
  mobBtn?.addEventListener('click', () => {
    const open = mobBar.classList.toggle('open');
    mobBtn.setAttribute('aria-expanded', String(open));
    if (open) document.getElementById('mobileGlobalSearch')?.focus();
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.header-search') && !e.target.closest('.mobile-search-wrap') && !e.target.closest('#mobileSearchBtn')) {
      document.getElementById('searchResults')?.setAttribute('hidden', '');
      document.getElementById('mobileSearchResults')?.setAttribute('hidden', '');
    }
  });
}

function initSidebarShell() {
  const btn = document.getElementById('sidebarToggle');
  const backdrop = document.getElementById('sidebarBackdrop');
  btn?.addEventListener('click', () => {
    if (window.innerWidth <= 1024) {
      const open = document.body.classList.toggle('sidebar-open');
      btn.setAttribute('aria-expanded', String(open));
    } else {
      const collapsed = document.body.classList.toggle('sidebar-collapsed');
      btn.setAttribute('aria-expanded', String(!collapsed));
    }
  });
  backdrop?.addEventListener('click', closeMobileSidebar);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeMobileSidebar();
      document.getElementById('mobileSearchBar')?.classList.remove('open');
    }
  });
}

document.getElementById('brandHomeBtn').onclick = () => go(0);
document.getElementById('syncBtn').onclick = () => openSyncModal({
  totalSections: ALL_SECTION_IDS.length,
  onRefresh: () => go(curRoute.tab, curRoute.sub)
});

window.addEventListener('paper-lab',({detail:{id,year,page}})=>{
  go(3,'',id);
  const target=document.getElementById(id);
  target.dispatchEvent(new CustomEvent('start-paper',{detail:{year,page}}));
  target.scrollIntoView({block:'start'});
});
initThemeToggle();
initSidebarShell();
initSearch();
updateSyncIndicator();
function openStudyLink() {
  const anchor = location.hash.slice(1);
  const opts = { push: false };
  if (!anchor || anchor === 'home') { go(0, '', '', opts); return; }
  if (anchor === 'overview' || anchor === 'mock' || CHAPTER_BY_ID[anchor]) { go(0, anchor, '', opts); return; }
  if (anchor === 'training' || (/^training-\d+$/.test(anchor) && tracks[Number(anchor.slice(9)) - 1])) { go(0, anchor, '', opts); return; }
  if (anchor === 'formulas' || anchor === 'table' || formulasData.sections.some(t => t.id === anchor)) { go(1, anchor, '', opts); return; }
  if (anchor === 'bank') { go(2, '', '', opts); return; }
  if (/^q\/\d+$/.test(anchor)) { go(2, anchor, '', opts); return; }
  if (['labs/core','labs/pipe'].includes(anchor)) { go(3,'',anchor.slice(5),opts); return; }
  if (anchor === 'labs') { go(3, '', '', opts); return; }
  if (anchor === 'slides') { go(4, '', '', opts); return; }
  if (anchor === 'wrong') { go(5, '', '', opts); return; }
  const lesson = /^lesson-(\d+)$/.exec(anchor);
  const step = lesson && BANK.find(q => q.number === 22 + Number(lesson[1]) && q.unit != null);
  go(0, step?.id || '', '', opts);
}
window.addEventListener('hashchange', openStudyLink);
window.addEventListener('popstate', openStudyLink);
openStudyLink();

// 静默检查云端会话
fetchSession().then(res => {
  if (res.authenticated && res.data) {
    applyServerState(res.data);
    updateSyncIndicator();
    go(curRoute.tab, curRoute.sub);
  }
});
