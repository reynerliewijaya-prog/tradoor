const tanggal = v => {
  const d = new Date(v.replace(' ', 'T') + 'Z');
  const t = isNaN(d) ? new Date(v) : d;
  return isNaN(t) ? '' : t.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
};

export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname !== '/berita-us') return env.ASSETS.fetch(req);
    const r = await fetch('https://www.investing.com/rss/news_14.rss', {
      headers: { 'User-Agent': 'Mozilla/5.0' }, cf: { cacheTtl: 600, cacheEverything: true }
    });
    if (!r.ok) return new Response('[]', { status: 502 });
    const tag = (s, t) => (s.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)) || [])[1]
      ?.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&#039;|&apos;/g, "'").trim() || '';
    const list = (await r.text()).split('<item>').slice(1)
      .map(s => ({ judul: tag(s, 'title'), link: tag(s, 'link'), tanggal: tanggal(tag(s, 'pubDate')) }))
      .filter(x => /U\.S\.|\bUS\b|\bFed\b|Federal Reserve|FOMC|Treasury|Wall Street/.test(x.judul))
      .slice(0, 6);
    return Response.json(list);
  }
};
