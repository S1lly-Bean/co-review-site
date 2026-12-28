import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const PORT = Number(process.env.PORT || 3000);
const SESSION_TTL_MS = 30 * 24 * 3600 * 1000;

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {}
  return { users: {}, sessions: {} };
}

let db = loadDb();
function saveDb() {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE);
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}

function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

function getSessionUser(req) {
  const sid = parseCookies(req).co_sid;
  if (!sid || !db.sessions[sid]) return null;
  const sess = db.sessions[sid];
  if (Date.now() > sess.exp) { delete db.sessions[sid]; saveDb(); return null; }
  return db.users[sess.username] ? sess.username : null;
}

function setSessionCookie(req, res, username) {
  const sid = crypto.randomBytes(24).toString('hex');
  db.sessions[sid] = { username, exp: Date.now() + SESSION_TTL_MS };
  saveDb();
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `co_sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${secure}`);
}

function clearSessionCookie(req, res) {
  const sid = parseCookies(req).co_sid;
  if (sid && db.sessions[sid]) { delete db.sessions[sid]; saveDb(); }
  res.setHeader('Set-Cookie', 'co_sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
}

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

async function readJsonBody(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 200_000) throw new Error('Payload too large');
  }
  return raw ? JSON.parse(raw) : {};
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jpg':'image/jpeg', '.mp3':'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8'
};

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (urlPath === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true });
    }
    if (urlPath === '/api/me' && req.method === 'GET') {
      const username = getSessionUser(req);
      if (!username) return sendJson(res, 200, { authenticated: false });
      return sendJson(res, 200, { authenticated: true, user: { username }, data: db.users[username].data });
    }
    if (urlPath === '/api/register' && req.method === 'POST') {
      const { username, password } = await readJsonBody(req);
      const u = String(username || '').trim();
      const p = String(password || '');
      if (!/^[\u4e00-\u9fa5a-zA-Z0-9_-]{2,24}$/.test(u)) return sendJson(res, 400, { error: '用户名需为 2~24 位中英文、数字或下划线' });
      if (p.length < 6 || p.length > 64) return sendJson(res, 400, { error: '密码长度需在 6~64 位之间' });
      if (db.users[u]) return sendJson(res, 409, { error: '该用户名已被注册，请直接登录或更换用户名' });
      db.users[u] = {
        passwordHash: hashPassword(p),
        createdAt: Date.now(),
        data: { mastery: [], quizAnswers: {}, wrongIds: [], quizBestScore: null, updatedAt: Date.now() }
      };
      setSessionCookie(req, res, u);
      return sendJson(res, 201, { authenticated: true, user: { username: u }, data: db.users[u].data });
    }
    if (urlPath === '/api/login' && req.method === 'POST') {
      const { username, password } = await readJsonBody(req);
      const u = String(username || '').trim();
      const userRec = db.users[u];
      if (!userRec || !verifyPassword(String(password || ''), userRec.passwordHash)) {
        return sendJson(res, 401, { error: '用户名或密码错误' });
      }
      setSessionCookie(req, res, u);
      return sendJson(res, 200, { authenticated: true, user: { username: u }, data: userRec.data });
    }
    if (urlPath === '/api/logout' && req.method === 'POST') {
      clearSessionCookie(req, res);
      return sendJson(res, 200, { ok: true });
    }
    if (urlPath === '/api/progress' && req.method === 'PUT') {
      const username = getSessionUser(req);
      if (!username) return sendJson(res, 401, { error: '请先登录' });
      const body = await readJsonBody(req);
      const prev = db.users[username].data || {};
      const next = {
        mastery: Array.isArray(body.mastery) ? body.mastery.filter(x => typeof x === 'string').slice(0, 200) : (prev.mastery || []),
        quizAnswers: (body.quizAnswers && typeof body.quizAnswers === 'object') ? body.quizAnswers : (prev.quizAnswers || {}),
        wrongIds: Array.isArray(body.wrongIds) ? [...new Set(body.wrongIds.filter(x => typeof x === 'string'))].slice(0, 300) : (prev.wrongIds || []),
        quizBestScore: typeof body.quizBestScore === 'number' ? body.quizBestScore : (prev.quizBestScore ?? null),
        log: (body.log && typeof body.log === 'object') ? body.log : (prev.log || {}),
        stars: (body.stars && typeof body.stars === 'object') ? body.stars : (prev.stars || {}),
        notes: (body.notes && typeof body.notes === 'object') ? body.notes : (prev.notes || {}),
        doneChapters: (body.doneChapters && typeof body.doneChapters === 'object') ? body.doneChapters : (prev.doneChapters || {}),
        updatedAt: Date.now()
      };
      db.users[username].data = next;
      saveDb();
      return sendJson(res, 200, { ok: true, data: next });
    }

    // 静态文件回退（方便本地直接 node server/server.js 调试）
    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const filePath = path.resolve(ROOT_DIR, rel);
    const asset = path.relative(ROOT_DIR, filePath);
    if (asset !== 'index.html' && !/^(css|js|slides)\//.test(asset)) {
      res.writeHead(404); return res.end('Not found');
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const size = fs.statSync(filePath).size;
      const headers = { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream', 'Content-Length':size };
      if (filePath.endsWith('.mp3')) {
        headers['Accept-Ranges'] = 'bytes';
        const part = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
        if (part) {
          const start = Number(part[1]), end = Math.min(size-1, part[2] ? Number(part[2]) : size-1);
          if (start > end) { res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end(); }
          res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});
          return fs.createReadStream(filePath,{start,end}).pipe(res);
        }
      }
      res.writeHead(200, headers);
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(filePath).pipe(res);
    }
    res.writeHead(404); res.end('Not found');
  } catch (err) {
    sendJson(res, 400, { error: err.message || 'Bad Request' });
  }
});

server.listen(PORT, process.env.HOST || '127.0.0.1', () => console.log(`CO-Review API listening on :${PORT}`));
