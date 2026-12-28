import {checkpoint,bindCheckpoint,checklist,trainingHint} from './training.js'
import {formulaButton,prerequisite} from './formula_view.js'
// 历年真题与考前自测统一题库（参照便携版筛选列表 + 逐题作答模式）
import {tutoring,solution} from './tutor.js'
import { BANK, CHAPTER_META, CHAPTER_BY_ID, SOURCES, countMastered } from './bank.js';
import { state, saveState } from './state.js';
import { openSlideReader } from './slides_viewer.js';

const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g,'&quot;');
const chevronSvg = `<svg width="12" height="17" viewBox="0 0 12 17" fill="none" aria-hidden="true"><path d="M3 2l6 6.5L3 15" stroke="#9aa8bf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const bankUI = {
  filter: { ch: '', kind: '', source: '', status: '', query: '' },
  set: [],
  offset: 0,
  index: 0,
  mode: 'list' // 'list' | 'solve'
};

function filteredBank() {
  const f = bankUI.filter;
  const kw = (f.query || '').trim().toLowerCase();
  return BANK.filter(q =>
    (!f.ch || q.ch === f.ch) &&
    (!f.kind || q.kind === f.kind) &&
    (!f.source || q.source === f.source) &&
    (!f.status || (
      f.status === '未做' ? !state.log[q.id]
      : f.status === '已掌握' ? !!state.log[q.id]?.pass
      : f.status === '错题' ? state.log[q.id]?.pass === false
      : !!state.stars[q.id]
    )) &&
    (!kw || (/^#\d+$/.test(kw) ? q.number===Number(kw.slice(1)) : q._search.includes(kw)))
  );
}

function selectHtml(key, allLabel, options) {
  const cur = bankUI.filter[key] || '';
  return `<select data-bf="${key}" aria-label="${allLabel}">
    <option value="">${allLabel}</option>
    ${options.map(([v, lbl]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}
  </select>`;
}

export function renderBankDirectory(container, onGoChapter) {
  bankUI.mode = 'list';
  container.innerHTML = `<div class="page wide">
    <div class="line">
      <h1>分题练习</h1>
      <small class="end">总进度：已掌握 ${countMastered(BANK, state.log)} / ${BANK.length} 题</small>
    </div>
    <div class="studyTools"><button data-route="intro"><b>从基础开始</b><small>24 道入门自测</small></button><button data-route="short"><b>练口头解释</b><small>14 道简答</small></button><button data-route="long"><b>练完整推导</b><small>31 道综合题</small></button><button data-route="wrong"><b>重看错题</b><small>按最近一次作答</small></button><button data-mock><b>模拟考试 →</b><small>随机抽取 15 题</small></button></div>
    <button class="link" data-track="all">不会从哪开始？按 14 组训练顺序练习 →</button><p class="sub bankIntro">部分试题按原卷改编，条件和选项以站内为准。</p>
    <div class="bankQuery"><input type="search" id="bankSearchInp" placeholder="搜题号（如 #81）、考点或年份" aria-label="搜索题目" value="${esc(bankUI.filter.query || '')}">
    <button type="button" class="link" id="btnResetBankFilter">清空</button></div>
    <details class="moreFilters" ${Object.entries(bankUI.filter).some(([k,v])=>k!=='query'&&v)?'open':''}><summary>按章节、题型、来源或进度筛选</summary>
    <div class="line filters">
      ${selectHtml('ch', '全部章节', CHAPTER_META.slice(0, 5).map(c => [c.id, `第${c.num}章 · ${c.short}`]))}
      ${selectHtml('kind', '全部题型', [['选择', '单选题'], ['综合大题', '综合大题'], ['高频简答', '高频简答']])}
      ${selectHtml('source', '全部来源', SOURCES.map(s => [s, s]))}
      ${selectHtml('status', '全部进度', ['未做', '错题', '已掌握', '收藏'].map(x => [x, x]))}
    </div></details>
    <section id="bankListing"></section>
  </div>`;

  container.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.route
    bankUI.filter={ch:'',kind:key==='long'?'综合大题':key==='short'?'高频简答':'',source:key==='intro'?'入门自测':'',status:key==='wrong'?'错题':'',query:''}
    bankUI.offset=0
    renderBankDirectory(container,onGoChapter)
  })
  const paintList = (off = 0) => {
    bankUI.offset = off;
    bankUI.set = filteredBank();
    if (bankUI.offset >= bankUI.set.length) {
      bankUI.offset = Math.max(0, Math.ceil(bankUI.set.length / 16 - 1) * 16);
    }
    const nextIdx = bankUI.set.findIndex(q => !state.log[q.id]?.pass);
    const listBox = container.querySelector('#bankListing');
    listBox.innerHTML = `<div class="line" style="margin:18px 0">
      <b>当前筛选：共 ${bankUI.set.length} 题</b>
      ${bankUI.filter.ch ? `<button type="button" class="blue" id="btnBackChFromBank">回第 ${CHAPTER_BY_ID[bankUI.filter.ch]?.num} 章精讲</button>` : ''}
      ${bankUI.set.length ? `<button type="button" class="end primary btn-sm" id="btnStartSolve">${nextIdx < 0 ? '再练一轮' : '开始逐题刷题'} →</button>` : ''}
    </div>` + (bankUI.set.length
      ? bankUI.set.slice(bankUI.offset, bankUI.offset + 16).map((q, j) => {
          const rec = state.log[q.id];
          const ch = CHAPTER_BY_ID[q.ch];
          const stCls = rec?.pass ? 'yes-txt' : rec ? 'no-txt' : '';
          const stTxt = `${state.stars[q.id] ? '★ ' : ''}${rec?.pass ? '✓ 已掌握' : rec?.needsReview ? '已修订' : rec ? '待重练' : '未做'}`;
          return `<button type="button" class="row" data-solve-idx="${bankUI.offset + j}">
            <span class="tile blue">${q.code}</span>
            <span style="min-width:0;flex:1">
              <b>${esc(q.title)}</b>
              <small>${esc(q.source)} · ${q.kind}${q.subType ? `(${q.subType})` : ''} · 第${ch?.num || '?'}章 ${ch?.short || ''}</small>
            </span>
            <small class="end ${stCls}">${stTxt}</small>
            ${chevronSvg}
          </button>`;
        }).join('') + `<div class="line" style="margin-top:16px">
          <button type="button" id="btnPagePrev" ${bankUI.offset ? '' : 'disabled'}>← 上一页</button>
          <small>第 ${Math.floor(bankUI.offset / 16) + 1} / ${Math.max(1, Math.ceil(bankUI.set.length / 16))} 页</small>
          <button type="button" id="btnPageNext" ${bankUI.offset + 16 >= bankUI.set.length ? 'disabled' : ''}>下一页 →</button>
        </div>`
      : '<div class="panel">当前筛选条件下没有题目，试试切换章节或点击“清空”。</div>');

    listBox.querySelector('#btnBackChFromBank')?.addEventListener('click', () => onGoChapter(bankUI.filter.ch));
    listBox.querySelector('#btnStartSolve')?.addEventListener('click', () => renderSolveQuestion(container, Math.max(0, nextIdx), onGoChapter));
    listBox.querySelectorAll('[data-solve-idx]').forEach(btn => {
      btn.onclick = () => renderSolveQuestion(container, Number(btn.dataset.solveIdx), onGoChapter);
    });
    listBox.querySelector('#btnPagePrev')?.addEventListener('click', () => { paintList(bankUI.offset - 16); scrollTo(0, 0); });
    listBox.querySelector('#btnPageNext')?.addEventListener('click', () => { paintList(bankUI.offset + 16); scrollTo(0, 0); });
  };

  container.querySelectorAll('[data-bf]').forEach(sel => {
    sel.onchange = () => { bankUI.filter[sel.dataset.bf] = sel.value; paintList(0); };
  });
  let dbt = null;
  container.querySelector('#bankSearchInp')?.addEventListener('input', e => {
    bankUI.filter.query = e.target.value;
    if(/^#\d+$/.test(e.target.value.trim())){
      container.querySelectorAll('[data-bf]').forEach(el=>{el.value='';bankUI.filter[el.dataset.bf]=''})
    }
    clearTimeout(dbt);
    dbt = setTimeout(() => { if (container.contains(e.target)) paintList(0); }, 100);
  });
  container.querySelector('#btnResetBankFilter')?.addEventListener('click', () => {
    bankUI.filter = { ch: '', kind: '', source: '', status: '', query: '' };
    renderBankDirectory(container, onGoChapter);
  });

  paintList(bankUI.offset);
}

function stemHTML(q){
 if(q.kind!=='综合大题')return q.stem
 const text=q.stem.replace(/。1\. /g,'。<br>1. ').replace(/(0x2A, (?:0x[0-9A-F]+, ){10}0x1D)/g,'<code class="addressSeq">$1</code>')
 return text.split(/<br\s*\/?>/i).map(line=>line.trim()).filter(Boolean).map(line=>'<p>'+line+'</p>').join('')
}

export function renderSolveQuestion(container, idx, onGoChapter, training = '', { pushHash = true } = {}) {
  if (!bankUI.set.length) bankUI.set = filteredBank();
  if (idx < 0 || idx >= bankUI.set.length) { renderBankDirectory(container, onGoChapter); return; }
  bankUI.mode = 'solve';
  bankUI.index = idx;
  bankUI.offset = Math.floor(idx / 16) * 16;

  const q = bankUI.set[idx];
  const targetHash = 'q/' + q.number;
  if (location.hash.slice(1) !== targetHash) {
    const url = location.pathname + location.search + '#' + targetHash;
    if (pushHash) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  }
  const ch = CHAPTER_BY_ID[q.ch] || CHAPTER_META[0];
  state.recentQid = q.id;
  state.lastFilter = { ...bankUI.filter };
  saveState();

  const noteKey = `note_${q.id}`;
  const draftKey = `draft_${q.id}`;
  const basics = prerequisite(q);
  const isChoice = q.kind === '选择';

  container.innerHTML = `<div class="page play practicePage">
    ${training?'<button class="link backToPractice" data-track="'+(Number(training.slice(9))-1)+'">← 回到本组训练</button>':''}
    <div class="line">
      <button type="button" class="blue" id="btnBackToList">‹ 题目列表</button>
      <button type="button" id="btnJumpCh">第 ${ch.num} 章 · ${ch.short}</button>
      <small class="end">${idx + 1} / ${bankUI.set.length}</small>
    </div>
    <progress max="${bankUI.set.length}" value="${idx + 1}"></progress>

    <section class="panel">
      <div class="line">
        <b class="blue">${q.code}　${esc(q.source)} · ${q.kind}</b>
        ${q.subType?'<span class="tag tag-blue">'+esc(q.subType)+'</span>':''}
        <button type="button" class="end" id="btnStarQ">${state.stars[q.id] ? '★ 已收藏' : '☆ 收藏'}</button>
      </div>
      <div class="rule"></div>
      <div class="stem">${stemHTML(q)}</div>
      ${state.log[q.id]?.needsReview?'<p class="updated">本题的条件或解答已修订。上次记录已保留，请按新题干再做一次。</p>':''}
      ${q.paper?'<button class="link" data-paper="'+q.paper+'" data-page="'+q.page+'">查看原卷第 '+q.page+' 页 ↗</button>':''}

      <div class="line" style="margin-bottom:10px">
        ${basics?'<button class="link" data-basics="'+basics.id+'">补基础 · 第 '+(basics.number-22)+' 课</button>':''}
        <button type="button" class="link" id="btnOpenChSlide">课件 · 第 ${(q.deck||q.ch)[2]} 章 P${q.slide} ↗</button>${formulaButton(q)}
      </div>
      ${trainingHint(q)}${tutoring(q)}
      ${isChoice
        ? `<div id="choiceBox">${q.options.map((opt, oi) => `<button type="button" class="choice" data-pick="${oi}"><b>${'ABCD'[oi]}.</b> ${String(opt).replace(/^[A-D]\s*[.、．]\s*/i, '')}</button>`).join('')}</div>`
        : `<p><small>请先在下方草稿区写出推演步骤或关键公式，再点击“对照完整解法”自评。</small></p>
           <textarea id="draftArea" placeholder="在这里写推演过程、地址划分或汇编代码（自动保存）">${esc(state.notes[draftKey] || '')}</textarea>`}
      ${checkpoint(q)}
      <details><summary>草稿与错题笔记</summary>
        <textarea id="noteArea" placeholder="记下容易踩坑的点或口诀（自动保存）">${esc(state.notes[noteKey] || '')}</textarea>
      </details>
      <div id="solveFeedback" style="margin-top:14px">
        <button type="button" class="primary" id="btnShowExp">对照完整解法</button>
      </div>
    </section>

    <div class="line">
      <button type="button" id="btnPrevQ" ${idx ? '' : 'disabled'}>← 上一题</button>
      <button type="button" id="btnRedoQ">重做本题</button>
      <button type="button" class="end primary" id="btnNextQ">${idx + 1 < bankUI.set.length ? '下一题 →' : '完成并返回列表'}</button>
    </div>
  </div>`;

  bindCheckpoint(container,q)
  const showExplanation = (pickedIdx = null) => {
    const fb = container.querySelector('#solveFeedback');
    let heading = '参考解析与标准步骤';
    if (isChoice && pickedIdx !== null) {
      const ok = pickedIdx === q.answer;
      state.log[q.id] = { pass: ok, answer: pickedIdx, revision:2, t: Date.now() };
      state.quizAnswers[q.id] = pickedIdx;
      saveState();
      heading = `${ok ? '✓ 答对了！' : '✗ 已加入错题本'}　正确答案：${'ABCD'[q.answer]}`;
      container.querySelectorAll('#choiceBox .choice').forEach((b, oi) => {
        b.disabled = true;
        b.classList.toggle('yes', oi === q.answer);
        b.classList.toggle('no', oi === pickedIdx && !ok);
      });
    } else if (isChoice) {
      heading = `参考解析　正确答案：${'ABCD'[q.answer]}`;
      container.querySelectorAll('#choiceBox .choice').forEach((b, oi) => {
        b.disabled = true;
        b.classList.toggle('yes', oi === q.answer);
      });
    }

    container.querySelectorAll('.tutor details').forEach(d=>d.open=false)
    fb.innerHTML = `<div class="explanation">
      <h3>${heading}</h3>
      ${isChoice&&pickedIdx!==null&&!state.log[q.id].pass?`<p class="yourPick">你选了 ${'ABCD'[pickedIdx]} · ${q.options[pickedIdx].replace(/^[A-D][.、] */,'')}</p>`:''}
      ${solution(q)}${checklist(q)}
      ${(!isChoice || pickedIdx === null) ? `<div class="line" id="markRow" style="margin-top:14px">
        <button type="button" class="primary btn-sm" id="btnMarkPass">✓ 已掌握</button>
        <button type="button" class="btn btn-outline btn-sm" id="btnMarkWrong">加入错题本</button>
      </div>` : ''}
    </div>`;

    fb.querySelector('#btnMarkPass')?.addEventListener('click', () => {
      state.log[q.id] = { pass: true, answer: 'self', revision:2, t: Date.now() };
      saveState();
      fb.querySelector('#markRow').innerHTML = '<b class="yes-txt">✓ 已标记掌握</b>';
    });
    fb.querySelector('#btnMarkWrong')?.addEventListener('click', () => {
      state.log[q.id] = { pass: false, answer: 'self', revision:2, t: Date.now() };
      saveState();
      fb.querySelector('#markRow').innerHTML = '<b class="no-txt">已加入错题本，稍后可在错题本集中重练</b>';
    });
    fb.scrollIntoView({block:'start'});
  };

  container.querySelector('#btnBackToList').onclick = () => {
    history.pushState(null, '', location.pathname + location.search + '#bank');
    renderBankDirectory(container, onGoChapter);
    scrollTo(0, 0);
  };
  container.querySelector('#btnJumpCh').onclick = () => onGoChapter(q.ch);
  container.querySelector('#btnOpenChSlide').onclick = () => openSlideReader(q.deck||q.ch,q.slide||q.page||1);
  container.querySelector('#btnStarQ').onclick = e => {
    state.stars[q.id] = !state.stars[q.id];
    saveState();
    e.currentTarget.textContent = state.stars[q.id] ? '★ 已收藏' : '☆ 收藏';
  };
  container.querySelectorAll('#choiceBox .choice').forEach(b => {
    b.onclick = () => showExplanation(Number(b.dataset.pick));
  });
  container.querySelector('#btnShowExp').onclick = () => showExplanation(null);
  container.querySelector('#draftArea')?.addEventListener('input', e => { state.notes[draftKey] = e.target.value; saveState(); });
  container.querySelector('#noteArea')?.addEventListener('input', e => { state.notes[noteKey] = e.target.value; saveState(); });
  container.querySelector('#btnPrevQ').onclick = () => renderSolveQuestion(container, idx - 1, onGoChapter, training, { pushHash: false });
  container.querySelector('#btnRedoQ').onclick = () => renderSolveQuestion(container, idx, onGoChapter, training, { pushHash: false });
  const next = container.querySelector('#btnNextQ');
  if (training && idx + 1 === bankUI.set.length) {
    next.textContent = '完成并回到本组';
    next.onclick = () => container.querySelector('.backToPractice').click();
  } else next.onclick = () => renderSolveQuestion(container, idx + 1, onGoChapter, training, { pushHash: false });
  scrollTo(0, 0);
}
