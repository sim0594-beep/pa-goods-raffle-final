const { send, sb, requireAdmin } = require('./_lib');
module.exports = async (req, res) => {
  const bad = requireAdmin(req, res); if (bad) return;
  try {
    const rows = await sb('winners?select=*,events(name,start_date,end_date),reviews(name,review,program,created_at)&order=created_at.desc');
    send(res, 200, { winners: rows || [] });
  } catch(e) { send(res, e.status || 500, { error:e.message }); }
};
