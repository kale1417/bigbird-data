// 앱에서만 쓰는 부분: 실시간 뉴스와, 앱을 내렸을 때 BGM 멈추기
{
const box = document.createElement('div');
box.className = 'live';
box.innerHTML = '<div class="top"><h3>실시간 뉴스</h3><button id="liveb">새로고침</button></div><p class="note" id="lives" aria-live="polite"></p><div class="livel" id="livel"></div>';
document.querySelector('#news .top').before(box);
const list = document.getElementById('livel'), state = document.getElementById('lives'), btn = document.getElementById('liveb');
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 60 ? `${m}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : `${Math.floor(m / 1440)}일 전`; };
let last = 0;
const load = async () => {
  btn.disabled = true; state.textContent = '뉴스를 불러오는 중입니다.';
  try {
    const r = await fetch('live/news.xml'); if (!r.ok) throw r.status;
    const x = new DOMParser().parseFromString(await r.text(), 'text/xml'), seen = new Set();
    if (x.querySelector('parsererror')) throw 'xml';
    const get = (i, k) => i.getElementsByTagName(k)[0]?.textContent.trim() || '';
    const items = [...x.getElementsByTagName('item')].map(i => { const src = get(i, 'source'); let t = get(i, 'title'); if (src && t.endsWith(' - ' + src)) t = t.slice(0, -src.length - 3); return { t, src, u: get(i, 'link'), d: Date.parse(get(i, 'pubDate')) }; })
      .filter(i => i.t && i.d && /^https:\/\//.test(i.u) && !seen.has(i.t) && seen.add(i.t)).sort((a, b) => b.d - a.d).slice(0, 8);
    list.replaceChildren(...items.map(i => { const a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('small'); a.href = i.u; b.textContent = i.t; s.textContent = [i.src, ago(i.d)].filter(Boolean).join(', '); a.append(b, s); return a; }));
    const saved = +r.headers.get('X-Saved-At');
    state.textContent = saved ? `인터넷에 연결되지 않아 ${ago(saved)}에 받은 뉴스를 보여 드립니다.` : items.length ? '최근 7일 기사, 구글 뉴스 검색 결과입니다.' : '최근 7일 동안 나온 기사가 없습니다.';
    last = Date.now();
  } catch { state.textContent = '뉴스를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침을 눌러 주세요.'; }
  btn.disabled = false;
};
btn.onclick = load; load();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (window.__bgm?.().on) document.getElementById('bgmt').click(); }
  else if (Date.now() - last > 15 * 60000) load();
});
}
