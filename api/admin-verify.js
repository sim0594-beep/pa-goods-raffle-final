const { send, requireAdmin } = require('./_lib');
module.exports = async (req, res) => {
  const bad = requireAdmin(req, res); if (bad) return;
  send(res, 200, { ok: true });
};
