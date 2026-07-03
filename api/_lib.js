const URL = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function hasEnv() { return Boolean(URL && KEY); }

function adminPassword() { return process.env.MASTER_PASSWORD || process.env.ADMIN_PASSWORD || ''; }
function drawPassword() { return process.env.DRAW_PASSWORD || process.env.ADMIN_PASSWORD || ''; }

function getPassword(req) {
  return req.headers['x-password'] || req.headers['authorization']?.replace(/^Bearer\s+/i, '') || '';
}

function requireAdmin(req, res) {
  const expected = adminPassword();
  if (!expected) return send(res, 500, { error: 'MASTER_PASSWORD 또는 ADMIN_PASSWORD가 설정되지 않았습니다.' });
  if (getPassword(req) !== expected) return send(res, 401, { error: '비밀번호가 올바르지 않습니다.' });
  return null;
}

function requireDraw(req, res) {
  const expected = drawPassword();
  if (!expected) return send(res, 500, { error: 'DRAW_PASSWORD 또는 ADMIN_PASSWORD가 설정되지 않았습니다.' });
  if (getPassword(req) !== expected) return send(res, 401, { error: '비밀번호가 올바르지 않습니다.' });
  return null;
}

function send(res, status, data, headers={}) {
  res.statusCode = status;
  for (const [k,v] of Object.entries(headers)) res.setHeader(k, v);
  res.setHeader('Content-Type', headers['Content-Type'] || 'application/json; charset=utf-8');
  res.end(typeof data === 'string' ? data : JSON.stringify(data));
}

async function readBody(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

async function sb(path, options={}) {
  if (!hasEnv()) throw new Error('Supabase 환경변수(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 설정되지 않았습니다.');
  const resp = await fetch(`${URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const text = await resp.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!resp.ok) {
    const msg = data?.message || data?.error || text || `Supabase error ${resp.status}`;
    const e = new Error(msg);
    e.status = resp.status;
    e.data = data;
    throw e;
  }
  return data;
}

function enc(v) { return encodeURIComponent(v); }
function normalizeName(name) { return String(name || '').trim().replace(/\s+/g, ' '); }

module.exports = { send, readBody, sb, enc, requireAdmin, requireDraw, hasEnv, normalizeName };
