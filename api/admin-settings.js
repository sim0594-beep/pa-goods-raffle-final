const { send, sb, readBody, requireAdmin } = require('./_lib');
module.exports = async (req, res) => {
  const bad = requireAdmin(req, res); if (bad) return;
  try {
    if (req.method === 'GET') {
      const rows = await sb('app_settings?key=eq.total_prize&select=*');
      return send(res, 200, { total_prize: Number(rows?.[0]?.value || 100) });
    }
    if (req.method === 'POST' || req.method === 'PATCH') {
      const b = await readBody(req);
      const total = Math.max(0, Number(b.total_prize || 0));
      const data = await sb('app_settings?on_conflict=key', { method:'POST', headers:{Prefer:'resolution=merge-duplicates,return=representation'}, body: JSON.stringify({ key:'total_prize', value:String(total), updated_at:new Date().toISOString() }) });
      return send(res, 200, { total_prize: Number(data?.[0]?.value || total) });
    }
    send(res, 405, { error:'지원하지 않는 메서드입니다.' });
  } catch(e) { send(res, e.status || 500, { error:e.message }); }
};
