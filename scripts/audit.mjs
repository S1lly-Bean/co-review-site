import {cacheFrames} from '../js/replay.js'
// Run from repository root. Fixed IDs let us catch an accidental answer or ordering change.
import {BANK} from '../js/bank.js'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
import {SLIDE_DECKS} from '../js/slides_viewer.js'
import {solution,tutoring,vocabulary} from '../js/tutor.js'
import {encode} from '../js/float.js'
const qs=[null,...BANK]
const keys=JSON.parse(fs.readFileSync('scripts/expected.json','utf8'))
assert.equal(BANK.length,117)
assert.equal(Object.keys(keys).length,117)
for(const [i,q] of BANK.entries()){
 assert.equal(q.number,i+1)
 const key=keys[q.id]
 assert(key,q.id)
 assert(vocabulary(q),q.id)
 assert(q.walk.length>25&&q.hint&&q.check.length>18,q.id)
 assert(tutoring(q).includes(q.hint)&&solution(q).includes(q.check))
 if(q.options){
   assert.equal('ABCD'[q.answer],key,q.id)
   assert.equal(new Set(q.options).size,q.options.length)
 }else assert((q.walk+q.check+q.explain).includes(key),q.id+' '+key)
 const deck=SLIDE_DECKS.find(d=>d.key===(q.deck||q.ch))
 assert(q.slide>0&&q.slide<=deck.count,q.id)
}
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b)
const choice=(i,x)=>close(Number(qs[i].options[qs[i].answer].replace(/^[A-D]\. /,'').replace('−','-').replace(/ns$/,'').split(/[% K]/)[0]),x,'#'+i)
choice(2,0x2000+8*2)
close(1/(1+1.5*.02*200),1/7)
close(.11+.18/5+.23/20+.48/1.6,.4575)
assert.equal(2**((64-7-22)/5),128)
assert.equal(encode(Infinity,8,23), (0x7f800000).toString(2).padStart(32,'0'))
assert(0x1040-0x20>4094)
assert.equal(2+4,6) // third-stage EX of the fourth issued instruction
const cache=(blocks,lines,ways)=>{
 const groups=Array.from({length:lines/ways},()=>new Map())
 return blocks.map((b,i)=>{
  const g=groups[b%groups.length],hit=g.has(b)
  if(hit)g.delete(b)
  else if(g.size===ways)g.delete(g.keys().next().value)
  g.set(b,i)
  return hit
 })
}
const hits=(...args)=>cache(...args).filter(Boolean).length
for(const stride of [1,100]){
 const seq=Array.from({length:50000/stride},(_,i)=>Math.floor(i*stride/8))
 const rate=hits(seq,512,2)/seq.length
 close(rate,stride===1?.875:0)
 close(4+40*(1-rate),stride===1?9:44)
}
assert.equal((100<<16)+0x1234,0x641234)
choice(14,32*8+32-5-10+1)
close(2000/1500+1+.3+.05*2,41/15)
let prod=1
for(let i=1;i<=5;i++)prod*=i
assert.equal(prod,120)
assert.equal(((1<<3)+2)<<3,80)
assert.equal(parseInt(encode(4.75,11,4),2),0x4013)
choice(21,1/2)
choice(23,parseInt('1101',2))
choice(24,Math.log2(16))
choice(25,Number((0x2f).toString(2)))
choice(26,100+2*4)
choice(29,3/2)
close(100/(50+50/2),4/3)
choice(31,7-1)
choice(32,Number((-2&255).toString(2)))
choice(34,3)
choice(35,Number((9).toString(2)))
choice(37,126-127)
choice(38,(1+4/8)*2**(7-7))
choice(40,6+5-1)
choice(44,32-Math.log2(16*4))
choice(45,1+50*.1)
choice(58,32-Math.ceil(Math.log2(200))-2*Math.log2(32))
function predict(bits,seq,initial=0){
 let state=initial
 return seq.map(t=>{const right=Number(state>=2**(bits-1))===t;state=Math.min(2**bits-1,Math.max(0,state+2*t-1));return right})
}
choice(59,predict(2,[0,1,1,0,1]).filter(Boolean).length*20)
choice(60,Number((1/(.6+.4/10)).toFixed(2)))
for(const [s,expected] of [[[0,4,0],[0,1,1]],[[0,2,6,0],[1,0,1]],[[0,1,2,3,5,0],[1,1,0]]]){
 assert.deepEqual([1,2,4].map(w=>hits(s,4,w)),expected)
}
choice(68,0x10010010-12)
choice(69,Number((-32&255).toString(2)))
choice(70,10+10+5+3+3)
choice(71,2*(1+1))
choice(72,1.2/.8)
choice(75,hits([3,1,2,3,0,2],3,3))
assert.equal(((-111-34)&255).toString(2).padStart(8,'0'),'01101111')
choice(77,((0x80010-0x80024)/2)&4095)
const round=Array(9).fill(1).concat(0)
for(const b of [1,2])assert.equal(predict(b,round.concat(round)).slice(-10).filter(Boolean).length,b===1?8:9)
let cycle=0
const ready={}
for(const [d,...src] of [[11,1],[12,2],[13,11,12],[14,12],[15,13,11]]){
 cycle=Math.max(cycle+1,...src.map(r=>(ready[r]||0)-1))
 ready[d]=cycle+4
}
choice(81,cycle-5)
choice(84,4*32+32-4-10+2)
choice(86,100/(100-80))
choice(89,new DataView(Uint8Array.from([0xc0,0xa0,0,0]).buffer).getFloat32(0))
assert.equal(encode(2**-14,5,10),'0000010000000000')
assert.deepEqual([32-6-4,Math.log2(64),Math.log2(16)],[22,6,4])
close(1+4*(.02*5+.005*100),3.4)
close(3*1.2/.8,4.5);close(2.5*1.2/.8,3.75)
const total=[4.5,3.2,1.5,.8].reduce((t,n,i)=>t+n*(i?2:1),0)
close(total/10,1.55);close(total/4,3.875)
close((.8+.2*2),1.2);close((.6+.2*2)*1.25,1.25)
close(((150+70)*.6+(360+120)*.8)/2000,.258)
assert.equal((0x20015<<12)-1756,0x20014924)
close((.1*2**23)%1,.8)
assert.equal(encode(.2,4,5),'0010010011')
close((.2-51/256)/.2*100,.390625)
const pi=Math.fround(Math.PI)
assert.equal(pi.toString(16),'3.243f6c')
assert.equal(Math.floor((22/7)*65536).toString(16),'32492')
assert.equal([...pi.toString(2).split('.')[1]].findIndex((v,i)=>v!==(22/7).toString(2).split('.')[1][i])+1,9)
const blocks=Array.from(qs[106].stem.matchAll(/0x([0-9a-f]+)/gi),m=>parseInt(m[1],16)>>2)
const real=cache(blocks,4,2),full=cache(blocks,4,4)
assert.equal(real.filter(h=>!h).length*4,44)
const types=blocks.map((b,i)=>real[i]?'命中':blocks.indexOf(b)===i?'强制':full[i]?'冲突':'容量')
assert.deepEqual(types,Array.from(qs[106].explain.matchAll(/<td>(强制|容量|冲突|命中)<\/td>/g),m=>m[1]))
close(1+.15*10+.55*.1*10+.2*.25*3+.3*.35,3.305)
const pa=(13<<6)|(0x3e7&63)
assert.deepEqual([pa,(pa>>2)&15,pa&3],[0x367,9,3])
assert.deepEqual([0xa4ec,0xc5a6,0xe8f4,0x9100].map(v=>v>>13),[5,6,7,4])
close(.8*1.2,.96);close(1.5/.96,1.5625)
assert.equal(parseInt(encode(19.25,5,10),2),0x4cd0)
assert.equal((22).toString(16),'16')
for(const n of [512,1024])for(const ways of [1,64]){
 const seq=Array.from({length:n*1024},(_,i)=>Math.floor((i%n)/8))
 assert.equal(seq.length-hits(seq,64,ways),n===512?64:131072)
}
const sizes=[]
for(let k=0;k<=13;k++){
 const a=[0x779f,0xa7ff,0xb7dd,0xa6ff,0x7700,0xa700,0xc600,0xa60f]
 const h=cache(a.map(x=>x>>k),8192>>k,1)
 if(h.filter(Boolean).length===1&&h[5])sizes.push(2**k)
}
assert.deepEqual(sizes,[256])
const frames=cacheFrames()
assert.deepEqual(frames.map(f=>f.verdict),['强制缺失','强制缺失','强制缺失','命中','强制缺失','冲突缺失','冲突缺失','强制缺失','强制缺失','容量缺失','容量缺失','冲突缺失'])
assert.equal(frames.at(-1).bytes,44)
console.log('117 guide, key and page checks passed. Independent arithmetic and simulations passed.')
const {normalizeState}=await import('../js/state.js')
const legacy=normalizeState({log:{'p21b-6':{pass:true,answer:2,t:1}},notes:{'note_p21b-6':'保留笔记'}})
assert.equal(legacy.log['p21b-6'].needsReview,true)
assert.equal(legacy.notes['note_p21b-6'],'保留笔记')
assert.equal(normalizeState({log:{'p21b-6':{revision:2,answer:1,pass:true}}}).log['p21b-6'].pass,true)

if(process.argv.includes('--report')){
 const text=s=>s.replace(/<br>/g,' ').replace(/<[^>]+>/g,'').replaceAll('|','｜').replace(/\s+/g,' ').trim()
 const report=['# 计组题库逐题复核记录','',
 '按固定编号排列。在分题练习中搜索 #81 等编号即可定位。选择题列出当前选项，非选择题列出关键结论，文末附有 45 道非选择题的完整题干及解答。课件列为相关内容起始页。','',
 '本次复核按站内题干和明确写出的条件计算。改编题的条件、选项可能与旧卷不同。概念题用定义、示例或反例检查，程序验证覆盖答案索引、解析字段和部分计算模型。','',
 '## 重点更正','',
 '- #065 指定 LRU 后，全相联也可能淘汰将来会用的块。加入三组反例。','- #071 取指和取数据各可能查一次主存页表并读一次内容。在题中简化模型下，最多 4 次。','- #081 允许同拍先写后读，答案 B，插入 3 条 NOP。','- #106 补齐 12 个地址，按 4 行全相联 LRU 对照，6 次强制、2 次容量、3 次冲突缺失，读 44 B，写 0 B。','- #112 区分每块第一次缺失和每个元素都缺失。长度 1024 时每轮命中率为 87.5%。','']
 for(const q of BANK){
  if([1,23,47,57,85,97,114].includes(q.number))report.push('','## '+({1:'近年改编题',23:'入门自测',47:'概念自测',57:'历年单选',85:'考前单选',97:'综合题',114:'简答题'})[q.number],'','| 编号 | 题目 | 答案或关键结论 | 复核依据 | 课件 |','|---|---|---|---|---|')
  const answer=q.options?'ABCD'[q.answer]+' · '+text(q.options[q.answer]).replace(/^[A-D][.、] */,''):text(q.check)
  report.push(`| ${q.code} | ${text(q.title)} | ${answer} | ${text(q.walk)} | 第 ${(q.deck||q.ch)[2]} 章 P${q.slide} |`)
 }
 report.push('', '## 非选择题逐题解答', '', '下面保留完整题干与作答过程，方便核对每一小问。')
 for(const q of BANK.filter(q=>!q.options)){
  report.push('', '### '+q.code+' · '+text(q.title),'', q.stem.trim(), '', '**从这里开始**', '',q.hint+' '+q.walk,'', '**参考作答**', '', q.explain.trim(), '', '**怎样检查**', '',q.check)
 }
 fs.writeFileSync('题库复核记录.md',report.join('\n')+'\n')
}
