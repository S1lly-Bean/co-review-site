// 统一题库索引，课外选读不计入考试进度
import { guides } from './data/guides.js';
import { pastChoices } from './data/past_choices.js';
import { pastProblems } from './data/past_problems.js';
import { quizQuestions, shortAnswers } from './data/quiz.js';

export const CHAPTER_META = [
  { id: 'ch1', num: 1, cn: '一', name: '计算机抽象与性能', short: '性能与抽象', icon: '⚡', bg: '#edf4ff', badge: '重点',
    exam: '建议复习：7 个伟大思想、响应时间 vs 吞吐量、CPU 时间公式、加权 CPI 与 Amdahl 定律计算。' },
  { id: 'ch2', num: 2, cn: '二', name: 'RISC-V 指令集', short: 'RISC-V 指令', icon: '🧩', bg: '#e8faf5', badge: '重点',
    exam: '建议复习：32 个寄存器约定、补码范围、6 种指令格式编码、寻址方式、C 代码 ↔ RISC-V 汇编。' },
  { id: 'ch3', num: 3, cn: '三', name: 'IEEE 754 浮点数', short: '浮点表示', icon: '🔢', bg: '#f3eeff', badge: '重点 · 运算不考',
    exam: '重点表示法（单/双精度及自定义格式偏阶、隐藏位、规格化）；老师明确浮点加减乘除运算不考。' },
  { id: 'ch4', num: 4, cn: '四', name: '单周期与五级流水线', short: '处理器与流水线', icon: '⚙️', bg: '#fff4e5', badge: '核心重点',
    exam: '核心大题章：背熟单周期与 5 级流水线数据通路与控制信号，掌握结构/数据/控制冒险与前递、停顿、分支预测。' },
  { id: 'ch5', num: 5, cn: '五', name: 'Cache 与虚拟存储', short: '存储层次', icon: '💾', bg: '#e8f6ff', badge: '核心重点',
    exam: '核心大题章：Cache 三种映射与地址划分、LRU 命中追踪、写策略、AMAT、页表虚实地址转换与 TLB；海明码不考。' },
  { id: 'ch6', num: 6, cn: '六', name: '输入输出系统 (I/O)', short: 'I/O 系统', icon: '🔌', bg: '#f1f5f9', badge: '拓展 · 不考',
    exam: '老师明确第 6 章 I/O 系统期末不考，本站完整保留课件与要点供拓展查阅。' }
];

export const CHAPTER_BY_ID = Object.fromEntries(CHAPTER_META.map(c => [c.id, c]));

import { recent } from './data/recent.js';
import { steps } from './data/path.js';
import { extraShort } from './data/short.js';
const unified = [...recent,...steps,...extraShort];

pastChoices.forEach((q, idx) => {
  unified.push({
    id: q.id,
    ch: q.ch,
    kind: '选择',
    source: q.year,
    title: q.q.replace(/<[^>]+>/g, '').slice(0, 42),
    stem: q.q,
    options: q.options,
    answer: q.answer,
    explain: q.explain,
    order: 100 + idx
  });
});

quizQuestions.forEach((q, idx) => {
  unified.push({
    id: q.id,
    ch: q.ch,
    kind: '选择',
    source: '考前精选',
    title: q.q.replace(/<[^>]+>/g, '').slice(0, 42),
    stem: q.q,
    options: q.options,
    answer: q.answer,
    explain: q.explain,
    order: 200 + idx
  });
});

pastProblems.forEach((p, idx) => {
  unified.push({
    id: p.id,
    ch: p.ch,
    kind: '综合大题',
    subType: p.type,
    source: p.year,
    title: p.title,
    stem: p.question,
    explain: p.solution,
    order: 300 + idx
  });
});

const shortChMap = ['ch4', 'ch4', 'ch5', 'ch5'];
shortAnswers.forEach((sa, idx) => {
  unified.push({
    id: `sa-${idx + 1}`,
    ch: shortChMap[idx] || 'ch4',
    kind: '高频简答',
    source: '考前精选',
    title: sa.q.replace(/^\d+\.\s*/, ''),
    stem: sa.q,
    explain: sa.a,
    order: 400 + idx
  });
});

unified.forEach(q => {
  Object.assign(q,guides[q.id])
  if(q.number){
    q.code='#'+String(q.number).padStart(3,'0')

  }
  const chName = CHAPTER_BY_ID[q.ch]?.name || '';
  q._search = [q.source, q.kind, q.title, chName, q.code, q.stem, q.options?.join(" "), q.explain,q.hint,q.walk,q.check]
    .join(' ').replace(/<[^>]+>/g, ' ').toLowerCase();
});

export const BANK = unified.filter(q=>q.ch!=='ch6');
export const BANK_BY_ID = Object.fromEntries(BANK.map(q => [q.id, q]));
export const SOURCES = [...new Set(BANK.map(q => q.source))];

export function getChapterQuestions(chId) {
  return BANK.filter(q => q.ch === chId);
}

export function countMastered(qs, log) {
  let c = 0;
  for (let i = 0; i < qs.length; i++) if (log[qs[i].id]?.pass) c++;
  return c;
}
