import {BANK,BANK_BY_ID} from './bank.js'
import {state,saveState} from './state.js'
import {solution} from './tutor.js'
const key='co-practice-2'
const sample=(qs,n)=>Array.from({length:n},()=>qs.splice(Math.floor(Math.random()*qs.length),1)[0].id)
function fresh(){
 const ids=[]
 for(let i=1;i<=5;i++){
  const qs=BANK.filter(q=>q.ch==='ch'+i)
  ids.push(...sample(qs.filter(q=>q.options),2),...sample(qs.filter(q=>q.kind==='综合大题'),1))
 }
 return {ids,answers:{},marks:{},start:Date.now()}
}
export function mock(root){
 let run=JSON.parse(localStorage.getItem(key)||'null')
 if(!run?.ids?.every(id=>BANK_BY_ID[id]))run=fresh()
 if(!Number.isFinite(run.start))run.start=run.t||run.end||Date.now()
 const persist=()=>localStorage.setItem(key,JSON.stringify(run))
 function grade(q,pass){
  run.marks[q.id]=pass
  state.log[q.id]={pass,answer:run.answers[q.id]??'',revision:2,t:Date.now()}
 }
 function paint(){
  persist()
  const qs=run.ids.map(id=>BANK_BY_ID[id])
  const score=qs.reduce((s,q)=>s+(run.marks[q.id]?(q.options?5:10):0),0)
  const left=qs.filter(q=>!q.options&&run.marks[q.id]==null).length
  root.innerHTML=`<div class="page"><button data-nav-tab="0">‹ 学习路线</button><h1>五章模拟练习</h1>
  <p>自编练习卷 · 每章两道单选（各 5 分）和一道综合题（10 分）。离开后可在此设备继续。分值与题量仅供练习。</p>
  ${run.end?`<div class="sheet"><h2>${left?'已确认':'总分'} ${score} / 100　·　${left} 道待自评</h2>用时 ${Math.ceil((run.end-run.start)/60000)} 分钟（包含离开页面时间）。错误已同步至错题本。
  <div class="line"><button data-nav-tab="5" class="link">查看薄弱点</button><button id="again">重新组卷</button></div></div>`:'<div class="line"><progress id="filled" max="15"></progress><span id="count"></span></div>'}
  ${qs.map((q,i)=>`<section class="sheet"><small>${q.code} · 第 ${q.ch[2]} 章 · ${q.kind} · ${q.source}</small><p><b>${i+1}. </b>${q.stem}</p>
  ${q.options?q.options.map((o,k)=>`<label class="pick"><input type="radio" name="${q.id}" value="${k}" ${run.answers[q.id]===k?'checked':''} ${run.end?'disabled':''}> ${'ABCD'[k]}. ${o.replace(/^[A-D][.、] */,'')}</label>`).join(''):`<textarea aria-label="第${i+1}题推导" name="${q.id}" rows="4" placeholder="写出已知条件、公式和推导" ${run.end?'readonly':''}></textarea>`}
  ${run.end?`<div class="worked"><b>${q.options?((run.marks[q.id]?'正确':'待重练')+' · 答案 '+ 'ABCD'[q.answer]):'对照推导自评'}</b>${solution(q)}
  ${q.options?'':`<button class="link" data-mark="${q.id}" data-ok="1">${run.marks[q.id]===true?'✓ ':''}步骤与结果正确 +10</button>　<button data-mark="${q.id}" data-ok="0">${run.marks[q.id]===false?'✓ ':''}需要重练 +0</button>`}</div>`:''}</section>`).join('')}
  ${run.end?'<button class="link" id="resultTop">回到成绩 ↑</button>':'<button class="primary" id="hand">交卷并核对</button>'}</div>`
  root.querySelectorAll('textarea').forEach(t=>t.value=run.answers[t.name]||'')
  const count=()=>Object.values(run.answers).filter(a=>String(a).trim()).length
  const update=()=>{root.querySelector('#filled').value=count();root.querySelector('#count').textContent=count()+' / 15 已作答'}
  if(!run.end){
   update()
   root.querySelectorAll('input,textarea').forEach(el=>el.oninput=()=>{run.answers[el.name]=el.type==='radio'?+el.value:el.value;persist();update()})
   root.querySelector('#hand').onclick=()=>{
    if(count()<15&&!confirm('还有 '+(15-count())+' 题未完成，仍要交卷吗？'))return
    run.end=Date.now()
    for(const q of qs)if(q.options)grade(q,run.answers[q.id]===q.answer)
    saveState();paint();window.scrollTo(0,0)
   }
  }else{
   root.querySelectorAll('[data-mark]').forEach(b=>b.onclick=()=>{grade(BANK_BY_ID[b.dataset.mark],b.dataset.ok==='1');saveState();paint()})
   root.querySelector('#again').onclick=()=>{if(confirm('替换当前试卷和草稿？错题记录会保留。')){run=fresh();paint()}}
   root.querySelector('#resultTop').onclick=()=>window.scrollTo(0,0)
  }
 }
 paint()
}
