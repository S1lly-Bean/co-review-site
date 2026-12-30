// 课件 PPT 弹窗阅读器（#book）、全屏图片灯箱（#imgLightbox）与课件总馆视图

export const SLIDE_DECKS = [
  { ch: 'ch1', key: 'ch1', label: '第 1 章 · 计算机抽象与性能', count: 26, tag: '重点', desc: '七大思想、CPU 时间公式、加权 CPI、Amdahl 定律与功耗墙' },
  { ch: 'ch2', key: 'ch2', label: '第 2 章 · RISC-V 指令集', count: 65, tag: '重点', desc: '32 寄存器约定、6 种指令格式、寻址方式与汇编编程' },
  { ch: 'ch3', key: 'ch3', label: '第 3 章 · 计算机算术与 IEEE 754', count: 34, tag: '重点表示', desc: '补码算术、IEEE 754 单/双精度与自定义浮点编码（运算不考）' },
  { ch: 'ch4', key: 'ch4', label: '第 4 章 · 处理器正课（单周期/流水线）', count: 89, tag: '核心重点', desc: '单周期数据通路、控制信号、5 级流水线、前递与分支预测' },
  { ch: 'ch4', key: 'ch4_prep', label: '第 4 章 · 逻辑设计预备知识', count: 21, tag: '基础衔接', desc: '组合逻辑、时序逻辑、寄存器堆与时钟边沿触发基础' },
  { ch: 'ch5', key: 'ch5', label: '第 5 章 · 大容量存储与 Cache / 虚存', count: 71, tag: '核心重点', desc: 'Cache 映射与地址划分、LRU、AMAT、页表与 TLB 快慢表' },
  { ch: 'ch6', key: 'ch6', label: '第 6 章 · 输入输出系统 (I/O)', count: 93, tag: '拓展不考', desc: '程序查询、中断、DMA 与总线结构（期末不考，供拓展查阅）' }
];

const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slideUrl = (key, p) => `/slides/${key}/page-${String(p).padStart(3, '0')}.jpg`;

export function openImageLightbox(srcUrl, title = '高清原图') {
  document.getElementById('imgLightbox')?.remove();
  const box = document.createElement('dialog');
  box.id = 'imgLightbox';
  box.innerHTML = `
    <div class="lb-bar">
      <span style="font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(title)}</span>
      <div style="display:flex;gap:8px;flex:none">
        <button type="button" id="lbZoomToggle">放大 / 还原</button>
        <a href="${srcUrl}" target="_blank" rel="noopener">原图 ↗</a>
        <button type="button" id="lbCloseBtn">关闭 ×</button>
      </div>
    </div>
    <div class="lb-body" id="lbBody">
      <img src="${srcUrl}" alt="${esc(title)}">
    </div>`;
  document.body.appendChild(box);
  const body = box.querySelector('#lbBody');
  box.querySelector('#lbZoomToggle').onclick = () => body.classList.toggle('zoomed');
  body.onclick = e => { if (e.target.tagName === 'IMG') body.classList.toggle('zoomed'); };
  box.querySelector('#lbCloseBtn').onclick = () => box.close();
  box.addEventListener('close', () => box.remove());
  box.showModal();
}

export function openSlideReader(chOrKey = 'ch1', startPage = 1, decks = SLIDE_DECKS) {
  document.getElementById('book')?.remove();
  let curIdx = decks.findIndex(d => d.key === chOrKey || d.ch === chOrKey);
  if (curIdx < 0) curIdx = 0;
  let page = startPage;

  const box = document.createElement('dialog');
  box.id = 'book';
  box.innerHTML = `
    <div class="line" style="margin-bottom:8px">
      <b style="font-size:16px">${decks===SLIDE_DECKS?'课件 · 399 页':'原卷与参考答案'}</b>
      <button type="button" class="end link" id="bookClose" style="font-size:15px">关闭 ×</button>
    </div>
    <div class="line">
      <select id="bookDeck" aria-label="选择章节课件">
        ${decks.map((d, i) => `<option value="${i}" ${i === curIdx ? 'selected' : ''}>${d.label} (${d.count}页)</option>`).join('')}
      </select>
      <button type="button" class="btn btn-outline btn-sm" id="bookPrev">◀ 上一页</button>
      <span style="font-size:14px">第 <input type="number" id="bookPage" min="1" value="${page}" style="width:68px;text-align:center"> / <span id="bookTotal"></span> 页</span>
      <button type="button" class="btn btn-outline btn-sm" id="bookNext">下一页 ▶</button>
      <button type="button" class="btn-outline btn-sm" hidden id="bookLab">去做实验</button><button type="button" class="primary btn-sm end" id="bookZoom">全屏放大</button>
    </div>
    <div class="slide-stage">
      <img id="bookImg" src="" alt="课件原图">
    </div>
    <div class="slide-hint">点击图片可全屏放大查看；键盘 ← / → 可快速翻页</div>`;

  document.body.appendChild(box);
  const deckSel = box.querySelector('#bookDeck');
  const pageInp = box.querySelector('#bookPage');
  const totalEl = box.querySelector('#bookTotal');
  const imgEl = box.querySelector('#bookImg');

  const preloaded = new Set();
  const preloadPage = (key, p, max) => {
    if (p < 1 || p > max) return;
    const u = slideUrl(key, p);
    if (preloaded.has(u)) return;
    preloaded.add(u);
    const im = new Image();
    im.decoding = 'async';
    im.src = u;
  };

  const hintEl = box.querySelector('.slide-hint');
  imgEl.onerror = () => {
    imgEl.style.opacity = '0.35';
    hintEl.textContent = '本页图片暂不可用或尚未同步至服务器，可稍后重试或切换其他页面。';
  };
  imgEl.onload = () => {
    imgEl.style.opacity = '1';
    hintEl.textContent = '点击图片放大查看，键盘 ← / → 快速翻页（已预加载相邻页）。';
  };
  const update = () => {
    const d = decks[curIdx];
    page = Math.max(1, Math.min(d.count, page));
    pageInp.max = String(d.count);
    pageInp.value = String(page);
    totalEl.textContent = String(d.count);
    hintEl.textContent = '正在加载第 ' + page + ' 页…';
    const jump=box.querySelector('#bookLab');
    const year=d.key==='exam1'?24:d.key==='exam4'?23:0;
    const ids=year===24?{3:['core'],4:['core','pipe'],5:['pipe'],6:['pipe']}:year===23?{6:['core'],7:['core','pipe'],8:['pipe']}:{};
    jump.hidden=!ids[page];
    box.querySelector('#bookPipe')?.remove();
    (ids[page]||[]).forEach((id,i)=>{
      const btn=i?jump.cloneNode():jump;
      if(i){btn.id='bookPipe';jump.after(btn)}
      btn.textContent=id==='core'?'练第五题':'练第六题';
      btn.onclick=()=>{box.close();window.dispatchEvent(new CustomEvent('paper-lab',{detail:{id,year,page}}))};
    });
    imgEl.src = slideUrl(d.key, page);
    imgEl.alt = `${d.label} 第 ${page} 页`;
    preloadPage(d.key, page + 1, d.count);
    preloadPage(d.key, page - 1, d.count);
  };

  deckSel.onchange = () => { curIdx = Number(deckSel.value); page = 1; update(); };
  box.querySelector('#bookPrev').onclick = () => { page--; update(); };
  box.querySelector('#bookNext').onclick = () => { page++; update(); };
  pageInp.onchange = () => { page = Number(pageInp.value) || 1; update(); };
  const zoom = () => {
    const d = decks[curIdx];
    openImageLightbox(slideUrl(d.key, page), `${d.label} · 第 ${page}/${d.count} 页`);
  };
  box.querySelector('#bookZoom').onclick = zoom;
  imgEl.onclick = zoom;
  box.querySelector('#bookClose').onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box) box.close(); });

  const onKey = e => {
    if (!box.open || document.querySelector('#imgLightbox[open]') || /INPUT|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') { page--; update(); }
    else if (e.key === 'ArrowRight') { page++; update(); }
  };
  window.addEventListener('keydown', onKey);
  box.addEventListener('close', () => { window.removeEventListener('keydown', onKey); box.remove(); });

  update();
  box.showModal();
}

export function renderSlidesGalleryHTML() {
  return `<div class="page wide">
    <div class="line">
      <h1>原版 PPT 课件总馆</h1>
      <span class="tag tag-green end">共 7 份课件 · 399 页高清原图</span>
    </div>
    <p class="sub" style="margin:6px 0 16px">完整收录 2026 秋《计算机组成原理（RISC-V 版）》全套教师课件，点击任意卡片即可页内翻页、跳页与全屏放大查看。</p>
    <div class="anim-grid">
      ${SLIDE_DECKS.map(d => `<button type="button" class="anim-card" data-open-deck="${d.key}">
        <div class="line" style="gap:6px;width:100%">
          <span class="anim-tag">${d.tag}</span>
          <small class="end">${d.count} 页</small>
        </div>
        <b>${d.label}</b>
        <small>${d.desc}</small>
      </button>`).join('')}
    </div>
  </div>`;
}
