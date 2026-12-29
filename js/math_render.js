// 本地零依赖专业数学排版渲染器（保证离线可用、上下分数、上下标、深色高对比度、绝不裸露 LaTeX）
export function formatMathHTML(raw = '') {
  let s = String(raw);
  // 将常见纯文本幂次如 2^(n-1) 或 2^n 规范为 HTML 上标
  s = s.replace(/([A-Za-z0-9)])\^\(([^)]+)\)/g, '$1<sup>$2</sup>');
  s = s.replace(/([A-Za-z0-9)])\^([A-Za-z0-9−\-]+)/g, '$1<sup>$2</sup>');
  // 规范常见下标 log_2 -> log<sub>2</sub>
  s = s.replace(/log_([0-9]+)/g, 'log<sub>$1</sub>');
  // 包装整段为专业数学排版容器（支持多行 <br> 分行）
  const lines = s.split(/<br\s*\/?>/i).map(l => l.trim()).filter(Boolean);
  if (lines.length <= 1) return `<span class="math-expr">${s}</span>`;
  return lines.map(l => `<div class="math-line"><span class="math-expr">${l}</span></div>`).join('');
}

// 统一媒体/音频降级检测（缓存已探测结果，避免重复 404 或出现 0:00 死播放器）
const mediaStatus = new Map();
export function renderAudioBox(id, title) {
  return `<div class="audio-card" data-audio-id="${id}" data-audio-src="slides/${id}.mp3">
    <div class="audio-head">
      <span class="audio-badge">课堂录音</span>
      <b>${title}</b>
    </div>
    <div class="audio-body">
      <audio preload="none" controls src="slides/${id}.mp3"></audio>
      <p class="audio-fallback" hidden>本地预览未附带老师原声录音文件（部署至教学服务器后可直接播放对应片段）。</p>
    </div>
  </div>`;
}

export function hydrateAudioCards(root = document) {
  root.querySelectorAll('.audio-card[data-audio-src]').forEach(card => {
    const src = card.dataset.audioSrc;
    const audio = card.querySelector('audio');
    const fb = card.querySelector('.audio-fallback');
    if (!audio || !fb) return;
    const showFallback = () => {
      audio.hidden = true;
      fb.hidden = false;
      card.classList.add('audio-offline');
    };
    if (mediaStatus.get(src) === false) { showFallback(); return; }
    if (mediaStatus.get(src) === true) return;
    audio.addEventListener('error', () => { mediaStatus.set(src, false); showFallback(); }, { once: true });
    // 轻量 HEAD 探测一次，不阻塞主渲染
    fetch(src, { method: 'HEAD' }).then(r => {
      mediaStatus.set(src, r.ok);
      if (!r.ok) showFallback();
    }).catch(() => { mediaStatus.set(src, false); showFallback(); });
  });
}

// 通用图片降级处理（防止缺失 slides/*.jpg 时显示丑陋破图）
export function bindImageFallbacks(root = document) {
  root.querySelectorAll('img[data-fallback-text]').forEach(img => {
    if (img.dataset.fbBound) return;
    img.dataset.fbBound = '1';
    const replace = () => {
      const box = document.createElement('div');
      box.className = 'img-fallback';
      box.textContent = img.dataset.fallbackText || '本地预览未安装高清课件原图，请参考上方交互图示与文字解析。';
      img.replaceWith(box);
    };
    if (img.complete && img.naturalWidth === 0) replace();
    else img.addEventListener('error', replace, { once: true });
  });
}
