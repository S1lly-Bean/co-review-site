// 错题本与收藏夹视图（参照便携版：按章统计 + 一键重练全部错题 / 收藏）
import { BANK, CHAPTER_META, getChapterQuestions } from './bank.js';
import { state, saveState } from './state.js';

export function renderWrongBookHTML() {
  const wrongList = BANK.filter(q => state.log[q.id]?.pass === false);
  const starCount = Object.values(state.stars).filter(Boolean).length;
  const wrongByCh = CHAPTER_META.map(c => ({
    ...c,
    cnt: getChapterQuestions(c.id).filter(q => state.log[q.id]?.pass === false).length
  })).filter(x => x.cnt > 0);

  return `<div class="page">
    <h1>错题本与收藏夹</h1>
    <div class="panel">
      <h2>历年题库 · ${wrongList.length} 道待重练</h2>
      <p class="sub" style="margin:6px 0 14px">修订过的旧题会提示重新练习。答对选择题或自评掌握后即可移出。</p>
      <div class="line">
        <button type="button" class="primary" data-drill-status="错题" ${wrongList.length ? '' : 'disabled'}>重练全部错题（${wrongList.length}）</button>
        <button type="button" class="btn btn-outline" data-drill-status="收藏">我的收藏（${starCount}）</button>
        ${wrongList.length ? `<button type="button" class="link end" id="btnClearAllWrong">清空错题本</button>` : ''}
      </div>
      ${wrongByCh.length ? `<div class="rule"></div>
        <div class="line">${wrongByCh.map(x => `<button type="button" class="note" data-drill-ch="${x.id}" data-drill-status="错题">第${x.num}章 ${x.short}：${x.cnt} 题 ›</button>`).join('')}</div>` : ''}
    </div>

    ${wrongList.length ? `<section class="panel">
      <h2 style="margin-bottom:10px">错题速览清单</h2>
      ${wrongList.map(q => `<div class="rule"></div>
        <div class="line" style="justify-content:space-between;gap:10px">
          <div style="flex:1;min-width:0">
            <span class="tag tag-blue">${q.source} · ${q.kind}</span>
            <p style="margin:6px 0 4px"><b>${q.code} · ${q.title}</b></p>
          </div>
          <div class="line" style="gap:8px">
            <button type="button" class="blue" data-open-qid="${q.id}" style="font-weight:600">立即重练 →</button>
            <button type="button" class="link" data-pass-qid="${q.id}">已掌握</button>
          </div>
        </div>`).join('')}
    </section>` : `<div class="panel" style="text-align:center;padding:34px 20px">
      <div style="font-size:36px;margin-bottom:8px">🎉</div>
      <h2>当前没有待重练错题！</h2>
      <p class="sub" style="margin:6px 0 16px">去历年题库刷题，答错的题目会自动收录于此，方便考前集中攻克。</p>
      <button type="button" class="primary" data-nav-tab="2">去历年题库刷题 →</button>
    </div>`}
  </div>`;
}

export function bindWrongBookActions(container, { onDrill, onOpenQid, onRefresh }) {
  container.querySelectorAll('[data-drill-status]').forEach(btn => {
    btn.onclick = () => onDrill(btn.dataset.drillCh || '', btn.dataset.drillStatus);
  });
  container.querySelectorAll('[data-open-qid]').forEach(btn => {
    btn.onclick = () => onOpenQid(btn.dataset.openQid);
  });
  container.querySelectorAll('[data-pass-qid]').forEach(btn => {
    btn.onclick = () => {
      state.log[btn.dataset.passQid] = { pass: true, answer: 'self', revision:2, t: Date.now() };
      saveState();
      onRefresh();
    };
  });
  container.querySelector('#btnClearAllWrong')?.addEventListener('click', () => {
    for (const [k, v] of Object.entries(state.log)) {
      if (v && v.pass === false) delete state.log[k];
    }
    saveState();
    onRefresh();
  });
}
