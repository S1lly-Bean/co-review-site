// 记录同步弹窗（云端账号登录/注册 + 离线同步码 + JSON 备份导入导出）
import { authState, loginUser, registerUser, logoutUser } from './auth.js';
import {
  state, saveState, mergeStates, normalizeState, applyServerState,
  encodeSyncCode, decodeSyncCode, updateSyncIndicator
} from './state.js';
import { BANK, countMastered } from './bank.js';

export function openSyncModal({ totalSections, onRefresh }) {
  document.getElementById('syncDialog')?.remove();
  const box = document.createElement('dialog');
  box.id = 'syncDialog';

  const masteredQ = countMastered(BANK, state.log);
  const wrongCnt = Object.values(state.log).filter(v => v && v.pass === false).length;
  const authHtml = authState.user
    ? `<div class="note" style="width:100%;justify-content:space-between;margin-bottom:12px">
        <span>☁️ 已登录云端账号：<b>${authState.user.username}</b>（进度自动同步）</span>
        <button type="button" class="link" id="syncLogoutBtn" style="color:#b93822;font-weight:600">退出登录</button>
      </div>`
    : `<div class="tabs-bar" role="tablist">
        <button type="button" class="tab-btn" role="tab" data-am="login" aria-selected="true">云端登录</button>
        <button type="button" class="tab-btn" role="tab" data-am="register" aria-selected="false">注册新账号</button>
      </div>
      <form id="syncAuthForm" class="tool-panel" style="margin-bottom:14px">
        <div class="form-row">
          <div class="field"><label for="saUser">用户名</label><input id="saUser" name="username" required minlength="2" maxlength="24" placeholder="2~24位"></div>
          <div class="field"><label for="saPass">密码</label><input id="saPass" name="password" type="password" required minlength="6" maxlength="64" placeholder="至少6位"></div>
        </div>
        <button type="submit" class="primary btn-sm" id="saSubmit">立即登录并云端同步</button>
      </form>`;

  box.innerHTML = `
    <div class="line" style="margin-bottom:8px">
      <h2 style="margin:0">学习记录同步与备份</h2>
      <button type="button" class="end link" id="syncCloseBtn" style="font-size:15px">关闭 ×</button>
    </div>
    <div class="sync-stats">
      <div class="sync-stat"><b>${state.mastery.length}/${totalSections}</b><small>已掌握考点</small></div>
      <div class="sync-stat"><b>${masteredQ}/${BANK.length}</b><small>已掌握题目</small></div>
      <div class="sync-stat"><b>${wrongCnt}</b><small>待重练错题</small></div>
    </div>
    ${authHtml}
    <div class="rule"></div>
    <h3 style="font-size:15px;margin-bottom:6px">离线同步码（跨设备免登录秒传）</h3>
    <p class="sub" style="margin:0 0 8px">点击“复制同步码”发给手机/平板，粘贴后点“智能合并导入”即可同步全部进度。</p>
    <textarea id="syncCodeInput" class="sync-code-box" placeholder="点击下方生成同步码，或在此粘贴来自其他设备的同步码…"></textarea>
    <div class="line" style="margin-top:10px;gap:8px">
      <button type="button" class="primary btn-sm" id="btnCopySync">复制同步码</button>
      <button type="button" class="btn btn-outline btn-sm" id="btnMergeSync">智能合并导入</button>
      <button type="button" class="btn btn-outline btn-sm" id="btnOverSync">覆盖导入</button>
      <button type="button" class="link btn-sm" id="btnExportJson">导出 JSON</button>
      <label class="link btn-sm" style="cursor:pointer">导入 JSON<input type="file" id="inpImportJson" accept=".json" hidden></label>
    </div>
    <div id="syncToast" class="sync-toast"></div>`;

  document.body.appendChild(box);
  box.addEventListener('close', () => box.remove());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.querySelector('#syncCloseBtn').onclick = () => box.close();

  const toast = (msg, ok = true) => {
    const el = box.querySelector('#syncToast');
    el.textContent = msg;
    el.className = 'sync-toast show ' + (ok ? 'ok' : 'err');
  };

  // 云端账号逻辑
  let authMode = 'login';
  box.querySelectorAll('[data-am]').forEach(t => t.onclick = () => {
    authMode = t.dataset.am;
    box.querySelectorAll('[data-am]').forEach(x => x.setAttribute('aria-selected', String(x.dataset.am === authMode)));
    box.querySelector('#saSubmit').textContent = authMode === 'login' ? '立即登录并云端同步' : '注册并开启云端同步';
  });

  box.querySelector('#syncAuthForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const u = String(fd.get('username') || '').trim();
    const p = String(fd.get('password') || '');
    const btn = box.querySelector('#saSubmit');
    btn.disabled = true;
    try {
      const res = authMode === 'login' ? await loginUser(u, p) : await registerUser(u, p);
      if (res.data) applyServerState(res.data);
      saveState();
      updateSyncIndicator();
      toast('✓ 登录成功，已合并并同步云端进度！');
      onRefresh();
      setTimeout(() => box.close(), 700);
    } catch (err) {
      toast(err.message || '账号操作失败', false);
    } finally { btn.disabled = false; }
  });

  box.querySelector('#syncLogoutBtn')?.addEventListener('click', async () => {
    await logoutUser();
    updateSyncIndicator();
    toast('已退出云端账号，当前进度仍保留在本地。');
    onRefresh();
    setTimeout(() => box.close(), 700);
  });

  // 同步码与 JSON
  const ta = box.querySelector('#syncCodeInput');
  box.querySelector('#btnCopySync').onclick = () => {
    const code = encodeSyncCode(state);
    ta.value = code;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(() => toast('✓ 已复制同步码到剪贴板！'), () => { ta.select(); toast('已生成同步码，请手动复制。'); });
    } else { ta.select(); toast('已生成同步码，请手动复制。'); }
  };

  const applyCode = (merge) => {
    try {
      const inc = decodeSyncCode(ta.value);
      const next = merge ? mergeStates(state, inc) : normalizeState(inc);
      Object.assign(state, next);
      saveState();
      toast(merge ? '✓ 已智能合并全部学习记录！' : '✓ 已覆盖导入学习记录！');
      onRefresh();
      setTimeout(() => box.close(), 800);
    } catch { toast('同步码格式无效，请确认已完整复制。', false); }
  };
  box.querySelector('#btnMergeSync').onclick = () => applyCode(true);
  box.querySelector('#btnOverSync').onclick = () => applyCode(false);

  box.querySelector('#btnExportJson').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `计组复习记录-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    toast('✓ 已导出 JSON 备份文件。');
  };

  box.querySelector('#inpImportJson').onchange = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fr = new FileReader();
    fr.onload = () => {
      try {
        Object.assign(state, mergeStates(state, normalizeState(JSON.parse(String(fr.result || '{}')))));
        saveState();
        toast('✓ 已从 JSON 备份智能合并记录！');
        onRefresh();
        setTimeout(() => box.close(), 800);
      } catch { toast('JSON 文件解析失败。', false); }
    };
    fr.readAsText(file);
  };

  box.showModal();
}
