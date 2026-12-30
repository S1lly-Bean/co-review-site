import { initial, ops, controls, single, pipeline, scenarios, stages } from './cpu-model.js'
import { coreMap, pipeMap, ports } from './cpu-map.js'
import { openImageLightbox } from './slides_viewer.js'

const btn = (act, label, val = '', cls = '') =>
  `<button type="button" class="${cls}" data-do="${act}" data-v="${val}">${label}</button>`
const select = (name, title, items, i) =>
  `<select aria-label="${title}" data-choice="${name}">${items.map((x, j) => `<option ${i === j ? 'selected' : ''}>${x}</option>`).join('')}</select>`
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const fmt = (q, k) => (q?.[k] == null ? '—' : 'x' + q[k])
const hintName = ['取出指令', '读寄存器', '运算或算地址', '访问内存', '写回寄存器']
const blanks = '—|x|无|不适用|-'
const source = (v) => ({ '00': '寄存器原值', 10: 'EX/MEM 的最新结果', '01': 'MEM/WB 的写回值' })[v]
function explain(c, prev) {
  const [, d, e, m] = c.slots
  if (c.flush) return '预测顺序执行，但比较相等。丢弃标 × 的年轻指令，下一拍从跳转目标取指。它们不会写回。'
  if (c.stall)
    return c.forward
      ? `x${e?.rd ?? m.rd} 的数据要到访存结束才就绪。冻结 PC 和 IF/ID，下一拍 EX 插入气泡。前面的指令继续走。`
      : '没有前递通路。等待写回，利用同拍先写后读，再放行译码。'
  if (c.conflict) return '数据访存占用了唯一端口，取指等待一拍。已经进入流水线的指令继续走。'
  if (c.early && d?.branch)
    return `ID 比较。ForwardX = ${c.X}，ForwardY = ${c.Y}。0 读原值、1 取 EX、2 取 MEM。两条都写 x10 时，较新的 sub 优先。`
  if (prev?.stall) return '当前 EX 是气泡，没有有效写操作。ID 里仍是刚才那条指令，等它下一拍进入 EX。'
  if (e?.op === 'addi' && c.B !== '00')
    return 'addi 的 [24:20] 恰好是 10。按原卷连线，比较器命中 x10，ForwardB = 10。但 ALUSrc 最终选立即数，这不是一次真正的数据依赖。'
  if (c.A !== '00' || c.B !== '00')
    return `A 取${source(c.A)}，B 取${source(c.B)}。先查上一条的非零目的寄存器，再查更早一条。加载值要等 MEM 结束。`
  if (e?.branch && !c.early) return 'EX 比较不相等，继续顺序执行，无需冲刷。'
  if (m?.store) return '把 ' + m.right + ' 写到地址 ' + m.result + '。存储指令不写回寄存器。'
  return '横向跟踪一条指令，竖向看同一拍。点击表格中的阶段可锁定指令。空白段没有有效指令。'
}

export function mountCPU(root, pipe) {
  let idx = 0,
    mode = 0,
    lang = 0,
    layer = 2,
    pos = 0,
    lock = -1,
    zoom = innerWidth < 650 ? 2.5 : 1,
    speed = 1,
    auto = null,
    probe = [],
    origin = null,
    wireTask = null
  let values = { ...initial },
    config = {},
    model,
    questions = [],
    draft = {},
    miss = [],
    marked = false,
    retry = false,
    help = 0,
    guess = '',
    attempted = false
  const find = (s) => root.querySelector(s),
    all = (s) => [...root.querySelectorAll(s)]
  const key = () => `ch4-lab-v1.${root.id}.${idx}`
  const length = () => (pipe ? model.cycles.length : model.rows.length)
  const stop = () => {
    clearInterval(auto)
    auto = null
    const control = find('[data-do=play]')
    if (control) control.textContent = '▶ 播放'
    root.classList.remove('running')
  }
  function restart() {
    stop()
    root.classList.remove('finding')
    wireTask = null
    pos = 0
    lock = -1
    draft = {}
    miss = []
    retry = marked = false
    help = 0
    guess = ''
    attempted = false
    model = pipe ? pipeline(idx, config) : single(ops[idx], values)
    layout()
  }
  function chooser() {
    const inputs = {
      base: 'x8 基址',
      data: 'x2 数值',
      offset: '字节偏移',
      word: '内存中的字',
      delta: '分支字节偏移',
    }
    return pipe
      ? `<div class="cpu-row">${['forward', 'shared', 'early'].map((k, j) => `<label><input type="checkbox" data-config="${k}" ${model.cycles[0][k] ? 'checked' : ''} ${idx >= 8 ? 'disabled' : ''}> ${['开启前递', '单端口内存', 'ID 判分支'][j]}</label>`).join('')}<small>先写后读 · 默认不跳 · xN 初值 4N，未写内存读作 42（演示值）</small></div>`
      : `<details><summary>修改初值 · 独立执行，每次从 PC = 200 开始</summary><form class="cpu-row">${Object.keys(
          inputs,
        )
          .map(
            (k) =>
              `<label>${inputs[k]} <input type="number" required name="${k}" value="${values[k]}"></label>`,
          )
          .join('')}<button>应用</button>${btn('defaults', '恢复默认')}<output></output></form></details>`
  }
  function layout() {
    const exam = mode === 2
    root.innerHTML = `${origin ? `<button data-paper="exam${origin.year === 23 ? 4 : 1}" data-page="${origin.page}">← 返回 ${origin.year}–${origin.year + 1} 原卷第 ${origin.page} 页</button>` : ''}<div class="cpu-row cpu-head"><h2>${pipe ? '五级流水线' : '单周期 CPU'}</h2><div class="cpu-modes">${['入门', '进阶', '考试'].map((v, j) => btn('mode', v, j, j === mode ? 'picked' : '')).join('')}</div>
  ${exam ? '' : select('lang', '图中语言', ['中英双语', '中文', 'English'], lang)}</div>
  <div class="cpu-row">${select('case', pipe ? '流水线场景' : '指令', pipe ? scenarios.map((x) => x[0]) : ops, idx)}
  ${pipe ? (!exam ? select('layer', '图层', ['基础数据', '控制信号', '前递与检测'], layer) : '') : `<code>${model.asm}</code> x8 = ${model.a}　x2 = ${model.b} ${model.mem ? '　初始内存字 = ' + model.word : ''}`}
  ${btn('variant', pipe ? '换场景' : '换数字')}</div>${chooser()}
  ${
    exam
      ? ''
      : `<div class="cpu-row player">${btn('back', '上一步')}${btn('next', pipe ? '下一拍 →' : '下一步 →', '', 'picked')}${btn('play', '▶ 播放')}${btn('reset', '重置')}${select('speed', '播放速度', ['0.5×', '1×', '2×'], [0.5, 1, 2].indexOf(speed))}<b class="counter"></b></div>
  <div class="cpu-track"></div><div class="coach"></div>`
  }
  <div class="cpu-row viewtools">${btn('minus', '缩小')}${btn('plus', '放大')}${btn('fit', '适应窗口')}${btn('full', '全屏 / 退出')}${exam ? '' : btn('focus', '定位当前') + btn('wire', '找线路') + btn('compare', '原图对照')}</div>
  <div class="cpu-work ${exam ? 'testing' : ''}"><div class="viewport"></div>${exam ? '' : '<aside class="cpu-note"></aside>'}</div>
  <div class="cpu-original"></div><div class="cpu-detail"></div>
  <div class="cpu-row sources">${[23, 24].map((y) => `<button type="button" data-paper="exam${y === 23 ? 4 : 1}" data-page="${pipe ? (y === 23 ? 7 : 5) : y === 23 ? 6 : 3}">${y}–${y + 1} 第${pipe ? '六' : '五'}题原卷 ↗</button>`).join('')}
  ${pipe ? btn('practice', '练 23–24', 8) + btn('practice', '练 24–25', 9) : !exam ? btn('practice', '按原卷练习') : ''}${exam ? btn('print', '打印练习') : ''}</div>`
    const form = find('form')
    if (form)
      form.onsubmit = (ev) => {
        ev.preventDefault()
        const v = Object.fromEntries([...new FormData(form)].map(([k, n]) => [k, Number(n)]))
        const address = v.base + v.offset
        if (
          Object.values(v).some((n) => !Number.isInteger(n) || n < -2147483648 || n > 2147483647) ||
          v.offset < -2048 ||
          v.offset > 2047 ||
          address < 0 ||
          address > 4294967292 ||
          address % 4 ||
          v.delta % 4 ||
          v.delta < -200 ||
          v.delta > 4092
        ) {
          find('output').textContent =
            '本实验用 32 位有符号整数。偏移限 −2048～2047，分支限 −200～4092。访存和目标地址需非负且为 4 的倍数。'
          return
        }
        values = v
        restart()
      }
    paint()
  }
  function draw() {
    const exam = mode === 2
    const map = pipe
      ? pipeMap(model.cycles[pos], exam ? 2 : lang, exam, exam ? 2 : layer, lock)
      : coreMap(model, pos, exam ? 2 : lang, exam)
    probe = map.info
    find('.viewport').innerHTML = map.svg
    scale()
    if (zoom > 1) focusCurrent()
  }
  function focusCurrent() {
    const viewport = find('.viewport'),
      hot = all('.hot')
    const target =
      (pipe && model.cycles[pos].slots[2] && lock < 0 ? find('.hot[aria-label^="ALU"]') : null) ||
      hot[pipe ? 0 : hot.length - 1]
    if (!target) return
    const b = target.getBoundingClientRect(),
      v = viewport.getBoundingClientRect()
    viewport.scrollLeft += b.left - v.left + (b.width - v.width) / 2
    viewport.scrollTop += b.top - v.top + (b.height - v.height) / 2
  }
  function scale() {
    find('.viewport svg').style.width = zoom * 100 + '%'
  }
  function paint() {
    draw()
    if (mode === 2) {
      examSheet()
      return
    }
    find('[data-do=back]').disabled = !pos
    find('[data-do=next]').textContent = pos === length() - 1 ? '从头开始' : pipe ? '下一拍 →' : '下一步 →'
    find('.counter').textContent = pos + 1 + ' / ' + length() + (pipe ? ' 拍' : ' 步 · 同一拍')
    find('[data-do=play]').textContent = auto ? 'Ⅱ 暂停' : '▶ 播放'
    let title, body, details, track
    if (pipe) {
      const c = model.cycles[pos]
      title =
        'C' +
        (pos + 1) +
        ' · ' +
        (c.stall
          ? '停顿'
          : c.flush
            ? '冲刷'
            : c.conflict
              ? '等待端口'
              : c.A + c.B !== '0000'
                ? '前递'
                : '本拍执行')
      body = explain(c, model.cycles[pos - 1])
      if (lock >= 0) {
        const at = c.slots.findIndex((q) => q?.id === lock)
        const phase = model.grid[lock][pos]
        const where = at < 0 ? '本拍不在流水线中' : phase === '×' ? '被冲刷，不能产生写入' : hintName[at]
        body = '锁定 I' + (lock + 1) + ' · ' + where + '。' + body
      }
      track = `<div class="timing"><table><thead><tr><th>${btn('unlock', '看整拍')}</th>${model.cycles.map((_, i) => `<th>${btn('jump', 'C' + (i + 1), i, i === pos ? 'picked' : '')}</th>`).join('')}</tr></thead><tbody>${model.grid.map((row, j) => `<tr class="${lock === j ? 'locked' : ''}"><th>${btn('lock', 'I' + (j + 1) + ' ' + model.program[j].asm, j)}</th>${row.map((v, i) => `<td>${v === '·' ? v : btn('cell', v, j + ',' + i, i === pos ? 'picked' : v === '×' ? 'bad' : '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      const [, d, e, m, w] = c.slots
      details = `<div class="cpu-row"><b>PCWrite / IF/IDWrite / 放行</b> ${+!c.stall} / ${+!c.stall} / ${+!c.stall}　
   ${c.early && d?.branch ? 'ForwardX / Y　' + c.X + ' / ' + c.Y : 'ForwardA / B　' + (e ? c.A + ' / ' + c.B : '—')}
   </div><small>00 原值 · 10 EX/MEM · 01 MEM/WB。未用输入一般按 00 演示，原卷 addi 按位段接线。重复 IF、ID 表示保持，× 表示作废。</small>
   <div class="latches">${[d, e, m, w].map((q, j) => `<details><summary>${stages[j]}/${stages[j + 1]}　${q ? 'I' + (q.id + 1) : '空'}</summary>${q ? `${q.asm}<br>rs1 ${fmt(q, 'a')} · rs2 ${fmt(q, 'b')} · rd ${fmt(q, 'rd')}<br>${['等待译码', '读口 ' + q.left + ' / ' + (q.right ?? '—'), 'ALU ' + q.result, '写回候选 ' + (q.rd != null ? q.out : '—')][j]}<br>${j === 0 ? '尚未产生控制位' : 'RegWrite ' + +(q.rd != null) + ' · MemtoReg ' + (q.rd == null ? 'X' : +q.load) + (j < 3 ? ' · MemRead ' + +q.load + ' · MemWrite ' + +q.store : '') + (j === 1 ? ' · ALUSrc ' + +q.imm : '')}` : '没有有效指令，不写入。'}</details>`).join('')}</div>
   <p>目的寄存器号 rd 和 RegWrite 必须跟随同一条指令。否则 WB 可能把旧结果写进正在译码的另一条指令的寄存器。</p>`
    } else {
      const s = model
      title = s.rows[pos][1]
      body = s.rows[pos][2]
      track = s.rows
        .map(([name], i) => btn('jump', i + 1 + ' ' + name, i, i === pos ? 'picked' : ''))
        .join('')
      details = `<h3>控制信号 · 点选查看原因</h3><div class="cpu-row">${Object.entries(s.signals)
        .map(([key, v]) => btn('signal', key + '　' + v, key, v === '1' ? 'enabled' : ''))
        .join('')}</div>
   <div class="signal-help">X 表示无关项，0 是确定的低电平。ALUOp 为两位编码。</div>
   <details><summary>对照 lw 和 sw 的两条数据路径</summary><p>两者都计算 ${s.a} + (${s.k}) = ${s.a + s.k}。lw 把内存内容 ${s.word} 送回 x5。sw 把 x2 里的 ${s.b} 直接交给内存写口。</p>
   ${btn('wrong', '试试 sw 误选 x2 算地址')}<output class="fault"></output></details>`
    }
    find('.cpu-track').innerHTML = track
    const active = find('.cpu-track .picked'),
      scroller = find('.timing') || find('.cpu-track')
    if (active)
      scroller.scrollLeft +=
        active.getBoundingClientRect().left -
        scroller.getBoundingClientRect().left -
        (scroller.clientWidth - active.offsetWidth) / 2
    find('.cpu-note').innerHTML =
      `<strong>${title}</strong><p aria-live="polite">${body}</p>${pipe ? model.cycles[pos].slots.map((q, j) => `<div class="slot"><b>${stages[j]}</b> ${q ? 'I' + (q.id + 1) + ' ' + q.asm + (model.grid[q.id][pos] === '×' ? ' ×' : '') : hintName[j] + ' · 空'}</div>`).join('') : ''}<div class="probe">点图中的部件或线路查看作用与数值。</div>`
    find('.cpu-detail').innerHTML =
      `<small>橙色为当前部件，绿色箭头为数据，蓝色虚线为控制。图可拖动、缩放。</small>${details}`
    coach()
    if (mode === 1 && !attempted) {
      find('.cpu-detail').innerHTML = '先预测，再沿线路验证。'
      find('.viewport').classList.add('predicting')
    } else find('.viewport').classList.remove('predicting')
    if (mode === 1 && !attempted && pipe) {
      find('.counter').textContent = '预测停顿'

      find('.cpu-track').innerHTML = model.program.map((q) => '<code>' + q.asm + '</code>').join('　')
      find('.cpu-detail').innerHTML = '先推演，再用上方输入框验证。'
    }
  }
  function challenge() {
    if (pipe)
      return [
        '这段指令需要几拍数据停顿？',
        model.cycles.filter((c) => c.stall).length,
        '看结果产生和使用的时刻。',
        '逐拍数一数 ID 被保持的次数。',
      ]
    const s = model
    return s.branch
      ? ['下一条 PC 是多少？', s.pc, '先判断两数是否相等。', '相等选分支目标，否则加 4。']
      : s.mem
        ? ['地址计算的第二个操作数是多少？', s.k, '分清地址与内容。', '看括号前面的偏移量。']
        : ['ALU 输出是多少？', s.result, '找到两个寄存器的值。', '按指令指定的算术或位运算计算。']
  }
  function coach() {
    const box = find('.coach')
    if (mode !== 1 || attempted) {
      box.innerHTML = ''
      return
    }
    const [q, v, h, h2] = challenge()
    box.innerHTML = `<b>${q}</b> <input aria-label="预测" value="${esc(guess)}"> ${btn('guess', '检查')} ${btn('hint', '提示 ' + help + '/3')} <span>${['', h, h2, h2 + ' 结果为 ' + v][help]}</span>`
  }
  function go(i) {
    if (mode === 1 && !attempted && i > 0) {
      stop()
      find('.coach input').focus()
      return
    }
    pos = i
    if (i === length() - 1) stop()
    paint()
  }
  function play() {
    if (mode === 1 && !attempted) {
      find('.coach input').focus()
      return
    }
    if (pos === length() - 1) pos = 0
    root.classList.add('running')
    auto = setInterval(() => {
      if (!root.isConnected || !root.getClientRects().length) return stop()
      go(pos + 1)
    }, 3000 / speed)
    paint()
  }
  function examSheet() {
    const box = find('.cpu-detail')
    questions = []
    let first = ''
    const field = (label, answer, why = '') => {
      if (retry && !miss.includes(label)) return ''
      const i = questions.length
      questions.push({ label, answer: String(answer), why })
      const wrong = marked && !check(draft[label], answer)
      if (wrong && !first) first = label + '　' + why
      return `<label class="${marked ? (wrong ? 'bad' : 'good') : ''}">${label}<input data-answer="${i}" value="${esc(draft[label] ?? '')}" ${marked ? 'readonly' : ''}>${marked ? (wrong ? '✗ ' + String(answer).split('|')[0] : '✓') : ''}</label>`
    }
    let sheet = ''
    if (pipe) {
      const { program, grid, cycles } = model
      sheet =
        '<h3>' +
        scenarios[idx][0] +
        ' · 画时空图</h3>填 IF、ID、EX、MEM、WB，保持时重复上拍，冲刷填 ×。空格可以留空。<div class="timing"><table><tr><th>指令</th>' +
        cycles.map((_, i) => '<th>C' + (i + 1) + '</th>').join('') +
        '</tr>'
      sheet +=
        grid
          .map(
            (row, j) =>
              '<tr><th>' +
              program[j].asm +
              '</th>' +
              row
                .map(
                  (v, t) =>
                    '<td>' +
                    field(
                      'I' + (j + 1) + ' C' + (t + 1),
                      v === '·' ? '·|-|空' : v === '×' ? '×|flush|x' : v,
                      v === '·'
                        ? '这条指令在本拍还没进入流水线，或已离开。此处留空。'
                        : v === '×'
                          ? '分支跳转，较年轻的指令作废。'
                          : v === row[t - 1]
                            ? '上一拍检测到冒险，PC 和 IF/ID 保持，这一格重复上一拍的阶段。'
                            : v === 'IF'
                              ? '这是这条指令首次进入流水线的时刻，从取指 IF 开始。'
                              : '上一拍是 ' +
                                row[t - 1] +
                                '，本拍进入 ' +
                                v +
                                '（' +
                                hintName[stages.indexOf(v)] +
                                '）。',
                    ) +
                    '</td>',
                )
                .join('') +
              '</tr>',
          )
          .join('') + '</table></div>'
      sheet +=
        '<h3>检测与前递</h3>寄存器填编号，无效字段填 X。24–25 题按硬件布线读取 addi 的 [24:20]，未采用的 ForwardB 也接受 X。放行 1 表示 ID 控制正常。前递 00 原值、10 EX/MEM、01 MEM/WB。<div class="answer-grid">'
      const reg = (r) => (r == null ? blanks : r + '|x' + r)
      const group = (i, entries) =>
        Object.entries(entries)
          .map(([k, v]) => field('C' + (i + 1) + ' ' + k, v, explain(cycles[i], cycles[i - 1])))
          .join('')
      if (idx === 8) sheet = sheet.replace(/24–25 题.*?01 MEM\/WB。/, '')
      if (idx === 8) {
        const c = cycles[4]
        sheet +=
          'ID 比较用 0 原值、1 EX、2 MEM。' +
          group(4, {
            'ID.rs1': reg(c.slots[1].a),
            'ID.rs2': reg(c.slots[1].b),
            'Control.branch': +c.slots[1].branch,
            'EX.RegWrite': +(c.slots[2].rd != null),
            'MEM.RegWrite': +(c.slots[3].rd != null),
            ForwardX: c.X,
            ForwardY: c.Y,
            'EX.rd': reg(c.slots[2].rd),
            'MEM.rd': reg(c.slots[3].rd),
          })
      } else {
        for (const i of idx === 9
          ? [3, 4]
          : [
              Math.max(
                2,
                cycles.findIndex((c) => c.stall),
              ),
            ]) {
          const {
            slots: [, d, e],
            stall,
          } = cycles[i]
          sheet += group(i, {
            'IF/ID.rs1': reg(d?.a),
            'IF/ID.rs2': reg(d?.b),
            'ID/EX.MemRead': +!!e?.load,
            'ID/EX.rd': reg(e?.rd),
            PCWrite: +!stall,
            'IF/IDWrite': +!stall,
            放行: +!stall,
          })
        }
        for (const i of idx === 9
          ? [4, 5]
          : [
              Math.max(
                3,
                cycles.findIndex((c) => c.A + c.B !== '0000'),
              ),
            ]) {
          const {
            slots: [, , e, m, w],
            A,
            B,
            rawB,
          } = cycles[i]
          sheet += group(i, {
            'ID/EX.rs1': reg(e?.a),
            'ID/EX.rs2': reg(rawB),
            'EX/MEM.RegWrite': +(m?.rd != null),
            'EX/MEM.rd': reg(m?.rd),
            'MEM/WB.RegWrite': +(w?.rd != null),
            'MEM/WB.rd': reg(w?.rd),
            ForwardA: e ? A : blanks,
            ForwardB: e ? (e.op === 'addi' ? B + '|X' : B) : blanks,
          })
        }
      }
      sheet += '</div>'
    } else {
      sheet =
        '<h3>23–24 第五题 · 端口与控制线</h3>按图填写中英文名称，控制线填英文。<div class="answer-grid">' +
        Object.entries(ports)
          .map(([k, v]) => field(k, v, '沿接线看它连接的输入和输出。'))
          .join('') +
        '</div>'
      sheet +=
        '<h3>模拟题 · ' +
        model.asm +
        ' 的控制值</h3><div class="answer-grid">' +
        Object.entries(model.signals)
          .map(([k, v], j) => field('C' + (j + 1) + ' 值', v, controls[k][1]))
          .join('') +
        field('下条 PC', model.pc, '看 Branch 与 Zero。') +
        '</div>'
    }
    if (!pipe)
      sheet +=
        '<h3>24–25 第五题 · 分支越界</h3><p>结合原卷第 3–4 页，bge 位于 0x20，EXIT 位于 0x1040。先判断偏移是否可编码，再画修改方案。</p><div class="answer-grid">' +
        field('偏移（字节）', '4128|0x1020', '目标地址减分支自身的 PC。') +
        field('可直接编码', '否|不能|不可以|不行|不可', '普通 B 型有符号字节偏移最大 4094。') +
        '</div>'
    const open = pipe
      ? '说明前递单元怎么判断最新结果，画出应连接的源和目的端。'
      : '怎样让重构后的 SB 分支能寻址整个 2³² 字节空间？在打印图上连线，说明原指令如何兼容。'
    const rubric = pipe
      ? '检查是否写明读口编号、有效写回、非零目的编号、结果就绪时刻和优先级。ID 判定看 EX 与 MEM，EX 判定看 EX/MEM 与 MEM/WB。'
      : '0x1040 − 0x20 = 4128，超过 4094。只解决本例时，在仅有 4 字节对齐指令的假设下可改按 4 字节缩放并重编码；这仍不能覆盖整个地址空间。全范围可用扩展双字指令：第一字保留条件与两个源寄存器，第二字给出 32 位目标地址。增加取第二字和目标选择通路，新译码控制 PC 选择，未跳时选 PC+8，原指令仍走旧路径。若限定单个 32 位字，需说明如何从寄存器等处获得完整地址。此为可行设计示例，非官方答案。'
    let history = ''
    try {
      history = localStorage.getItem(key()) || ''
    } catch {}
    box.innerHTML =
      sheet +
      `<p>${open}</p><textarea aria-label="改图思路" rows="3">${esc(draft.open || '')}</textarea><div class="cpu-row">${marked ? btn('again', '重练全部') + (miss.length ? btn('retry', '只练错项') : '') : btn('grade', '统一批改', '', 'picked')}${btn('reveal', '查看自评要点')}<small>上次记录　${esc(history || '未作答')}</small></div><output>${marked ? '本次 ' + (questions.length - miss.length) + ' / ' + questions.length + '　' + (first ? '先看 ' + first : '全部正确') : ''}</output><p class="rubric" hidden>${rubric}</p>`
  }
  function check(value, answer) {
    const norm = (t) =>
      String(t ?? '')
        .toLowerCase()
        .replace(/[\s_]/g, '')
    if (String(answer).startsWith('·|') && !norm(value)) return true
    return String(answer)
      .split('|')
      .some((v) => norm(value) === norm(v))
  }
  root.oninput = (e) => {
    const i = e.target.dataset.answer
    if (i != null) draft[questions[i].label] = e.target.value
    if (e.target.tagName === 'TEXTAREA') draft.open = e.target.value
    if (e.target.closest('.coach')) guess = e.target.value
  }
  root.onchange = (e) => {
    const t = e.target,
      k = t.dataset.choice,
      j = t.selectedIndex
    if (t.dataset.config) {
      config[t.dataset.config] = t.checked
      restart()
    }
    if (k === 'case') {
      idx = j
      config = {}
      restart()
    }
    if (k === 'lang') {
      lang = j
      draw()
    }
    if (k === 'layer') {
      if (wireTask) {
        root.classList.remove('finding')
        wireTask = null
        paint()
      }
      layer = j
      find('.cpu-original').innerHTML = ''
      draw()
    }
    if (k === 'speed') {
      speed = [0.5, 1, 2][j]
      if (auto) {
        stop()
        play()
      }
    }
  }
  root.onclick = (e) => {
    const t = e.target.closest('[data-do],[data-probe],[data-paper]')
    if (!t) return
    const running = auto
    stop()
    const { do: act, v, probe: n } = t.dataset
    if (n != null) {
      if (mode === 1 && !attempted && !wireTask) {
        find('.coach input').focus()
        return
      }
      const [name, desc] = probe[n]
      if (wireTask) {
        const hit = name === wireTask[1]
        find('.probe').textContent = hit
          ? '✓ ' + name + '。' + wireTask[2]
          : '你选了 ' + name + '。再看看箭头的起点和终点。'
        all('.inspected').forEach((el) => el.classList.remove('inspected'))
        t.classList.add('inspected')
        if (hit) {
          wireTask = null
          root.classList.remove('finding')
        }
        return
      }
      find('.probe').innerHTML = '<b>' + name + '</b><br>' + desc
      all('.inspected').forEach((g) => g.classList.remove('inspected'))
      t.classList.add('inspected')
    }
    if (wireTask) {
      wireTask = null
      root.classList.remove('finding')
      paint()
      if (act === 'wire') return
    }
    switch (act) {
      case 'wire': {
        if (mode === 1 && !attempted) {
          find('.coach input').focus()
          break
        }
        if (pipe && layer !== 2) {
          layer = 2
          find('[data-choice=layer]').selectedIndex = 2
          draw()
        }
        wireTask = pipe
          ? [
              '找出从 MEM/WB 写回结果送到 ALU 第一个前递选择器的线路。',
              'MEM/WB → A',
              '从右侧写回口沿下方回路，走到上面的 Mux A。',
            ]
          : model.store
            ? ['找出 x2 的值送入内存的那条线。', '读口 2 → 内存写数据', '写数据与地址不走同一路。']
            : model.load
              ? ['找出内存读出的字送到写回选择器的线路。', '内存 → 写回', 'Mux 的 1 号口接收内存值。']
              : model.branch
                ? ['找出决定 Zero 是否成立后，送往与门的那条线。', 'Zero → 与门', '还需要 Branch 同时为 1。']
                : ['找出 ALU 结果绕过内存送到写回选择器的线路。', 'ALU → 写回', 'Mux 的 0 号口接收运算结果。']
        root.classList.add('finding')
        find('.cpu-note').innerHTML =
          '<strong>在图上点一条线</strong><p>' +
          wireTask[0] +
          '</p><div class="probe">再点「找线路」退出。</div>'
        break
      }
      case 'mode':
        mode = +v
        lang = mode ? 2 : 0
        restart()
        break
      case 'play':
        if (!running) play()
        break
      case 'jump':
        go(+v)
        break
      case 'cell':
        lock = +v.split(',')[0]
        go(+v.split(',')[1])
        break
      case 'lock':
        lock = +v
        paint()
        break
      case 'unlock':
        lock = -1
        paint()
        break
      case 'next':
        go((pos + 1) % length())
        break
      case 'back':
        go(Math.max(0, pos - 1))
        break
      case 'reset':
      case 'again':
        restart()
        break
      case 'defaults':
        values = { ...initial }
        restart()
        break
      case 'variant':
        if (pipe) {
          idx = (idx + 1) % scenarios.length
          config = {}
        } else
          values = {
            base: 4 * (10 + Math.floor(Math.random() * 32)),
            data: Math.floor(Math.random() * 19),
            word: 11 + Math.floor(Math.random() * 80),
            offset: 4 * (1 + Math.floor(Math.random() * 6)),
            delta: 24,
          }
        restart()
        break
      case 'signal': {
        const [a, b, c] = controls[v]
        find('.signal-help').textContent =
          v +
          ' = ' +
          model.signals[v] +
          ' · ' +
          a +
          '。' +
          b +
          '。' +
          (model.signals[v] === 'X' ? '这里不写回，选哪路都无影响。' : '误设时' + c + '。')
        const g = find('[aria-label^="' + v + ' →"]')
        all('.inspected').forEach((el) => el.classList.remove('inspected'))
        g?.classList.add('inspected')
        find('.probe').textContent = find('.signal-help').textContent
        break
      }
      case 'wrong':
        find('.fault').textContent =
          ' 模拟地址 ' +
          (values.base + values.data) +
          '，正确地址 ' +
          (values.base + values.offset) +
          '。x2 保存待写数据，地址来自基址和偏移。未实际写入。'
        break
      case 'plus':
        zoom = Math.min(4, zoom + 0.5)
        scale()
        break
      case 'minus':
        zoom = Math.max(0.5, zoom - 0.5)
        scale()
        break
      case 'fit':
        zoom = 1
        scale()
        break
      case 'full':
        root.classList.toggle('expanded')
        break
      case 'focus':
        zoom = Math.max(zoom, Math.min(4, 850 / find('.viewport').clientWidth))
        scale()
        focusCurrent()
        break
      case 'compare': {
        const page = pipe ? [54, 63, 77][layer] : 24
        const src = 'slides/ch4/page-0' + page + '.jpg'
        const target = find('.cpu-original')
        target.innerHTML = target.innerHTML
          ? ''
          : `<button data-do="zoomImage" data-v="${src}">第四章 P${page} · 点击放大<img src="${src}" alt="课件原图 P${page}"></button>`
        if (target.innerHTML) target.scrollIntoView({ block: 'nearest' })
        break
      }
      case 'zoomImage':
        openImageLightbox(v, '第四章课件')
        break
      case 'practice':
        if (pipe) {
          idx = +v
          config = {}
        }
        mode = 2
        restart()
        root.scrollIntoView()
        break
      case 'print':
        window.print()
        break
      case 'hint':
        help = Math.min(3, help + 1)
        coach()
        break
      case 'guess':
        if (guess.trim() && Number(guess) === challenge()[1]) {
          attempted = true
          try {
            localStorage.setItem(key() + '.predict', help ? '提示后完成' : '独立完成')
          } catch {}
          paint()
          find('.coach').textContent = '答对了，点击下一步验证。'
        } else {
          help = Math.min(3, help + 1)
          coach()
          find('.coach span').prepend('再想想。')
        }
        break
      case 'grade':
        miss = questions.filter((q) => !check(draft[q.label], q.answer)).map((q) => q.label)
        marked = true
        try {
          localStorage.setItem(
            key(),
            miss.length ? '待复习 ' + miss.length + ' 项' : help || retry ? '提示后完成' : '独立完成',
          )
        } catch {}
        examSheet()
        if (miss.length) {
          const input = find('.cpu-detail .bad input')
          input?.focus({ preventScroll: true })
          input?.scrollIntoView({ block: 'center', inline: 'center' })
          find('.cpu-detail').insertAdjacentHTML(
            'afterbegin',
            '<p class="bad">先看 ' +
              miss[0] +
              ' · ' +
              questions.find((q) => q.label === miss[0]).why +
              '</p>',
          )
        }
        break
      case 'reveal':
        help = 3
        find('.rubric').hidden = false
        break
      case 'retry':
        retry = true
        marked = false
        draft = {}
        examSheet()
        break
    }
  }
  root.onkeydown = (e) => {
    if (e.key === 'Enter' && e.target.closest('.coach input')) find('[data-do=guess]').click()
    if (e.key === 'Escape') root.classList.remove('expanded')
    if (e.target.matches('[data-probe]') && ['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    }
  }
  root.onpointerdown = (e) => {
    const viewport = e.target.closest('.viewport')
    if (!viewport || e.pointerType !== 'mouse' || e.button !== 0) return
    const x = e.clientX,
      y = e.clientY,
      sx = viewport.scrollLeft,
      sy = viewport.scrollTop
    viewport.onpointermove = (ev) => {
      if (!ev.buttons) {
        viewport.onpointermove = null
        return
      }
      if (Math.abs(ev.clientX - x) + Math.abs(ev.clientY - y) > 5) {
        viewport.setPointerCapture(ev.pointerId)
        viewport.scrollLeft = sx + x - ev.clientX
        viewport.scrollTop = sy + y - ev.clientY
      }
    }
    viewport.onpointerup = () => (viewport.onpointermove = null)
  }
  restart()
  root.addEventListener('start-paper', ({ detail }) => {
    origin = detail
    mode = 2
    idx = pipe ? (origin.year === 23 ? 8 : 9) : 0
    config = {}
    restart()
  })
  return stop
}
