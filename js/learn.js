import {bridge,recall,bindRecall,bridges} from './bridges.js'
import {formulaButton} from './formula_view.js'
import {solution,vocabulary} from './tutor.js'
import {feedback,prompts} from './scaffold.js'
import {steps,units} from './data/path.js'
import {lessonExtras} from './data/lesson_extras.js'
import {ch1Data} from './data/ch1.js'
import {ch2Data} from './data/ch2.js'
import {ch3Data} from './data/ch3.js'
import {ch4Data} from './data/ch4.js'
import {ch5Data} from './data/ch5.js'
import {BANK,BANK_BY_ID,CHAPTER_META} from './bank.js'
import {state,saveState} from './state.js'
import {openSlideReader} from './slides_viewer.js'

const clips={asm:'前 00:00 · 立即数、补码与汇编',float:'前 01:34 · 浮点表示',core:'前 05:31 · 七条指令的通路',pipe:'后 06:45 · 三种冒险',load:'后 11:30 · 加载后立即使用',predict:'后 15:58 · 分支预测',cache:'后 18:21 · 存储层次',vm:'后 33:11 · 地址转换',scope:'后 37:15 · 范围和题型',level:'后 40:24 · 考试难度'}
const sound=id=>`<div class="sound"><b>${clips[id]}</b><audio preload="metadata" controls src="slides/${id}.mp3"></audio></div>`
const passed=q=>state.log[q.id]?.pass
const row=i=>steps.filter(q=>q.unit===i)
const start=i=>row(i).find(q=>!passed(q))||row(i)[0]
const first=()=>steps.find(q=>!passed(q))||steps[0]
const to=(q,label)=>`<button class="link" data-step="${q.id}">${label}</button>`
const labNames={asmLab:'汇编跟读',core:'单周期通路',pipe:'五级流水线',predict:'分支预测',vm:'虚拟地址',fp:'浮点编解码',cache:'Cache 模拟',perf:'性能计算'}
function recommend(next){
 const q=BANK.find(s=>state.log[s.id]?.pass===false)||(!steps.every(passed)?next:BANK.find(s=>!passed(s)))
 if(!q)return '<button data-mock><strong>试一次闭卷模拟</strong><span>先独立答完，再核对思路。</span></button>'
 if(q.unit!=null)return `<button data-step="${q.id}"><strong>第 ${q.number-22} 课　${q.title}</strong><span>先跟着例子走，再试一道换条件的题。</span></button>`
 return `<button data-question="${q.id}"><strong>${q.code} · ${q.title}</strong><span>${q.hint}</span></button>`
}
export function home(){
 const next=first(),n=steps.filter(passed).length
 const weak=CHAPTER_META.slice(0,5).map(c=>{
  const done=BANK.filter(q=>q.ch===c.id&&state.log[q.id])
  return {...c,done:done.length,bad:done.filter(q=>!passed(q)).length}
 }).sort((a,b)=>b.bad-a.bad)
 return `<section class="intro">
 <div><small>计算机组成原理　 /　 RISC-V</small>
 <h1>${n===0?'从一个比特开始':n===steps.length?'从入门到往年大题':next.title}</h1>
 <p>${n===0?'一个开关能记住一个 0 或 1，这叫一位。按一下开关，看看亮着的数加起来是多少。':n===steps.length?'先做一组分步训练，再合上例子独立写一题。':units[next.unit][1]}</p>
 <div class="line"><button class="mint" ${n===steps.length?'data-track="all"':'data-step="'+next.id+'"'}>${n===0?'开始第一课':n===steps.length?'进入训练':'继续学习'}　→</button><button data-nav-view="overview">查看考试范围 ↗</button></div></div>
 ${n===0?'<div id="bits"></div>':`<div class="nextStudy"><b>${n===steps.length?'怎样判断自己会了？':'第 '+(next.number-22)+' 课 · '+units[next.unit][0]}</b><p>${n===steps.length?'能独立写出第一步，解释每个中间数，还能在换条件后重新算对。':bridges[next.number-23][1]}</p><button data-nav-tab="1">查公式与例题 →</button></div>`}</section>
 <div class="road"><section><div class="line"><h2>学习路线</h2><small class="end">自测通过 ${n} / ${steps.length}</small></div>
 <p class="roadGuide">先按顺序上入门课。能独立算对换条件的题，再看本章精讲、做往年题。</p>
 <progress value="${n}" max="${steps.length}"></progress>
 ${units.map(([title,desc],i)=>`<div class="trail"><span class="num">${i?'0'+i:'00'}</span>
 <button data-step="${start(i).id}"><strong>${title}</strong><small>${desc}</small></button>
 <small>${row(i).filter(passed).length}/${row(i).length}</small>
 ${i?`<button class="link" data-go-ch="ch${i}">${state.doneChapters['ch'+i]?'✓ ':''}精讲</button>`:'<button class="link" data-step="step-0-0">预备课</button>'}</div>`).join('')}
 <button class="courseEntry" data-track="all"><strong>从入门到往年大题</strong><span>14 组分步训练 · 31 道综合题　›</span></button>
 <p><button data-go-ch="ch6">选读 · 第六章 输入输出系统（不计进度） ↗</button></p></section>
 <aside><h2>现在练什么？</h2>
 <div class="sheet recommendation"><small>${weak[0].bad?'根据错题推荐':'跟着进度练'}</small>
 ${recommend(next)}<div class="line"><button class="link" data-nav-tab="2">全部 117 题</button><button class="link end" data-nav-tab="5">错题本 →</button></div></div>
 <h2>考前提醒</h2><div class="sheet"><b>先做课堂例题和作业</b><p>老师说难度不会超过这两类题。复习第 1–5 章，跳过浮点算术、汉明码和第六章。</p>${sound('level')}</div>
 <section class="sheet"><h3>独立练习</h3><p>${weak[0].bad?weak[0].short+' 有 '+weak[0].bad+' 道待重练。先回顾错题，再换题验证。':'每章抽两道选择题和一道大题。选择题自动评分，大题对照步骤自评。'}</p>
 <div class="line"><button class="primary" data-mock>模拟考试</button><button class="link" data-nav-tab="5">错题分析</button><button class="link" data-shelf>原卷</button></div></section>
 <button class="link" id="heroQuickDrill">${state.recentQid?'继续上次刷题':'从第一章开始刷题'} →</button></aside></div>`
}
export function bits(){
 const el=document.querySelector('#bits')
 if(!el)return
 let value=5
 el.innerHTML='<div class="line"><b>二进制开关</b><button class="end" id="resetBit">重置 ↺</button></div><div class="switches"></div><div class="sum" aria-live="polite"></div><small id="target"></small>'
 const weights=[8,4,2,1]
 const box=el.querySelector('.switches')
 box.innerHTML=weights.map(v=>`<button aria-label="这一格亮时加 ${v}"><strong></strong><span>× ${v}</span></button>`).join('')
 function paint(){
  Array.from(box.children).forEach((b,i)=>{
   const on=!!(value&weights[i]); b.setAttribute('aria-pressed',String(on));b.firstChild.textContent=+on
   b.onclick=()=>{value^=weights[i];paint()}
  })
  el.querySelector('.sum').textContent=(weights.filter(w=>w&value).join(' + ')||'0')+' = '+value
  el.querySelector('#target').textContent=value===9?'答对了！1001₂ 就是十进制的 9。':'点亮的格子算进去，熄灭的算 0。试试拼出 9。'
 }
 el.querySelector('#resetBit').onclick=()=>{value=5;paint()};paint()
}
const ALL_CH_SECTIONS = Object.fromEntries(
  [ch1Data, ch2Data, ch3Data, ch4Data, ch5Data].flatMap(d => d.sections.map(s => [s.id, s]))
);

function renderLessonExtras(id) {
  const ex = lessonExtras[id];
  if (!ex) return { pointsHtml: '', drillHtml: '', deepHtml: '' };

  const pointsHtml = ex.points?.length
    ? `<div class="examPoints"><b>🎯 选择题高频考点与易错辨析</b><ul>${ex.points.map(p => `<li>${p}</li>`).join('')}</ul></div>`
    : '';

  const qs = (ex.choiceIds || []).map(qid => BANK_BY_ID[qid]).filter(Boolean);
  const drillHtml = qs.length
    ? `<section class="miniDrill">
        <div class="line" style="margin-bottom:8px">
          <b>📝 本节历年真题单选巩固（${qs.length} 题）</b>
          <small class="end">直接作答，错题自动收入错题本</small>
        </div>
        ${qs.map((q, qi) => {
          const rec = state.log[q.id];
          const tag = rec?.pass ? '<span class="yes-txt">✓ 已掌握</span>' : rec ? '<span class="no-txt">待重练</span>' : '未做';
          return `<div class="miniQ" data-mq="${q.id}">
            <div class="line" style="gap:8px;margin-bottom:6px">
              <span class="tag tag-blue">${q.source}</span>
              <small>${q.code}</small>
              <small class="end" data-mq-st>${tag}</small>
            </div>
            <p class="miniStem"><b>${qi + 1}.</b> ${q.stem}</p>
            <div class="answers">${q.options.map((opt, oi) => `<button type="button" data-mq-pick="${q.id}:${oi}">${'ABCD'[oi]}　${String(opt).replace(/^[A-D]\s*[.、．]\s*/i, '')}</button>`).join('')}</div>
            <div class="miniFb" data-mq-fb="${q.id}"></div>
          </div>`;
        }).join('')}
      </section>`
    : '';

  const secs = (ex.secIds || []).map(sid => ALL_CH_SECTIONS[sid]).filter(Boolean);
  const deepHtml = secs.length
    ? `<details class="deepNotes">
        <summary>📖 展开本节精讲完整笔记与对比表（${secs.length} 节，考前吃透细节）</summary>
        <div class="deepBody">${secs.map(s => `<h3>${s.title}</h3>${s.html}`).join('<hr>')}</div>
      </details>`
    : '';

  return { pointsHtml, drillHtml, deepHtml };
}

export function lesson(id){
 const q=steps.find(s=>s.id===id),i=steps.indexOf(q),next=steps[i+1]
 const {pointsHtml,drillHtml,deepHtml}=renderLessonExtras(id)
 return `<div class="page wide lesson"><div class="line"><button data-nav-tab="0">← 学习路线</button>${formulaButton(q)}<small class="end">第 ${i+1} / ${steps.length} 课</small></div>
 <div class="road"><section class="sheet"><small>${units[q.unit][0]}</small><h1>${q.title}</h1><p>${q.why}</p>
 ${i===0?'<div class="intro compact"><div id="bits"></div></div>':''}
 ${bridge(i)}
 <div class="worked"><b>看个例子</b><p>${q.example}</p></div>
 ${pointsHtml}
 ${q.lab?`<button class="link" data-lab="${q.lab}">动手试试 · ${labNames[q.lab]} →</button>`:''}
 <hr><b>自己试一次（入门检验）</b>　<small>${q.code}</small><p>${q.stem}</p>${vocabulary(q)}
 <div class="answers">${q.options.map((v,j)=>`<button data-try="${j}">${'ABC'[j]}　${v}</button>`).join('')}</div>
 <div id="reason" role="status"></div>
 ${recall(i)}
 ${drillHtml}
 ${deepHtml}
 <div class="line lessonNav"><button class="link" id="hint">我还没懂</button>${i?to(steps[i-1],"上一课"):""}<div class="end">${next?to(next,'下一课 →'):'<button data-track="all">进入大题训练 →</button>'}</div></div></section>
 <aside><div class="unitIndex"><h3>本单元</h3>${row(q.unit).map(s=>to(s,(q===s?'正在学 · ':passed(s)?'✓ ':'')+s.title)).join('')}
 </div><hr><button class="link" data-open-deck="${q.ch}" data-page="${q.page}">看课件 · 第 ${q.ch[2]} 章 P${q.page} ↗</button>
 ${q.unit?'<button class="link" data-go-ch="'+q.ch+'">读本章精讲 ↗</button>':'<p>这是预备课，先学完这四小节，再进第一章。</p>'}
 ${q.audio?sound(q.audio):'<p>补充讲解依据课件与例题整理。</p>'}
 ${q.unit?`<button class="primary" data-drill-ch="${q.ch}">练习第 ${q.unit} 章</button>`:''}</aside></div></div>`
}
export function bindLesson(id){
 const q=steps.find(s=>s.id===id)
 bits()
 const reason=document.querySelector('#reason'), index=steps.indexOf(q)
 document.querySelector('.unitIndex [data-step="'+id+'"]').classList.add('activeLesson')
 bindRecall(index)
 const recallBox=document.querySelector('.recall')
 document.querySelector('#hint').onclick=()=>{reason.innerHTML='<p>'+prompts[index]+'</p><details><summary>还卡住了？展开推导</summary><p>'+q.walk+'</p><p>'+q.check+'</p></details>'}
 document.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{
  const answer=+b.dataset.try,pass=answer===q.answer
  state.log[id]={answer,pass,revision:2,t:Date.now()};state.quizAnswers[id]=answer;saveState()
  document.querySelectorAll('[data-try]').forEach(x=>x.className='')
  b.className=pass?'hit':'miss'
  if(pass)recallBox.open=true
  reason.innerHTML='<p><b>'+(pass?'答对了！':'想想这一步。')+'</b> '+(pass?q.explain:feedback[index][answer>q.answer?answer-1:answer])+'</p><details><summary>查看完整思路</summary>'+solution(q)+'</details>'
  if(reason.getBoundingClientRect().bottom>innerHeight-80)reason.scrollIntoView({block:'center'})
 })
 document.querySelectorAll('[data-mq-pick]').forEach(btn => {
  btn.onclick = () => {
   const [qid, rawIdx] = btn.dataset.mqPick.split(':');
   const pick = Number(rawIdx);
   const mq = BANK_BY_ID[qid];
   if (!mq) return;
   const ok = pick === mq.answer;
   state.log[qid] = { answer: pick, pass: ok, revision: 2, t: Date.now() };
   state.quizAnswers[qid] = pick;
   saveState();
   const card = btn.closest('.miniQ');
   card.querySelectorAll('[data-mq-pick]').forEach((b, oi) => {
    b.className = oi === mq.answer ? 'hit' : (oi === pick && !ok ? 'miss' : '');
   });
   const st = card.querySelector('[data-mq-st]');
   if (st) st.innerHTML = ok ? '<span class="yes-txt">✓ 已掌握</span>' : '<span class="no-txt">✗ 已收进错题本</span>';
   const fb = card.querySelector(`[data-mq-fb="${qid}"]`);
   if (fb) fb.innerHTML = `<div class="worked" style="margin:10px 0 0"><b>${ok ? '✓ 答对了！' : '✗ 正确答案：' + 'ABCD'[mq.answer]}</b><div style="margin-top:6px">${mq.explain}</div></div>`;
  };
 });
}
function chapterAudio(i){
 const ids=[...new Set(row(i).map(q=>q.audio).filter(Boolean))]
 return ids.length?`<details><summary>听老师讲这一章（${ids.length} 段）</summary>${ids.map(sound).join('')}</details>`:''
}
export const chapterHead=i=>`<div class="sheet"><div class="line">${to(start(i),'从入门例子开始 →')}${[...new Set(row(i).map(q=>q.lab).filter(Boolean))].map(k=>`<button class="link" data-lab="${k}">${labNames[k]} ↗</button>`).join('')}</div>
 <p>${['','第一章缺录，本章按课件和往年试卷整理。','录音保留第二章结尾，其他内容由课件补充。','老师强调表示与转换，浮点算术不考。','串讲反复强调两张带控制信号的图。','按放置、查找、替换和写入组织复习。汉明码不考。'][i]}</p>
 ${chapterAudio(i)}</div>`
export const scope=()=>`<div class="sheet">两段课堂录音节选 · 第一章和第二章前半段缺录。题数和分值以正式通知为准。${sound('scope')}${sound('level')}</div>`
let papers
export async function library(){
 const dest=document.querySelector('#paperShelf')
 if(!dest)return
 try{
  papers ||= await fetch('slides/papers.json').then(r=>r.json())
  dest.innerHTML=papers.map(p=>`<button data-paper="${p.key}">${p.label} · ${p.count} 页 ↗</button>`).join('')
 }catch{dest.textContent='未安装本地原卷，请按 README 生成资料。'}
}
export async function paper(key,page){
 try{
  papers ||= await fetch('slides/papers.json').then(r=>r.json())
  openSlideReader(key,page||1,papers)
 }catch{alert('请先安装本地原卷资料。')}
}
export function analysis(){
 return '<div class="sheet"><h2>各章薄弱点</h2><p>按最近一次作答统计，未做的题不计入正确率。</p>'+CHAPTER_META.slice(0,5).map((c,i)=>{
 const done=BANK.filter(q=>q.ch===c.id&&state.log[q.id]),bad=done.filter(q=>!passed(q))
 return `<div class="trail"><b>${i+1}</b><div>${c.short}<small>${bad.length?'先复习 · '+bad[0].title:done.length?'已做题目全部通过':'还没做题'}</small></div><small>${done.length?'答对 '+(done.length-bad.length)+'/'+done.length:'—'}</small>${to(bad.find(q=>q.unit!=null)||start(i+1),'回看')}</div>`
 }).join('')+'</div>'
}

// Chapter section -> slide start, related exercise, guided experiment.
const anchors={
 ch1:[[5,19],[8,'step-1-0'],[14,0],[20,14,'perf'],[25,5,'perf']],
 ch2:[[7,'step-2-0','asmLab'],[10,16,'asmLab'],[20,6],[32,15,'asmLab'],[56,21]],
 ch3:[[3,'step-2-1'],[8,7,'fp'],[12,17,'fp']],
 ch4:[[3,'step-1-0','core'],[24,2,'core'],[31,'step-4-1','pipe'],[64,9,'predict'],[58,18,'pipe']],
 ch5:[[2,'step-5-0','cache'],[30,13,'cache'],[28,10,'cache'],[54,11,'vm'],[35,4,'cache']]
}
export function sectionLinks(ch,i){
 if(!anchors[ch])return ''
 const [page,ref,lab]=anchors[ch][i]
 const key=ch==='ch4'&&i===0?'ch4_prep':ch
 const q=BANK.find(q=>q.id===ref||q.paper&&Number(q.id.split('-').at(-1))===ref)
 return `<div class="line practice"><button class="link" data-open-deck="${key}" data-page="${page}">${key.endsWith('prep')?'预备课件':'课件'} P${page} ↗</button>${lab?`<button class="link" data-lab="${lab}">${labNames[lab]} ↗</button>`:''}<button data-question="${q.id}">练一题 · ${q.title} →</button></div>`
}
