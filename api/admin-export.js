const { send, sb, requireAdmin } = require('./_lib');
function csvEscape(v){ const s=String(v ?? ''); return /[",\n]/.test(s) ? '"'+s.replace(/"/g,'""')+'"' : s; }
function toCSV(headers, rows){ return [headers.join(','), ...rows.map(r=>headers.map(h=>csvEscape(r[h])).join(','))].join('\n'); }
module.exports = async (req, res) => {
  const bad = requireAdmin(req, res); if (bad) return;
  try {
    const url = new URL(req.url, 'http://x'); const kind = url.searchParams.get('kind') || 'reviews';
    if (kind === 'winners') {
      const rows = await sb('winners?select=*,events(name),reviews(name,program,review,created_at)&order=created_at.desc');
      const flat = (rows||[]).map(w=>({순번:w.draw_order,일정명:w.events?.name,이름:w.reviews?.name,프로그램:w.reviews?.program,후기:w.reviews?.review,당첨일시:w.created_at}));
      return send(res, 200, toCSV(['순번','일정명','이름','프로그램','후기','당첨일시'], flat), {'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="winners.csv"'});
    }
    const rows = await sb('reviews?select=*,events(name)&order=created_at.desc');
    const flat = (rows||[]).map(r=>({일정명:r.events?.name,이름:r.name,프로그램:r.program,후기:r.review,등록일시:r.created_at}));
    send(res, 200, toCSV(['일정명','이름','프로그램','후기','등록일시'], flat), {'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="reviews.csv"'});
  } catch(e) { send(res, e.status || 500, { error:e.message }); }
};
