import assert from 'node:assert/strict'
import fs from 'node:fs'
import {BANK} from '../js/bank.js'
import {steps} from '../js/data/path.js'
import {feedback,prompts} from '../js/scaffold.js'
import {SLIDE_DECKS} from '../js/slides_viewer.js'
import {encode,decode} from '../js/float.js'
import {trace} from '../js/machines.js'
assert.equal(BANK.length,new Set(BANK.map(q=>q.id)).size)
for(const q of BANK){
 assert(q.stem&&q.explain&&q.title&&/^ch[1-5]$/.test(q.ch),q.id)
 if(q.options)assert(q.options[q.answer],q.id)
}
assert.equal(prompts.length,steps.length)
steps.forEach((q,i)=>assert.equal(q.options.length-1,feedback[i].length))
assert.deepEqual(trace('N',2,2)[0],[1,2,'T','N','错',1])
assert.equal(trace('NTTNT',2,0).filter(r=>r[4]==='✓').length,1)
assert.equal(encode(4.75,11,4),'0100000000010011')
assert.equal(encode(1.0625,4,3),'00111000')
assert.equal(encode(1.1875,4,3),'00111010')
assert.equal(decode('01111000',4,3),'+∞')
for(const n of [0,-0,0.1,-0.75,1e-45,1e-40,1e38,2**128,Infinity,-Infinity,...Array.from({length:10000},(_,i)=>Math.sin(i)*2**(i%320-160))]){
 const v=new DataView(new ArrayBuffer(4));v.setFloat32(0,n)
 assert.equal(encode(n,8,23),v.getUint32(0).toString(2).padStart(32,'0'))
}
if(fs.existsSync('slides/papers.json')){
 const papers=JSON.parse(fs.readFileSync('slides/papers.json'))
 const page=(key,n)=>assert(fs.statSync('slides/'+key+'/page-'+String(n).padStart(3,'0')+'.jpg').size>0)
 for(const d of [...papers,...SLIDE_DECKS])for(let i=1;i<=d.count;i++)page(d.key,i)
 for(const q of BANK){
  if(q.paper)page(q.paper,q.page)
  if(q.slide)page(q.deck||q.ch,q.slide)
  if(q.unit!=null)page(q.ch,q.page)
  if(q.audio)assert(fs.statSync('slides/'+q.audio+'.mp3').size>0)
 }
 console.log('Local pages:',SLIDE_DECKS.reduce((n,d)=>n+d.count,0),papers.reduce((n,d)=>n+d.count,0))
}
console.log('Passed',BANK.length,'items',Object.fromEntries(['选择','综合大题','高频简答'].map(k=>[k,BANK.filter(q=>q.kind===k).length])))
globalThis.localStorage={getItem:()=>null}
const {sectionLinks}=await import('../js/learn.js')
for(let i=1;i<=5;i++)for(let j=0;j<(i===3?3:5);j++)assert(sectionLinks('ch'+i,j).includes('data-question'))
const {bridges,testAnswer}=await import('../js/bridges.js')
const {topics}=await import('../js/data/formulas.js')
const {prerequisite,formulaButton}=await import('../js/formula_view.js')
const recallKeys=['10','4','28','206','11','3','0.6','12','5','-6','212','4','00110','-3','123','1.25','1','10','0','1','3','10','5','0x503C']
assert.equal(bridges.length,steps.length)
recallKeys.forEach((key,i)=>{
 assert(testAnswer(i,key))
 assert(!testAnswer(i,''))
 assert(!testAnswer(i,'abc'))
})
assert.equal(topics.length,24)
assert.equal(new Set(topics.map(t=>t.id)).size,topics.length)
for(const t of topics){
 assert.equal(t.work.length,3)
 assert.equal(BANK[t.lesson-1].source,'入门自测')
 assert(BANK[t.practice-1])
}
for(const q of BANK){
 assert(prerequisite(q)?.unit!=null,q.id)
 assert(formulaButton(q).includes('data-lookup'))
}
console.log('All 24 formula topics and 24 lesson checks passed.')
const {tracks,rubric,checkpoints}=await import('../js/training.js')
assert.deepEqual([...steps.map(q=>q.number),...tracks.flatMap(t=>t.warm.concat(t.exam))].sort((a,b)=>a-b),BANK.map(q=>q.number))
const long=BANK.filter(q=>q.kind==='综合大题').map(q=>q.number)
assert.deepEqual(tracks.flatMap(t=>t.exam).sort((a,b)=>a-b),long)
for(const data of [rubric,checkpoints])assert.deepEqual(Object.keys(data).map(Number),long)
for(const t of tracks){
 assert(t.lessons.every(n=>steps[n-1]))
 assert(t.checks.length>=3&&t.checks.every(v=>v.length===3))
}
console.log('Verified training route',tracks.length,'groups,',tracks.reduce((n,t)=>n+t.checks.length,0),'steps')
