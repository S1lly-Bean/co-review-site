// 交互式实验工具：IEEE 754（含自定义格式）、Cache 模拟器、CPU 性能计算器

export function renderLabsHTML() {
  return `<div class="page">
  <div class="line">
    <h1>交互计算实验室</h1>
    <span class="tag tag-blue end">3 大期末高频大题演算器</span>
  </div>
  <p class="sub" style="margin:6px 0 16px">针对期末必考计算大题打造的即时沙盒：自定义 IEEE 754 浮点编码器、Cache LRU 访问序列模拟器、CPU 性能 / Amdahl 计算器。</p>

  <div class="panel lab-box">
    <h2 style="margin-bottom:12px">1. IEEE 754 与自定义浮点格式编码/解码器（第 3 章必考）</h2>
    <div class="tool-panel">
      <div class="form-row">
        <div class="field">
          <label for="fpPreset">格式预设</label>
          <select id="fpPreset">
            <option value="8,23">IEEE 754 单精度 (1-8-23, Bias=127)</option>
            <option value="5,10">IEEE 754 半精度 (1-5-10, Bias=15)</option>
            <option value="4,3">自定义 8 位迷你浮点 (1-4-3, Bias=7)</option>
            <option value="6,9">自定义 16 位格式 (1-6-9, Bias=31)</option>
          </select>
        </div>
        <div class="field">
          <label for="fpDec">输入十进制数（如 -0.75 或 -5）</label>
          <input id="fpDec" type="text" value="-0.75">
        </div>
        <button type="button" class="primary btn-sm" id="btnFpEncode">十进制 → 二进制</button>
      </div>
      <div id="fpOut" class="formula-box">点击按钮查看实时编码过程...</div>
    </div>
  </div>

  <div class="panel lab-box">
    <h2 style="margin-bottom:12px">2. Cache 地址划分与访问序列模拟器（第 5 章必考）</h2>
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
            <option value="4">4 路组相联 / 全相联</option>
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

  <div class="panel lab-box">
    <h2 style="margin-bottom:12px">3. CPU 性能与 Amdahl 定律计算器（第 1 章必考）</h2>
    <div class="tool-panel">
      <div class="form-row">
        <div class="field"><label for="pIc">指令数 IC (×10⁹)</label><input id="pIc" type="number" step="0.1" value="10"></div>
        <div class="field"><label for="pCpi">平均 CPI</label><input id="pCpi" type="number" step="0.1" value="2.0"></div>
        <div class="field"><label for="pFreq">主频 f (GHz)</label><input id="pFreq" type="number" step="0.1" value="2.0"></div>
        <button type="button" class="primary btn-sm" id="btnPerfCalc">计算 CPU 时间</button>
      </div>
      <div id="perfOut" class="formula-box">CPU 时间 = 10.00 s，时钟周期 Tc = 0.500 ns (500 ps)</div>
    </div>
  </div>
</div>`;
}

export function bindLabEvents() {
  const runFp = () => {
    const [eBits, mBits] = document.getElementById('fpPreset').value.split(',').map(Number);
    const val = parseFloat(document.getElementById('fpDec').value);
    const out = document.getElementById('fpOut');
    if (Number.isNaN(val)) { out.textContent = '请输入合法的十进制数字'; return; }
    const bias = (1 << (eBits - 1)) - 1;
    const maxE = (1 << eBits) - 2;
    const sign = val < 0 || Object.is(val, -0) ? 1 : 0;
    const abs = Math.abs(val);
    let eStr = '0'.repeat(eBits), mStr = '0'.repeat(mBits), note = '';
    if (abs === 0) {
      note = '零值（±0.0）';
    } else {
      const exp = Math.floor(Math.log2(abs));
      const biased = exp + bias;
      if (biased >= (1 << eBits) - 1) {
        eStr = '1'.repeat(eBits); note = '上溢 → ±Infinity';
      } else if (biased <= 0) {
        const subFrac = Math.round((abs / Math.pow(2, 1 - bias)) * Math.pow(2, mBits));
        mStr = Math.min(subFrac, (1 << mBits) - 1).toString(2).padStart(mBits, '0');
        note = `非规格化数（实际指数固定为 1 - Bias = ${1 - bias}）`;
      } else {
        eStr = biased.toString(2).padStart(eBits, '0');
        const frac = abs / Math.pow(2, exp) - 1;
        let bits = '', f = frac;
        for (let i = 0; i < mBits; i++) { f *= 2; bits += f >= 1 ? '1' : '0'; if (f >= 1) f -= 1; }
        mStr = bits;
        note = `规格化数：(-1)^${sign} × 1.${mStr.replace(/0+$/, '') || '0'}₂ × 2^(${exp})，移码 E = ${exp} + ${bias} = ${biased}`;
      }
    }
    const allBits = `${sign}${eStr}${mStr}`;
    const hex = BigInt('0b' + allBits).toString(16).toUpperCase().padStart(Math.ceil(allBits.length / 4), '0');
    out.innerHTML = `
      <div><b>格式</b>：1 + ${eBits} + ${mBits} = ${1 + eBits + mBits} 位 ｜ <b>偏阶 Bias</b> = ${bias} ｜ <b>规格化 E 范围</b>：1 ~ ${maxE}</div>
      <div class="bit-bar">
        <span class="bit-seg bit-s">S: ${sign}</span>
        <span class="bit-seg bit-e">E(${eBits}): ${eStr}</span>
        <span class="bit-seg bit-m">M(${mBits}): ${mStr}</span>
      </div>
      <div><b>十六进制</b>：0x${hex} ｜ <b>解析</b>：${note}</div>`;
  };

  const runCache = () => {
    const lines = Number(document.getElementById('cLines').value);
    const blockB = Number(document.getElementById('cBlock').value);
    const ways = Math.min(Number(document.getElementById('cAssoc').value), lines);
    const sets = Math.max(1, lines / ways);
    const seq = document.getElementById('cSeq').value.split(/[,，\s]+/).filter(Boolean).map(Number).filter(n => !Number.isNaN(n));
    const offsetBits = Math.log2(blockB);
    const indexBits = Math.log2(sets);
    const tagBits = 32 - offsetBits - indexBits;
    const cache = Array.from({ length: sets }, () => []);
    let hits = 0;
    const rows = seq.map((blk, idx) => {
      const setIdx = blk % sets;
      const setArr = cache[setIdx];
      const pos = setArr.indexOf(blk);
      let status = 'Miss';
      if (pos !== -1) {
        status = 'Hit'; hits++;
        setArr.splice(pos, 1); setArr.push(blk);
      } else {
        if (setArr.length >= ways) setArr.shift();
        setArr.push(blk);
      }
      const snapshot = cache.map((s, i) => `组${i}:[${s.join(',') || '空'}]`).join('  ');
      return `<tr><td>${idx + 1}</td><td>${blk}</td><td>组 ${setIdx}</td><td><b>${status === 'Hit' ? '✅ Hit' : '❌ Miss'}</b></td><td><code>${snapshot}</code></td></tr>`;
    }).join('');
    const rate = seq.length ? ((hits / seq.length) * 100).toFixed(1) : '0.0';
    document.getElementById('cacheOut').innerHTML = `
      <div class="formula-box">32 位物理地址划分：Tag = ${tagBits} 位 ｜ Index = ${indexBits} 位（${sets} 组） ｜ Offset = ${offsetBits} 位（${blockB} B/块）
命中统计：${hits} / ${seq.length} 次命中（命中率 ${rate}%，缺失率 ${(100 - Number(rate)).toFixed(1)}%）</div>
      <div class="table-wrapper" tabindex="0" role="region" aria-label="Cache模拟步骤表">
        <table><thead><tr><th>步</th><th>块地址</th><th>映射组号</th><th>结果</th><th>访问后 Cache 内容 (左旧右新 LRU)</th></tr></thead><tbody>${rows}</tbody></table>
      </div>`;
  };

  const runPerf = () => {
    const ic = parseFloat(document.getElementById('pIc').value) || 0;
    const cpi = parseFloat(document.getElementById('pCpi').value) || 0;
    const freq = parseFloat(document.getElementById('pFreq').value) || 1;
    const cycles = ic * cpi;
    const time = cycles / freq;
    const tcNs = 1 / freq;
    document.getElementById('perfOut').textContent =
      `时钟周期 Tc = ${tcNs.toFixed(3)} ns (${(tcNs * 1000).toFixed(0)} ps)\n总时钟周期数 = ${cycles.toFixed(2)} × 10⁹\nCPU 时间 = (IC × CPI) / f = ${time.toFixed(3)} s`;
  };

  document.getElementById('btnFpEncode')?.addEventListener('click', runFp);
  document.getElementById('fpPreset')?.addEventListener('change', runFp);
  document.getElementById('btnCacheSim')?.addEventListener('click', runCache);
  document.getElementById('btnPerfCalc')?.addEventListener('click', runPerf);
  runFp(); runCache(); runPerf();
}
