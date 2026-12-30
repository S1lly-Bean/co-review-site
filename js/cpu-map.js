import { controls, stages } from './cpu-model.js'

// Orthogonal paths share the same viewBox as the labelled ports.
function canvas(id, lang, exam, h) {
  const shapes = [],
    wires = [],
    notes = [],
    info = []
  const mark = (name, desc) =>
    `tabindex="0" role="button" aria-label="${name}" data-probe="${info.push([name, desc]) - 1}"`
  const text = (x, y, s, size = 14) =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${s}</text>`
  function box(x, y, w, height, en, cn, desc, hot = false, shape = 'rect') {
    const mid = x + w / 2,
      cy = y + height / 2
    const labels = lang === 2 ? [en] : lang === 1 ? [cn] : en === cn ? [en] : [en, cn]
    const outline =
      shape === 'alu'
        ? `<path d="M${x} ${y}l${w} ${height * 0.26}v${height * 0.48}l-${w} ${height * 0.26}v-${height * 0.37}l12 -${height * 0.13}l-12 -${height * 0.13}Z"/>`
        : shape === 'oval'
          ? `<ellipse cx="${mid}" cy="${cy}" rx="${w / 2}" ry="${height / 2}"/>`
          : `<rect x="${x}" y="${y}" width="${w}" height="${height}" rx="${shape === 'mux' ? 14 : 3}"/>`
    shapes.push(
      `<g class="component ${!exam && hot ? 'hot' : ''}" ${exam ? '' : mark(en ? en + ' · ' + cn : '段间寄存器', desc)}>${outline}${labels.map((s, i) => text(mid, cy + 5 + (i - (labels.length - 1) / 2) * 17, s, Math.min(15, (w - 6) / (s.length * (i || lang === 1 ? 1 : 0.59))))).join('')}</g>`,
    )
  }
  function line(d, name, value, on, ctrl = false) {
    const style = exam ? 'idle' : ctrl ? 'control' : on ? 'live' : 'idle'
    const desc =
      value == null
        ? '此时没有有效传输。'
        : ctrl
          ? '控制值 · ' + value
          : (on ? '当前传输 · ' : '当前未选中 · ') + value
    wires.push(
      `<g class="wire ${style}" ${exam ? '' : mark(name, desc)}><path d="M${d}" marker-end="url(#${id + style})"/><path class="touch" d="M${d}"/></g>`,
    )
  }
  function label(x, y, s, size) {
    notes.push(text(x, y, s, size))
  }
  function dot(x, y) {
    notes.push(`<circle cx="${x}" cy="${y}" r="3"/>`)
  }
  function finish() {
    return {
      info,
      svg: `<svg viewBox="0 0 1040 ${h}" xmlns="http://www.w3.org/2000/svg" aria-label="CPU 数据通路"><defs>${['idle', 'live', 'control'].map((k) => `<marker id="${id + k}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path class="tip ${k}" d="M0 0L6 3L0 6Z"/></marker>`).join('')}</defs>${wires.join('')}${shapes.join('')}${notes.join('')}</svg>`,
    }
  }
  return { box, line, label, dot, finish }
}
export const ports = {
  I1: '指令地址|Read address',
  I2: '读寄存器1|Read register 1|rs1',
  I3: '读寄存器2|Read register 2|rs2',
  I4: '写寄存器|Write register|rd',
  I5: '写数据|Write data',
  I6: '地址|Address',
  I7: '写数据|Write data',
  O1: '指令|Instruction',
  O2: '读数据1|Read data 1',
  O3: '读数据2|Read data 2',
  O4: 'Zero|零标志',
  O5: '读数据|Read data',
  C1: 'Branch',
  C2: 'MemRead',
  C3: 'MemtoReg',
  C4: 'ALUOp',
  C5: 'MemWrite',
  C6: 'ALUSrc',
  C7: 'RegWrite',
}
export function coreMap(s, i, lang, exam) {
  const { box, line, label, dot, finish } = canvas('single', lang, exam, 630)
  const { a, b, k, word, result, value, pc, target, branch, mem, load, store, write, jump, delta, signals } =
    s
  const last = i === s.rows.length - 1
  const node = (key, ...args) => {
    const [x, y, w, h, en, cn, desc, shape] = args
    box(
      x,
      y,
      w,
      h,
      en,
      cn,
      desc + (s.rows.some((r) => r[3].split(' ').includes(key)) ? '' : ' · 本指令不需要这个结果。'),
      s.rows[i][3].split(' ').includes(key),
      shape,
    )
  }
  node('pc', 25, 344, 46, 62, 'PC', '地址', '本条指令地址 200，下一条地址 ' + pc)
  node('inc', 138, 40, 92, 76, 'Add', '加 4', '200 + 4 = 204，顺序执行地址', 'alu')
  node('im', 110, 320, 144, 146, 'Instruction mem', '指令存储器', '按 PC 取出 ' + s.asm)
  node('ctrl', 335, 125, 90, 152, 'Control', '主控制', '根据操作码产生七组控制信号。', 'oval')
  node(
    'rf',
    385,
    310,
    180,
    192,
    'Registers',
    '寄存器组',
    '读 x8 得 ' + a + (load ? '' : '，读 x2 得 ' + b) + (write ? '；写口将保存 ' + value : '；写口关闭'),
  )
  node(
    'imm',
    415,
    528,
    104,
    68,
    'Imm Gen',
    '立即数',
    mem ? '符号扩展偏移 ' + k : branch ? '生成半字偏移 ' + delta / 2 : '生成扩展立即数',
    'oval',
  )
  node('sh', 536, 75, 86, 60, 'Shift 1', '左移 1', '半字偏移转为字节偏移 ' + delta, 'oval')
  node('target', 668, 48, 94, 90, 'Add', '分支目标', 'PC 加字节偏移，得到 ' + target, 'alu')
  node('gate', 785, 120, 76, 48, 'AND', '与门', 'Branch 和 Zero 都为 1 才跳转。', 'oval')
  node('pm', 884, 36, 48, 94, 'Mux', '选址', '0 选 204，1 选分支目标。选中 ' + pc, 'mux')
  node('bm', 610, 398, 48, 100, 'Mux', '选 B', '0 选读口 2，1 选扩展立即数。当前 ' + (mem ? k : b), 'mux')
  node(
    'alu',
    700,
    320,
    90,
    148,
    'ALU',
    '运算',
    '第一个数 ' + a + '，第二个数 ' + (mem ? k : b) + '，结果 ' + result,
    'alu',
  )
  node(
    'ac',
    633,
    524,
    135,
    64,
    'ALU control',
    '运算控制',
    '解码 ALUOp 和功能位，执行 ' + (mem ? '加法' : branch ? '减法' : s.op),
    'oval',
  )
  node(
    'dm',
    830,
    347,
    132,
    156,
    'Data memory',
    '数据内存',
    mem ? '地址 ' + result + (load ? ' 读出 ' + word : ' 写入 ' + b) : '未读写',
  )
  node(
    'wm',
    982,
    366,
    46,
    112,
    'Mux',
    '写回',
    write ? '选中 ' + value + ' 送回 x5' : 'RegWrite = 0，选择无关',
    'mux',
  )
  const wire = (d, n, v, step, use = true) => line(d, n, use ? v : null, i >= step && use)
  wire('71 375H110', 'PC → 指令地址', 200, 0)
  wire('86 375V56H138', 'PC → 加法器', 200, 0)
  dot(86, 375)
  wire('110 98H138', '指令长度', 4, 0)
  label(104, 103, 4)
  wire('230 78H300V53H884', '顺序地址 → PC Mux', 204, 0)
  wire('932 82H958V16H48V344', '选择器 → PC', pc, s.rows.length - 1)
  wire('86 156H288V27H640V68H668', 'PC → 分支加法器', 200, 3, branch)
  dot(86, 156)
  wire('519 562H585V287H514V105H536', 'Imm Gen → 左移', delta / 2, 3, branch)
  wire('622 105H646V118H668', '字节偏移 → 加法器', delta, 3, branch)
  wire('762 93H818V112H884', '分支目标 → Mux', target, 3, branch)
  wire('254 378H273V200H335', '操作码 → 控制器', s.op, 1)
  ;[
    ['19:15', 336, 8, true],
    ['24:20', 376, 2, !load],
    ['11:7', 436, 5, write],
  ].forEach(([f, y, v, u]) => {
    wire('273 378V' + y + 'H385', '指令字段 ' + f + ' → 寄存器号', v, 2, u)
    label(331, y - 6, '[' + f + ']')
    dot(273, y)
  })
  wire('273 378V562H415', '指令 → 立即数生成器', s.asm, 2, mem || branch)
  label(330, 556, '[31:0]')
  label(298, 190, '[6:0]')
  wire('273 515H367V604H677V588', '功能位 → ALU control', s.op, 3, !mem && !branch)
  label(495, 619, '[30, 14:12]')
  wire('565 356H700', '读口 1 → ALU', a, 3)
  wire('565 416H610', '读口 2 → Mux', b, 3, !mem)
  wire('585 476H610', '立即数 → Mux', k, 3, mem)
  wire('658 448H679V432H700', '第二操作数 → ALU', mem ? k : b, 3)
  wire('577 416V510H811V476H830', '读口 2 → 内存写数据', b, 4, store)
  dot(577, 416)
  wire('790 394H830', 'ALU → 内存地址', result, 4, mem)
  wire('962 385H982', '内存 → 写回', word, 5, load)
  wire('799 394V519H971V457H982', 'ALU → 写回', result, 4, !mem && write)
  dot(799, 394)
  wire('1005 478V626H355V480H385', '写回 → 寄存器组', value, s.rows.length - 1, write)
  line('790 370H810V168', 'Zero → 与门', +(result === 0), branch && i >= 3, true)
  line('861 145H908V130', 'PCSrc → PC Mux', +jump, last, true)
  line('700 524V487H746V446', 'ALU control → ALU', mem ? 'add' : branch ? 'sub' : s.op, i >= 3, true)
  const paths = ['H768V144H785', 'H948V347', 'H1005V366', 'H613V540H637', 'H875V347', 'H634V398', 'H468V310']
  Object.keys(controls).forEach((key, j) => {
    const y = 143 + 20 * j
    line('380 ' + y + paths[j], key + ' → ' + controls[key][0], signals[key], false, true)
    label(470, y - 3, exam ? 'C' + (j + 1) : key + ' ' + signals[key], 13)
  })
  ;[
    [140, 367, 'I1', 'Address'],
    [412, 329, 'I2', 'rs1'],
    [412, 370, 'I3', 'rs2'],
    [412, 453, 'I4', 'rd'],
    [427, 491, 'I5', 'Write data'],
    [866, 387, 'I6', 'Address'],
    [873, 485, 'I7', 'Write data'],
    [203, 442, 'O1', 'Inst [31:0]'],
    [512, 349, 'O2', 'Read 1'],
    [512, 440, 'O3', 'Read 2'],
    [749, 374, 'O4', 'Zero'],
    [926, 370, 'O5', 'Read'],
    [634, 416, '0', '0'],
    [634, 488, '1', '1'],
    [908, 54, '0', '0'],
    [908, 121, '1', '1'],
    [1005, 385, '1', '1'],
    [1005, 463, '0', '0'],
  ].forEach(([x, y, n, t]) => label(x, y, exam ? n : t, 13))
  if (!exam) {
    label(112, 49, 200)
    label(267, 71, 204)
    if (i >= 2) {
      label(601, 342, a)
      if (store) label(721, 505, b)
      if (mem) label(591, 464, k, 12)
    }
    if (i >= 3) label(768, 314, result)
    if (write && last) label(843, 610, 'x5 ← ' + value)
  }
  return finish()
}

export function pipeMap(c, lang, exam, layer, lock) {
  const { box, line, label, dot, finish } = canvas('pipe', lang, exam, 580)
  const [f, d, e, m, w] = c.slots,
    detail = layer === 2,
    control = layer > 0
  const active = (j) =>
    !!c.slots[j] && !(c.flush && j < (c.early ? 1 : 2)) && (lock < 0 || c.slots[j].id === lock)
  const who = (j) => (c.slots[j] ? 'I' + (c.slots[j].id + 1) + ' ' + c.slots[j].asm : '本拍空闲')
  const unit = (j, x, y, width, height, en, cn, desc, shape) =>
    box(x, y, width, height, en, cn, who(j) + ' · ' + desc, active(j), shape)
  const link = (j, path, name, v, ok = true) => line(path, name, ok && c.slots[j] ? v : null, active(j) && ok)
  const xs = [145, 445, 713, 890]
  ;[74, 311, 600, 820, 973].forEach((x, j) =>
    label(x, 24, stages[j] + (!exam && c.slots[j] ? ' · I' + (c.slots[j].id + 1) : ''), 16),
  )
  xs.forEach((x, j) => {
    const title = stages[j] + '/' + stages[j + 1]
    label(x + 13, 192, title, 13)
    unit(j + 1, x, 200, 26, 246, '', '', '锁存 ' + title + ' 的数据和控制位，供下一段使用。')
  })
  unit(0, 9, 274, 38, 60, 'PC', '地址', c.stall ? '冻结，等待译码' : '给出取指地址')
  unit(0, 58, 240, 76, 123, 'I-Mem', '指令存储', '按 PC 读出指令')
  unit(1, 254, 222, 142, 112, 'Registers', '寄存器组', '前半拍写、后半拍读，x0 恒为零')
  unit(1, 284, 348, 96, 44, 'Imm Gen', '立即数', '提取指令里的常数', 'oval')
  unit(2, 626, 220, 71, 120, 'ALU', '运算', '输出 ' + (c.result ?? '—'), 'alu')
  unit(
    3,
    771,
    246,
    98,
    112,
    'D-Mem',
    '数据存储',
    m?.load ? '读出 ' + c.mem.out : m?.store ? '写入 ' + m.right : '不读写',
  )
  unit(4, 965, 245, 48, 117, 'Mux', '写回', w?.rd ? '写 x' + w.rd + ' = ' + w.out : '不写寄存器', 'mux')
  label(989, 264, 1)
  label(989, 351, 0)
  link(0, '47 305H58', 'PC → 指令存储器', f?.asm)
  link(0, '134 305H145', '指令 → IF/ID', f?.asm)
  link(1, '171 248H254', 'rs1 → 寄存器组', d?.a)
  link(1, '171 304H254', 'rs2 → 寄存器组', d?.b, d?.b != null)
  link(1, '171 370H284', '立即数输入', d?.offset, d?.imm)
  link(1, '380 370H445', '立即数 → ID/EX', d?.offset, d?.imm)
  link(1, '396 249H445', '读口 1 → ID/EX', 'x' + d?.a)
  link(1, '396 310H445', '读口 2 → ID/EX', 'x' + d?.b, d?.b != null)
  link(1, '171 427H445', 'rd → ID/EX', d?.rd, d?.rd != null)
  link(2, '471 427H713', 'rd → EX/MEM', e?.rd, e?.rd != null)
  link(3, '739 427H890', 'rd → MEM/WB', m?.rd, m?.rd != null)
  link(4, '916 427H930V536H226V322H254', '目的寄存器号 → 写口', w?.rd, !!w?.rd)
  link(2, '697 280H713', '运算结果 → EX/MEM', c.result)
  link(2, '567 310V399H713', '待存数据 → EX/MEM', c.right, e?.store)
  link(3, '739 280H771', '有效地址', m?.result, m?.store || m?.load)
  link(3, '739 399H756V332H771', '内存写数据', m?.right, m?.store)
  link(3, '869 278H890', '内存读结果', c.mem?.out, m?.load)
  link(3, '750 280V377H890', 'ALU 结果 → MEM/WB', m?.result, !!m?.rd && !m.load)
  link(4, '916 278H948V264H965', '加载结果', w?.out, w?.load)
  link(4, '916 377H955V345H965', '算术结果', w?.out, !!w?.rd && !w.load)
  link(4, '1013 302H1026V565H238V286H254', '写回数据 → 寄存器组', w?.out, !!w?.rd)
  for (const [k, y, src, v] of [
    ['A', 249, c.A, c.left],
    ['B', 310, c.B, c.right],
  ]) {
    const chosen = k === 'A' || e?.b != null
    if (detail) {
      unit(
        2,
        510,
        y - 27,
        44,
        54,
        'Mux ' + k,
        '选 ' + k,
        '00 原值，10 来自 EX/MEM，01 来自 MEM/WB。当前 ' +
          src +
          '，' +
          (chosen && e ? '值为 ' + v : '该输入未被采用'),
        'mux',
      )
      label(539, k === 'A' ? 211 : 356, 'Fwd' + k + ' ' + (exam ? '' : src), 13)
      link(2, '471 ' + y + 'H510', 'ID/EX → ' + k, v, chosen && src === '00')
      for (const [code, x, low, dy, name] of [
        ['10', 750, 509, 15, 'EX/MEM'],
        ['01', 1026, 551, -15, 'MEM/WB'],
      ]) {
        const enabled = chosen && src === code && detail
        const xx = (k === 'A' ? 480 : 497) + (code === '10' ? 0 : 6)
        link(
          2,
          x + ' ' + (code === '10' ? 280 : 302) + 'V' + low + 'H' + xx + 'V' + (y + dy) + 'H510',
          name + ' → ' + k,
          enabled ? v : null,
          enabled,
        )
      }
    }
    link(2, (detail ? '554 ' : '471 ') + y + 'H' + (k === 'A' ? 626 : 575), '送入 ' + k, v, chosen)
  }
  unit(2, 575, 284, 40, 107, 'Mux', '选 B', '选寄存器数或立即数', 'mux')
  link(2, '471 370H575', '立即数 → 选 B', e?.offset, e?.imm)
  link(2, '615 310H626', 'ALU 第二操作数', e?.imm ? e.offset : c.right)
  if (control) {
    unit(1, 259, 111, 118, 54, 'Control', '控制器', '随指令传递 EX、M、WB 信号', 'oval')
    line('192 248V136H259', '操作码 → 控制', d?.op, false, true)
    for (const [j, t] of ['EX · M · WB', 'M · WB', 'WB'].entries()) {
      const x = xs[j],
        y = 138 + j * 6
      line(
        (j ? xs[j - 1] + 26 : 377) + ' ' + (j ? 200 : 138) + 'V' + y + 'H' + x + 'V200',
        t,
        who(j + 1),
        false,
        true,
      )
      label([411, 573, 805][j], j === 0 ? 89 : y - 6, t, 12)
      const sy = [166, 174, 191][j],
        tx = [595, 820, 989][j]
      line(
        x + 13 + ' 200V' + sy + 'H' + tx + 'V' + [284, 246, 245][j],
        ['ALUSrc', 'MemRead / Write', 'MemtoReg'][j],
        [e ? +e.imm : null, m ? +m.load + ' / ' + +m.store : null, w?.rd ? +w.load : 'X'][j],
        false,
        true,
      )
      label([552, 790, 975][j], sy - 6, ['ALUSrc', 'Read / Write', 'MemtoReg'][j], 12)
    }
    line('904 200V53H320V222', 'RegWrite → 寄存器组', +(w?.rd != null), false, true)
  }
  if (detail) {
    box(
      195,
      35,
      133,
      60,
      'Hazard unit',
      '冒险检测',
      c.stall ? '冻结 PC、IF/ID，向 EX 插入气泡' : '当前不需冻结',
      c.stall,
      'oval',
    )
    line('445 200V43H325', 'ID/EX → 检测', e?.load ? '加载' : '非加载', false, true)
    label(92, 56, 'PCWrite', 12)
    label(122, 92, 'IF/IDWrite', 12)
    label(620, 38, 'ID/EX.MemRead', 12)
    line('195 62H28V274', 'PCWrite', +!c.stall, c.stall, true)
    line('195 73H158V200', 'IF/IDWrite', +!c.stall, c.stall, true)
    box(390, 116, 39, 44, 'Mux', '放行', '停顿时将 ID/EX 控制位清零。', c.stall, 'mux')
    line('290 92V101H411V116', '控制清零', +c.stall, c.stall, true)
    line('207 427V94', '源寄存器 → 检测', d?.a, false, true)
    box(
      587,
      450,
      124,
      47,
      'Forwarding',
      '前递单元',
      '先查 EX/MEM，再查 MEM/WB。排除 x0 和无写回指令。',
      c.A !== '00' || c.B !== '00',
      'oval',
    )
    dot(750, 280)
    dot(1026, 302)
    line('739 427V469H711', '上一条 rd', m?.rd, false, true)
    line('916 427V486H711', '上上条 rd', w?.rd, false, true)
    line('471 410H560V460H587', '源寄存器号', e?.a, false, true)
    line('602 454H530V337', 'ForwardB', c.B, false, true)
    line('587 478H505V282H530V276', 'ForwardA', c.A, false, true)
  }
  if (c.early) {
    box(308, 396, 96, 28, '= / ID', '比较', '分支提前到译码阶段。1 选 EX，2 选 MEM。', !!d?.branch)
    link(1, '697 280H705V416H404', 'EX → ID', c.result, d?.branch && (c.X === 1 || c.Y === 1))
    link(1, '750 280V441H351V424', 'MEM → ID', m?.result, d?.branch && (c.X === 2 || c.Y === 2))
  }
  if (!detail) {
    box(49, 125, 66, 55, '+ 4', '加四', '顺序地址由 PC 加 4 得到', active(0), 'alu')
    box(
      548,
      69,
      114,
      49,
      'PC + offset',
      '分支目标',
      '本图重点展示五段数据流。分支按所选 ID 或 EX 时序决定。',
      !!(c.early ? d?.branch : e?.branch),
      'alu',
    )
    line('40 274V143H49', 'PC → 加法器', f?.asm, active(0))
    line('115 150H127V82H34V274', '顺序取指', f?.asm, active(0) && !c.flush)
    line('662 94H675V37H14V274', '重定向 PC', c.flush ? '分支目标' : null, c.flush)
    line('471 370H484V104H548', '分支偏移', e?.branch ? e.asm : null, !!e?.branch)
  }
  if (!exam && e) label(652, 359, '= ' + c.result)
  return finish()
}
