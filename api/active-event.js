const { send, sb } = require('./_lib');
module.exports = async (req, res) => {
  try {
    const rows = await sb('events?is_active=eq.true&select=*&limit=1');
    send(res, 200, { event: rows?.[0] || null });
  } catch (e) { send(res, e.status || 500, { error: e.message }); }
};
