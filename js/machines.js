import { circuit } from './circuit.js';
import { renderLabsHTML, bindLabEvents } from './tools.js';
import { icon } from './icons.js';
import { bindImageFallbacks } from './math_render.js';

const by = id => document.getElementById(id);
const range = n => Array.from({ length: n }, (_, i) => i);
const opts = arr => arr.map(v => `<option>${v}</option>`).join('');
const diagram = p => `<details style="margin-top:10px"><summary>对照课件完整通路 · 第四章 P${p}</summary><button type="button" data-open-deck="ch4" data-page="${p}" style="display:block;width:100%"><img alt="第四章数据通路" data-fallback-text="当前离线预览未附带高清课件图片（第 4 章 P${p}），请结合上方交互式 SVG 数据通路与控制信号表学习。" src="slides/ch4/page-0${p}.jpg"></button></details>`;

const LAB_LIST = [
  { id: 'binLab',  name: '二进制与进制转换', goal: '直观理解 8 位二进制、十六进制与补码的对应关系', prereq: 'step-0-0', prereqLabel: '第 1 课 · 二进制开关', qid: 'step-0-2' },
  { id: 'perf',    name: 'CPU 性能与 Amdahl', goal: '观察 IC、CPI、主频与局部加速比如何影响总执行时间', prereq: 'step-1-2', prereqLabel: '第 7 课 · CPU 执行时间', qid: 'pb-21-1' },
  { id: 'asmLab',  name: '汇编与内存读写', goal: '逐行观察 RISC-V 指令如何修改寄存器与读取内存数组', prereq: 'step-2-0', prereqLabel: '第 9 课 · 寄存器与指令', qid: 'paper-2-16' },
  { id: 'stackLab',name: '递归函数与调用栈', goal: '看清每次递归调用为何要开栈、保存 ra 以及逐层返回过程', prereq: 'step-2-2', prereqLabel: '第 11 课 · 内存与栈', qid: 'pb-24-rec' },
  { id: 'fp',      name: 'IEEE 754 浮点数', goal: '掌握任意自定义与标准浮点格式的符号/阶码/尾数编解码', prereq: 'step-3-1', prereqLabel: '第 15 课 · 浮点编码', qid: 'pb-24-fp' },
  { id: 'core',    name: '单周期 CPU 通路', goal: '沿数据通路追踪 7 条核心指令经过的部件与控制信号', prereq: 'step-4-0', prereqLabel: '第 17 课 · 数据通路', qid: 'pb-24-dp' },
  { id: 'pipe',    name: '五级流水线与冒险', goal: '理解加载-使用停顿、EX/MEM 前递、结构冒险与分支冲刷', prereq: 'step-4-2', prereqLabel: '第 19 课 · 流水线冒险', qid: 'pb-24-pipe' },
  { id: 'predict', name: '动态分支预测', goal: '对比 1 位与 2 位饱和计数器在循环序列中的预测准确率', prereq: 'step-4-3', prereqLabel: '第 20 课 · 分支预测', qid: 'p19b-8' },
  { id: 'cache',   name: 'Cache 映射与替换', goal: '模拟直接映射/组相联/全相联下的地址切分与 LRU 替换', prereq: 'step-5-1', prereqLabel: '第 22 课 · Cache 映射', qid: 'pb-24-cache' },
  { id: 'vm',      name: '虚存、TLB 与页表', goal: '追踪虚拟地址经 TLB、页表翻译为物理地址及缺页处理流程', prereq: 'step-5-3', prereqLabel: '第 24 课 · 虚拟地址转换', qid: 'pb-24-vm' }
];

function labMetaHTML(meta) {
  return `<div class="lab-meta-bar">
    <div class="lab-meta-item"><b>实验目标</b>${meta.goal}</div>
    <div class="lab-meta-item"><b>前置知识</b><button type="button" class="link" style="min-height:26px;padding:0" data-step="${meta.prereq}">${meta.prereqLabel} →</button></div>
    <div class="lab-meta-item"><b>配套练习</b><button type="button" class="link" style="min-height:26px;padding:0" data-question="${meta.qid}">去做对应考题 →</button></div>
  </div>`;
}

export function labs(initialId = '') {
  const activeId = LAB_LIST.some(l => l.id === initialId) ? initialId : LAB_LIST[0].id;
  return `<div class="lab-shell" id="machines">
    <div class="line" style="justify-content:space-between">
      <div>
        <h1 style="margin-bottom:4px">交互式可视化实验台</h1>
        <p class="sub" style="margin:0">共 ${LAB_LIST.length} 个核心硬件实验 · 支持单步执行、回看上一步与实时状态高亮</p>
      </div>
    </div>

    <div class="lab-switcher" role="tablist" aria-label="选择交互实验">
      ${LAB_LIST.map(l => `<button type="button" class="lab-tab${l.id === activeId ? ' active' : ''}" data-pick-lab="${l.id}" aria-selected="${l.id === activeId}">${l.name}</button>`).join('')}
    </div>

    <div class="lab-pane" data-lab-pane="binLab" ${activeId !== 'binLab' ? 'hidden' : ''}>
      ${labMetaHTML(LAB_LIST[0])}
      <section class="panel" id="binLab">
        <h2>8 位二进制开关、十六进制与补码转换器</h2>
        <p class="sub" style="margin:4px 0 12px">点击下方任意开关翻转 0/1，实时观察无符号十进制、8 位有符号补码和十六进制变化。</p>
        <div id="bin8Box"></div>
      </section>
    </div>

    <div class="lab-pane" data-lab-pane="asmLab" ${activeId !== 'asmLab' ? 'hidden' : ''}>
      ${labMetaHTML(LAB_LIST[2])}
      <section class="panel" id="asmLab">
        <h2>RISC-V 汇编逐行执行：把内存中三个数相加</h2>
        <p class="sub" style="margin:4px 0 12px">地址 100 起存放三个 4B 整数，<code>x8</code> 初始指向地址 100。修改数值后单步执行，观察每拍哪个寄存器发生变化。</p>
        <div class="line" style="margin-bottom:12px">
          ${[2, 3, 4].map((n, i) => `<label>地址 ${100 + i * 4} <input type="number" class="operand" value="${n}" style="width:82px"></label>`).join('')}
          <button type="button" class="btn-outline btn-sm" id="restartAsm">${icon('refresh', 14)} 用新数字重算</button>
        </div>
        <div id="program"></div>
      </section>
    </div>

    <div class="lab-pane" data-lab-pane="stackLab" ${activeId !== 'stackLab' ? 'hidden' : ''}>
      ${labMetaHTML(LAB_LIST[3])}
      <section class="panel" id="stackLab">
        <h2>递归函数与调用栈（以 fact(n) 为例）</h2>
        <p class="sub" style="margin:4px 0 12px">观察每次调用 <code>jal</code> 前如何用 <code>addi sp, sp, -16</code> 开辟栈帧、保存 <code>ra</code> 和当前 <code>n</code>，以及触底后如何逐层返回。</p>
        <div class="line" style="margin-bottom:12px">
          <label>选择输入 n：<select id="stackN"><option value="2">fact(2) = 2</option><option value="3" selected>fact(3) = 6</option><option value="4">fact(4) = 24</option></select></label>
        </div>
        <div id="stackStage"></div>
      </section>
    </div>

    <div class="lab-pane" data-lab-pane="core" ${activeId !== 'core' ? 'hidden' : ''}>
      ${labMetaHTML(LAB_LIST[5])}
      <section class="panel" id="core">
        <h2>单周期 CPU 数据通路与控制信号</h2>
        <p class="sub" style="margin:4px 0 12px">初始状态：PC = 200、x8 = 100、x2 = 7、内存[108] = 42。选择不同指令，按逻辑阶段追踪数据流与控制信号。</p>
        <div class="line" style="margin-bottom:12px">
          <select aria-label="指令" id="op">${opts(['lw', 'sw', 'add', 'sub', 'and', 'or', 'beq'])}</select>
          <code id="asm" style="font-size:15px;padding:6px 10px;border-radius:6px;background:var(--inline-code-bg);color:var(--inline-code-ink)"></code>
        </div>
        <div id="route"></div>
      </section>
    </div>

    <div class="lab-pane" data-lab-pane="pipe" ${activeId !== 'pipe' ? 'hidden' : ''}>
      ${labMetaHTML(LAB_LIST[6])}
      <section class="panel" id="pipe">
        <h2>五级流水线时空图、冒险与前递</h2>
        <p class="sub" style="margin:4px 0 12px">竖看同一时钟周期的硬件占用，横看单条指令的五个阶段（IF / ID / EX / MEM / WB）。</p>
        <select id="scenario" aria-label="流水线场景" style="margin-bottom:12px">${opts(['加载后立即使用', '算术前递', '单端口结构冒险', '分支猜错 · EX 判定'])}</select>
        <div id="timeline"></div>
        ${diagram(72)}
      </section>
    </div>

    <div class="lab-pane" data-lab-pane="predict" ${activeId !== 'predict' ? 'hidden' : ''}>
      ${labMetaHTML(LAB_LIST[7])}
      <section class="panel" id="predict">
        <h2>动态分支预测（1 位 vs 2 位饱和计数器）</h2>
        <p class="sub" style="margin:4px 0 12px">T 表示跳转，N 表示不跳。先预测下一步，再观察计数器状态迁移与累计准确率。</p>
        <div class="line" style="margin-bottom:12px">
          <select id="counter" aria-label="位数">${opts(['2 位', '1 位'])}</select>
          <select id="initial" aria-label="初始状态"></select>
          <input aria-label="实际分支序列" id="seq" value="T,T,N,T,T,T" maxlength="128">
          <button type="button" class="primary btn-sm" id="guess">逐次预测</button>
        </div>
        <div id="history"></div>
      </section>
    </div>

    <div class="lab-pane" data-lab-pane="vm" ${activeId !== 'vm' ? 'hidden' : ''}>
      ${labMetaHTML(LAB_LIST[9])}
      <section class="panel" id="vm">
        <h2>虚拟地址、TLB 与页表转换</h2>
        <p class="sub" style="margin:4px 0 12px">16 位虚拟地址，页大小 4 KiB（高 4 位为 VPN，低 12 位为页内偏移）。TLB 初始含 3→8，页表另含 5→2。试试依次访问 312A、512A、912A、912B。</p>
        <div class="line" style="margin-bottom:12px">
          <input id="va" aria-label="十六进制虚拟地址" value="312A" maxlength="6" style="width:120px">
          <button type="button" class="primary btn-sm" id="translate">翻译并访问</button>
          <button type="button" class="btn-outline btn-sm" id="clearTLB">${icon('refresh', 14)} 重置 TLB</button>
        </div>
        <div id="mapping"></div>
      </section>
    </div>

    ${renderLabsHTML(activeId, LAB_LIST)}
  </div>`;
}

const table = (heads, rows) => `<div class="table-wrapper"><table><thead><tr>${heads.map(x => '<th>' + x + '</th>').join('')}</tr></thead><tbody>${rows.map(row => '<tr>' + row.map(v => '<td>' + v + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`;

function walk(el, frames, draw, initial = 0) {
  let pos = initial;
  function paint() {
    const pct = frames > 1 ? Math.round((pos / (frames - 1)) * 100) : 100;
    const controls = `<div class="lab-pace-bar pace" role="toolbar" aria-label="步骤控制">
      <div class="lab-pace-actions">
        <button type="button" class="btn-outline btn-sm" data-walk="prev" ${pos === 0 ? 'disabled' : ''}>← 上一步</button>
        <span class="lab-pace-counter" aria-live="polite">第 <b>${pos + 1}</b> / ${frames} 步</span>
        <button type="button" class="primary btn-sm" data-walk="next">${pos === frames - 1 ? '重新演示 ↺' : '下一步 →'}</button>
      </div>
      <div class="lab-pace-progress" aria-hidden="true"><span style="inline-size:${pct}%"></span></div>
    </div>`;
    el.innerHTML = controls + `<div class="lab-walk-body">${draw(pos)}</div>`;
    bindImageFallbacks(el);
    const grid = el.querySelector('.table-wrapper');
    if (grid && grid.scrollWidth > grid.clientWidth) grid.scrollLeft = pos * 49;
    const prev = el.querySelector('[data-walk="prev"]');
    const next = el.querySelector('[data-walk="next"]');
    prev.onclick = () => { pos--; paint(); };
    next.onclick = () => { pos = (pos + 1) % frames; paint(); };
  }
  paint();
}

function bindBin8() {
  const el = by('bin8Box');
  if (!el) return;
  let val = 42; // 0010 1010 = 0x2A
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];
  const paint = () => {
    const bin = val.toString(2).padStart(8, '0');
    const signed = val >= 128 ? val - 256 : val;
    const hex = '0x' + val.toString(16).toUpperCase().padStart(2, '0');
    el.innerHTML = `
      <div class="switches" style="grid-template-columns:repeat(8,minmax(44px,1fr));gap:6px;margin-bottom:12px">
        ${weights.map((w, i) => {
          const on = !!(val & w);
          return `<button type="button" data-b8="${w}" aria-pressed="${on}"><strong>${on ? 1 : 0}</strong><span>${i === 0 ? '±128' : '+' + w}</span></button>`;
        }).join('')}
      </div>
      <div class="lab-meta-bar">
        <div class="lab-meta-item"><b>二进制（按 4 位分组）</b><code>${bin.slice(0, 4)} ${bin.slice(4)}</code></div>
        <div class="lab-meta-item"><b>十六进制</b><code>${hex}</code></div>
        <div class="lab-meta-item"><b>无符号十进制</b><b>${val}</b></div>
        <div class="lab-meta-item"><b>8 位有符号补码</b><b>${signed}</b>${val >= 128 ? '（最高位为 1，权重 −128）' : ''}</div>
      </div>
      <div class="line" style="gap:8px">
        <button type="button" class="btn-outline btn-sm" data-bpreset="42">示例：0x2A (42)</button>
        <button type="button" class="btn-outline btn-sm" data-bpreset="251">示例：−5 的补码 (0xFB)</button>
        <button type="button" class="btn-outline btn-sm" data-bpreset="0">全部清零</button>
      </div>`;
    el.querySelectorAll('[data-b8]').forEach(b => b.onclick = () => { val ^= Number(b.dataset.b8); paint(); });
    el.querySelectorAll('[data-bpreset]').forEach(b => b.onclick = () => { val = Number(b.dataset.bpreset); paint(); });
  };
  paint();
}

function bindStackLab() {
  const el = by('stackStage'), sel = by('stackN');
  if (!el || !sel) return;
  const run = () => {
    const N = Number(sel.value) || 3;
    const frames = [];
    let sp = 1000;
    const stack = [];
    frames.push({ sp, a0: N, stack: [], what: `外部调用 fact(${N})，参数 a0 = ${N}，栈指针 sp = ${sp}。`, why: '尚未进入递归，栈帧为空。', next: `因为 ${N} > 1，需要保存现场后递归调用 fact(${N - 1})。` });
    for (let k = N; k >= 1; k--) {
      if (k > 1) {
        sp -= 16;
        stack.push({ addr: sp, ra: k === N ? 'main+4' : `fact_ret(${k + 1})`, n: k });
        frames.push({ sp, a0: k - 1, stack: [...stack], what: `第 ${N - k + 1} 层：sp 减 16 → ${sp}，将 ra 与当前 n=${k} 压栈，令 a0 = ${k - 1}，执行 jal fact。`, why: 'jal 会覆盖返回地址寄存器 ra，且返回后还要乘以本层的 n，因此必须先存入栈帧。', next: k - 1 === 1 ? '下一层遇到基例 n=1，停止继续开栈！' : `继续向下开栈调用 fact(${k - 2})。` });
      } else {
        frames.push({ sp, a0: 1, stack: [...stack], what: `到达基例 fact(1)：直接令返回值 a0 = 1，执行 jalr x0, 0(ra) 返回上一层。`, why: '基例不需要再调用自己，所以无需修改 sp。', next: '开始逐层弹栈恢复 ra 与 n，并把返回值相乘。' });
      }
    }
    let acc = 1;
    for (let k = 2; k <= N; k++) {
      const top = stack.pop();
      sp += 16;
      const oldAcc = acc;
      acc *= k;
      frames.push({ sp, a0: acc, stack: [...stack], what: `回到 n=${k} 层：从栈中取出 n=${k} 与 ra，sp 加 16 → ${sp}，计算 a0 = ${oldAcc} × ${k} = ${acc} 并返回。`, why: '必须先用 ld 读回数据，再把 sp 恢复，保证栈平衡。', next: k === N ? `全部栈帧已释放（sp 回到 1000），最终结果 a0 = ${acc}！` : `继续返回给 n=${k + 1} 层。` });
    }
    walk(el, frames.length, i => {
      const f = frames[i];
      const rows = f.stack.length
        ? f.stack.slice().reverse().map((s, idx) => [`0x${s.addr}`, s.ra, s.n, idx === 0 ? '← 当前 sp 栈顶' : ''])
        : [['—', '（空栈）', '—', 'sp = 1000']];
      return `
        <div class="lab-meta-bar">
          <div class="lab-meta-item"><b>当前寄存器</b><code>sp = ${f.sp}</code> · <code>a0 = ${f.a0}</code></div>
          <div class="lab-meta-item"><b>当前发生了什么</b>${f.what}</div>
          <div class="lab-meta-item"><b>为什么这样做</b>${f.why}</div>
          <div class="lab-meta-item"><b>下一步预告</b>${f.next}</div>
        </div>
        ${table(['栈帧地址', '保存的 ra', '保存的 n', '状态'], rows)}`;
    });
  };
  sel.onchange = run;
  run();
}

function core() {
  const op = by('op').value, L = op === 'lw', S = op === 'sw', B = op === 'beq', M = L || S;
  const v = { add: 107, sub: 93, and: 4, or: 103 }[op];
  const stages = ['PC', '指令存储器', '寄存器组', 'ALU', ...(M ? ['数据存储器'] : []), ...(B ? ['PC 选择器'] : S ? [] : ['写回选择器', 'x5'])];
  const codes = L ? '11110000' : S ? '1X001000' : B ? '0X000101' : '00100010';
  const signals = ['ALUSrc', 'MemtoReg', 'RegWrite', 'MemRead', 'MemWrite', 'Branch', 'ALUOp₁', 'ALUOp₀'];
  const calc = M ? '选择立即数 8，算出地址 100 + 8 = 108。' : B ? '100 − 7 ≠ 0，Zero = 0。' : '100 ' + op + ' 7 = ' + v + '。' + (['and', 'or'].includes(op) ? '按位运算，100 和 7 分别写成 01100100 和 00000111。' : '');
  by('asm').textContent = M ? op + ' ' + (S ? 'x2' : 'x5') + ', 8(x8)' : B ? 'beq x8, x2, +16' : op + ' x5, x8, x2';
  const lines = ['PC 把 200 送到指令存储器。另一条线并行计算 PC + 4 = 204。', '取出指令。主控制器看操作码，决定使用哪些部件。', L ? '读出基址 x8 = 100。' : '读出 x8 = 100，x2 = 7。' + (S ? '注意把 7 留给内存写端。' : ''), calc,
    ...(M ? [L ? 'MemRead = 1，读出地址 108 中的数 42。' : 'MemWrite = 1，将 7 写入地址 108。不写寄存器，下一条 PC = 204。'] : []),
    ...(B ? ['Branch 与 Zero 同为 1 才跳。这里不相等，选 204 而非 216。'] : S ? [] : [L ? 'MemtoReg = 1，选内存的 42，不选地址 108。' : 'MemtoReg = 0，直接选 ALU 的结果。', 'RegWrite = 1，把 ' + (L ? 42 : v) + ' 存入 x5。下一条 PC = 204。'])];
  walk(by('route'), stages.length, i => `<div class="core-stage">
      ${circuit(op, i)}
      <small class="lab-legend">橙色为当前部件，绿色为已走过的数据线，虚线为控制信号。小屏可左右滑动。</small>
    </div>
    <div class="core-details">
      <div class="flow">${stages.map((s, j) => `<span class="${j === i ? 'now' : j < i ? 'past' : ''}">${s}</span>`).join(' → ')}</div>
      <p class="worked">${lines[i]}</p>
      <div class="signals">${signals.map((s, j) => `<code class="${codes[j] === '1' ? 'past' : ''}">${s} ${codes[j]}</code>`).join('')}</div>
      <p class="sub" style="margin:0">X 表示无关项。ALUOp 是两位编码。</p>
    </div>
    ${diagram(B ? 27 : L ? 26 : S ? 24 : 25)}`);
}

const cases = [
  [['lw x5,0(x1)', 'add x6,x5,x2', 'sub x7,x6,x3'], ['FDEMW---', '-FDoEMW-', '--FoDEMW'], { 3: '加载数据要到本拍结束才有。冻结 IF/ID 和 PC，EX 插入气泡。', 4: 'MEM/WB → EX，把读到的 x5 送给 add。', 5: 'EX/MEM → EX，将 add 的 x6 前递给 sub。' }],
  [['add x5,x1,x2', 'sub x6,x5,x3'], ['FDEMW-', '-FDEMW'], { 2: '本拍结束时 ALU 算出 x5。', 3: 'EX/MEM → EX，直接把 x5 交给 sub，无须等 WB。' }],
  [['lw x5,0(x1)', 'add x3,x1,x2', 'sub x7,x8,x9', 'or x4,x8,x9'], ['FDEMW----', '-FDEMW---', '--FDEMW--', '---oFDEMW'], { 3: '唯一端口被 lw 的 MEM 占用，第四条取指延后。分开指令和数据存储器可避免这次冲突。' }],
  [['beq x1,x1,L', '错误路径 1', '错误路径 2', 'L: add x5,x2,x3'], ['FDEMW---', '-FDx----', '--Fx----', '---FDEMW'], { 2: 'EX 判断相等，应当跳转。ID 和 IF 的两条指令都走错了。', 3: '清掉两条错误指令，重新从 L 取指。' }]
];

function pipe() {
  const [ins, rows, tips] = cases[by('scenario').selectedIndex], len = rows[0].length;
  const stage = { F: 'IF', D: 'ID', E: 'EX', M: 'MEM', W: 'WB', o: '停', x: '冲刷', '-': '·' };
  const attempt = [];
  walk(by('timeline'), len, i => {
    const old = by('timeline').querySelector('details');
    const opened = old?.open;
    if (old && old.dataset.case === ins[0]) old.querySelectorAll('.cell').forEach((c, j) => attempt[j] = c.value);
    const out = table(['指令', ...range(len).map(t => 'C' + (t + 1))], rows.map((r, j) => [ins[j], ...Array.from(r, (s, k) => `<span class="${k === i ? 'now' : s === 'o' || s === 'x' ? 'miss' : ''}">${k <= i ? stage[s] : '·'}</span>`)]));
    return out + `<p class="worked">第 ${i + 1} 拍 · ${tips[i] || ins.map((s, j) => rows[j][i] !== '-' ? s + ' 在 ' + stage[rows[j][i]] : '').filter(Boolean).join('，')}</p>
      <details data-case="${ins[0]}" ${opened ? 'open' : ''}><summary>自己填一遍时空图</summary><p class="sub">填 IF、ID、EX、MEM、WB、停、冲刷。空格留空。</p>
      ${table(['指令', ...range(len).map(t => t + 1)], rows.map((r, j) => [ins[j], ...Array.from(r, (s, k) => `<input value="${(attempt[j * len + k] || '').replace(/[^a-zA-Z停冲刷]/g, '')}" aria-label="第${j + 1}条 第${k + 1}拍" class="cell" data-key="${s === '-' ? '' : stage[s]}">`)]))}
      <div class="line" style="margin-top:8px"><button type="button" id="markGrid" class="btn-outline btn-sm">检查填写</button><output id="gridScore"></output></div></details>`;
  }, 0);
}

export function trace(seq, bits, start) {
  let n = start;
  return Array.from(seq, (s, i) => {
    const prev = n, g = n >= bits ? 'T' : 'N';
    n = Math.max(0, Math.min(2 * bits - 1, n + (s === 'T' ? 1 : -1)));
    return [i + 1, prev, g, s, g === s ? '✓' : '错', n];
  });
}

function predict() {
  const bits = parseInt(by('counter').value), seq = by('seq').value.toUpperCase().split(/[，,\s]+/).map(x => x === 'NT' ? 'N' : x).join('');
  const out = by('history');
  if (!/^[TN]{1,64}$/.test(seq)) { out.textContent = '请输入 1–64 个 T 或 N，可用逗号分隔。'; return; }
  const rows = trace(seq, bits, by('initial').selectedIndex);
  walk(out, rows.length, i => {
    const part = rows.slice(0, i + 1), right = part.filter(r => r[4] === '✓').length;
    return table(['次序', '原状态', '预测', '实际', '判断', '新状态'], part) + `<p>当前正确 ${right} / ${i + 1}，准确率 ${(100 * right / (i + 1)).toFixed(1)}%。</p>`;
  });
}

function vm() {
  const tlb = new Map([[3, 8]]), pages = new Map([[3, 8], [5, 2]]);
  let free = 0;
  by('translate').onclick = () => {
    const raw = by('va').value.trim(), out = by('mapping');
    if (!/^(0x)?[0-9a-f]{1,4}$/i.test(raw)) { out.textContent = '输入 1 到 4 位十六进制数。'; return; }
    const v = parseInt(raw, 16), vpn = v >> 12, off = (v & 4095).toString(16).toUpperCase().padStart(3, '0');
    const hit = tlb.has(vpn), fault = !pages.has(vpn);
    if (fault) { while ([...pages.values()].includes(free)) free++; pages.set(vpn, free); }
    const ppn = pages.get(vpn);
    tlb.set(vpn, ppn);
    const hex = n => n.toString(16).toUpperCase();
    out.innerHTML = `<div class="worked">① 高 4 位 VPN = ${hex(vpn)}，低 12 位偏移 = ${off}。<br>② ${hit ? 'TLB 命中，直接取页框号。' : fault ? 'TLB 缺失，查页表发现缺页。调页、更新页表并补入 TLB。' : 'TLB 缺失，但页已驻留。查页表并补入 TLB。'}<br>③ PPN = ${hex(ppn)}，偏移不变。物理地址 <b>0x${hex(ppn) + off}</b>。</div><p class="sub" style="margin-top:8px">当前 TLB 映射：${[...tlb].map(([a, b]) => `<code>${hex(a)} → ${hex(b)}</code>`).join(' ')}</p>`;
  };
  by('clearTLB').onclick = () => { tlb.clear(); tlb.set(3, 8); pages.clear(); pages.set(3, 8); pages.set(5, 2); free = 0; by('mapping').innerHTML = ''; };
  by('translate').click();
}

function asmLab() {
  const vals = [...document.querySelectorAll('.operand')].map(i => Number(i.value) || 0);
  const code = ['addi x5, x0, 0', 'addi x6, x0, 3', 'loop: lw x7, 0(x8)', 'add x5, x5, x7', 'addi x8, x8, 4', 'addi x6, x6, -1', 'bne x6, x0, loop'];
  const traceSteps = [];
  let x5 = 0, x6 = 3, x7 = 0, x8 = 100;
  traceSteps.push([0, { x5, x6: 0, x7, x8 }, 'x5', '把累加和清零。']);
  traceSteps.push([1, { x5, x6, x7, x8 }, 'x6', '把剩余次数设成 3。']);
  for (let i = 0; i < 3; i++) {
    x7 = vals[i]; traceSteps.push([2, { x5, x6, x7, x8 }, 'x7', '从地址 ' + x8 + ' 读出第 ' + (i + 1) + ' 个数 ' + x7 + '。']);
    x5 += x7; traceSteps.push([3, { x5, x6, x7, x8 }, 'x5', '累加进 x5，现在和为 ' + x5 + '。']);
    x8 += 4; traceSteps.push([4, { x5, x6, x7, x8 }, 'x8', '每个整数占 4 字节，地址向后移 4。']);
    x6--; traceSteps.push([5, { x5, x6, x7, x8 }, 'x6', '剩余次数减 1，还剩 ' + x6 + ' 次。']);
    traceSteps.push([6, { x5, x6, x7, x8 }, '', x6 ? 'x6 不是 0，跳回 loop 继续。' : 'x6 变成 0，不跳，循环结束。']);
  }
  walk(by('program'), traceSteps.length, i => {
    const [line, regs, changed, note] = traceSteps[i];
    return `<pre>${code.map((c, j) => `<span class="${j === line ? 'now' : ''}">${c}</span>`).join('\n')}</pre>
      <div class="signals">${Object.entries(regs).map(([k, v]) => `<code class="${k === changed ? 'past' : ''}">${k} = ${v}</code>`).join('')}</div>
      <p class="worked">${note}</p>`;
  });
}

export function bindMachines(initialId = '') {
  const root = by('machines');
  if (!root) return;
  const switchLab = id => {
    root.querySelectorAll('[data-pick-lab]').forEach(b => {
      const on = b.dataset.pickLab === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    root.querySelectorAll('[data-lab-pane]').forEach(p => {
      p.hidden = p.dataset.labPane !== id;
    });
  };
  root.querySelectorAll('[data-pick-lab]').forEach(b => {
    b.onclick = () => switchLab(b.dataset.pickLab);
  });

  bindBin8();
  bindStackLab();
  by('restartAsm').onclick = asmLab; asmLab();
  by('op').onchange = core; core();
  by('scenario').onchange = pipe; pipe();
  by('timeline').onclick = e => {
    if (e.target.id !== 'markGrid') return;
    let right = 0, total = 0;
    by('timeline').querySelectorAll('.cell').forEach(c => {
      const ok = c.value.trim().toUpperCase() === c.dataset.key;
      c.className = 'cell ' + (ok ? 'hit' : 'miss');
      total++; if (ok) right++;
    });
    by('gridScore').textContent = ` 对了 ${right} / ${total} 格。`;
  };
  const states = () => {
    const b = parseInt(by('counter').value);
    by('initial').innerHTML = (b === 2 ? ['0 强不跳', '1 弱不跳', '2 弱跳', '3 强跳'] : ['0 不跳', '1 跳']).map(v => `<option>${v}</option>`).join('');
  };
  by('counter').onchange = () => { states(); predict(); };
  by('initial').onchange = predict;
  by('guess').onclick = predict;
  states(); predict();
  vm();
  bindLabEvents();
}
