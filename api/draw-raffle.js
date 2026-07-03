const { send, sb, readBody, requireDraw, enc, normalizeName } = require('./_lib');
function shuffle(arr){ const a=[...arr]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
module.exports = async (req, res) => {
  const bad = requireDraw(req, res); if (bad) return;
  try {
    const body = req.method === 'POST' ? await readBody(req) : {};
    const eventId = body.event_id || new URL(req.url, 'http://x').searchParams.get('event_id');
    if (!eventId) return send(res, 400, { error:'일정을 선택해 주세요.' });
    const [reviews, existing] = await Promise.all([
      sb(`reviews?event_id=eq.${enc(eventId)}&select=*&order=created_at.asc`),
      sb(`winners?event_id=eq.${enc(eventId)}&select=*,reviews(name,program,review,created_at)&order=draw_order.asc`)
    ]);
    const unique = new Map();
    for (const r of reviews || []) {
      const n = normalizeName(r.name);
      if (n && !unique.has(n)) unique.set(n, r);
    }
    if (req.method === 'GET') return send(res, 200, { reviewCount:(reviews||[]).length, targetCount:unique.size, winnerCount:(existing||[]).length, winners:existing||[] });
    if (existing && existing.length) return send(res, 200, { alreadyDrawn:true, winners:existing, reviewCount:(reviews||[]).length, targetCount:unique.size });
    const candidates = Array.from(unique.values());
    const selected = candidates.length <= 3 ? candidates : shuffle(candidates).slice(0,3);
    const inserted = [];
    for (let i=0;i<selected.length;i++) {
      const r = selected[i];
      const data = await sb('winners', { method:'POST', headers:{Prefer:'return=representation'}, body: JSON.stringify({ event_id:eventId, program:r.program, review_id:r.id, draw_order:i+1 }) });
      inserted.push({ ...data?.[0], reviews: r });
    }
    send(res, 200, { alreadyDrawn:false, reviewCount:(reviews||[]).length, targetCount:unique.size, winners:inserted });
  } catch(e) { send(res, e.status || 500, { error:e.message, detail:e.data }); }
};
