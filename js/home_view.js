// 首页（含交互式五级流水线 SVG 演示）、章节精讲页、考纲总览与公式速查页
import { CHAPTER_META, CHAPTER_BY_ID, BANK, getChapterQuestions, countMastered } from './bank.js';
import { state, saveState } from './state.js';

import {chapterHead,scope,sectionLinks} from './learn.js';
export function renderChapterHTML(chId, page) {
  const meta = CHAPTER_BY_ID[chId];
  const idx = CHAPTER_META.findIndex(c => c.id === chId);
  const prev = idx > 0 ? CHAPTER_META[idx - 1] : null;
  const next = idx + 1 < 5 ? CHAPTER_META[idx + 1] : null;
  const qs = getChapterQuestions(chId);
  const masteredQ = countMastered(qs, state.log);
  const trackable = chId !== 'ch6';

  return `<div class="page">
    <div class="line" style="margin-bottom:6px">
      <button type="button" class="blue" data-nav-tab="0">‹ 学习目录</button>
      <small class="end">第 ${meta.num} 章 / 含选读共 6 章</small>
    </div>
    <div class="line" style="gap:10px">
      <h1>${page.title}</h1>
      <span class="tag ${chId === 'ch6' ? 'tag-gray' : ''}">${meta.badge}</span>
    </div>
    <p style="margin-top:0;color:#556987">${page.subtitle}</p>
    <details class="sectionIndex" id="chapterIndex"><summary>跳到本章小节（共 ${page.sections.length} 节）</summary>
    ${page.sections.map(sec=>`<button data-section-jump="${sec.id}">${sec.title}</button>`).join('')}</details>
    ${trackable?chapterHead(meta.num):''}
    <div class="exam-banner"><b>📌 本章考情：</b>${meta.exam}</div>

    <div class="line panel" style="margin-top:14px">
      <div>
        <b>本章配套课件与真题进度</b><br>
        <small>练习已掌握 ${masteredQ} / ${qs.length} 题 · 支持页内翻看本章高清原版 PPT</small>
      </div>
      <div class="line end" style="gap:8px">
        <button type="button" class="note" data-open-deck="${chId}">📖 翻本章 PPT 课件</button>
        ${qs.length ? `<button type="button" class="primary btn-sm" data-drill-ch="${chId}">刷本章练习 →</button>` : ''}
      </div>
    </div>

    ${page.sections.map((sec,i) => `<article class="panel study" id="${sec.id}">
      <div class="line" style="justify-content:space-between;gap:10px">
        <h2 style="flex:1;min-width:0">${sec.title}</h2>
        ${trackable ? `<label class="mastery-toggle"><input type="checkbox" data-mastery="${sec.id}" ${state.mastery.includes(sec.id) ? 'checked' : ''}> 已掌握</label>` : ''}
      </div>
      <div class="rule"></div>
      ${sec.html}
      ${sectionLinks(chId,i)}
      <button class="link upIndex" data-section-jump="chapterIndex">回到本章目录 ↑</button>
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
    ${page.id==='overview'?scope():'<button class="link" data-nav-tab="3">带入数字试算 →</button>'}
    <p style="margin-top:0;color:#556987">${page.subtitle}</p>
    <div class="line" style="gap:8px;margin-bottom:16px">${badgesHtml}</div>
    ${page.sections.map(sec => `<article class="panel study" id="${sec.id}">
      <h2>${sec.title}</h2>
      <div class="rule"></div>
      ${sec.html}
    </article>`).join('')}
  </div>`;
}
