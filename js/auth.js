// 用户认证与云端学习数据同步 API 封装
export const authState = {
  user: null,
  syncStatus: 'local'
};

async function api(url, opts = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `请求失败 (${res.status})`);
  return data;
}

export async function fetchSession() {
  try {
    const res = await api('/api/me');
    if (res.authenticated && res.user) {
      authState.user = res.user;
      authState.syncStatus = 'synced';
      return res;
    }
  } catch {}
  authState.user = null;
  authState.syncStatus = 'local';
  return { authenticated: false };
}

export async function loginUser(username, password) {
  const res = await api('/api/login', { method: 'POST', body: JSON.stringify({ username, password }) });
  authState.user = res.user;
  authState.syncStatus = 'synced';
  return res;
}

export async function registerUser(username, password) {
  const res = await api('/api/register', { method: 'POST', body: JSON.stringify({ username, password }) });
  authState.user = res.user;
  authState.syncStatus = 'synced';
  return res;
}

export async function logoutUser() {
  try { await api('/api/logout', { method: 'POST' }); } catch {}
  authState.user = null;
  authState.syncStatus = 'local';
}

export async function syncProgressToServer(payload) {
  if (!authState.user) return;
  try {
    await api('/api/progress', { method: 'PUT', body: JSON.stringify(payload) });
    authState.syncStatus = 'synced';
  } catch {
    authState.syncStatus = 'error';
  }
}
