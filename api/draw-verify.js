const { send, requireDraw } = require('./_lib');
module.exports = async (req, res) => {
  const bad = requireDraw(req, res); if (bad) return;
  send(res, 200, { ok: true });
};
