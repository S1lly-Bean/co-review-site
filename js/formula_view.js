import {topics,groups} from './data/formulas.js'
import {BANK} from './bank.js'

const byNumber=n=>BANK.find(q=>q.number===n)
const chapter=i=>i?'第 '+i+' 章 · '+groups[i]:groups[i]
// Map related exercises by the representative practice number of each topic.
const related={
 7:[23,24],23:[13,25],21:[21],97:[29,47,72,97,99,109],98:[15,48,98],85:[1,28,61,85],60:[6,30,60,86,100],
 69:[32,69,76,87],68:[17,26,33,49,68],2:[2,9,16,34,77,78],58:[7,31,35,57,58],
 110:[18,36,37,51,52,62,90,110],89:[8,38,89],102:[102,103],70:[3,70,80,91,114],111:[4,39,67,104,111],
 63:[20,40,63,64,73,92],10:[10,41,53,54,74,81,82,105,115],59:[19,42,59,79],
 106:[43,55,65,66,75,83,94,106,113],84:[14,44,84,93],11:[11,45,56,116],5:[5,96],107:[12,46,71,95,107,108,112,117]
}
const links=new Map(Object.entries(related).flatMap(([key,numbers])=>numbers.map(n=>[n,Number(key)])))
export const topicFor=q=>topics.find(t=>t.practice===links.get(q.number))
export function prerequisite(q){
 if(q.unit!=null)return q
 const n=({13:25,16:34,22:31,27:27,50:31,75:44,78:34,81:41,88:31,101:31,106:44,112:44})[q.number]||topicFor(q)?.lesson
 return byNumber(n)
}
const clean=s=>s.normalize('NFKC').replace(/<[^>]+>/g,'').replace(/\s/g,'').toLowerCase()

function detail(t,compact){
 const lesson=byNumber(t.lesson), practice=byNumber(t.practice)
 return `<article class="fmBody">
 <small>${chapter(t.ch)}</small>
 <h2>${t.title}</h2><p class="fmWhen">${t.when}</p>
 <div class="fmMath">${t.eq}</div>
 <p>${t.legend}</p>
 <div class="fmExample"><h3>代入算一遍</h3><p>${t.example}</p>
 <ol>${t.work.map(step=>'<li>'+step+'</li>').join('')}</ol></div>
 <p class="fmWarn"><strong>容易弄错的地方</strong>${t.caution}</p>
 ${compact?'':`<div class="line fmLinks"><button class="link" data-step="${lesson.id}">回看第 ${t.lesson-22} 课</button><button class="primary end" data-question="${practice.id}">练一题　${practice.code}</button></div>`}
 </article>`
}
export function renderFormulas(root, initial='', onChange=null){
 const compact=root.tagName==='DIALOG'
 let selected=topics.find(t=>t.id===initial)||topics.find(t=>t.practice===97)
 let quick=initial==='table'
 root.innerHTML=`<div class="formulaView${compact?' mini':''}">
 <div class="fmHead"><h1>公式速查</h1>
 <div class="fmModes"><button aria-pressed="true">跟着算</button><button aria-pressed="false">看总表</button></div>
 ${compact?'<button class="link end" data-close>关闭</button>':'<button class="link end fmPrint">打印总表</button>'}</div>
 <div class="fmLayout"><div class="fmNav">
 <div class="fmFilter"><input type="search" aria-label="搜索公式" placeholder="搜名称、符号或题型"><select aria-label="筛选章节"><option value="">全部章节</option>${groups.map((g,i)=>'<option value="'+i+'">'+chapter(i)+'</option>').join('')}</select></div>
 <select class="fmSelect" aria-label="选择公式"></select>
 <div class="fmList"></div></div>
 <div class="fmResults"></div></div></div>`
 const find=s=>root.querySelector(s)
 const query=find('input'), ch=find('select'), menu=find('.fmSelect'), list=find('.fmList'), results=find('.fmResults')
 const modes=root.querySelectorAll('.fmModes button')
 const draw=(scroll=false)=>{
   const terms=query.value.toLowerCase().trim().split(/\s+/)
   const matches=topics.filter(t=>(!ch.value||t.ch===+ch.value)&&terms.every(w=>clean(t.title+t.html).includes(clean(w))))
   if(matches.length&&!matches.includes(selected))selected=matches[0]
   modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===+quick)))
   menu.hidden=!matches.length||quick
   menu.innerHTML=matches.map(t=>'<option value="'+t.id+'" '+(t===selected?'selected':'')+'>'+t.title+'</option>').join('')
   list.innerHTML=matches.map((t,i)=>(t.ch!==matches[i-1]?.ch?'<b>'+chapter(t.ch)+'</b>':'')+
    '<button data-formula="'+t.id+'" aria-current="'+(!quick&&t===selected)+'">'+t.title+'</button>').join('')
   if(!matches.length){
     results.innerHTML='<div class="fmBody"><h2>没找到对应公式</h2><p>可以试试“平均”“位数”或“Cache”。</p><button class="link" data-clear>清空搜索和章节筛选</button></div>'
   }else results.innerHTML=quick?'<div class="fmTable">'+matches.map((t,i)=>
    (matches[i-1]?.ch!==t.ch?'<h2>'+chapter(t.ch)+'</h2>':'')+
    '<button data-formula="'+t.id+'"><span>'+t.title+'</span><span class="fmMath">'+t.eq+'</span></button>').join('')+'</div>':detail(selected,compact)
   const current=list.querySelector('[aria-current="true"]')
   if(current){
     const top=current.getBoundingClientRect().top-list.getBoundingClientRect().top
     if(top<0||top+current.offsetHeight>list.clientHeight)list.scrollTop+=top-list.clientHeight/3
   }
   if(matches.length)onChange?.(quick?'table':selected.id)
   if(scroll){
     if(compact)root.closest('dialog').scrollTop=0
     else window.scrollTo(0,0)
   }
 }
 const pick=id=>{selected=topics.find(t=>t.id===id);quick=false;draw(true)}
 menu.onchange=()=>pick(menu.value)
 query.oninput=()=>draw()
 ch.onchange=()=>{list.scrollTop=0;draw(true)}
 modes.forEach((b,i)=>b.onclick=()=>{quick=!!i;draw(true)})
 find('.formulaView').onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.formula)pick(b.dataset.formula)
   if(b.hasAttribute('data-clear')){query.value=ch.value='';draw();query.focus()}
   if(b.classList.contains('fmPrint')){
     const old=quick;quick=true;draw()
     window.print();quick=old;draw()
   }
 }
 draw()
}
export function formulaButton(q){
 const topic=topicFor(q)
 return `<button type="button" class="link lookup" data-lookup="${topic?.id||'table'}">查公式</button>`
}
export function openFormula(id){
 const modal=document.createElement('dialog')
 modal.className='fmDialog'
 modal.setAttribute('aria-label','随手查公式')
 document.body.append(modal)
 renderFormulas(modal,id)
 modal.onclose=()=>modal.remove()
 const dismiss=()=>{modal.close();modal.remove()}
 modal.querySelector('[data-close]').onclick=dismiss
 modal.onclick=e=>{if(e.target===modal)dismiss()}
 modal.showModal()
 modal.querySelector('[data-close]').focus()
}
