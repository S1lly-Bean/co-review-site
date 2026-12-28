// Each frame uses the state before the access for the verdict.
function touch(list, value, capacity) {
  const index = list.indexOf(value)
  if (index !== -1) list.splice(index, 1)
  const removed = list.length === capacity ? list.shift() : null
  list.push(value)
  return removed
}

const line = (label, values, size, active) =>
  '<div class="slots"><span>'+label+'</span>'+Array.from({length:size}, (_,i) =>
    '<i'+(values[i] === active && active != null ? ' class="current"' : '')+'>'+(values[i] ?? '·')+'</i>').join('')+'</div>'

export function cacheFrames() {
  const groups = [[], []], reference = [], seen = new Set()
  let bytes = 0
  return [0x2A,0x23,0x14,0x29,0x18,0x21,0x2B,0x1C,0x2D,0x17,0x19,0x1D].map(address => {
    const block = Math.floor(address / 4), group = block % 2
    const set = groups[group], hit = set.includes(block)
    const verdict = hit ? '命中' : !seen.has(block) ? '强制缺失' : reference.includes(block) ? '冲突缺失' : '容量缺失'
    const why = hit ? '本组中有这一块，直接读，不访问主存。' :
      !seen.has(block) ? '这是第一次读这一块。' :
      reference.includes(block) ? '本组没找到，但同容量全相联还有它。限制它只能放进这一组才造成了缺失。' :
      '以前读过，连同容量全相联也没有留住它。'
    const before = line('原来的组 '+group,set,2,block) + line('原全相联',reference,4,block)
    const removed = touch(set,block,2)
    touch(reference,block,4)
    seen.add(block)
    if(!hit) bytes+=4
    return {
      title:'0x'+address.toString(16).toUpperCase()+'　·　'+verdict, verdict, bytes,
      html:'十进制地址 '+address+' 除以 4，商是块号 '+block+'，余数 '+address%4+' 是块内偏移。块号除以 2 余 '+group+'，去组 '+group+' 查找。'+
        before+'<p>'+why+(removed!=null?'组满了，移走最久没用的块 '+removed+'。':'')+'</p>'+
        line('现在的组 '+group,set,2,block)+line('现全相联',reference,4,block)+
        '<small>左边最久没用，右边最近用过。累计从主存读 '+bytes+' B。</small>'
    }
  })
}

function pageFrames() {
  const pages=[]
  return [3,1,2,3,0,2].map(v=>{
    const before=line('访问前',pages,3,v), hit=pages.includes(v)
    const removed=touch(pages,v,3)
    return {title:'读第 '+v+' 页　·　'+(hit?'命中':'缺页'),
      html:before+line('访问后',pages,3,v)+(hit?'这页还在，把它移到队尾。':removed==null?'还有空位，直接装入。':'左边的第 '+removed+' 页最久没用，换掉它。')+'队尾在右侧，代表最近用过。'}
  })
}

function predictorFrames(){
  let state=0, correct=0
  return [0,1,1,0,1].map(t=>{
    const before=state, guess=Number(before>=2)
    if(guess===t) correct++
    state=Math.max(0,Math.min(3,state+(t?1:-1)))
    return {title:'预测'+(guess?'跳':'不跳')+'　·　实际'+(t?'跳':'不跳'),
      html:line('预测前',[0,1,2,3],4,before)+line('更新后',[0,1,2,3],4,state)+
      '先用状态 '+before+' 猜。0、1 猜不跳，2、3 猜跳。实际'+(t?'跳，状态加一，最大到 3':'不跳，状态减一，最小到 0')+'。累计猜对 '+correct+' 次。'}
  })
}

function pipelineFrames(){
  const items=['①','②','空','空','③','④','空','⑤']
  const reasons=[
    '① 第 1 拍取指，依次经过取指、读数、执行、访存、写回，第 5 拍写入 x11。',
    '② 不依赖 ①，可以紧随其后。它第 6 拍才把加载结果写入 x12。',
    '若现在取 ③，第 4 拍就要读 x11 和 x12。两个值都还没写回，插入第一条 NOP。',
    '若现在取 ③，第 5 拍能读到 x11，但 x12 还没写回，再插入一条 NOP。',
    '现在取 ③，第 6 拍后半拍可以读到同一拍前半拍写入的 x12。③ 将在第 9 拍写回 x13。',
    '④ 第 7 拍读 x12，它在第 6 拍已经写好，无需再等。',
    '若现在取 ⑤，第 8 拍就要读 x13。③ 第 9 拍才写好，插入第三条 NOP。',
    '⑤ 第 9 拍读到 x13 和 x11。所有依赖均已满足，总共插入 3 条 NOP。'
  ]
  return items.map((v,i)=>({title:'第 '+(i+1)+' 拍　·　'+(v==='空'?'插入 NOP':'取指 '+v),
    html:line('拍数',[1,2,3,4,5,6,7,8],8,i+1)+line('取指',items.slice(0,i+1),8)+reasons[i]}))
}

const examples={'pb-21-7':cacheFrames,'p15-9':pageFrames,'p21-4':predictorFrames,'p21b-6':pipelineFrames}
export function replay(id) {
  if(!Object.hasOwn(examples,id))return ''
  const frames=examples[id]()
  return '<section class="replay"><div class="frameTitle"><strong>一步步看</strong><small>1 / '+frames.length+'</small></div><div aria-live="polite">'+
    frames.map(({title,html},i)=>'<div class="frame"'+(i?' hidden':'')+'><b>'+title+'</b>'+html+'</div>').join('')+
    '</div><footer><button type="button" data-move="-1" disabled>上一步</button><button type="button" data-move="1">下一步 →</button></footer></section>'
}

export function bindReplay(root) {
  root.addEventListener('click',event=>{
    const button=event.target.closest('button[data-move]')
    if(!button)return
    const panel=button.closest('.replay'), frames=Array.from(panel.querySelectorAll('.frame'))
    const from=frames.findIndex(f=>!f.hidden)
    const to=(from+Number(button.dataset.move))%frames.length
    if(to<0)return
    frames[from].hidden=true
    frames[to].hidden=false
    panel.querySelector('.frameTitle small').textContent=(to+1)+' / '+frames.length
    panel.querySelector('[data-move="-1"]').disabled=!to
    panel.querySelector('[data-move="1"]').textContent=to===frames.length-1?'从头看 ↺':'下一步 →'
  })
}
