// All register and memory examples are independent signed 32-bit teaching cases.
export const initial = { base: 100, data: 7, offset: 8, word: 42, delta: 16 }
export const ops = ['lw', 'sw', 'add', 'sub', 'and', 'or', 'beq']
export const controls = {
  Branch: ['允许分支', '与 Zero 一起决定下一条 PC', '可能误跳或漏跳'],
  MemRead: ['读取内存', '只有加载需要内存读出的字', '可能丢失加载值或多读一次'],
  MemtoReg: ['写回来源', '1 选内存，0 选 ALU，不写寄存器时为 X', '写回时可能把地址当成内容'],
  ALUOp: ['运算类别', '00 加地址，01 比较用减法，10 再看功能位', '具体运算可能改变'],
  MemWrite: ['写入内存', '只有存储指令更新内存', '漏存或覆盖原数据'],
  ALUSrc: ['第二操作数', '1 选立即数，0 选寄存器读口 2', 'ALU 会拿到另一条线路的值'],
  RegWrite: ['写入寄存器', '加载和算术指令需要保存结果', '结果丢失或误写寄存器'],
}
export function single(op, { base: a, data: b, offset: k, word, delta } = initial) {
  const load = op === 'lw',
    store = op === 'sw',
    mem = load || store,
    branch = op === 'beq',
    write = !store && !branch
  const result = mem ? a + k : { add: a + b, sub: a - b, and: a & b, or: a | b, beq: a - b }[op] | 0
  const target = 200 + delta,
    jump = branch && result === 0,
    pc = jump ? target : 204
  const value = load ? word : result
  const asm = mem
    ? op + ' ' + (load ? 'x5' : 'x2') + ', ' + k + '(x8)'
    : branch
      ? 'beq x8, x2, ' + delta
      : op + ' x5, x8, x2'
  const bits = load ? '01100011' : store ? '00X00110' : branch ? '10X01000' : '00010001'
  const signals = Object.fromEntries(
    Object.keys(controls).map((s, i) => [s, i === 3 ? bits.slice(3, 5) : bits[i > 3 ? i + 1 : i]]),
  )
  const rows = [
    [
      '取指',
      'PC = 200',
      'PC 保存指令地址。指令存储器取出这条指令，同时加法器算出顺序地址 200 + 4 = 204。',
      'pc im inc',
    ],
    ['译码', op, '主控制器读操作码 [6:0]。蓝色控制线决定各开关选哪条路、允许写入哪里。', 'ctrl'],
    [
      '读数',
      'x8 → ' + a,
      'x8 中存的是 ' +
        a +
        '。' +
        (load ? '偏移量 ' + k + ' 来自指令。' : 'x2 中存的是 ' + b + '。') +
        (store ? ' 这份数据送到内存写口，不参与算地址。' : ''),
      'rf' + (mem || branch ? ' imm' : ''),
    ],
    [
      '执行',
      mem ? '地址 ' + result : 'ALU → ' + result,
      mem
        ? `用基址加字节偏移，${a} + (${k}) = ${result}。这里得到的是地址。`
        : branch
          ? `比较 ${a} − ${b}，Zero = ${+jump}。分支偏移 ${delta} 已按字节计算，目标为 ${target}。`
          : `${a} ${{ add: '+', sub: '−', and: '按位与', or: '按位或' }[op]} ${b} = ${result}。第二个数来自寄存器。`,
      'bm alu ac' + (branch ? ' sh target' : ''),
    ],
  ]
  if (mem)
    rows.push([
      '访存',
      load ? '读到 ' + word : '存入 ' + b,
      load
        ? `到地址 ${result} 读取内容 ${word}。注意区分门牌号和里面的物品。`
        : `地址端收到 ${result}，写数据端收到 ${b}。本拍末内存[${result}] 更新为 ${b}，寄存器不变。下一条 PC = 204。`,
      'dm' + (store ? ' pm' : ''),
    ])
  if (write)
    rows.push(
      [
        '选来源',
        '选择 ' + value,
        load ? 'MemtoReg = 1，选择内存读出的字。' : 'MemtoReg = 0，结果绕过内存，直接送到写回选择器。',
        'wm',
      ],
      [
        '写回',
        'x5 ← ' + value,
        `rd 字段指定目的寄存器 x5。本拍结束时 x5 保存 ${value}，PC 更新为 204。`,
        'rf pm',
      ],
    )
  if (branch)
    rows.push([
      '选地址',
      'PC ← ' + pc,
      `Branch = 1，Zero = ${+jump}。${jump ? '相等，跳转到 ' + target : '不相等，顺序执行 204'}。不写内存或寄存器。`,
      'gate pm',
    ])
  return {
    op,
    asm,
    signals,
    rows,
    a,
    b,
    k,
    word,
    result,
    value,
    pc,
    target,
    branch,
    mem,
    load,
    store,
    write,
    jump,
    delta,
  }
}

export const scenarios = [
  ['加载后立即使用', 'lw x5,0(x1);add x6,x5,x2;sub x7,x6,x3'],
  ['算术前递', 'add x5,x1,x2;sub x6,x5,x3'],
  ['无相关', 'add x5,x1,x2;sub x6,x3,x4'],
  ['同时命中两条路径', 'add x5,x1,x2;sub x5,x3,x4;or x6,x5,x2'],
  ['单端口争用', 'lw x5,0(x1);add x6,x3,x4;or x7,x1,x2;sub x8,x3,x2'],
  ['分支跳转', 'beq x1,x1,+12;add x5,x1,x2;sub x6,x5,x3;or x7,x1,x2'],
  ['分支不跳', 'beq x1,x2,+12;add x5,x1,x2;sub x6,x5,x3;or x7,x1,x2'],
  ['x0 恒为零', 'add x0,x1,x2;sub x6,x0,x3'],
  ['23–24 第六题 · ID 比较', 'add x12,x1,x2;ld x10,0(x5);sub x10,x3,x2;beq x10,x11,target'],
  ['24–25 第六题 · 检测单元', 'sw x0,0(x2);add x10,x11,x12;addi x10,x13,10;sub x14,x15,x10'],
]
export const stages = ['IF', 'ID', 'EX', 'MEM', 'WB']
function decode(asm, id) {
  const op = asm.split(' ')[0],
    [r, s, t] = asm.match(/\d+/g).map(Number)
  const store = op === 'sw',
    load = ['lw', 'ld'].includes(op),
    branch = op === 'beq',
    imm = load || store || op === 'addi'
  return {
    id,
    asm,
    op,
    load,
    store,
    branch,
    imm,
    rd: branch || store ? null : r,
    a: branch ? r : load || store ? t : s,
    b: store ? r : branch ? s : imm ? null : t,
    offset: op === 'addi' ? t : s,
  }
}
export function pipeline(index, { forward = true, shared = index === 4, early = index === 8 } = {}) {
  const program = scenarios[index][1].split(';').map(decode)
  const cycles = [],
    regs = Array.from({ length: 32 }, (_, i) => i * 4),
    memory = new Map()
  let next = 1,
    slots = [program[0], null, null, null, null]
  const match = (q, r) => !!r && q?.rd === r
  while (slots.some(Boolean) || next < program.length) {
    const [f, d, e, m, w] = slots
    if (w?.rd) regs[w.rd] = w.out
    if (m?.store) memory.set(m.result, m.right)
    const mem = m && { ...m, out: m.load ? (memory.get(m.result) ?? 42) : m.result }
    const source = (r) => (!forward ? '00' : match(m, r) && !m.load ? '10' : match(w, r) ? '01' : '00')
    // The 24–25 schematic compares the raw bits [24:20] even on addi.
    const rawB = index === 9 && e?.op === 'addi' ? e.offset & 31 : e?.b
    const A = source(e?.a),
      B = source(rawB)
    const read = (r, raw) => (source(r) === '10' ? m.result : source(r) === '01' ? w.out : raw)
    const left = e && read(e.a, e.left),
      right = e && read(e.b, e.right)
    const result =
      e &&
      (e.imm ? left + e.offset : e.op === 'or' ? left | right : e.op === 'add' ? left + right : left - right)
    const ex = e && { ...e, left, right, result }
    const needs = (q) => match(q, d?.a) || match(q, d?.b)
    const stall = forward
      ? !!(e?.load && needs(e)) ||
        !!(early && d?.branch && m?.load && [d.a, d.b].some((r) => match(m, r) && !match(e, r)))
      : needs(e) || needs(m)
    const idSource = (r) => (!forward ? 0 : match(e, r) ? 1 : match(m, r) ? 2 : 0)
    const X = idSource(d?.a),
      Y = idSource(d?.b)
    const compare = (r) => (idSource(r) === 1 ? result : idSource(r) === 2 ? m.result : regs[r])
    const flush = early
      ? !!(d?.branch && !stall && compare(d.a) === compare(d.b))
      : !!(e?.branch && result === 0)
    const conflict = !!(shared && (m?.load || m?.store) && !f && next < program.length)
    cycles.push({
      slots,
      rawB,
      stall,
      flush,
      conflict,
      A,
      B,
      X,
      Y,
      result,
      left,
      right,
      mem,
      early,
      forward,
      shared,
      ex,
    })
    const fetched = () => program[next++] ?? null
    const decoded = d && { ...d, left: regs[d.a], right: d.b == null ? null : regs[d.b] }
    if (flush) {
      next = index === 8 ? program.length : 3
      slots = [fetched(), null, early ? decoded : null, ex, mem]
    } else if (stall) slots = [f, d, null, ex, mem]
    else {
      // A load/store entering MEM owns the single port on the next clock.
      slots = [shared && (e?.load || e?.store) ? null : fetched(), f, decoded, ex, mem]
    }
  }
  const grid = program.map((q) =>
    cycles.map((c) => {
      const j = c.slots.findIndex((v) => v?.id === q.id)
      return j < 0 ? '·' : c.flush && j < (early ? 1 : 2) ? '×' : stages[j]
    }),
  )
  return { program, cycles, grid }
}
