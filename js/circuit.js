// One wire per logical connection. Paths are revealed in teaching order within one clock.
export function circuit(op,step){
 const store=op==='sw',load=op==='lw',branch=op==='beq',mem=store||load
 const blocks=[
 [18,146,60,'PC',0],[110,146,91,'指令存储器',1],[254,144,92,'寄存器组',2],
 [253,258,93,'立即数',mem||branch?2:99],[400,186,66,'选 B',3],
 [507,145,68,'ALU',3],[616,145,95,'数据存储器',mem?4:99],
 [755,146,69,'写回',load?5:store||branch?99:4],
 [255,75,88,'主控制器',1],[508,76,68,'零检测',branch?3:99],
 [616,76,95,'分支选择',branch?4:99],[107,14,94,'PC + 4',0],
 [399,14,96,'分支目标',branch?3:99],[756,14,68,'选 PC',branch?4:1]
 ]
 const wires=[
 ['M78 164H110',1],['M201 164H254',2],['M220 164V93H255',1],
 ['M220 164V276H253',2,mem||branch],['M346 154H507',3],
 ['M346 172H370V204H400',3,!mem],['M346 276H385V216H400',3,mem],
 ['M466 204H487V172H507',3],['M575 163H616',4,mem],
 ['M370 172V235H657V181',4,store],['M711 163H755',5,load],
 ['M596 163V212H789V182',4,!mem&&!branch],['M824 164H838V330H300V180',load?6:5,!branch&&!store],
 ['M89 164V32H107',0],['M201 32H238V5H740V23H756',1],
 ['M89 32V62H368V32H399',3,branch],['M346 276H356V62H368V32H399',3,branch],
 ['M495 32H756',4,false],['M542 145V112',3,branch],['M576 94H616',4,branch],
 ['M711 94H790V50',4,branch],['M824 32H843V355H48V182',branch?4:1]
 ]
 const control=['M343 92H433V186','M343 92H362V123H543V145','M343 92H362V123H665V145','M295 111V144','M343 92H362V123H790V146']
 return `<div class="drawing"><svg viewBox="0 0 860 375" role="img" aria-label="单周期通路。绿色是数据，蓝色虚线是控制，橙色标记当前部件">
 <defs><marker id="tip" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#189679"/></marker></defs>
 ${wires.sort((a,b)=>+(a[2]!==false)-+(b[2]!==false)).map(([d,n,used=true])=>{
 const on=step>=n&&used
 return `<path d="${d}" stroke="${on?'#189679':'#cfdae7'}" fill="none" stroke-width="${on?2.5:1.5}" ${on?'marker-end="url(#tip)"':''}/>`
 }).join('')}
 ${control.map(d=>`<path d="${d}" fill="none" stroke="${step>0?'#3264cc':'#cfdae7'}" stroke-dasharray="4 4"/>`).join('')}
 ${blocks.map(([x,y,w,t,n])=>`<rect x="${x}" y="${y}" rx="6" width="${w}" height="36" fill="${n===step?'#ffda95':n<step?'#bcf5e6':'white'}" stroke="#7592ad"/><text x="${x+w/2}" y="${y+23}" text-anchor="middle" font-size="14" fill="#142f4a">${t}</text>`).join('')}
 <text x="460" y="311" fill="#146855" font-size="14">${branch?'分支不成立，选择 PC + 4':store?'写内存，不写回寄存器':'写回寄存器组'}</text></svg></div>`
}
