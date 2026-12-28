import {circuit} from './circuit.js'
const by=id=>document.getElementById(id)
const range=n=>Array.from({length:n},(_,i)=>i)
const opts=arr=>arr.map(v=>`<option>${v}</option>`).join('')
const diagram=p=>`<details><summary>对照课件完整通路 · 第四章 P${p}</summary><button data-open-deck="ch4" data-page="${p}"><img alt="第四章数据通路，点击放大" src="slides/ch4/page-0${p}.jpg"></button></details>`
const names={asmLab:'汇编跟读',core:'单周期 CPU',pipe:'流水线',predict:'分支预测',vm:'虚拟地址',fp:'浮点数',cache:'Cache',perf:'CPU 性能'}
export function labs(){
 return `<div class="page wide" id="machines"><h1>交互实验</h1><div class="pills">${Object.entries(names).map(([id,n])=>`<button data-lab="${id}">${n}</button>`).join('')}</div>
 <section class="sheet" id="asmLab"><h2>把三个数加起来</h2><p>从地址 100 开始放三个整数，x8 一开始装着地址 100。先猜一猜结果，再按顺序看哪一个寄存器变了。loop 是回跳的位置。</p><div class="line">${[2,3,4].map((n,i)=>`<label>地址 ${100+i*4} <input type="number" class="operand" value="${n}"></label>`).join('')}<button class="link" id="restartAsm">用新数字重算</button></div><div id="program"></div></section>
 <section class="sheet" id="core"><h2>沿着指令找数据</h2><p>每次从 PC = 200、x8 = 100、x2 = 7、内存[108] = 42 开始。下方按逻辑顺序拆解，同一条指令的所有操作在一拍内完成。</p>
 <div class="line"><select aria-label="指令" id="op">${opts(['lw','sw','add','sub','and','or','beq'])}</select><code id="asm"></code></div><div id="route"></div></section>
 <section class="sheet" id="pipe"><h2>哪一拍会停下来？</h2><p>采用课件的五级模型。竖着读同一拍的硬件，横着读一条指令的进度。MEM 和 WB 也可能只经过而不做写操作。</p>
 <select id="scenario" aria-label="流水线场景">${opts(['加载后立即使用','算术前递','单端口结构冒险','分支猜错 · EX 判定'])}</select>
 <div id="timeline"></div>${diagram(72)}</section>
 <section class="sheet" id="predict"><h2>先猜方向，再更新状态</h2><p>T 表示跳转，N 表示不跳。两位计数器遇 T 往右走，遇 N 往左走，到两端就停住。一位预测器直接记上一次结果。</p>
 <div class="line"><select id="counter" aria-label="位数">${opts(['2 位','1 位'])}</select><select id="initial" aria-label="初始状态"></select>
 <input aria-label="实际分支序列" id="seq" value="T,T,N,T,T,T" maxlength="128"><button class="primary" id="guess">逐次预测</button></div><div id="history"></div></section>
 <section class="sheet" id="vm"><h2>翻译一个地址</h2><p>16 位虚拟地址，每页 4 KiB。页表已驻留。TLB 起初只有 3 → 8，页表还记录 5 → 2。其他页初始均未驻留，按需分配空闲页。</p>
 <div class="line"><input id="va" aria-label="十六进制虚拟地址" value="312A" maxlength="6"><button class="primary" id="translate">访问</button><button id="clearTLB">重置</button></div>
 <p>试试依次输入 312A、512A、912A、912B，比较三种结果。</p><div id="mapping"></div></section></div>`
}
const table=(heads,rows)=>`<div class="table-wrapper"><table><thead><tr>${heads.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
function walk(el,frames,draw,initial=0){
 let pos=initial
 function paint(){
  el.innerHTML=draw(pos)+`<div class="line pace"><button ${pos===0?'disabled':''}>← 上一步</button><b>${pos+1} / ${frames}</b><button class="primary btn-sm">${pos===frames-1?'重新演示':'下一步 →'}</button></div>`
  const grid=el.querySelector('.table-wrapper')
  if(grid&&grid.scrollWidth>grid.clientWidth)grid.scrollLeft=pos*49
  const [prev,next]=el.querySelectorAll('.pace button')
  prev.onclick=()=>{pos--;paint()};next.onclick=()=>{pos=(pos+1)%frames;paint()}
 }
 paint()
}
function core(){
 const op=by('op').value,L=op==='lw',S=op==='sw',B=op==='beq',M=L||S
 const v={add:107,sub:93,and:4,or:103}[op]
 const stages=['PC','指令存储器','寄存器组','ALU',...(M?['数据存储器']:[]),...(B?['PC 选择器']:S?[]:['写回选择器','x5'])]
 const codes=L?'11110000':S?'1X001000':B?'0X000101':'00100010'
 const signals=['ALUSrc','MemtoReg','RegWrite','MemRead','MemWrite','Branch','ALUOp₁','ALUOp₀']
 const calc=M?'选择立即数 8，算出地址 100 + 8 = 108。':B?'100 − 7 ≠ 0，Zero = 0。':'100 '+op+' 7 = '+v+'。'+(['and','or'].includes(op)?'按位运算，100 和 7 分别写成 01100100 和 00000111。':'')
 by('asm').textContent=M?op+' '+(S?'x2':'x5')+', 8(x8)':B?'beq x8, x2, +16':op+' x5, x8, x2'
 const lines=['PC 把 200 送到指令存储器。另一条线并行计算 PC + 4 = 204。','取出指令。主控制器看操作码，决定使用哪些部件。',L?'读出基址 x8 = 100。':'读出 x8 = 100，x2 = 7。'+(S?'注意把 7 留给内存写端。':''),calc,
 ...(M?[L?'MemRead = 1，读出地址 108 中的数 42。':'MemWrite = 1，将 7 写入地址 108。不写寄存器，下一条 PC = 204。']:[]),
 ...(B?['Branch 与 Zero 同为 1 才跳。这里不相等，选 204 而非 216。']:S?[]:[L?'MemtoReg = 1，选内存的 42，不选地址 108。':'MemtoReg = 0，直接选 ALU 的结果。','RegWrite = 1，把 '+(L?42:v)+' 存入 x5。下一条 PC = 204。'])]
 walk(by('route'),stages.length,i=>`${circuit(op,i)}<small>橙色为当前部件，绿色为已走过的数据线，虚线为控制。小屏可左右滑动。</small><div class="flow">${stages.map((s,j)=>`<span class="${j===i?'now':j<i?'past':''}">${s}</span>`).join(' → ')}</div>
 <p class="worked">${lines[i]}</p><div class="signals">${signals.map((s,j)=>`<code class="${codes[j]==='1'?'past':''}">${s} ${codes[j]}</code>`).join('')}</div><p>X 表示此时选哪一路都不影响结果。ALUOp 是两位编码。</p>${diagram(B?27:L?26:S?24:25)}`)
}
const cases=[
 [['lw x5,0(x1)','add x6,x5,x2','sub x7,x6,x3'],['FDEMW---','-FDoEMW-','--FoDEMW'],{3:'加载数据要到本拍结束才有。冻结 IF/ID 和 PC，EX 插入气泡。',4:'MEM/WB → EX，把读到的 x5 送给 add。',5:'EX/MEM → EX，将 add 的 x6 前递给 sub。'}],
 [['add x5,x1,x2','sub x6,x5,x3'],['FDEMW-','-FDEMW'],{2:'本拍结束时 ALU 算出 x5。',3:'EX/MEM → EX，直接把 x5 交给 sub，无须等 WB。'}],
 [['lw x5,0(x1)','add x3,x1,x2','sub x7,x8,x9','or x4,x8,x9'],['FDEMW----','-FDEMW---','--FDEMW--','---oFDEMW'],{3:'唯一端口被 lw 的 MEM 占用，第四条取指延后。分开指令和数据存储器可避免这次冲突。'}],
 [['beq x1,x1,L','错误路径 1','错误路径 2','L: add x5,x2,x3'],['FDEMW---','-FDx----','--Fx----','---FDEMW'],{2:'EX 判断相等，应当跳转。ID 和 IF 的两条指令都走错了。',3:'清掉两条错误指令，重新从 L 取指。'}]
]
function pipe(){
 const [ins,rows,tips]=cases[by('scenario').selectedIndex],len=rows[0].length
 const stage={F:'IF',D:'ID',E:'EX',M:'MEM',W:'WB',o:'停',x:'冲刷','-':'·'}
 const attempt=[]
 walk(by('timeline'),len,i=>{
  const old=by('timeline').querySelector('details')
  const opened=old?.open
  if(old&&old.dataset.case===ins[0])old.querySelectorAll('.cell').forEach((c,j)=>attempt[j]=c.value)

  const out=table(['指令',...range(len).map(t=>'C'+(t+1))],rows.map((r,j)=>[ins[j],...Array.from(r,(s,k)=>`<span class="${k===i?'now':s==='o'||s==='x'?'miss':''}">${k<=i?stage[s]:'·'}</span>`)]))
  return out+`<p class="worked">第 ${i+1} 拍 · ${tips[i]||ins.map((s,j)=>rows[j][i]!=='-'?s+' 在 '+stage[rows[j][i]]:'').filter(Boolean).join('，')}</p>
  <details data-case="${ins[0]}" ${opened?'open':''}><summary>自己填一遍时空图</summary><p>填 IF、ID、EX、MEM、WB、停、冲刷。空格留空。</p>
  ${table(['指令',...range(len).map(t=>t+1)],rows.map((r,j)=>[ins[j],...Array.from(r,(s,k)=>`<input value="${(attempt[j*len+k]||'').replace(/[^a-zA-Z停冲刷]/g,'')}" aria-label="第${j+1}条 第${k+1}拍" class="cell" data-key="${s==='-'?'':stage[s]}">`)]))}
  <button id="markGrid" class="link">检查填写</button><output id="gridScore"></output></details>`
 },0)
}
export function trace(seq,bits,start){
 let n=start
 return Array.from(seq,(s,i)=>{
  const prev=n,g=n>=bits?'T':'N'
  n=Math.max(0,Math.min(2*bits-1,n+(s==='T'?1:-1)))
  return [i+1,prev,g,s,g===s?'✓':'错',n]
 })
}
function predict(){
 const bits=parseInt(by('counter').value),seq=by('seq').value.toUpperCase().split(/[，,\s]+/).map(x=>x==='NT'?'N':x).join('')
 const out=by('history')
 if(!/^[TN]{1,64}$/.test(seq)){out.textContent='请输入 1–64 个 T 或 N，可用逗号分隔。';return}
 const rows=trace(seq,bits,by('initial').selectedIndex)
 walk(out,rows.length,i=>{
  const part=rows.slice(0,i+1),right=part.filter(r=>r[4]==='✓').length
  return table(['次序','原状态','预测','实际','判断','新状态'],part)+`<p>当前正确 ${right} / ${i+1}，准确率 ${(100*right/(i+1)).toFixed(1)}%。</p>`
 })
}
function vm(){
 const tlb=new Map([[3,8]]),pages=new Map([[3,8],[5,2]])
 let free=0
 by('translate').onclick=()=>{
  const raw=by('va').value.trim(),out=by('mapping')
  if(!/^(0x)?[0-9a-f]{1,4}$/i.test(raw)){out.textContent='输入 1 到 4 位十六进制数。';return}
  const v=parseInt(raw,16),vpn=v>>12,off=(v&4095).toString(16).toUpperCase().padStart(3,'0')
  const hit=tlb.has(vpn),fault=!pages.has(vpn)
  if(fault){while([...pages.values()].includes(free))free++;pages.set(vpn,free)}
  const ppn=pages.get(vpn)
  tlb.set(vpn,ppn)
  const hex=n=>n.toString(16).toUpperCase()
  out.innerHTML=`<div class="worked">① 高 4 位 VPN = ${hex(vpn)}，低 12 位偏移 = ${off}。<br>② ${hit?'TLB 命中，直接取页框号。':fault?'TLB 缺失，查页表发现缺页。调页、更新页表并补入 TLB。':'TLB 缺失，但页已驻留。查页表并补入 TLB。'}<br>③ PPN = ${hex(ppn)}，偏移不变。物理地址 <b>0x${hex(ppn)+off}</b>。</div>TLB（十六进制，忽略容量限制）　${[...tlb].map(([a,b])=>hex(a)+' → '+hex(b)).join('　')}`
 }
 by('va').value='312A';by('translate').click()
}
export function bindMachines(){
 by('restartAsm').onclick=assembly;assembly()
 by('op').onchange=core;core()
 by('scenario').onchange=pipe;pipe()
 by('timeline').onclick=e=>{
  if(e.target.id!=='markGrid')return
  const cells=[...by('timeline').querySelectorAll('.cell')]
  for(const c of cells)c.className='cell '+(c.value.trim().toUpperCase()===c.dataset.key?'hit':'miss')
  by('gridScore').textContent='　需修改 '+cells.filter(c=>c.classList.contains('miss')).length+' 格'
 }
 by('counter').onchange=()=>{by('initial').innerHTML=opts(by('counter').selectedIndex?['0 不跳','1 跳']:['0 强不跳','1 弱不跳','2 弱跳','3 强跳']);predict()}
 by('counter').onchange();by('initial').onchange=predict;by('guess').onclick=predict
 by('clearTLB').onclick=vm;vm()
}

function assembly(){
 const code=['addi x5,x0,0','addi x6,x0,3','lw x7,0(x8)','add x5,x5,x7','addi x8,x8,4','addi x6,x6,-1','bne x6,x0,loop','sw x5,0(x8)']
 const vals=[...document.querySelectorAll('.operand')].map(x=>x.valueAsNumber)
 if(vals.some(v=>!Number.isInteger(v)||Math.abs(v)>999)){by('program').textContent='每格请输入 −999 到 999 之间的整数。';return}
 const frames=[]
 let sum=0,ptr=100,count=3,word='—'
 const add=(i,why)=>frames.push([i,why,sum,count,word,ptr])
 add(0,'先把和清零。');add(1,'还要读三个整数。')
 for(const n of vals){
  word=n;add(2,'读地址 '+ptr+'，取出 '+word+'，内存本身不变。')
  const old=sum;sum+=n;add(3,old+' + '+word+' = '+sum+'，写入 x5。')
  ptr+=4;add(4,'每个整数占 4 字节，移动到 '+ptr+'。')
  count--;add(5,'本轮处理完，剩 '+count+' 个。')
  add(6,count?'x6 不为 0，回到 loop。':'x6 为 0，继续执行下一条。')
 }
 add(7,'把和 '+sum+' 存到地址 112。')
 walk(by('program'),frames.length,i=>{
  const [line,why,total,remain,reg,addr]=frames[i]
  return `<div class="assembly"><div>${code.map((c,j)=>`<code class="${j===line?'now':''}">${j===2?'loop: ':''}${c}</code>`).join('')}</div>
  <div>执行蓝色行后${table(['寄存器','值'],[['x5 累加',total],['x6 剩余',i?remain:'—'],['x7 刚读入',reg],['x8 地址',addr]])}</div></div><p class="worked">${why}</p>`
 })
}
