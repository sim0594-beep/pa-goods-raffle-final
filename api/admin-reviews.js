const { send, sb, requireAdmin } = require('./_lib');
module.exports = async (req, res) => {
  const bad = requireAdmin(req, res); if (bad) return;
  try {
    const rows = await sb('reviews?select=*,events(name,start_date,end_date)&order=created_at.desc');
    send(res, 200, { reviews: rows || [] });
  } catch(e) { send(res, e.status || 500, { error:e.message }); }
};
