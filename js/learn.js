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
import {state,saveState,recordAttempt,getMasteryLevel} from './state.js'
import {openSlideReader} from './slides_viewer.js'
import {icon} from './icons.js'
import {renderAudioBox} from './math_render.js'

const clips={asm:'前 00:00 · 立即数、补码与汇编',float:'前 01:34 · 浮点表示',core:'前 05:31 · 七条指令的通路',pipe:'后 06:45 · 三种冒险',load:'后 11:30 · 加载后立即使用',predict:'后 15:58 · 分支预测',cache:'后 18:21 · 存储层次',vm:'后 33:11 · 地址转换',scope:'后 37:15 · 范围和题型',level:'后 40:24 · 考试难度'}
const sound=id=>renderAudioBox(id, clips[id] || id)
const passed=q=>state.log[q.id]?.pass
const row=i=>steps.filter(q=>q.unit===i)
const start=i=>row(i).find(q=>!passed(q))||row(i)[0]
const first=()=>steps.find(q=>!passed(q))||steps[0]
const to=(q,label)=>`<button type="button" class="link" data-step="${q.id}">${label}</button>`
const labNames={asmLab:'汇编跟读',core:'单周期通路',pipe:'五级流水线',predict:'分支预测',vm:'虚拟地址',fp:'浮点编解码',cache:'Cache 模拟',perf:'性能计算'}

const UNIT_META = [
  { prereq: '无前置要求（纯零基础）', est: '约 25 分钟（估算）', goal: '看懂二进制、十六进制与内存字节地址' },
  { prereq: '先完成 00 预备单元', est: '约 35 分钟（估算）', goal: '算清主频、CPI、执行时间与加速比' },
  { prereq: '需会二进制与十六进制', est: '约 60 分钟（估算）', goal: '读懂并手写 RISC-V 汇编、数组与递归栈帧' },
  { prereq: '需会二进制小数与补码', est: '约 40 分钟（估算）', goal: '掌握 IEEE 754 浮点数编解码与误差计算' },
  { prereq: '需会 RISC-V 基础指令', est: '约 65 分钟（估算）', goal: '看懂单周期数据通路、五级流水线与冒险前递' },
  { prereq: '需会二进制地址切分', est: '约 65 分钟（估算）', goal: '独立完成 Cache 映射替换、TLB 与虚实地址转换' }
];

const CHAPTER_FLOW = [
  { id: 'ch1', num: '第1章', name: '性能评估', link: '怎么衡量电脑有多快' },
  { id: 'ch2', num: '第2章', name: '指令汇编', link: 'CPU 能听懂哪些命令' },
  { id: 'ch3', num: '第3章', name: '数据表示', link: '负数和小数怎么存' },
  { id: 'ch4', num: '第4章', name: '处理器', link: '硬件如何执行命令' },
  { id: 'ch5', num: '第5章', name: '存储层次', link: '如何又快又省地读数据' }
];

function recommend(next){
 const q=BANK.find(s=>state.log[s.id]?.pass===false)||(!steps.every(passed)?next:BANK.find(s=>!passed(s)))
 if(!q)return `<button type="button" class="task-item" data-mock><strong>试一次闭卷模拟考试</strong><span>随机抽取 15 题，先独立作答再逐题核对。</span></button>`
 if(q.unit!=null)return `<button type="button" class="task-item" data-step="${q.id}"><strong>第 ${q.number-22} 课 · ${q.title}</strong><span>用人话讲清原理，再通过换条件练习验证掌握。</span></button>`
 return `<button type="button" class="task-item" data-question="${q.id}"><strong>${q.code} · ${q.title}</strong><span>${q.hint}</span></button>`
}

export function home(){
 const next=first(), n=steps.filter(passed).length, isNew = n === 0 && Object.keys(state.log).length === 0
 const wrongCount = BANK.filter(q => state.log[q.id]?.pass === false).length
 const lv4Count = steps.filter(s => getMasteryLevel(s) === 4).length
 const weak=CHAPTER_META.slice(0,5).map(c=>{
  const done=BANK.filter(q=>q.ch===c.id&&state.log[q.id])
  return {...c,done:done.length,bad:done.filter(q=>!passed(q)).length}
 }).sort((a,b)=>b.bad-a.bad)

 const heroLeft = isNew
  ? `<span class="home-kicker">${icon('lightbulb',14)} 零基础起步 · RISC-V 期末系统复习</span>
     <h1>没听过课也没关系，从一个开关开始</h1>
     <p class="home-lead">计算机内部本质上只有“开(1)”和“关(0)”。本平台把整门《计算机组成原理》拆成 <b>24 节零基础小课 → 14 组大题分步训练 → 117 道真题</b>，你不需要研究网站怎么用，按顺序点下去即可。</p>
     <div class="home-cta-row">
       <button type="button" class="primary" data-step="step-0-0">${icon('play',16)} 从第 1 课开始学习</button>
       <button type="button" class="btn-outline" data-nav-view="overview">${icon('fileText',16)} 先看考试范围</button>
     </div>`
  : `<span class="home-kicker">${icon('clock',14)} 继续上次学习 · 入门课 ${n}/${steps.length}（Lv.4 熟练 ${lv4Count}）</span>
     <h1>${n===steps.length?'入门课已通关，进入往年大题训练':'下一课：第 '+(next.number-22)+' 课 · '+next.title}</h1>
     <p class="home-lead">${n===steps.length?'你已完成全部基础小课。现在建议按 14 组专项训练攻克期末计算大题，并定期复盘错题本。':units[next.unit][1]+'（前置准备已就绪，预计 5–10 分钟完成本节）'}</p>
     <div class="home-cta-row">
       <button type="button" class="primary" ${n===steps.length?'data-track="all"':'data-step="'+next.id+'"'}>${icon('arrowRight',16)} ${n===steps.length?'进入 14 组大题训练':'继续第 '+(next.number-22)+' 课'}</button>
       <button type="button" class="btn-outline" id="heroQuickDrill">${state.recentQid?'继续上次刷题':'去题库练习'}</button>
       ${wrongCount?`<button type="button" class="btn-outline" data-nav-tab="5">复习 ${wrongCount} 道错题</button>`:''}
     </div>`

 const heroRight = isNew
  ? `<div class="home-side-box" id="bits"></div>`
  : `<div class="home-side-box">
       <div class="line" style="justify-content:space-between"><b>为什么现在学这一节？</b><span class="tag tag-blue">${units[next.unit][0]}</span></div>
       <p style="margin:0;font-size:14px;color:var(--ink-2)">${bridges[next.number-23]?.[1] || '承上启下，为后续历年综合大题打牢计算与概念基础。'}</p>
       <div class="line" style="margin-top:4px">
         <button type="button" class="link" data-nav-tab="1">${icon('sigma',15)} 查本节公式</button>
         <button type="button" class="link end" data-nav-tab="3">${icon('flask',15)} 交互实验</button>
       </div>
     </div>`

 return `<div class="home-wrap">
   <section class="home-hero"><div>${heroLeft}</div>${heroRight}</section>

   <section style="margin-bottom:22px">
     <div class="line" style="justify-content:space-between">
       <h2>这门课学什么？五章知识的先后关系</h2>
       <small>从“怎么算速度”到“硬件怎么运行程序”</small>
     </div>
     <div class="course-map">
       ${CHAPTER_FLOW.map(c => `<button type="button" class="map-node" data-go-ch="${c.id}">
         <span>${c.num}</span><b>${c.name}</b><small>${c.link}</small>
       </button>`).join('')}
     </div>
   </section>

   <div class="home-grid">
     <section>
       <div class="line" style="margin-bottom:10px">
         <h2>系统学习路线</h2>
         <small class="end">已完成 ${n} / ${steps.length} 节入门课</small>
       </div>
       <div class="path-list">
         ${units.map(([title,desc],i)=>{
           const list = row(i), doneCnt = list.filter(passed).length, allDone = doneCnt === list.length
           const isCur = !allDone && next.unit === i
           const meta = UNIT_META[i]
           return `<div class="path-node${isCur?' is-next':''}${allDone?' is-done':''}">
             <div class="path-idx">${allDone ? icon('check',16) : (i ? '0'+i : '00')}</div>
             <div style="min-width:0">
               <div class="line" style="gap:8px">
                 <b>${title}</b>
                 <span class="tag ${allDone?'tag-green':isCur?'tag-blue':'tag-gray'}">${doneCnt}/${list.length} 课</span>
               </div>
               <p style="margin:4px 0 0;font-size:13.5px;color:var(--ink-2)">${meta.goal}</p>
               <div class="path-meta">
                 <span>前置：${meta.prereq}</span>
                 <span>·</span>
                 <span>${meta.est}</span>
               </div>
             </div>
             <div class="path-actions">
               <button type="button" class="${isCur?'primary btn-sm':'btn-outline btn-sm'}" data-step="${start(i).id}">${doneCnt===0?'开始学':allDone?'复习':'继续'}</button>
               ${i?`<button type="button" class="link" data-go-ch="ch${i}" style="font-size:13px">${state.doneChapters['ch'+i]?'✓ ':''}精讲</button>`:''}
             </div>
           </div>`
         }).join('')}
       </div>

       <div class="panel" style="margin-top:16px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">
         <div>
           <b>学完基础后：从入门到往年期末大题</b>
           <p class="sub" style="margin:4px 0 0">14 组分步脚手架训练，带你独立拿下递归汇编、流水线、Cache 与虚存大题。</p>
         </div>
         <button type="button" class="primary btn-sm" data-track="all">${icon('target',15)} 进入大题专项 →</button>
       </div>
       <div class="line" style="margin-top:8px">
         <button type="button" class="link" data-go-ch="ch6">选读 · 第六章 输入输出系统（考试不要求，不计入进度）</button>
       </div>
     </section>

     <aside>
       <div class="task-card">
         <h3>${icon('target',16)} 推荐下一步</h3>
         ${recommend(next)}
         <div class="line" style="margin-top:6px">
           <button type="button" class="link" data-nav-tab="2">全部 117 题</button>
           <button type="button" class="link end" data-nav-tab="5">错题本（${wrongCount}）</button>
         </div>
       </div>
       ${weak[0].bad ? `<div class="task-card">
         <h3>${icon('alert',16)} 薄弱章节提醒</h3>
         <p class="sub" style="margin:0 0 10px">第 ${weak[0].num} 章「${weak[0].short}」当前有 <b>${weak[0].bad}</b> 道错题待巩固。</p>
         <button type="button" class="btn-outline btn-sm" data-drill-ch="${weak[0].id}" data-drill-status="错题">重练本章错题 →</button>
       </div>` : ''}
       <div class="task-card">
         <h3>${icon('award',16)} 考前快速通道</h3>
         <p class="sub" style="margin:0 0 10px">考纲聚焦第 1–5 章核心题型，跳过浮点算术、汉明码与第六章。</p>
         <div class="line" style="gap:8px">
           <button type="button" class="btn-outline btn-sm" data-nav-tab="1">公式总表</button>
           <button type="button" class="btn-outline btn-sm" data-mock>模拟考试</button>
           <button type="button" class="link" data-shelf>历年原卷</button>
         </div>
         ${sound('level')}
       </div>
     </aside>
   </div>
 </div>`
}

export function bits(){
 const el=document.querySelector('#bits')
 if(!el)return
 let value=5
 el.innerHTML=`<div class="line" style="justify-content:space-between"><b>${icon('cpu',16)} 动手试试：4 位二进制开关</b><button type="button" class="link" id="resetBit" style="min-height:28px">重置</button></div><div class="switches"></div><div class="sum" aria-live="polite"></div><small id="target"></small>`
 const weights=[8,4,2,1]
 const box=el.querySelector('.switches')
 box.innerHTML=weights.map(v=>`<button type="button" aria-label="这一格亮时加 ${v}"><strong></strong><span>× ${v}</span></button>`).join('')
 function paint(){
  Array.from(box.children).forEach((b,i)=>{
   const on=!!(value&weights[i]); b.setAttribute('aria-pressed',String(on));b.firstChild.textContent=+on
   b.onclick=()=>{value^=weights[i];paint()}
  })
  el.querySelector('.sum').textContent=(weights.filter(w=>w&value).join(' + ')||'0')+' = '+value
  el.querySelector('#target').textContent=value===9?'太棒了！1001₂ 就是十进制的 9，你已经学会二进制了！':'点亮的开关算 1，熄灭算 0。试试点亮开关拼出 9。'
 }
 el.querySelector('#resetBit').onclick=()=>{value=5;paint()};paint()
}

const ALL_CH_SECTIONS = Object.fromEntries(
  [ch1Data, ch2Data, ch3Data, ch4Data, ch5Data].flatMap(d => d.sections.map(s => [s.id, s]))
);

const LV_TEXT = {
  0: ['Lv.0 未学', ''],
  1: ['Lv.1 已看概念', ''],
  2: ['Lv.2 跟练中', 'lv2'],
  3: ['Lv.3 入门题通过（还差换条件验证）', 'lv3'],
  4: ['Lv.4 已真正掌握（换条件独立算对）', 'lv4']
};

function splitSteps(text = '') {
  return String(text).split(/[。；;]\s*/).map(s => s.trim()).filter(Boolean);
}

function renderLessonExtras(id) {
  const ex = lessonExtras[id];
  if (!ex) return { pointsHtml: '', drillHtml: '', deepHtml: '' };

  const pointsHtml = ex.points?.length
    ? `<div class="examPoints"><b>高频考点与易混淆辨析</b><ul>${ex.points.map(p => `<li>${p}</li>`).join('')}</ul></div>`
    : '';

  const qs = (ex.choiceIds || []).map(qid => BANK_BY_ID[qid]).filter(Boolean);
  const drillHtml = qs.length
    ? `<details class="step-card" style="margin-top:10px">
        <summary>配套历年真题单选巩固（${qs.length} 题，答错自动进错题本）</summary>
        <div class="step-card-body">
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
        </div>
      </details>`
    : '';

  const secs = (ex.secIds || []).map(sid => ALL_CH_SECTIONS[sid]).filter(Boolean);
  const deepHtml = secs.length
    ? `<details class="step-card" style="margin-top:10px">
        <summary>展开本节完整精讲笔记与对比表（${secs.length} 节，考前深度查漏）</summary>
        <div class="step-card-body deepBody">${secs.map(s => `<h3>${s.title}</h3>${s.html}`).join('<hr>')}</div>
      </details>`
    : '';

  return { pointsHtml, drillHtml, deepHtml };
}

export function lesson(id){
 const q=steps.find(s=>s.id===id),i=steps.indexOf(q),next=steps[i+1]
 const {pointsHtml,drillHtml,deepHtml}=renderLessonExtras(id)
 const lv = getMasteryLevel(q)
 const [lvLabel, lvCls] = LV_TEXT[lv] || LV_TEXT[0]
 const exSteps = splitSteps(q.example)
 const walkSteps = splitSteps(q.walk)
 const focused = document.body.classList.contains('focus-mode')

 return `<div class="page wide lesson">
   <div class="lesson-topbar">
     <button type="button" class="btn-outline btn-sm" data-nav-tab="0">${icon('arrowLeft',15)} 学习路线</button>
     ${formulaButton(q)}
     <span class="mastery-pill ${lvCls}" id="lessonMasteryPill">${lvLabel}</span>
     <button type="button" class="btn-outline btn-sm end" id="btnFocusLesson">${icon(focused?'minimize':'maximize',15)} ${focused?'退出专注':'专注学习'}</button>
     <small>第 ${i+1} / ${steps.length} 课</small>
   </div>

   <div class="stage-nav" aria-label="本课五个学习阶段">
     <button type="button" class="stage-pill active" data-section-jump="st1">1. 要解决什么</button>
     <button type="button" class="stage-pill" data-section-jump="st2">2. 人话讲原理</button>
     <button type="button" class="stage-pill" data-section-jump="st3">3. 跟着例题做</button>
     <button type="button" class="stage-pill" data-section-jump="st4">4. 自己动手做</button>
     <button type="button" class="stage-pill" data-section-jump="st5">5. 考试巩固</button>
   </div>

   <div class="road">
     <div>
       <!-- 阶段一：这节课要解决什么问题 -->
       <section class="stage-block" id="st1">
         <span class="stage-tag">阶段一 · 这节课要解决什么问题</span>
         <small style="display:block;margin-bottom:4px">${units[q.unit][0]}</small>
         <h1 style="margin-top:2px">${q.title}</h1>
         <p style="font-size:16px;color:var(--ink);margin-bottom:0">${q.why}</p>
       </section>

       <!-- 阶段二：用人话讲懂原理 -->
       <section class="stage-block" id="st2">
         <span class="stage-tag">阶段二 · 用人话讲懂原理</span>
         ${i===0?'<div class="home-side-box" style="margin:10px 0 14px"><div id="bits"></div></div>':''}
         ${bridge(i)}
         ${vocabulary(q)}
         ${q.lab?`<div style="margin-top:12px"><button type="button" class="btn-outline btn-sm" data-lab="${q.lab}">${icon('flask',15)} 打开交互实验 · ${labNames[q.lab]} →</button></div>`:''}
       </section>

       <!-- 阶段三：跟着例题做一遍（可逐一展开） -->
       <section class="stage-block" id="st3">
         <span class="stage-tag">阶段三 · 跟着例题做一遍</span>
         <p class="sub" style="margin:0 0 10px">点击每一步逐步展开，看清每个数字从哪里来、为什么要算这一步。</p>
         <div class="step-cards">
           ${exSteps.map((s, si) => `<details class="step-card" ${si === 0 ? 'open' : ''}><summary>第 ${si+1} 步 · ${s.slice(0, 22)}${s.length > 22 ? '…' : ''}</summary><div class="step-card-body">${s}。</div></details>`).join('')}
           ${walkSteps.length ? `<details class="step-card"><summary>核心套路与易错自查</summary><div class="step-card-body"><p style="margin:0 0 6px">${q.walk}</p><p style="margin:0;color:var(--warn)"><b>易错提醒：</b>${q.check}</p></div></details>` : ''}
         </div>
       </section>

       <!-- 阶段四：自己动手做（紧邻“我还没懂”按钮 + 换条件验证） -->
       <section class="stage-block" id="st4">
         <div class="line" style="justify-content:space-between">
           <span class="stage-tag" style="margin:0">阶段四 · 自己动手做</span>
           <small>${q.code} · 猜对不算掌握，需完成下方换条件验证</small>
         </div>
         <p style="font-size:16px;font-weight:550;margin:10px 0 12px">${q.stem}</p>
         <div class="answers">${q.options.map((v,j)=>`<button type="button" data-try="${j}"><b>${'ABC'[j]}</b>　${v}</button>`).join('')}</div>
         <div class="stuck-bar">
           <button type="button" class="btn-outline btn-sm" id="hint">${icon('help',15)} 我还没懂，给我分步提示</button>
           <button type="button" class="link" id="btnRetryLesson" style="display:none">${icon('refresh',15)} 重新作答</button>
         </div>
         <div id="stuckDrawer" class="stuck-drawer" hidden></div>
         <div id="reason" role="status" aria-live="polite"></div>
         <div style="margin-top:14px">${recall(i)}</div>
       </section>

       <!-- 阶段五：考试巩固（默认折叠，降低阅读负担） -->
       <section class="stage-block" id="st5">
         <span class="stage-tag">阶段五 · 考试巩固与拓展</span>
         ${pointsHtml || '<p class="sub">本节为核心预备概念，先确保阶段四的换条件练习独立算对。</p>'}
         ${drillHtml}
         ${deepHtml}
         <div class="line" style="margin-top:12px;gap:10px">
           <button type="button" class="btn-outline btn-sm" data-open-deck="${q.ch}" data-page="${q.page}">${icon('slides',15)} 对应课件 · 第 ${q.ch[2]} 章 P${q.page}</button>
           ${q.unit?`<button type="button" class="btn-outline btn-sm" data-go-ch="${q.ch}">${icon('book',15)} 本章完整精讲</button>`:''}
           ${q.unit?`<button type="button" class="btn-outline btn-sm" data-drill-ch="${q.ch}">${icon('listChecks',15)} 练第 ${q.unit} 章真题</button>`:''}
         </div>
         ${q.audio?sound(q.audio):''}
       </section>

       <div class="line lessonNav" style="margin-top:16px">
         ${i?`<button type="button" class="btn-outline" data-step="${steps[i-1].id}">${icon('arrowLeft',15)} 上一课</button>`:'<span></span>'}
         <div class="end">${next?`<button type="button" class="primary" data-step="${next.id}">下一课：${next.title} ${icon('arrowRight',15)}</button>`:`<button type="button" class="primary" data-track="all">进入 14 组大题训练 ${icon('arrowRight',15)}</button>`}</div>
       </div>
     </div>

     <aside>
       <div class="task-card unitIndex">
         <h3>${icon('layers',15)} 本单元目录</h3>
         ${row(q.unit).map(s=>to(s,(q===s?'● ':passed(s)?'✓ ':'')+s.title)).join('')}
       </div>
       <div class="task-card">
         <h3>${icon('award',15)} 怎样才算真正掌握？</h3>
         <p class="sub" style="margin:0;line-height:1.7">仅答对选择题为 <b>Lv.3</b>；只有独立算对阶段四的「换个条件，自己算一次」，才升级为 <b>Lv.4 真正掌握</b>。</p>
       </div>
     </aside>
   </div>
 </div>`
}

export function bindLesson(id){
 const q=steps.find(s=>s.id===id)
 bits()
 const reason=document.querySelector('#reason'), index=steps.indexOf(q)
 const stuck=document.querySelector('#stuckDrawer')
 const pill=document.querySelector('#lessonMasteryPill')
 const updatePill=()=>{
   const lv = getMasteryLevel(q)
   const [txt, cls] = LV_TEXT[lv] || LV_TEXT[0]
   if(pill){ pill.textContent = txt; pill.className = 'mastery-pill ' + cls }
 }
 document.querySelector('.unitIndex [data-step="'+id+'"]')?.classList.add('activeLesson')
 bindRecall(index, () => {
   state.recallPassed[id] = true
   saveState()
   updatePill()
 })
 const recallBox=document.querySelector('.recall')

 document.querySelector('#btnFocusLesson')?.addEventListener('click', e => {
   const on = document.body.classList.toggle('focus-mode')
   e.currentTarget.innerHTML = `${icon(on?'minimize':'maximize',15)} ${on?'退出专注':'专注学习'}`
 })

 document.querySelector('#hint')?.addEventListener('click', () => {
   if (!stuck) return
   stuck.hidden = false
   stuck.innerHTML = `<div class="line" style="justify-content:space-between;margin-bottom:6px">
       <b>别急，按这个思路一步步来：</b>
       <button type="button" class="link" id="closeStuck" style="min-height:28px">收起</button>
     </div>
     <p style="margin:0 0 8px">${prompts[index]}</p>
     <details><summary>还是卡住了？展开完整分步推导</summary><p style="margin:6px 0">${q.walk}</p><p style="margin:0"><b>检查点：</b>${q.check}</p></details>`
   stuck.querySelector('#closeStuck').onclick = () => { stuck.hidden = true }
   stuck.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
 })

 const retryBtn = document.querySelector('#btnRetryLesson')
 retryBtn?.addEventListener('click', () => {
   document.querySelectorAll('[data-try]').forEach(x => { x.className = ''; x.disabled = false })
   reason.innerHTML = ''
   retryBtn.style.display = 'none'
 })

 document.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{
  const answer=+b.dataset.try,pass=answer===q.answer
  recordAttempt(id, { answer, pass })
  updatePill()
  document.querySelectorAll('[data-try]').forEach(x=>x.className='')
  b.className=pass?'hit':'miss'
  if(retryBtn) retryBtn.style.display = ''
  if(pass && recallBox) recallBox.open=true
  reason.innerHTML=`<p><b>${pass?'✓ 答对了！为什么对：':'✗ 暂时不对，错在这里：'}</b> ${pass?q.explain:feedback[index][answer>q.answer?answer-1:answer]}</p>
  ${pass?'<p style="margin:6px 0 0;font-size:13.5px;color:var(--primary)">下一步：完成下方「换个条件，自己算一次」，验证你不是猜对的。</p>':''}
  <details><summary>查看完整思路</summary>${solution(q)}</details>`
  reason.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
 })

 document.querySelectorAll('[data-mq-pick]').forEach(btn => {
  btn.onclick = () => {
   const [qid, rawIdx] = btn.dataset.mqPick.split(':');
   const pick = Number(rawIdx);
   const mq = BANK_BY_ID[qid];
   if (!mq) return;
   const ok = pick === mq.answer;
   recordAttempt(qid, { answer: pick, pass: ok });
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
 return ids.length?`<details style="margin-top:8px"><summary>听老师讲这一章（${ids.length} 段）</summary>${ids.map(sound).join('')}</details>`:''
}
export const chapterHead=i=>`<div class="panel"><div class="line">${to(start(i),'先看本章入门课 →')}${[...new Set(row(i).map(q=>q.lab).filter(Boolean))].map(k=>`<button type="button" class="link" data-lab="${k}">${labNames[k]} ↗</button>`).join('')}</div>
 <p class="sub" style="margin:6px 0 0">${['','第一章缺录，本章按课件和往年试卷整理。','录音保留第二章结尾，其他内容由课件补充。','老师强调表示与转换，浮点算术不考。','串讲反复强调两张带控制信号的图。','按放置、查找、替换和写入组织复习。汉明码不考。'][i]}</p>
 ${chapterAudio(i)}</div>`
export const scope=()=>`<div class="panel"><p style="margin:0 0 8px">根据课堂期末串讲整理（第一章和第二章前半段缺录，题数和分值以正式通知为准）。</p>${sound('scope')}${sound('level')}</div>`

let papers
export async function library(){
 const dest=document.querySelector('#paperShelf')
 if(!dest)return
 try{
  papers ||= await fetch('slides/papers.json').then(r=>{ if(!r.ok) throw 0; return r.json() })
  dest.innerHTML=papers.map(p=>`<button type="button" class="btn-outline btn-sm" data-paper="${p.key}">${p.label} · ${p.count} 页 ↗</button>`).join('')
 }catch{
  dest.innerHTML='<div class="img-fallback">当前为轻量离线预览环境，暂未挂载原卷扫描件。你可以直接前往「题库练习」刷全部 117 道已校对的历年真题与改编题。</div>'
 }
}
export async function paper(key,page){
 try{
  papers ||= await fetch('slides/papers.json').then(r=>{ if(!r.ok) throw 0; return r.json() })
  openSlideReader(key,page||1,papers)
 }catch{
  alert('当前离线预览环境未附带原卷扫描件，可在题库中直接查看本题完整题干与分步解析。')
 }
}
export function analysis(){
 return '<div class="panel"><h2>各章掌握与薄弱点</h2><p class="sub" style="margin:6px 0 12px">按最近一次作答统计，未做的题不计入正确率。</p>'+CHAPTER_META.slice(0,5).map((c,i)=>{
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
 return `<div class="line practice"><button type="button" class="link" data-open-deck="${key}" data-page="${page}">${key.endsWith('prep')?'预备课件':'课件'} P${page} ↗</button>${lab?`<button type="button" class="link" data-lab="${lab}">${labNames[lab]} ↗</button>`:''}<button type="button" class="btn-outline btn-sm" data-question="${q.id}">练一题 · ${q.title} →</button></div>`
}
