const { send, sb, requireDraw } = require('./_lib');
module.exports = async (req, res) => {
  const bad = requireDraw(req, res); if (bad) return;
  try {
    const rows = await sb('events?select=*&order=created_at.desc');
    send(res, 200, { events: rows || [] });
  } catch(e) { send(res, e.status || 500, { error:e.message }); }
};
