const { send, sb, readBody, normalizeName } = require('./_lib');
const PROGRAMS = ['커피박 컬러링 키링', '리사이클링 DIY 키링 만들기'];
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST만 가능합니다.' });
  try {
    const body = await readBody(req);
    const event_id = body.event_id;
    const name = normalizeName(body.name);
    const review = String(body.review || '').trim();
    const programs = Array.isArray(body.programs) ? body.programs.filter(p => PROGRAMS.includes(p)) : [];
    if (!event_id) return send(res, 400, { error: '운영 일정이 없습니다.' });
    if (!name) return send(res, 400, { error: '이름을 입력해 주세요.' });
    if (programs.length === 0) return send(res, 400, { error: '체험 프로그램을 선택해 주세요.' });
    if (!review || review.length < 2) return send(res, 400, { error: '후기를 입력해 주세요.' });
    const inserted = [];
    const duplicated = [];
    for (const program of programs) {
      try {
        const data = await sb('reviews', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ event_id, program, name, review })
        });
        inserted.push(data?.[0]);
      } catch (e) {
        if (String(e.message).includes('duplicate') || e.status === 409) duplicated.push(program);
        else throw e;
      }
    }
    if (inserted.length === 0) return send(res, 409, { error: '이미 해당 일정에 선택한 체험 후기를 등록하셨습니다.' });
    send(res, 200, { ok: true, inserted: inserted.length, duplicated });
  } catch (e) { send(res, e.status || 500, { error: e.message }); }
};
