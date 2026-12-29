import { topics, groups } from './data/formulas.js';
import { BANK } from './bank.js';
import { state, saveState } from './state.js';
import { icon } from './icons.js';
import { formatMathHTML } from './math_render.js';

const byNumber = n => BANK.find(q => q.number === n);
const chapter = i => (i ? '第 ' + i + ' 章 · ' + groups[i] : groups[i]);

const related = {
  7:[23,24],23:[13,25],21:[21],97:[29,47,72,97,99,109],98:[15,48,98],85:[1,28,61,85],60:[6,30,60,86,100],
  69:[32,69,76,87],68:[17,26,33,49,68],2:[2,9,16,34,77,78],58:[7,31,35,57,58],
  110:[18,36,37,51,52,62,90,110],89:[8,38,89],102:[102,103],70:[3,70,80,91,114],111:[4,39,67,104,111],
  63:[20,40,63,64,73,92],10:[10,41,53,54,74,81,82,105,115],59:[19,42,59,79],
  106:[43,55,65,66,75,83,94,106,113],84:[14,44,84,93],11:[11,45,56,116],5:[5,96],107:[12,46,71,95,107,108,112,117]
};
const links = new Map(Object.entries(related).flatMap(([key, numbers]) => numbers.map(n => [n, Number(key)])));
export const topicFor = q => topics.find(t => t.practice === links.get(q.number));
export function prerequisite(q) {
  if (q.unit != null) return q;
  const n = ({ 13:25, 16:34, 22:31, 27:27, 50:31, 75:44, 78:34, 81:41, 88:31, 101:31, 106:44, 112:44 })[q.number] || topicFor(q)?.lesson;
  return byNumber(n);
}
const clean = s => s.normalize('NFKC').replace(/<[^>]+>/g, '').replace(/\s/g, '').toLowerCase();
const plainEq = html => html.replace(/<span class="fraction"><span>([^<]+)<\/span><span>([^<]+)<\/span><\/span>/g, '($1)/($2)').replace(/<br\s*\/?>/gi, ' ; ').replace(/<[^>]+>/g, '').trim();

const EXTRA_INFO = {
  'formula-97': { unit: 'IC：条；CPI：拍/条；f：Hz (1 GHz = 10⁹ Hz)；T：秒 (s)', cond: '适用于任意程序在单核上的 CPU 执行时间评估，常用来比较两台不同 ISA 或不同编译器的机器。', diff: '与 MIPS 的区别：MIPS = f(MHz)/CPI 忽略了指令条数 IC，跨指令集比较会失真。' },
  'formula-98': { unit: 'CPI：无量纲（拍/条）；MIPS：百万条指令/秒', cond: '多类指令混合时必须用动态执行占比加权求平均 CPI。', diff: '易与“算术平均”混淆：不能把各类 CPI 直接相加除以类数。' },
  'formula-60': { unit: 'p：时间占比（0~1）；n：局部加速倍数（>1）；加速比：无量纲', cond: '仅优化程序的一部分且其余部分耗时不变时使用。', diff: '注意 p 必须是“改进前占总时间的比例”，若题给指令占比，须先乘各类 CPI 换算成时间占比。' },
  'formula-106': { unit: '块大小/容量：字节 (B)；位数：bit', cond: '按字节编址的直接映射、组相联或全相联 Cache 地址切分。', diff: '区分“总行数”和“总组数”：组索引位数 = log₂(总组数)，其中 总组数 = 总行数 ÷ 路数。' },
  'formula-11': { unit: '命中时间/缺失代价：ns 或时钟周期；AMAT：与前两者同单位', cond: '单级 Cache 平均访存时间计算。', diff: '区分“缺失代价(额外开销)”与“缺失时总耗时”，套公式前先读清题意。' }
};

function detailHTML(t, compact) {
  const lesson = byNumber(t.lesson), practice = byNumber(t.practice);
  const starred = !!state.formulaStars?.[t.id];
  const weak = !!state.formulaWeak?.[t.id];
  const info = EXTRA_INFO[t.id] || {
    unit: '请核对各变量单位（B/bit、GHz/MHz、ns/ms/s）是否已统一后再代入。',
    cond: t.when,
    diff: '同类题常混用“位(bit) vs 字节(B)”或“10 的幂 vs 2 的幂”，列式前先标单位。'
  };
  const relNums = (related[t.practice] || [t.practice]).slice(0, 4);
  const relQs = relNums.map(n => byNumber(n)).filter(Boolean);

  return `<article class="fmBody">
    <div class="line" style="justify-content:space-between;gap:8px">
      <small>${chapter(t.ch)}</small>
      <div class="line" style="gap:6px">
        <button type="button" class="btn-outline btn-sm" data-fm-star="${t.id}">${icon(starred ? 'starFill' : 'star', 14)} ${starred ? '已收藏' : '收藏'}</button>
        <button type="button" class="btn-outline btn-sm" data-fm-weak="${t.id}" style="${weak ? 'border-color:var(--danger);color:var(--danger)' : ''}">${icon('alert', 14)} ${weak ? '已标不会' : '标记不会'}</button>
        <button type="button" class="btn-outline btn-sm" data-fm-copy="${t.id}">${icon('copy', 14)} 复制</button>
      </div>
    </div>
    <h2 style="margin-top:8px">${t.title}</h2>
    <p class="fmWhen"><b>解决什么问题：</b>${t.when}</p>

    <div class="fm-math-box">${formatMathHTML(t.eq)}</div>

    <div class="fm-meta-grid">
      <div class="fm-meta-box"><b>字母含义与直觉</b>${t.legend}</div>
      <div class="fm-meta-box"><b>变量单位与适用条件</b>${info.unit}<br><span style="color:var(--ink-3)">${info.cond}</span></div>
      <div class="fm-meta-box"><b>相似公式与易混辨析</b>${info.diff}</div>
    </div>

    <div class="fmExample">
      <h3>具体例题与数值代入</h3>
      <p style="margin:6px 0 8px"><b>例：</b>${t.example}</p>
      <ol>${t.work.map(step => '<li>' + step + '</li>').join('')}</ol>
    </div>

    <p class="fmWarn"><strong>常见错误提醒：</strong>${t.caution}</p>

    ${compact ? '' : `<div class="line fmLinks" style="gap:8px;margin-top:16px">
      <button type="button" class="btn-outline btn-sm" data-step="${lesson.id}">${icon('book', 14)} 回看第 ${t.lesson - 22} 课</button>
      ${relQs.map(rq => `<button type="button" class="btn-outline btn-sm" data-question="${rq.id}">真题 ${rq.code}</button>`).join('')}
      <button type="button" class="primary btn-sm end" data-question="${practice.id}">立即练代表题 ${practice.code} →</button>
    </div>`}
  </article>`;
}

const UNIT_QUIZ = [
  { q: '主频 2.5 GHz 对应的时钟周期 Tc 是多少纳秒 (ns)？', opts: ['0.4 ns', '4 ns', '0.25 ns'], ans: 0, exp: '1 ÷ 2.5 GHz = 0.4 ns（1 GHz 对应 1 ns，直接用 1 除以 GHz 数值）。' },
  { q: '16 KiB 的存储容量等于多少字节 (B)，需要几根地址线？', opts: ['16000 B，14 根', '16384 B，14 根', '16384 B，16 根'], ans: 1, exp: '16 KiB = 16 × 1024 = 2⁴ × 2¹⁰ = 2¹⁴ B = 16384 B，按字节编址需 14 位地址。' },
  { q: '3 个十六进制数字（如 0xFFF）正好对应多少个二进制位 (bit)？', opts: ['12 bit', '16 bit', '24 bit'], ans: 0, exp: '1 位十六进制 = 4 位二进制，3 × 4 = 12 bit。' }
];

function memoryHTML(matches, memIdx) {
  const t = matches[memIdx % matches.length] || topics[0];
  const distractors = topics.filter(x => x.id !== t.id).slice(0, 2);
  const choices = [t, ...distractors].sort((a, b) => a.title.localeCompare(b.title));
  const uq = UNIT_QUIZ[memIdx % UNIT_QUIZ.length];

  return `<div class="fm-mem-card">
    <div class="line" style="justify-content:space-between;margin-bottom:10px">
      <span class="tag tag-blue">记忆卡片 ${(memIdx % matches.length) + 1} / ${matches.length}</span>
      <div class="line" style="gap:8px">
        <button type="button" class="btn-outline btn-sm" id="btnMemToggle">${icon('eye', 14)} 显示 / 遮挡公式</button>
        <button type="button" class="primary btn-sm" id="btnMemNext">换一张 →</button>
      </div>
    </div>
    <h3>场景提示：${t.when}</h3>
    <p class="sub" style="margin:4px 0 10px">相关符号：${t.legend}</p>
    <div class="fm-math-box fm-blur" id="memFormulaBox" title="点击显示公式">${formatMathHTML(t.eq)}</div>
    <p class="sub" style="margin:0 0 16px">点击上方模糊区域或“显示/遮挡公式”核对答案，再口述一遍每个字母的单位。</p>

    <div class="rule"></div>
    <h3>快测 1 · 看题选公式</h3>
    <p style="margin:6px 0 10px">题目要求：<b>${t.example}</b> —— 应该优先套用哪个公式？</p>
    <div class="answers">
      ${choices.map(c => `<button type="button" data-mem-pick="${c.id === t.id ? '1' : '0'}" data-mem-ans="${t.title}">${c.title}</button>`).join('')}
    </div>
    <div id="memPickFb" class="sub" style="margin-top:8px"></div>

    <div class="rule"></div>
    <h3>快测 2 · 单位换算防错</h3>
    <p style="margin:6px 0 10px">${uq.q}</p>
    <div class="answers">
      ${uq.opts.map((o, oi) => `<button type="button" data-unit-pick="${oi === uq.ans ? '1' : '0'}" data-unit-exp="${uq.exp}">${o}</button>`).join('')}
    </div>
    <div id="unitPickFb" class="sub" style="margin-top:8px"></div>
  </div>`;
}

function calcHTML() {
  return `<div class="fmBody">
    <h2>交互公式计算台（同步显示完整推导步骤）</h2>
    <p class="sub" style="margin:4px 0 16px">修改任意参数，立刻观察结果如何变化，以及每一步怎么代入公式。</p>

    <section class="panel" style="margin-bottom:14px">
      <h3>1. CPU 执行时间与 MIPS（T = IC × CPI / f）</h3>
      <div class="fm-calc-grid">
        <label>指令数 IC (亿条)<input type="number" id="fcIc" value="6" min="0.1" step="0.5"></label>
        <label>平均 CPI (拍/条)<input type="number" id="fcCpi" value="2" min="0.1" step="0.1"></label>
        <label>主频 f (GHz)<input type="number" id="fcFreq" value="3" min="0.1" step="0.1"></label>
      </div>
      <div class="fm-calc-steps" id="fcCpuOut"></div>
    </section>

    <section class="panel" style="margin-bottom:14px">
      <h3>2. Amdahl 局部加速定律</h3>
      <div class="fm-calc-grid">
        <label>原总用时 (秒)<input type="number" id="fcBase" value="100" min="1" step="10"></label>
        <label>可改进部分占比 p (%)<input type="number" id="fcP" value="60" min="1" max="99" step="5"></label>
        <label>局部加速倍数 n<input type="number" id="fcN" value="3" min="1" step="0.5"></label>
      </div>
      <div class="fm-calc-steps" id="fcAmdahlOut"></div>
    </section>

    <section class="panel" style="margin-bottom:0">
      <h3>3. Cache 地址切分（Tag / Index / Offset）</h3>
      <div class="fm-calc-grid">
        <label>地址总位宽 (bit)<select id="fcAddr"><option value="16">16 位</option><option value="32" selected>32 位</option><option value="64">64 位</option></select></label>
        <label>Cache 总行数<select id="fcLines"><option value="4">4 行</option><option value="16" selected>16 行</option><option value="64">64 行</option><option value="256">256 行</option></select></label>
        <label>块大小 (字节)<select id="fcBlk"><option value="4">4 B</option><option value="16" selected>16 B</option><option value="32">32 B</option><option value="64">64 B</option></select></label>
        <label>相联度 (路数)<select id="fcWay"><option value="1">1 路 (直接映射)</option><option value="2" selected>2 路组相联</option><option value="4">4 路组相联</option></select></label>
      </div>
      <div class="fm-calc-steps" id="fcCacheOut"></div>
    </section>
  </div>`;
}

function bindCalcEvents(root) {
  const runCpu = () => {
    const ic = Math.max(0.01, Number(root.querySelector('#fcIc')?.value) || 6);
    const cpi = Math.max(0.01, Number(root.querySelector('#fcCpi')?.value) || 2);
    const f = Math.max(0.01, Number(root.querySelector('#fcFreq')?.value) || 3);
    const cycles = ic * cpi; // 亿拍
    const tc = 1 / f; // ns
    const sec = cycles / (f * 10); // 1 GHz = 10 亿拍/秒
    const mips = (f * 1000) / cpi;
    const out = root.querySelector('#fcCpuOut');
    if (out) out.innerHTML = `
      <div>① <b>总时钟周期数</b> = IC × CPI = ${ic} 亿 × ${cpi} = <b>${cycles.toFixed(2)} 亿拍</b></div>
      <div>② <b>时钟周期 T<sub>c</sub></b> = 1 / ${f} GHz = <b>${tc.toFixed(3)} ns</b>（每秒 ${ (f * 10).toFixed(1) } 亿拍）</div>
      <div>③ <b>CPU 执行时间 T</b> = ${cycles.toFixed(2)} 亿拍 ÷ ${(f * 10).toFixed(1)} 亿拍/秒 = <b>${sec.toFixed(4)} 秒</b>（${(sec * 1000).toFixed(1)} ms）</div>
      <div>④ <b>MIPS</b> = (${f} × 1000 MHz) ÷ ${cpi} = <b>${mips.toFixed(1)} MIPS</b></div>`;
  };
  const runAmdahl = () => {
    const base = Math.max(1, Number(root.querySelector('#fcBase')?.value) || 100);
    const p = Math.min(99, Math.max(1, Number(root.querySelector('#fcP')?.value) || 60)) / 100;
    const n = Math.max(1, Number(root.querySelector('#fcN')?.value) || 3);
    const fixed = base * (1 - p), optOld = base * p, optNew = optOld / n, totalNew = fixed + optNew;
    const speedup = base / totalNew, limit = 1 / (1 - p);
    const out = root.querySelector('#fcAmdahlOut');
    if (out) out.innerHTML = `
      <div>① <b>不可改进部分</b> = ${base} × (1 − ${(p*100).toFixed(0)}%) = <b>${fixed.toFixed(2)} 秒</b>（保持不变）</div>
      <div>② <b>可改进部分加速后</b> = ${optOld.toFixed(2)} ÷ ${n} = <b>${optNew.toFixed(2)} 秒</b></div>
      <div>③ <b>新总用时</b> = ${fixed.toFixed(2)} + ${optNew.toFixed(2)} = <b>${totalNew.toFixed(2)} 秒</b> → <b>整体加速比 = ${speedup.toFixed(3)}×</b></div>
      <div>④ <b>理论加速上限（n → ∞）</b> = 1 ÷ (1 − ${p.toFixed(2)}) = <b>${limit.toFixed(2)}×</b></div>`;
  };
  const runCache = () => {
    const addr = Number(root.querySelector('#fcAddr')?.value) || 32;
    const lines = Number(root.querySelector('#fcLines')?.value) || 16;
    const blk = Number(root.querySelector('#fcBlk')?.value) || 16;
    const way = Math.min(lines, Number(root.querySelector('#fcWay')?.value) || 2);
    const sets = Math.max(1, lines / way);
    const offB = Math.log2(blk), idxB = Math.log2(sets), tagB = addr - offB - idxB;
    const out = root.querySelector('#fcCacheOut');
    if (out) out.innerHTML = `
      <div>① <b>块内偏移 Offset</b> = log<sub>2</sub>(${blk} B) = <b>${offB} 位</b>（定位块内哪一个字节）</div>
      <div>② <b>总组数</b> = ${lines} 行 ÷ ${way} 路 = <b>${sets} 组</b> → <b>组索引 Index</b> = log<sub>2</sub>(${sets}) = <b>${idxB} 位</b></div>
      <div>③ <b>主存标志 Tag</b> = ${addr} − ${idxB} − ${offB} = <b>${tagB} 位</b></div>
      <div>④ <b>数据区总容量</b> = ${lines} × ${blk} B = <b>${lines * blk} B</b></div>`;
  };
  ['#fcIc', '#fcCpi', '#fcFreq'].forEach(s => root.querySelector(s)?.addEventListener('input', runCpu));
  ['#fcBase', '#fcP', '#fcN'].forEach(s => root.querySelector(s)?.addEventListener('input', runAmdahl));
  ['#fcAddr', '#fcLines', '#fcBlk', '#fcWay'].forEach(s => root.querySelector(s)?.addEventListener('change', runCache));
  runCpu(); runAmdahl(); runCache();
}

export function renderFormulas(root, initial = '', onChange = null) {
  const compact = root.tagName === 'DIALOG';
  let selected = topics.find(t => t.id === initial) || topics.find(t => t.practice === 97);
  let mode = initial === 'table' ? 'table' : 'learn'; // 'learn' | 'table' | 'memory' | 'calc'
  let filterFlag = 'all'; // 'all' | 'star' | 'weak'
  let memIdx = 0;

  root.innerHTML = `<div class="formulaView${compact ? ' mini' : ''}">
    <div class="fm-toolbar">
      <h1 style="margin:0">公式中心</h1>
      <div class="fm-tabs" role="tablist" aria-label="公式学习模式">
        <button type="button" data-fmode="learn" aria-pressed="true">${icon('book', 15)} 零基础讲解</button>
        <button type="button" data-fmode="table" aria-pressed="false">${icon('listChecks', 15)} 考前速查</button>
        ${compact ? '' : `<button type="button" data-fmode="memory" aria-pressed="false">${icon('eye', 15)} 公式记忆</button>
        <button type="button" data-fmode="calc" aria-pressed="false">${icon('calculator', 15)} 交互计算</button>`}
      </div>
      ${compact ? '<button type="button" class="btn-outline btn-sm end" data-close>关闭</button>' : `<button type="button" class="btn-outline btn-sm end fmPrint">${icon('printer', 15)} 打印总表</button>`}
    </div>
    <div class="fmLayout">
      <div class="fmNav">
        <div class="fmFilter">
          <input type="search" aria-label="搜索公式或变量" placeholder="搜公式名、变量(CPI/Tag)或题型">
          <select aria-label="筛选章节"><option value="">全部章节</option>${groups.map((g, i) => '<option value="' + i + '">' + chapter(i) + '</option>').join('')}</select>
        </div>
        <div class="line" style="gap:6px;margin-bottom:8px">
          <button type="button" class="btn-outline btn-sm" data-fflag="all">全部</button>
          <button type="button" class="btn-outline btn-sm" data-fflag="star">收藏</button>
          <button type="button" class="btn-outline btn-sm" data-fflag="weak">不会</button>
        </div>
        <select class="fmSelect" aria-label="快速选择公式"></select>
        <div class="fmList"></div>
      </div>
      <div class="fmResults"></div>
    </div>
  </div>`;

  const find = s => root.querySelector(s);
  const query = find('input[type="search"]'), ch = find('.fmFilter select'), menu = find('.fmSelect'), list = find('.fmList'), results = find('.fmResults');

  const draw = (scroll = false) => {
    const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matches = topics.filter(t =>
      (!ch.value || t.ch === +ch.value) &&
      (filterFlag === 'all' || (filterFlag === 'star' ? state.formulaStars?.[t.id] : state.formulaWeak?.[t.id])) &&
      terms.every(w => clean(t.title + t.html).includes(clean(w)))
    );
    if (matches.length && !matches.includes(selected)) selected = matches[0];

    root.querySelectorAll('[data-fmode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fmode === mode)));
    root.querySelectorAll('[data-fflag]').forEach(b => {
      const on = b.dataset.fflag === filterFlag;
      b.style.borderColor = on ? 'var(--primary)' : '';
      b.style.color = on ? 'var(--primary)' : '';
    });

    const hideNav = mode === 'calc';
    find('.fmNav').style.display = hideNav ? 'none' : '';
    find('.fmLayout').style.gridTemplateColumns = hideNav ? '1fr' : '';

    menu.hidden = !matches.length || mode !== 'learn';
    menu.innerHTML = matches.map(t => `<option value="${t.id}" ${t === selected ? 'selected' : ''}>${t.title}</option>`).join('');
    list.innerHTML = matches.map((t, i) =>
      (t.ch !== matches[i - 1]?.ch ? `<b>${chapter(t.ch)}</b>` : '') +
      `<button type="button" data-formula="${t.id}" aria-current="${mode === 'learn' && t === selected}"><span>${t.title}</span>${state.formulaStars?.[t.id] ? ' ★' : ''}${state.formulaWeak?.[t.id] ? ' !' : ''}</button>`
    ).join('');

    if (mode === 'calc') {
      results.innerHTML = calcHTML();
      bindCalcEvents(results);
    } else if (!matches.length) {
      results.innerHTML = `<div class="fmBody"><h2>没有匹配的公式</h2><p class="sub">试试搜索“CPI”“补码”“Cache”，或清空筛选条件。</p><button type="button" class="btn-outline btn-sm" data-clear>清空筛选</button></div>`;
    } else if (mode === 'table') {
      results.innerHTML = `<div class="fmTable">${matches.map((t, i) =>
        (matches[i - 1]?.ch !== t.ch ? `<h2>${chapter(t.ch)}</h2>` : '') +
        `<div class="fm-table-row">
          <button type="button" style="text-align:left;font-weight:600;color:var(--ink)" data-formula="${t.id}">${t.title}${state.formulaStars?.[t.id] ? ' ★' : ''}${state.formulaWeak?.[t.id] ? ' <span class="tag tag-danger">不会</span>' : ''}</button>
          <div class="fmMath">${formatMathHTML(t.eq)}</div>
          <div class="line" style="gap:6px;justify-content:flex-end">
            <button type="button" class="btn-outline btn-sm" data-fm-copy="${t.id}">复制</button>
            <button type="button" class="btn-outline btn-sm" data-formula="${t.id}">详解</button>
          </div>
        </div>`
      ).join('')}</div>`;
    } else if (mode === 'memory') {
      results.innerHTML = memoryHTML(matches, memIdx);
      const blurBox = results.querySelector('#memFormulaBox');
      blurBox?.addEventListener('click', () => blurBox.classList.toggle('revealed'));
      results.querySelector('#btnMemToggle')?.addEventListener('click', () => blurBox?.classList.toggle('revealed'));
      results.querySelector('#btnMemNext')?.addEventListener('click', () => { memIdx++; draw(); });
      results.querySelectorAll('[data-mem-pick]').forEach(b => b.onclick = () => {
        const ok = b.dataset.memPick === '1';
        b.className = ok ? 'hit' : 'miss';
        results.querySelector('#memPickFb').innerHTML = ok ? '<b class="yes-txt">✓ 选对了！</b>' : `<b class="no-txt">✗ 应使用：${b.dataset.memAns}</b>`;
      });
      results.querySelectorAll('[data-unit-pick]').forEach(b => b.onclick = () => {
        const ok = b.dataset.unitPick === '1';
        b.className = ok ? 'hit' : 'miss';
        results.querySelector('#unitPickFb').innerHTML = `<b class="${ok ? 'yes-txt' : 'no-txt'}">${ok ? '✓ 正确！' : '✗ 再记一下：'}</b> ${b.dataset.unitExp}`;
      });
    } else {
      results.innerHTML = detailHTML(selected, compact);
    }

    if (matches.length && !compact) onChange?.(mode === 'table' ? 'table' : selected.id);
    if (scroll) {
      if (compact) root.closest('dialog').scrollTop = 0;
      else window.scrollTo(0, 0);
    }
  };

  const pick = id => { selected = topics.find(t => t.id === id) || selected; mode = 'learn'; draw(true); };
  menu.onchange = () => pick(menu.value);
  query.oninput = () => draw();
  ch.onchange = () => { list.scrollTop = 0; draw(true); };

  find('.formulaView').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.fmode) { mode = b.dataset.fmode; draw(true); return; }
    if (b.dataset.fflag) { filterFlag = b.dataset.fflag; draw(); return; }
    if (b.dataset.formula) { pick(b.dataset.formula); return; }
    if (b.dataset.fmStar) {
      const id = b.dataset.fmStar;
      state.formulaStars[id] = !state.formulaStars[id];
      saveState(); draw(); return;
    }
    if (b.dataset.fmWeak) {
      const id = b.dataset.fmWeak;
      state.formulaWeak[id] = !state.formulaWeak[id];
      saveState(); draw(); return;
    }
    if (b.dataset.fmCopy) {
      const t = topics.find(x => x.id === b.dataset.fmCopy);
      if (t) {
        navigator.clipboard?.writeText(`${t.title}: ${plainEq(t.eq)}`).catch(() => {});
        const orig = b.textContent; b.textContent = '已复制';
        setTimeout(() => { b.textContent = orig; }, 1200);
      }
      return;
    }
    if (b.hasAttribute('data-clear')) { query.value = ch.value = ''; filterFlag = 'all'; draw(); query.focus(); return; }
    if (b.classList.contains('fmPrint')) {
      const old = mode; mode = 'table'; draw();
      window.print(); mode = old; draw();
    }
  };
  draw();
}

export function formulaButton(q) {
  const topic = topicFor(q);
  return `<button type="button" class="btn-outline btn-sm lookup" data-lookup="${topic?.id || 'table'}">${icon('sigma', 14)} 查公式</button>`;
}

export function openFormula(id) {
  const modal = document.createElement('dialog');
  modal.className = 'fmDialog';
  modal.setAttribute('aria-label', '随手查公式');
  document.body.append(modal);
  renderFormulas(modal, id);
  modal.onclose = () => modal.remove();
  const dismiss = () => { modal.close(); modal.remove(); };
  modal.querySelector('[data-close]').onclick = dismiss;
  modal.onclick = e => { if (e.target === modal) dismiss(); };
  modal.showModal();
  modal.querySelector('[data-close]').focus();
}
