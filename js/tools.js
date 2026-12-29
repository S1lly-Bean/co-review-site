import {encode,decode} from './float.js'
// 交互式实验工具：IEEE 754（含自定义格式）、Cache 模拟器、CPU 性能计算器

export function renderLabsHTML(activeId = '', labList = []) {
  const metaOf = id => {
    const m = labList.find(x => x.id === id);
    if (!m) return '';
    return `<div class="lab-meta-bar">
      <div class="lab-meta-item"><b>实验目标</b>${m.goal}</div>
      <div class="lab-meta-item"><b>前置知识</b><button type="button" class="link" style="min-height:26px;padding:0" data-step="${m.prereq}">${m.prereqLabel} →</button></div>
      <div class="lab-meta-item"><b>配套练习</b><button type="button" class="link" style="min-height:26px;padding:0" data-question="${m.qid}">去做对应考题 →</button></div>
    </div>`;
  };
  return `
  <div class="lab-pane" data-lab-pane="fp" ${activeId && activeId !== 'fp' ? 'hidden' : ''}>
    ${metaOf('fp')}
    <div class="panel lab-box" id="fp">
      <h2 style="margin-bottom:12px">IEEE 754 与自定义浮点格式编码/解码器</h2>
      <div class="tool-panel">
        <div class="form-row">
          <div class="field">
            <label for="fpPreset">格式预设</label>
            <select id="fpPreset">
              <option value="8,23">IEEE 754 单精度 (1-8-23, Bias=127)</option>
              <option value="5,10">IEEE 754 半精度 (1-5-10, Bias=15)</option>
              <option value="4,5">19–20 真题 (1-4-5)</option><option value="4,3">自定义 8 位迷你浮点 (1-4-3, Bias=7)</option>
              <option value="11,4">23–24 真题 (1-11-4)</option><option value="6,9">自定义 16 位格式 (1-6-9, Bias=31)</option>
            </select>
          </div>
          <div class="field">
            <label for="fpDec">输入十进制数（如 -0.75 或 -5）</label>
            <input id="fpDec" type="text" value="-0.75">
          </div>
          <button type="button" class="primary btn-sm" id="btnFpEncode">十进制 → 二进制</button>
        </div>
        <div class="line" style="margin-top:8px"><input aria-label="浮点位串" placeholder="输入完整二进制位串" id="rawFloat" style="flex:1;min-width:200px"><button type="button" class="btn-outline btn-sm" id="decode">反向解码</button></div>
        <div id="fpOut" class="formula-box">点击按钮查看实时编码过程...</div>
      </div>
    </div>
  </div>

  <div class="lab-pane" data-lab-pane="cache" ${activeId && activeId !== 'cache' ? 'hidden' : ''}>
    ${metaOf('cache')}
    <div class="panel lab-box" id="cache">
      <h2 style="margin-bottom:12px">Cache 地址划分与 LRU 访问序列模拟器</h2>
      <div class="tool-panel">
        <div class="form-row">
          <div class="field">
            <label for="cLines">Cache 总行数</label>
            <select id="cLines"><option value="4" selected>4 行</option><option value="8">8 行</option><option value="16">16 行</option><option value="64">64 行</option></select>
          </div>
          <div class="field">
            <label for="cBlock">块大小（字节）</label>
            <select id="cBlock"><option value="4">4 B</option><option value="16" selected>16 B</option><option value="32">32 B</option><option value="64">64 B</option></select>
          </div>
          <div class="field">
            <label for="cAssoc">映射方式</label>
            <select id="cAssoc">
              <option value="1">直接映射 (1路)</option>
              <option value="2" selected>2 路组相联</option>
              <option value="4">4 路组相联</option>
              <option value="64">全相联</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="cSeq">主存块号访问序列（逗号分隔，默认课件经典题 0, 8, 0, 6, 8）</label>
            <input id="cSeq" type="text" value="0, 8, 0, 6, 8">
          </div>
          <button type="button" class="primary btn-sm" id="btnCacheSim">运行 LRU 模拟</button>
        </div>
        <div id="cacheOut"></div>
      </div>
    </div>
  </div>

  <div class="lab-pane" data-lab-pane="perf" ${activeId && activeId !== 'perf' ? 'hidden' : ''}>
    ${metaOf('perf')}
    <div class="panel lab-box" id="perf">
      <h2 style="margin-bottom:12px">CPU 性能与 Amdahl 定律计算器</h2>
      <div class="tool-panel">
        <div class="form-row">
          <div class="field"><label for="pIc">指令数 IC (×10⁹)</label><input id="pIc" type="number" step="0.1" value="10"></div>
          <div class="field"><label for="pCpi">平均 CPI</label><input id="pCpi" type="number" step="0.1" value="2.0"></div>
          <div class="field"><label for="pFreq">主频 f (GHz)</label><input id="pFreq" type="number" step="0.1" value="2.0"></div>
          <button type="button" class="primary btn-sm" id="btnPerfCalc">计算 CPU 时间</button>
        </div>
        <div id="perfOut" class="formula-box" style="margin-bottom:12px">CPU 时间 = 10.00 s，时钟周期 Tc = 0.500 ns (500 ps)</div>
        <div class="line" style="gap:10px">
          <label>可优化时间占比 % <input id="share" type="number" min="0" max="100" value="60" style="width:90px"></label>
          <label>局部加速倍数 <input id="factor" type="number" value="3" style="width:90px"></label>
          <button type="button" class="btn-outline btn-sm" id="speed">计算 Amdahl 加速比</button>
        </div>
        <p id="speedOut" style="margin-top:10px"></p>
      </div>
    </div>
  </div>`;
}

export function bindLabEvents() {
  function runFp(reverse=false){
    const [e,m]=document.getElementById('fpPreset').value.split(',').map(Number)
    const raw=document.getElementById('rawFloat'),out=document.getElementById('fpOut')
    const x=parseFloat(document.getElementById('fpDec').value)
    if(!reverse&&Number.isNaN(x)){out.textContent='请先输入十进制数';return}
    const bits=reverse?raw.value.replace(/\s/g,''):encode(x,e,m)
    if(!/^[01]+$/.test(bits)||bits.length!==1+e+m){out.textContent='需要 '+(1+e+m)+' 位二进制数';return}
    raw.value=bits
    out.innerHTML=`符号 / 阶码 / 小数（偏置 ${2**(e-1)-1}）<div class="bit-bar"><span class="bit-seg bit-s">${bits[0]}</span><span class="bit-seg bit-e">${bits.slice(1,1+e)}</span><span class="bit-seg bit-m">${bits.slice(e+1)}</span></div>0x${parseInt(bits,2).toString(16).toUpperCase().padStart(Math.ceil(bits.length/4),'0')} · ${decode(bits,e,m)}<br>编码时就近舍入，恰好居中时取末位为 0 的结果。`
  }
  document.getElementById('decode').onclick=()=>runFp(true)
  const runCache = () => {
    const lines = Number(document.getElementById('cLines').value);
    const blockB = Number(document.getElementById('cBlock').value);
    const ways = Math.min(Number(document.getElementById('cAssoc').value), lines);
    const sets = Math.max(1, lines / ways);
    const seq = document.getElementById('cSeq').value.split(/[,，\s]+/).filter(Boolean).map(Number);
    if(!seq.length||seq.length>200||seq.some(n=>n<0||!Number.isSafeInteger(n)||n*blockB>=2**32)){document.getElementById('cacheOut').textContent='请输入 1 到 200 个有效的非负块号';return}
    const offsetBits = Math.log2(blockB);
    const indexBits = Math.log2(sets);
    const tagBits = 32 - offsetBits - indexBits;
    const cache = Array.from({ length: sets }, () => []);
    let hits = 0;
    const rows = seq.map((blk, idx) => {
      const setIdx = blk % sets;
      const setArr = cache[setIdx];
      const pos = setArr.indexOf(blk);
      let status = 'Miss', victim=null;
      if (pos !== -1) {
        status = 'Hit'; hits++;
        setArr.splice(pos, 1); setArr.push(blk);
      } else {
        if (setArr.length >= ways) victim=setArr.shift();
        setArr.push(blk);
      }
      const snapshot = cache.map((s, i) => `组${i}:[${s.join(',') || '空'}]`).join('  ');
      return `<tr><td>${idx + 1}</td><td>${blk}</td><td>${blk} % ${sets} = ${setIdx}</td><td><b class="${status === 'Hit' ? 'yes-txt' : 'no-txt'}">${status === 'Hit' ? '✓ Hit' : '✗ Miss'}</b></td><td>${victim!==null?'淘汰块 '+victim+'。':''}<code>${snapshot}</code></td></tr>`;
    }).join('');
    const rate = seq.length ? ((hits / seq.length) * 100).toFixed(1) : '0.0';
    document.getElementById('cacheOut').innerHTML = `
      <div class="formula-box">32 位物理地址划分：Tag = ${tagBits} 位 ｜ Index = ${indexBits} 位（${sets} 组） ｜ Offset = ${offsetBits} 位（${blockB} B/块）
组内从左到右由最久未用排到最近使用。% 表示除法取余。
命中统计：${hits} / ${seq.length} 次命中（命中率 ${rate}%，缺失率 ${(100 - Number(rate)).toFixed(1)}%）</div>
      <div class="table-wrapper" tabindex="0" role="region" aria-label="Cache模拟步骤表">
        <table><thead><tr><th>步</th><th>块地址</th><th>映射组号</th><th>结果</th><th>访问后 Cache 内容 (左旧右新 LRU)</th></tr></thead><tbody>${rows}</tbody></table>
      </div>`;
  };

  const runPerf = () => {
    const ic = parseFloat(document.getElementById('pIc').value) || 0;
    const cpi = parseFloat(document.getElementById('pCpi').value) || 0;
    const freq = parseFloat(document.getElementById('pFreq').value) || 0;
    if(!(freq>0&&ic>0&&cpi>0)){document.getElementById('perfOut').textContent='三个参数都应大于零';return}
    const cycles = ic * cpi;
    const time = cycles / freq;
    const tcNs = 1 / freq;
    document.getElementById('perfOut').textContent =
      `时钟周期 Tc = ${tcNs.toFixed(3)} ns (${(tcNs * 1000).toFixed(0)} ps)\n总时钟周期数 = ${cycles.toFixed(2)} × 10⁹\nCPU 时间 = (IC × CPI) / f = ${time.toFixed(3)} s`;
  };

  document.getElementById('btnFpEncode')?.addEventListener('click', ()=>runFp());
  document.getElementById('fpPreset')?.addEventListener('change', ()=>runFp());
  document.getElementById('btnCacheSim')?.addEventListener('click', runCache);
  document.getElementById('btnPerfCalc')?.addEventListener('click', runPerf);
  const speed=document.getElementById('speed')
  speed.onclick=()=>{
    const p=document.getElementById('share').valueAsNumber/100,k=document.getElementById('factor').valueAsNumber
    document.getElementById('speedOut').textContent=p>=0&&p<=1&&k>0?'整体加速比 = 1 / (1 − '+p+' + '+p+' / '+k+') ≈ '+(1/(1-p+p/k)).toFixed(3):'占比为 0 至 100，倍数应大于零。'
  }
  speed.click();runFp(); runCache(); runPerf();
}
