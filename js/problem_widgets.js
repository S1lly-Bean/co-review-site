// 重点期末大题专用交互作答组件（#101/#104/#105/#106/#107/#108/#112/#113）
import { icon } from './icons.js';

const WIDGETS = {
  101: {
    title: '递归汇编与栈帧检查工作台（#101）',
    desc: '写汇编前先填好栈帧布局与跳转偏移，逐格核对每一步。',
    headers: ['检查项', '你的填写', '提示'],
    rows: [
      ['开栈指令 (16B 对齐)', 'addi sp,sp,-16', 'sp 往低地址减 16'],
      ['保存返回地址 ra', 'sd x1,8(sp)', '或 sd ra,8(sp)'],
      ['恢复返回地址并退栈', 'ld x1,8(sp)', '先恢复再 addi sp,sp,16'],
      ['最终返回指令', 'jalr x0,0(x1)', '支持 jalr x0,0(ra) 或伪指令 ret']
    ],
    norm: s => {
      const c = s.toLowerCase().replace(/\s+/g, '').replace(/ra/g, 'x1').replace(/zero/g, 'x0');
      return c === 'ret' ? 'jalrx0,0(x1)' : c;
    }
  },
  104: {
    title: '单周期数据通路与控制信号填写表（#104）',
    desc: '对比普通存储指令与新增指令，逐项填写关键控制信号（填 0 / 1 / X）。',
    headers: ['控制信号', '你的值', '含义'],
    rows: [
      ['RegWrite', '0', '存储类指令不写回寄存器'],
      ['MemWrite', '1', '需要向数据存储器写入数据'],
      ['MemRead', '0', '只写不读'],
      ['MemtoReg', 'X', '不写寄存器时无关项']
    ],
    norm: s => s.trim().toUpperCase()
  },
  105: {
    title: '五级流水线冒险与停顿填表（#105）',
    desc: '填写每类相邻依赖需要的停顿拍数（填数字）。',
    headers: ['冒险场景', '停顿拍数', '思考要点'],
    rows: [
      ['ALU→ALU（无前递，前半写后半读）', '2', 'WB 写完后下一拍 ID 才能读'],
      ['ALU→ALU（有 EX/MEM 前递）', '0', 'EX 末算出直接送到下条 EX'],
      ['Load→ALU（有 MEM/WB 前递）', '1', 'MEM 末才读出，必须插 1 个气泡']
    ],
    norm: s => s.trim()
  },
  106: {
    title: 'Cache 缺失分类与访存统计工作台（#106）',
    desc: '按 12 次访存模拟后填入关键统计值，逐步核对。',
    headers: ['统计项', '你的结果', '提示'],
    rows: [
      ['强制缺失次数', '6', '每个新块首次访问必为强制缺失'],
      ['容量缺失次数', '2', '同容量全相联也未命中的非首次访问'],
      ['冲突缺失次数', '3', '组相联未命中但全相联命中的次数'],
      ['总读取字节数 (B)', '44', '总缺失次数 × 块大小 4B']
    ],
    norm: s => s.trim().replace(/b$/i, '')
  },
  107: {
    title: '虚拟地址 → TLB → 物理地址 → Cache 追踪表（#107）',
    desc: '按位切分虚拟地址与物理地址，填入关键字段（十六进制或十进制）。',
    headers: ['追踪步骤', '你的结果', '提示'],
    rows: [
      ['页内偏移 VPO (6位，十六进制)', '0x27', '0x3E7 的低 6 位'],
      ['物理页号 PPN (查 TLB 得)', '0xD', '十进制 13，十六进制 0xD'],
      ['拼接后的物理地址 PA', '0x367', '(13 << 6) | 0x27'],
      ['Cache 组索引 CI (十进制)', '9', '(0x367 >> 2) & 15']
    ],
    norm: s => s.trim().toUpperCase().replace(/^0X/, '')
  },
  108: {
    title: 'TLB 与页表虚页号提取表（#108）',
    desc: '页大小 8 KiB（低 13 位为偏移），提取 4 个虚拟地址对应的虚页号 VPN（填十进制）。',
    headers: ['虚拟地址', '虚页号 VPN', '计算方式'],
    rows: [
      ['0xA4EC', '5', '右移 13 位（高 3 位）'],
      ['0xC5A6', '6', '右移 13 位'],
      ['0xE8F4', '7', '右移 13 位'],
      ['0x9100', '4', '右移 13 位']
    ],
    norm: s => s.trim()
  },
  112: {
    title: 'Cache 性能与每轮缺失分析表（#112）',
    desc: '核对数组长度 512 与 1024 时的缺失特征（填数字）。',
    headers: ['分析项', '你的结果', '提示'],
    rows: [
      ['长度 512 时总缺失次数', '64', '容量刚好装下，仅首轮强制缺失'],
      ['长度 1024 时总缺失次数', '131072', '直接映射逐块颠簸'],
      ['每块可放 4B 元素个数', '8', '块大小 32B ÷ 4B']
    ],
    norm: s => s.trim()
  },
  113: {
    title: '反推 Cache 块大小推理表（#113）',
    desc: '结合唯一命中地址与冲突地址反推块大小。',
    headers: ['推理步骤', '你的结论', '提示'],
    rows: [
      ['反推得出的块大小 (B)', '256', '检验 2 的幂次使仅第 6 次命中'],
      ['块内偏移位数 (bit)', '8', 'log₂(256)']
    ],
    norm: s => s.trim().replace(/b$/i, '')
  }
};

export function renderProblemWidget(q) {
  const w = WIDGETS[q.number];
  if (!w) return '';
  return `<div class="widget-box" data-pwidget="${q.number}">
    <h4>${icon('sliders', 15)} ${w.title}</h4>
    <p class="sub" style="margin:0 0 10px">${w.desc}</p>
    <div class="table-wrapper">
      <table class="widget-table">
        <thead><tr>${w.headers.map(h => `<th>${h}</th>`).join('')}<th>检查</th></tr></thead>
        <tbody>
          ${w.rows.map((r, i) => `<tr>
            <td style="text-align:left;font-weight:550">${r[0]}</td>
            <td><input type="text" data-pw-in="${i}" placeholder="填写答案" aria-label="${r[0]}"></td>
            <td style="text-align:left;font-size:12px;color:var(--ink-3)">${r[2]}</td>
            <td data-pw-st="${i}">—</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="line" style="margin-top:10px">
      <button type="button" class="btn-outline btn-sm" data-pw-check>逐项检查</button>
      <button type="button" class="link" data-pw-clear style="font-size:13px">清空重写</button>
      <small id="pwSummary" class="end"></small>
    </div>
  </div>`;
}

export function bindProblemWidget(container, q) {
  const box = container.querySelector(`[data-pwidget="${q.number}"]`);
  const w = WIDGETS[q.number];
  if (!box || !w) return;
  const check = () => {
    let okCnt = 0;
    w.rows.forEach((r, i) => {
      const inp = box.querySelector(`[data-pw-in="${i}"]`);
      const st = box.querySelector(`[data-pw-st="${i}"]`);
      const val = inp.value.trim();
      if (!val) { st.innerHTML = '<span class="sub">未填</span>'; return; }
      const hit = w.norm(val) === w.norm(r[1]);
      if (hit) okCnt++;
      st.innerHTML = hit
        ? '<span class="yes-txt">✓ 正确</span>'
        : `<span class="no-txt" title="提示：${r[2]}">✗ 再核对</span>`;
    });
    const sum = box.querySelector('#pwSummary');
    if (sum) sum.textContent = `已核对通过 ${okCnt} / ${w.rows.length} 项`;
  };
  box.querySelector('[data-pw-check]')?.addEventListener('click', check);
  box.querySelector('[data-pw-clear]')?.addEventListener('click', () => {
    box.querySelectorAll('[data-pw-in]').forEach(i => i.value = '');
    box.querySelectorAll('[data-pw-st]').forEach(s => s.textContent = '—');
    const sum = box.querySelector('#pwSummary');
    if (sum) sum.textContent = '';
  });
}
