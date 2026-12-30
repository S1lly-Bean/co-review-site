import assert from 'node:assert/strict'
import { initial, ops, scenarios, single, pipeline } from '../js/cpu-model.js'
import { coreMap, pipeMap, ports } from '../js/cpu-map.js'

for (const [i, op] of ops.entries()) {
  const s = single(op)
  assert.equal(s.result, [108, 108, 107, 93, 4, 103, 93][i])
  assert.equal(s.pc, 204)
  assert.equal(s.signals.RegWrite, ['sw', 'beq'].includes(op) ? '0' : '1')
  assert.equal(s.signals.MemWrite, op === 'sw' ? '1' : '0')
  assert.equal(s.signals.ALUOp, s.mem ? '00' : s.branch ? '01' : '10')
  for (let j = 0; j < s.rows.length; j++) {
    const view = coreMap(s, j, 0, false)
    assert.match(view.svg, /component hot/)
    assert.doesNotMatch(view.svg, /NaN|undefined/)
  }
  const exam = coreMap(s, 0, 2, true)
  assert.equal(exam.info.length, 0)
  for (const port of Object.keys(ports)) assert.ok(exam.svg.includes('>' + port + '<'))
}
assert.equal(single('lw').value, 42)
assert.equal(single('beq', { ...initial, data: 100 }).pc, 216)
assert.equal(single('beq', { ...initial, data: 100, delta: -16 }).pc, 184)
assert.equal(single('lw', { ...initial, offset: -4 }).result, 96)
assert.equal(pipeline(0).cycles.filter((c) => c.stall).length, 1)
assert.equal(pipeline(0).cycles[4].A, '01')
assert.equal(pipeline(0).cycles[4].result, 50)
assert.equal(pipeline(1).cycles[3].A, '10')
assert.equal(pipeline(1).cycles.length, 6)
assert.equal(pipeline(1, { forward: false }).cycles.length, 8)
assert.equal(pipeline(3).cycles[4].A, '10')
assert.equal(pipeline(3).cycles[4].left, -4)
assert.equal(pipeline(4).cycles[3].conflict, true)
assert.equal(pipeline(4, { shared: false }).cycles.length, 8)
assert.equal(
  pipeline(5)
    .grid.flat()
    .filter((x) => x === '×').length,
  2,
)
assert.equal(
  pipeline(5, { early: true })
    .grid.flat()
    .filter((x) => x === '×').length,
  1,
)
assert.deepEqual(
  pipeline(5)
    .cycles.map((c) => c.slots[4]?.id)
    .filter((v) => v != null),
  [0, 3],
)
assert.equal(
  pipeline(6).cycles.some((c) => c.flush),
  false,
)
assert.equal(pipeline(7).cycles[3].A, '00')
const id = pipeline(8).cycles[4]
assert.deepEqual([id.X, id.Y, id.stall], [1, 0, false])
assert.deepEqual(
  pipeline(9)
    .cycles.slice(4, 6)
    .map((c) => [c.A, c.B, c.result]),
  [
    ['00', '10', 62],
    ['00', '10', -2],
  ],
)
for (const idx of scenarios.keys()) {
  for (const forward of [true, false])
    for (const shared of [true, false]) {
      const { cycles } = pipeline(idx, { forward, shared })
      for (const c of cycles) {
        assert.ok(!c.stall || !c.flush)
        assert.ok(!c.slots[2] || Number.isInteger(c.result))
        for (let layer = 0; layer < 3; layer++)
          assert.doesNotMatch(pipeMap(c, 0, false, layer, -1).svg, /NaN|undefined/)
      }
    }
}
console.log('PASS: seven CPU instructions, ten pipeline scenarios, three layers, exam port labels')
