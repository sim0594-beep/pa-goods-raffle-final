const { send, sb, requireAdmin, normalizeName } = require('./_lib');
module.exports = async (req, res) => {
  const bad = requireAdmin(req, res); if (bad) return;
  try {
    const [events, reviews, winners, settings] = await Promise.all([
      sb('events?select=*&order=created_at.desc'),
      sb('reviews?select=*,events(name)&order=created_at.desc'),
      sb('winners?select=*,events(name),reviews(name,program,review)&order=created_at.desc'),
      sb('app_settings?key=eq.total_prize&select=*').catch(()=>[])
    ]);
    const totalPrize = Number(settings?.[0]?.value || 100);
    const uniqueByEvent = {};
    for (const r of reviews || []) {
      const key = r.event_id;
      uniqueByEvent[key] ||= new Set();
      uniqueByEvent[key].add(normalizeName(r.name));
    }
    const byEvent = (events || []).map(e => ({
      id:e.id, name:e.name, start_date:e.start_date, end_date:e.end_date, is_active:e.is_active,
      reviews:(reviews||[]).filter(r=>r.event_id===e.id).length,
      participants: uniqueByEvent[e.id]?.size || 0,
      winners:(winners||[]).filter(w=>w.event_id===e.id).length
    }));
    const byProgram = {};
    for (const r of reviews || []) byProgram[r.program] = (byProgram[r.program] || 0) + 1;
    send(res, 200, { totalPrize, remaining: Math.max(0, totalPrize - (winners||[]).length), totalReviews:(reviews||[]).length, totalWinners:(winners||[]).length, byEvent, byProgram });
  } catch(e) { send(res, e.status || 500, { error:e.message }); }
};
