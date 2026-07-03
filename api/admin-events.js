const { send, sb, readBody, enc, requireAdmin } = require('./_lib');
async function deactivateAll(){ await sb('events?is_active=eq.true', { method:'PATCH', headers:{Prefer:'return=minimal'}, body: JSON.stringify({ is_active:false }) }); }
module.exports = async (req, res) => {
  const bad = requireAdmin(req, res); if (bad) return;
  try {
    if (req.method === 'GET') {
      const rows = await sb('events?select=*&order=created_at.desc');
      return send(res, 200, { events: rows || [] });
    }
    if (req.method === 'POST') {
      const b = await readBody(req);
      const name = String(b.name || '').trim();
      if (!name) return send(res, 400, { error:'일정명을 입력해 주세요.' });
      const active = Boolean(b.is_active);
      if (active) await deactivateAll();
      const data = await sb('events', { method:'POST', headers:{Prefer:'return=representation'}, body: JSON.stringify({ name, start_date:b.start_date||null, end_date:b.end_date||null, is_active:active }) });
      return send(res, 200, { event: data?.[0] });
    }
    if (req.method === 'PATCH') {
      const b = await readBody(req);
      if (!b.id) return send(res, 400, { error:'id가 필요합니다.' });
      const update = {};
      if ('name' in b) update.name = String(b.name || '').trim();
      if ('start_date' in b) update.start_date = b.start_date || null;
      if ('end_date' in b) update.end_date = b.end_date || null;
      if ('is_active' in b) {
        if (b.is_active) await deactivateAll();
        update.is_active = Boolean(b.is_active);
      }
      const data = await sb(`events?id=eq.${enc(b.id)}`, { method:'PATCH', headers:{Prefer:'return=representation'}, body: JSON.stringify(update) });
      return send(res, 200, { event: data?.[0] });
    }
    if (req.method === 'DELETE') {
      const b = await readBody(req);
      if (!b.id) return send(res, 400, { error:'id가 필요합니다.' });
      await sb(`events?id=eq.${enc(b.id)}`, { method:'DELETE', headers:{Prefer:'return=minimal'} });
      return send(res, 200, { ok:true });
    }
    send(res, 405, { error:'지원하지 않는 메서드입니다.' });
  } catch(e) { send(res, e.status || 500, { error:e.message, detail:e.data }); }
};
