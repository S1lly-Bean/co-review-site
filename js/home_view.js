// 首页（含交互式五级流水线 SVG 演示）、章节精讲页、考纲总览与公式速查页
import { CHAPTER_META, CHAPTER_BY_ID, BANK, getChapterQuestions, countMastered } from './bank.js';
import { state, saveState } from './state.js';

const chevronSvg = `<svg width="12" height="17" viewBox="0 0 12 17" fill="none" aria-hidden="true"><path d="M3 2l6 6.5L3 15" stroke="#9aa8bf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const PIPE_STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const PIPE_INSTS = ['ld x5, 0(x1)', 'add x6, x5, x2', 'sub x7, x6, x3'];
let pipeCycle = 0;
let pipeTimer = null;

export function stopHeroAnim() {
  if (pipeTimer) { clearInterval(pipeTimer); pipeTimer = null; }
}

function renderPipelineSVG(cycle) {
  const cols = PIPE_STAGES.map((st, idx) => {
    const x = 18 + idx * 70;
    let activeInst = -1;
    for (let i = 0; i < PIPE_INSTS.length; i++) {
      if (cycle - i === idx) activeInst = i;
    }
    const colors = ['#2565eb', '#0891b2', '#7c3aed'];
    const fill = activeInst >= 0 ? colors[activeInst] : '#ffffff';
    const stroke = activeInst >= 0 ? colors[activeInst] : '#8fb3ee';
    const txt = activeInst >= 0 ? '#ffffff' : '#1b355c';
    const sub = activeInst >= 0 ? `I${activeInst + 1}` : '空';
    return `<g>
      <rect x="${x}" y="58" width="58" height="62" rx="11" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <text x="${x + 29}" y="84" text-anchor="middle" font-size="14" font-weight="750" fill="${txt}">${st}</text>
      <text x="${x + 29}" y="106" text-anchor="middle" font-size="12" font-weight="600" fill="${activeInst >= 0 ? '#e0ecff' : '#7b8fa8'}">${sub}</text>
      ${idx < 4 ? `<path d="M${x + 60} 89h8" stroke="#6d99e8" stroke-width="2.2" stroke-linecap="round"/>` : ''}
    </g>`;
  }).join('');

  const legend = PIPE_INSTS.map((inst, i) => {
    const colors = ['#2565eb', '#0891b2', '#7c3aed'];
    return `<g transform="translate(${18 + i * 120}, 148)">
      <circle cx="6" cy="0" r="5" fill="${colors[i]}"/>
      <text x="16" y="4" font-size="11.5" font-weight="600" fill="#334e78">I${i + 1}: ${inst.split(' ')[0]}</text>
    </g>`;
  }).join('');

  return `<svg viewBox="0 0 380 185" style="width:100%;height:100%;max-height:210px" aria-label="RISC-V 五级流水线动态示意图">
    ${cols}
    ${legend}
  </svg>`;
}

export function bindHeroPipelineAnim() {
  const btn = document.getElementById('pipePlayBtn');
  if (!btn) return;
  btn.onclick = () => {
    stopHeroAnim();
    pipeCycle = 0;
    const step = () => {
      const canvas = document.getElementById('pipeCanvas');
      const seq = document.getElementById('pipeSeq');
      if (!canvas) { stopHeroAnim(); return; }
      canvas.innerHTML = renderPipelineSVG(pipeCycle);
      if (seq) seq.textContent = `时钟周期 CC${pipeCycle + 1} · 吞吐重叠执行`;
      pipeCycle++;
      if (pipeCycle > 6) {
        stopHeroAnim();
        if (seq) seq.textContent = '3 条指令仅需 7 周期（单周期需 15 阶段）';
      }
    };
    step();
    pipeTimer = setInterval(step, 620);
  };
}

export function renderHomeHTML(pages, allSectionIds) {
  const curId = CHAPTER_BY_ID[state.lastChapter] ? state.lastChapter : 'ch1';
  const curMeta = CHAPTER_BY_ID[curId];
  const curPage = pages[curId];
  const doneChCnt = CHAPTER_META.filter(c => state.doneChapters[c.id]).length;
  const masteredSec = allSectionIds.filter(id => state.mastery.includes(id)).length;
  const secPct = allSectionIds.length ? Math.round(masteredSec / allSectionIds.length * 100) : 0;
  const totalMasteredQ = countMastered(BANK, state.log);
  const qPct = BANK.length ? Math.round(totalMasteredQ / BANK.length * 100) : 0;
  const curQs = getChapterQuestions(curId);

  return `
  <section class="hero">
    <div style="max-width:53%">
      <small class="blue" style="font-weight:650">第 ${curMeta.num} 章 / 共 6 章 · 2026 秋 RISC-V 期末复习</small>
      <h1>${curMeta.name}</h1>
      <p style="margin:6px 0 18px;color:#415674">${curPage.subtitle}</p>
      <div class="line">
        <button type="button" class="primary" data-go-ch="${curId}">进入本章精讲 →</button>
        <button type="button" class="note" style="padding:10px 15px;font-weight:600" data-open-deck="${curId}">📖 本章 PPT 课件</button>
        <button type="button" class="link" style="font-weight:600" id="heroQuickDrill">${state.recentQid ? '继续上次刷题' : `本章真题 · ${curQs.length} 题`}</button>
      </div>
    </div>
    <div class="art">
      <div id="pipeCanvas" style="height:100%;display:grid;place-items:center">${renderPipelineSVG(2)}</div>
      <div id="pipeSeq" class="tree-seq">RISC-V 五级流水线示意</div>
      <button type="button" class="treebtn" id="pipePlayBtn">▷ 演示流水线周期</button>
    </div>
  </section>

  <div class="grid">
    <div>
      <div class="line" style="margin-bottom:12px">
        <h2>按章系统学习目录</h2>
        <small class="end">已学完 ${doneChCnt} / 6 章 · 考点 ${masteredSec} / ${allSectionIds.length}</small>
        <div class="track"><div style="width:${secPct}%"></div></div>
      </div>
      ${CHAPTER_META.map(c => {
        const p = pages[c.id];
        const qs = getChapterQuestions(c.id);
        const qm = countMastered(qs, state.log);
        const secDone = p.sections.filter(s => state.mastery.includes(s.id)).length;
        const tagCls = c.id === 'ch6' ? 'tag tag-gray' : 'tag';
        return `<button type="button" class="row ${c.id === curId ? 'current' : ''}" data-go-ch="${c.id}">
          <span class="tile" style="background:${c.bg};font-size:21px">${c.icon}</span>
          <span style="min-width:0;flex:1">
            <div class="line" style="gap:6px"><b>第${c.cn}章　${c.name}</b><span class="${tagCls}">${c.badge}</span></div>
            <small>${p.subtitle}</small>
            <small class="blue">核心考点 ${secDone} / ${p.sections.length}　·　真题掌握 ${qm} / ${qs.length} 题</small>
          </span>
          <small class="end ${state.doneChapters[c.id] ? 'yes-txt' : c.id === curId ? 'blue' : ''}" style="white-space:nowrap">${state.doneChapters[c.id] ? '✓ 已学完' : c.id === curId ? '当前' : '学习'}</small>
          ${chevronSvg}
        </button>`;
      }).join('')}
    </div>

    <aside>
      <div class="panel" style="border-color:#bfd6ff;background:linear-gradient(155deg,#ffffff,#f4f8ff)">
        <h3>🎯 考纲总览与考场策略</h3>
        <p style="margin:6px 0 10px">必考考点已掌握 <b>${masteredSec}</b> / ${allSectionIds.length}（${secPct}%）</p>
        <div class="track" style="width:100%;margin-bottom:12px"><div style="width:${secPct}%"></div></div>
        <p class="sub" style="margin:0 0 12px">基于 2026 秋串讲录音整理：考什么、不考什么、考场拿分策略一目了然。</p>
        <button type="button" class="primary" style="width:100%" data-nav-view="overview">查看完整考纲与策略 →</button>
      </div>

      <div class="panel">
        <h3>📝 历年真题逐题刷</h3>
        <p style="margin:6px 0 10px">已掌握 <b>${totalMasteredQ}</b> / ${BANK.length} 题（${qPct}%）</p>
        <div class="track" style="width:100%;margin-bottom:14px"><div style="width:${qPct}%"></div></div>
        <div class="line">
          <button type="button" class="primary btn-sm" data-drill-ch="${curId}">刷本章题目</button>
          <button type="button" class="link" data-drill-ch="">全部题库</button>
        </div>
      </div>

      <div class="panel">
        <h3>今年考试安排（老师明确）</h3>
        <div class="exam-item"><span>考试形式</span><b>纸质闭卷 · RISC-V</b></div>
        <div class="exam-item"><span>必考范围</span><b class="blue">第 1 ~ 5 章</b></div>
        <div class="exam-item"><span>浮点算术运算</span><b>不考（只考 IEEE 754 表示）</b></div>
        <div class="exam-item"><span>海明码 & 第 6 章 I/O</span><b>均不考</b></div>
        <div class="note" style="margin-top:12px;width:100%">考场提醒：绝对不要留空白，写上相关公式与流程即可酌情给分！</div>
      </div>

      <div class="panel">
        <h3>🧪 交互计算实验室</h3>
        <p class="sub" style="margin:4px 0 12px">内置 IEEE 754 自定义编码器、Cache LRU 模拟器与 CPU 性能 / Amdahl 计算器。</p>
        <button type="button" class="primary btn-sm" data-nav-tab="3">打开交互实验 →</button>
      </div>
    </aside>
  </div>`;
}

export function renderChapterHTML(chId, page) {
  const meta = CHAPTER_BY_ID[chId];
  const idx = CHAPTER_META.findIndex(c => c.id === chId);
  const prev = idx > 0 ? CHAPTER_META[idx - 1] : null;
  const next = idx + 1 < CHAPTER_META.length ? CHAPTER_META[idx + 1] : null;
  const qs = getChapterQuestions(chId);
  const masteredQ = countMastered(qs, state.log);
  const trackable = chId !== 'ch6';

  return `<div class="page">
    <div class="line" style="margin-bottom:6px">
      <button type="button" class="blue" data-nav-tab="0">‹ 学习目录</button>
      <small class="end">第 ${meta.num} 章 / 共 6 章</small>
    </div>
    <div class="line" style="gap:10px">
      <h1>${page.title}</h1>
      <span class="tag ${chId === 'ch6' ? 'tag-gray' : ''}">${meta.badge}</span>
    </div>
    <p style="margin-top:0;color:#556987">${page.subtitle}</p>
    <div class="exam-banner"><b>📌 本章考情：</b>${meta.exam}</div>

    <div class="line panel" style="margin-top:14px">
      <div>
        <b>本章配套课件与真题进度</b><br>
        <small>真题已掌握 ${masteredQ} / ${qs.length} 题 · 支持页内翻看本章高清原版 PPT</small>
      </div>
      <div class="line end" style="gap:8px">
        <button type="button" class="note" data-open-deck="${chId}">📖 翻本章 PPT 课件</button>
        ${qs.length ? `<button type="button" class="primary btn-sm" data-drill-ch="${chId}">刷本章真题 →</button>` : ''}
      </div>
    </div>

    ${page.sections.map(sec => `<article class="panel study" id="${sec.id}">
      <div class="line" style="justify-content:space-between;gap:10px">
        <h2 style="flex:1;min-width:0">${sec.title}</h2>
        ${trackable ? `<label class="mastery-toggle"><input type="checkbox" data-mastery="${sec.id}" ${state.mastery.includes(sec.id) ? 'checked' : ''}> 已掌握</label>` : ''}
      </div>
      <div class="rule"></div>
      ${sec.html}
    </article>`).join('')}

    ${qs.length ? `<section class="panel" style="background:linear-gradient(110deg,#f5f9ff,#eef5ff);border-color:#bfd6ff">
      <h2>学完第 ${meta.num} 章，立即刷历年真题！</h2>
      <p>选择题即时判分、错题自动进错题本；综合大题与简答题可在草稿区推演后展开完整分步详解核对。</p>
      <div class="line">
        <button type="button" class="primary btn-sm" data-drill-ch="${chId}">刷本章全部 ${qs.length} 题 →</button>
        <button type="button" class="blue" data-drill-ch="${chId}" data-drill-status="未做">只做未练题</button>
        <button type="button" class="blue" data-drill-ch="${chId}" data-drill-status="错题">重练本章错题</button>
      </div>
    </section>` : ''}

    <div class="line" style="margin-top:20px">
      <button type="button" ${prev ? `data-go-ch="${prev.id}"` : 'disabled'}>← 上一章</button>
      <button type="button" class="end primary" id="btnFinishCh" data-ch="${chId}" data-next="${next ? next.id : ''}">
        ${state.doneChapters[chId] ? '✓ 本章已学完' : '标记学完'}${next ? ' · 下一章 →' : ' · 回首页'}
      </button>
    </div>
  </div>`;
}

export function renderStaticDocHTML(page, backLabel = '‹ 学习目录') {
  const badgesHtml = (page.badges || []).map(b => `<span class="badge badge-${b.type}">${b.text}</span>`).join('');
  return `<div class="page">
    <div class="line" style="margin-bottom:6px">
      <button type="button" class="blue" data-nav-tab="0">${backLabel}</button>
    </div>
    <h1>${page.title}</h1>
    <p style="margin-top:0;color:#556987">${page.subtitle}</p>
    <div class="line" style="gap:8px;margin-bottom:16px">${badgesHtml}</div>
    ${page.sections.map(sec => `<article class="panel study" id="${sec.id}">
      <h2>${sec.title}</h2>
      <div class="rule"></div>
      ${sec.html}
    </article>`).join('')}
  </div>`;
}
