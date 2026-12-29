// 错题本与知识掌握层级看板（记录首答、最近作答、累计错误次数、8 类错误原因手动归因、推荐补习与公式）
import { BANK, CHAPTER_META, CHAPTER_BY_ID, getChapterQuestions } from './bank.js';
import { state, saveState, getMasteryLevel } from './state.js';
import { prerequisite, topicFor } from './formula_view.js';
import { icon } from './icons.js';

const CAUSES = [
  '概念没理解', '公式不会用', '单位换算错误', '二进制转换错误',
  '计算错误', '题意理解错误', '步骤遗漏', '其他'
];

function formatAns(q, ans) {
  if (ans === undefined || ans === null || ans === '') return '未记录';
  if (q.options && typeof ans === 'number') return 'ABCD'[ans] || String(ans);
  if (ans === 'self') return '自评未掌握';
  return String(ans);
}

export function renderWrongBookHTML() {
  const wrongList = BANK.filter(q => state.log[q.id]?.pass === false);
  const starCount = Object.values(state.stars).filter(Boolean).length;
  const wrongByCh = CHAPTER_META.map(c => ({
    ...c,
    cnt: getChapterQuestions(c.id).filter(q => state.log[q.id]?.pass === false).length
  })).filter(x => x.cnt > 0);

  // 统计全站知识掌握层级（Lv.0 / Lv.2 / Lv.3 / Lv.4）
  const lvCounts = { 0: 0, 2: 0, 3: 0, 4: 0 };
  for (const q of BANK) {
    const lv = getMasteryLevel(q);
    if (lv >= 4) lvCounts[4]++;
    else if (lv === 3) lvCounts[3]++;
    else if (lv >= 1) lvCounts[2]++;
    else lvCounts[0]++;
  }

  return `<div class="page wide">
    <h1>错题本与学习掌握度</h1>

    <section class="panel">
      <div class="line" style="justify-content:space-between">
        <h2>知识掌握层级分布（117 题）</h2>
        <small>明确判定依据：仅换条件独立算对才计入 Lv.4</small>
      </div>
      <div class="lv-grid">
        <div class="lv-card"><strong>${lvCounts[0]}</strong><span>Lv.0 尚未学习 / 未练</span></div>
        <div class="lv-card"><strong>${lvCounts[2]}</strong><span>Lv.1–2 已练但未掌握（待巩固）</span></div>
        <div class="lv-card"><strong>${lvCounts[3]}</strong><span>Lv.3 能独立完成原题</span></div>
        <div class="lv-card" style="border-color:var(--success-border);background:var(--success-bg)"><strong>${lvCounts[4]}</strong><span>Lv.4 换条件也能独立做对</span></div>
      </div>
    </section>

    <div class="panel">
      <div class="line" style="justify-content:space-between">
        <h2>待重练错题 · ${wrongList.length} 题</h2>
        ${wrongList.length ? `<button type="button" class="link" id="btnClearAllWrong">清空错题本</button>` : ''}
      </div>
      <p class="sub" style="margin:6px 0 14px">为每道错题标记真实错误原因（系统不虚构自动诊断），考前可按章节与薄弱点集中重练。</p>
      <div class="line">
        <button type="button" class="primary" data-drill-status="错题" ${wrongList.length ? '' : 'disabled'}>重练全部错题（${wrongList.length}）</button>
        <button type="button" class="btn-outline" data-drill-status="收藏">我的收藏（${starCount}）</button>
      </div>
      ${wrongByCh.length ? `<div class="rule"></div>
        <div class="line">${wrongByCh.map(x => `<button type="button" class="note" data-drill-ch="${x.id}" data-drill-status="错题">第${x.num}章 ${x.short}：${x.cnt} 题 ›</button>`).join('')}</div>` : ''}
    </div>

    ${wrongList.length ? `<section class="panel">
      <h2 style="margin-bottom:10px">错题诊断清单</h2>
      ${wrongList.map(q => {
        const rec = state.log[q.id] || {};
        const meta = state.wrongMeta?.[q.id] || {};
        const ch = CHAPTER_BY_ID[q.ch];
        const prereq = prerequisite(q);
        const fm = topicFor(q);
        const curCause = meta.cause || '';
        return `<div class="rule"></div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <div class="line" style="justify-content:space-between;gap:10px">
            <div style="flex:1;min-width:0">
              <div class="line" style="gap:6px;margin-bottom:4px">
                <span class="tag tag-blue">${q.code} · ${q.source}</span>
                <span class="tag tag-gray">第${ch?.num || '?'}章 ${ch?.short || ''}</span>
                <span class="tag tag-danger">累计错误 ${meta.wrongCount || 1} 次</span>
              </div>
              <b style="font-size:15.5px">${q.title}</b>
              <div class="sub" style="margin-top:4px">
                首次作答：<b>${formatAns(q, meta.firstAnswer ?? rec.answer)}</b> · 最近作答：<b>${formatAns(q, rec.answer)}</b>
              </div>
            </div>
            <div class="line" style="gap:8px">
              <button type="button" class="primary btn-sm" data-open-qid="${q.id}">立即重练 →</button>
              <button type="button" class="btn-outline btn-sm" data-pass-qid="${q.id}">标记已掌握</button>
            </div>
          </div>

          <div>
            <small>错误原因（点击选择）：</small>
            <div class="cause-chips">
              ${CAUSES.map(c => `<button type="button" class="cause-chip${curCause === c ? ' active' : ''}" data-cause-qid="${q.id}" data-cause="${c}">${c}</button>`).join('')}
            </div>
          </div>

          <div class="line" style="gap:8px">
            ${prereq ? `<button type="button" class="link" data-step="${prereq.id}" style="font-size:13px">${icon('book', 14)} 推荐补习：第 ${prereq.number - 22} 课 · ${prereq.title}</button>` : ''}
            ${fm ? `<button type="button" class="link" data-lookup="${fm.id}" style="font-size:13px">${icon('sigma', 14)} 对应公式：${fm.title}</button>` : ''}
          </div>
        </div>`;
      }).join('')}
    </section>` : `<div class="panel" style="text-align:center;padding:34px 20px">
      <div style="color:var(--success);margin-bottom:8px">${icon('checkCircle', 36)}</div>
      <h2>当前没有待重练错题</h2>
      <p class="sub" style="margin:6px 0 16px">去题库练习刷题，答错或自评未掌握的题目会自动收录于此。</p>
      <button type="button" class="primary" data-nav-tab="2">去题库练习 →</button>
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
      state.log[btn.dataset.passQid] = { pass: true, answer: 'self', revision: 2, t: Date.now() };
      saveState();
      onRefresh();
    };
  });
  container.querySelectorAll('[data-cause-qid]').forEach(btn => {
    btn.onclick = () => {
      const qid = btn.dataset.causeQid;
      const cause = btn.dataset.cause;
      const cur = state.wrongMeta[qid] || { wrongCount: 1, cause: '' };
      cur.cause = cur.cause === cause ? '' : cause;
      state.wrongMeta[qid] = cur;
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
