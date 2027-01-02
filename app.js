{
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const link = u => /^https:\/\//.test(u || '') ? esc(u) : '#';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const press = (box, on) => [...box.children].forEach(b => b.setAttribute('aria-pressed', on(b)));
const chips = (box, arr, cb) => { box.innerHTML = arr.map((t, i) => `<button data-i="${i}">${t}</button>`).join(''); box.onclick = e => { const b = e.target.closest('button'); if (b) cb(+b.dataset.i); }; };
const get = async f => { const r = await fetch(f); if (!r.ok) throw r.status; return r.json(); };

// ---- 2026 시즌
const G = `1 서울이랜드 H 2 1|2 파주 A 1 0|3 전남 H 2 0|4 김해 A 3 0|5 용인 A 1 0|6 충북청주 H 0 0|7 김포 H 0 1|8 경남 A 1 0|9 부산 H 3 2|10 수원FC A 1 3|11 대구 H 0 0|13 천안 H 3 2|14 충남아산 A 1 2|15 화성 A 2 1|16 성남 H 1 0|17 안산 A 1 2|18 파주 H 0 0|19 부산 A 4 1|20 충북청주 A 2 2|21 김해 H 1 0|22 수원FC H 2 2|23 천안 A 1 0|24 김포 A 4 1|25 충남아산 H 2 0|26 서울이랜드 A 1 0|28 안산 H 4 1|29 화성 H 3 2|30 성남 A 2 0|31 대구 A 2 2|32 용인 H 2 0|33 경남 H 3 1|34 전남 A 2 2`.split('|').map(s => { const [r, t, h, f, a] = s.split(' '); return { r, t, h, f: +f, a: +a }; });
const NOTE = { 1: '개막전 24,071명, 당시 K리그2 최다 관중', 5: '개막 5연승', 22: '빅버드 수원 더비', 28: '루이스 해트트릭', 32: '승격 확정, 르본의 바이시클킥', 33: '우승 확정, 홈 최종전 19,291명' };
const win = G.filter(g => g.f > g.a).length, draw = G.filter(g => g.f === g.a).length, sum = k => G.reduce((n, g) => n + g[k], 0);
$('nums').innerHTML = [['승점', win * 3 + draw], ['승·무·패', `${win}·${draw}·${G.length - win - draw}`], ['득점', sum('f')], ['실점', sum('a')]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
const say = g => `${g.r}라운드 ${g.h === 'H' ? '홈' : '원정'}, 수원 ${g.f}-${g.a} ${g.t}${NOTE[g.r] ? '. ' + NOTE[g.r] : ''}`;
$('bars').innerHTML = G.map((g, i) => `<button data-i="${i}" aria-label="${say(g)}"><i style="height:${Math.max(3, g.f * 34)}px"></i><i style="height:${Math.max(3, g.a * 32)}px"></i></button>`).join('');
const pick = i => { $('pick').textContent = say(G[i]); press($('bars'), b => +b.dataset.i === i); };
$('bars').onclick = e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); };
pick(G.findIndex(g => g.r === '33'));
$('feats').innerHTML = [['17골', '루이스, K리그2 득점왕. 전반기 김포에서 10골, 수원에 와서 10경기 7골을 넣었고 골을 넣은 13경기에서 팀은 한 번도 지지 않았습니다.'], ['12번', '김준홍의 무실점 경기 수, 리그 최다. 27경기에서 25골만 내줬습니다.'], ['32회', '정호연의 기회 창출, 팀 내 1위. 공을 되찾은 235회도 팀 내 1위입니다.'], ['4명', 'K리그2 베스트11에 루이스, 정호연, 고종현, 김준홍이 뽑혔습니다. 고종현은 영플레이어상까지 받았습니다.'], ['89표', '감독상 투표에서 이정효 감독이 받은 미디어 표. 광주에 이어 두 번째 K리그2 감독상입니다.']].map(([a, b]) => `<div><span class="big">${a}</span><p>${b}</p></div>`).join('');

// ---- 소식, 선수단
const day = d => { const [, m, x] = d.split('-').map(Number); return `${m}월 ${x}일`; };
const GR = ['공식', '보도', '루머'];
const showNews = d => {
  $('upd').textContent = `${day(d.updated)} 기준`;
  const items = [...d.items].sort((a, b) => b.date.localeCompare(a.date));
  const item = x => `<a href="${link(x.url)}"><span><em class="g${GR.indexOf(x.grade)}">${esc(x.grade)}</em>${x.approx ? '12월' : day(x.date)}</span><b>${esc(x.name)}</b><strong>${esc(x.head)}</strong><p>${esc(x.body)}</p><small>${esc(x.src)}</small></a>`;
  $('hn').innerHTML = items.slice(0, 3).map(item).join('');
  const paint = k => { $('nl').innerHTML = items.filter(x => !k || x.grade === GR[k - 1]).map(item).join(''); press($('ng'), b => +b.dataset.i === k); $('nl').classList.toggle('few', $('nl').children.length > 8); };
  $('nm').onclick = () => { $('nl').classList.remove('few'); $('nl').children[8].focus({ preventScroll: true }); };
  chips($('ng'), ['전체 ' + items.length, ...GR.map(g => `${g} ${items.filter(x => x.grade === g).length}`)], paint); paint(0);
};
const P = { GK: '골키퍼', DF: '수비수', MF: '미드필더', FW: '공격수' }, PK = Object.keys(P);
const age = b => { const n = new Date(), [y, m, d] = b.split('.').map(Number); return n.getFullYear() - y - (n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < d)); };
const showSquad = (S, tags) => {
  const card = x => `<div class="pc ${esc(x.p)}${x.mt ? ' mt' : ''}"><div><button class="f" aria-label="${esc(x.k)} 카드 뒤집기"><div class="big"${x.n ? '' : ' style="zoom:.52;margin:.12em"'}>${x.n ? +x.n : 'NEW'}</div>${tags[x.k] ? `<mark>${esc(tags[x.k])}</mark>` : ''}${x.mt ? '<em>매탄고</em>' : ''}<span><b>${esc(x.k)}</b><small>${P[x.p]}${x.c ? ', ' + esc(x.c) : ''}</small><small>만 ${age(x.b)}세, ${+x.h}cm</small></span></button>
  <div class="r" inert><b>${esc(x.k)}</b><dl class="m"><dt>생일</dt><dd>${esc(x.b)}</dd><dt>키·몸무게</dt><dd>${+x.h}cm, ${+x.w}kg</dd>${x.f ? `<dt>주발</dt><dd>${esc(x.f)}</dd>` : ''}${x.o ? `<dt>전 소속</dt><dd>${esc(x.o)}</dd>` : ''}</dl>${x.s ? `<p>${esc(x.s)}</p>` : ''}${x.r ? `<p><strong>2026</strong> ${esc(x.r)}</p>` : ''}${!x.s && !x.r ? '<p>아직 정리된 기록이 없습니다.</p>' : ''}<div class="lk"><p>${x.ig ? `<a href="https://www.instagram.com/${encodeURIComponent(x.ig)}/" title="@${esc(x.ig)}">인스타그램</a>` : ''}${x.blog ? `<a href="${link(x.blog)}">블로그</a>` : ''}${x.nw ? `<a href="https://namu.wiki/w/${encodeURIComponent(x.nw)}">나무위키</a>` : ''}</p><button>앞면 보기</button></div></div></div></div>`;
  let pk = 0, so = 0;
  const SO = [['번호순', (a, b) => 0], ['어린 순', (a, b) => b.b.localeCompare(a.b)], ['나이 많은 순', (a, b) => a.b.localeCompare(b.b)], ['키 큰 순', (a, b) => b.h - a.h]];
  const draw = () => { $('cards').innerHTML = S.filter(x => !pk || (pk === 1 ? x.mt : x.p === PK[pk - 2])).sort(SO[so][1]).map(card).join(''); press($('sf'), b => +b.dataset.i === pk); press($('so'), b => +b.dataset.i === so); };
  const paint = k => { pk = k; draw(); };
  chips($('so'), SO.map(x => x[0]), k => { so = k; draw(); });
  const avg = f => (S.reduce((n, x) => n + f(x), 0) / S.length).toFixed(1), top = f => [...S].sort(f)[0], old = top(SO[2][1]), kid = top(SO[1][1]), hi = Math.max(...S.map(x => x.h));
  $('sum').innerHTML = [['평균 나이', avg(x => age(x.b)) + '세'], ['평균 키', avg(x => x.h) + 'cm'], ['맏형', `${old.k}, ${age(old.b)}세`], ['막내', `${kid.k}, ${age(kid.b)}세`], ['최장신', `${S.filter(x => x.h === hi).map(x => x.k).join(', ')}, ${hi}cm`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  chips($('sf'), ['전체 ' + S.length, `매탄고 출신 ${S.filter(x => x.mt).length}`, ...PK.map(p => `${P[p]} ${S.filter(x => x.p === p).length}`)], paint); paint(0);
  $('cards').onclick = e => { const b = e.target.closest('button'); if (!b) return; const c = b.closest('.pc'), on = c.classList.toggle('on'), f = c.querySelector('.f'), r = c.querySelector('.r'); f.inert = on; r.inert = !on; (on ? r.querySelector('button') : f).focus({ preventScroll: true }); if (matchMedia('(max-width:760px)').matches) c.scrollIntoView({ block: 'nearest' }); };
  if (!calm && matchMedia('(hover:hover)').matches) {
    $('cards').onpointermove = e => { const c = e.target.closest('.pc'); if (!c) return; const q = c.getBoundingClientRect(); c.style.setProperty('--ty', ((e.clientX - q.left) / q.width - .5) * 26 + 'deg'); c.style.setProperty('--tx', (.5 - (e.clientY - q.top) / q.height) * 20 + 'deg'); };
    $('cards').onpointerout = e => { const c = e.target.closest('.pc'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--tx'); c.style.removeProperty('--ty'); } };
  }
  $('igs').innerHTML = S.filter(x => x.ig).map(x => `<a href="https://www.instagram.com/${encodeURIComponent(x.ig)}/">${esc(x.k)}</a>`).join('');
};
Promise.all([get('data/news.json'), get('data/squad.json')]).then(([n, s]) => { showNews(n); showSquad(s, n.tags || {}); }).catch(() => { $('nl').textContent = $('cards').textContent = '자료를 불러오지 못했습니다. 페이지를 새로고침해 주세요.'; });

// ---- 역사
const C = [['K리그1', 'k', '1998 1999 2004 2008'], ['K리그2', 'k', '2026'], ['코리아컵(FA컵)', '', '2002 2009 2010 2016 2019'], ['리그컵', '', '1999 1999 2000 2001 2005 2008'], ['슈퍼컵', '', '1999 2000 2005'], ['아시아 클럽 선수권', 'a', '2001 2002'], ['아시안 슈퍼컵', 'a', '2001 2002'], ['A3 챔피언스컵', 'a', '2005'], ['팬퍼시픽 챔피언십', 'a', '2009']];
const all = C.flatMap(([n, c, y]) => y.split(' ').map(v => ({ n, c, y: +v }))).sort((a, b) => a.y - b.y), R = 148 * 1.09 * all.length / 6.2832;
const cup = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M13 5h22v3h8c0 9-4 14-10 15-2 4-4 6-6 6v7h7v7H14v-7h7v-7c-2 0-4-2-6-6C9 22 5 17 5 8h8zm0 6H9c0 4 2 7 5 8zm22 0c0 3 0 6-1 8 3-1 5-4 5-8z"/></svg>';
$('ring').innerHTML = all.map((t, i) => `<div class="${t.c}" style="transform:rotateY(${i * 360 / all.length}deg) translateZ(${R}px)">${cup}<p style="margin:0"><b class="big" style="display:block">${t.y}</b><span>${t.n}</span></p></div>`).join('');
{ let a = -(all.length - 1) * 360 / all.length, d = null, v = 0, on = false, last = 0;
  const box = $('ringbox'), set = () => { $('ring').style.transform = `translateZ(${-R}px) rotateY(${a}deg)`; }; set();
  box.onpointerdown = e => { d = e.clientX; box.setPointerCapture(e.pointerId); v = 0; };
  box.onpointermove = e => { if (d === null) return; v = (e.clientX - d) * .12; a += v; d = e.clientX; set(); };
  box.onpointerup = box.onpointercancel = () => { d = null; };
  const f = ts => { if (!on) return; const dt = Math.min(50, ts - last); last = ts; if (d === null) { v *= .95; a += v + dt * .0045; set(); } requestAnimationFrame(f); };
  const ringIO = new IntersectionObserver(e => { const s = e[0].isIntersecting && !calm; if (s && !on) { on = true; last = performance.now(); requestAnimationFrame(f); } else if (!s) on = false; }); ringIO.observe(box); }
$('tot').innerHTML = C.map(([n, , y]) => `<div><span class="big">${y.split(' ').length}</span>${n}</div>`).join('');
const rows = (id, a) => { $(id).innerHTML = a.map(([n, v]) => `<div>${n}<i style="width:${v / a[0][1] * 100}%">${v}</i></div>`).join(''); };
rows('ap', [['염기훈', 416], ['이운재', 390], ['곽희주', 369], ['김진우', 357], ['이병근', 351]]); rows('gl', [['염기훈', 71], ['산토스', 62], ['서정원', 57], ['산드로', 57], ['박건하', 54]]);
$('mgr').innerHTML = '김호 1995~2003|차범근 2003~2010|윤성효 2010~2012|서정원 2012~2018|이임생 2018~2020|박건하 2020~2022|이병근 2022~2023|김병수 2023|염기훈 2024|변성환 2024~2025|이정효 2025.12~'.split('|').map(s => { const [a, b] = s.split(' '); return `<li><b>${a}</b><span>${b}</span></li>`; }).join('');

// ---- 채널
$('ch').innerHTML = [['블루윙즈TV', '구단 공식 유튜브', 'https://www.youtube.com/@suwonsamsungfc'], ['구단 공식 X', '@bluewingsfc', 'https://x.com/bluewingsfc'], ['구단 SNS 모음', '공식 홈페이지의 채널 안내', 'https://www.bluewings.kr/media/social'], ['트리컬러', '경기장 직캠을 올리는 수원 팬 유튜브', 'https://www.youtube.com/@tricolor_tv'], ['새벽의 축구 전문가', '이적 이야기가 자주 나오는 축구 유튜브', 'https://www.youtube.com/channel/UCdh5nloZ9eo5YpZ2DRWwIew/videos'], ['빅버드 게임이론', '유튜브 채널', 'https://www.youtube.com/channel/UCnkNwA7_RbVaEAzgIRjfHvA'], ['청백적', '수원 팬 커뮤니티 자유게시판', 'https://bluewings1995.com/free'], ['수블미', '수원 팬 커뮤니티', 'https://bluewings.me/board'], ['추꾸 국내축구', 'K리그 게시판', 'https://www.chuggu.net/football_k'], ['에펨코리아 국내축구', 'K리그 게시판', 'https://www.fmkorea.com/football_korean'], ['디시 블루윙즈 갤러리', '수원 삼성 갤러리', 'https://gall.dcinside.com/board/lists/?id=bluewings'], ['K리그 구단 페이지', '일정과 기록', 'https://www.kleague.com/club/club.do?teamId=K02']].map(([a, b, u]) => `<a href="${u}"><b>${a}</b>${b}</a>`).join('');
$('srcs').innerHTML = [['시상식, 경기일보', 'https://www.kyeonggi.com/article/20261207580445'], ['득점왕 루이스, 스포츠월드', 'https://www.sportsworldi.com/newsView/20261207506206?OutUrl=google'], ['베스트11 기록, 풋볼리스트', 'http://www.footballist.co.kr/news/articleView.html?idxno=217684'], ['수원 전술 변화, 포포투', 'https://www.fourfourtwo.co.kr/news/articleView.html?idxno=102565'], ['전반기 분석, 오마이뉴스', 'https://m.ohmynews.com/NWS_Web/Mobile/amp.aspx?CNTN_CD=A0003239463'], ['승격 확정 경기, MK스포츠', 'https://www.mksports.co.kr/news/sports/12201711'], ['참고 팀 인터뷰, 풋볼리스트', 'https://www.footballist.co.kr/news/articleView.html?idxno=181524'], ['2023년 인터뷰 정리, 에펨코리아', 'https://www.fmkorea.com/best/5698101367'], ['이정효 전술 분석, 에펨코리아', 'https://www.fmkorea.com/best/9290731874'], ['아스널 경기 관전, 한국아이닷컴', 'https://www.hankooki.com/news/articleView.html?idxno=351219'], ['완성도 52%, 스포츠경향', 'https://sports.khan.co.kr/article/202611251726003/'], ['아스널 풀백 분석, footballpress', 'https://www.footballpress.net/2026/10/arsenals-inverted-full-back-evolution.html'], ['수원 더비 선발과 골 장면, 오마이스타', 'https://star.ohmynews.com/NWS_Web/OhmyStar/at_pg.aspx?CNTN_CD=A0003259509'], ['수원 더비 대형, 경인일보', 'https://www.kyeongin.com/article/1769081'], ['수원 더비 경기 기록, 포포투', 'https://www.fourfourtwo.co.kr/news/articleView.html?idxno=96411'], ['전방 압박과 자리 바꾸기, 스포츠경향', 'https://sports.khan.co.kr/article/202603241525013'], ['시즌 대형 변화, OSEN', 'https://osen.co.kr/article/G1112914971'], ['후반 실점 기록, OSEN', 'https://osen.co.kr/article/G1112914757'], ['겨울 영입 7명, 스타뉴스', 'https://www.starnewskorea.com/sports/2026/01/07/2026010714522484987'], ['아스널 맨유전 전술, 골닷컴', 'https://www.goal.com/en-us/news/arsenal-manchester-united-the-tactics-board-mikel-arteta-mauricio-pochettino-bruno-fernandes-/blt3d113c94433e3097'], ['아스널 맨유전 선발, MySportsTab', 'https://mysportstab.com/football/premier-league/arsenal-v-manchester-united-match-report-2026-12-20/'], ['아스널 코너킥, ArsenalNews', 'https://arsenalnews.co.uk/2026/09/22/set-piece-fc-how-arsenal-turned-corners-into-a-title/'], ['아스널 풀백과 수비 기록, soccerath', 'https://soccerath.com/analysis/how-arsenal-s-inverted-full-back-turned-defence-into-a-title-winning-platform/'], ['브라이튼 팰리스전, TFA', 'https://tacticalfootballanalysis.com/brighton-crystal-palace-premier-league-2026-2027-tactics-tactical-analysis/'], ['데 제르비 토트넘 부임, 구단 발표', 'https://www.tottenhamhotspur.com/news/2026/march/roberto-de-zerbi-joins-as-men-s-head-coach'], ['아스널 첼시전, TFA', 'https://tacticalfootballanalysis.com/arsenal-chelsea-premier-league-2026-2027-tactical-analysis-tactics/'], ['아스널 시즌 전망, Socios', 'https://www.socios.com/arsenal-2026-27-season/'], ['데 제르비 빌드업, Read the Shape', 'https://readtheshape.com/de-zerbi-baiting-press-structure/'], ['휘르첼러 분석, The Football Analyst', 'https://the-footballanalyst.com/fabian-hurzeler-brighton-tactical-analysis/'], ['우승과 통산 기록, 나무위키', 'https://namu.wiki/w/%EC%88%98%EC%9B%90%20%EC%82%BC%EC%84%B1%20%EB%B8%94%EB%A3%A8%EC%9C%99%EC%A6%88'], ['2027 선수단, 나무위키', 'https://namu.wiki/w/%EC%88%98%EC%9B%90%20%EC%82%BC%EC%84%B1%20%EB%B8%94%EB%A3%A8%EC%9C%99%EC%A6%88/2027%EB%85%84'], ['역대 감독과 더비, 위키백과', 'https://en.wikipedia.org/wiki/Suwon_Samsung_Bluewings'], ['경기장 구조, 위키', 'https://wiki.onul.works/w/%EC%88%98%EC%9B%90%EC%9B%94%EB%93%9C%EC%BB%B5%EA%B2%BD%EA%B8%B0%EC%9E%A5'], ['경기장 건축, 경향신문', 'https://www.khan.co.kr/article/200105081840571'], ['월드컵 경기, 위키백과', 'https://en.wikipedia.org/wiki/Suwon_World_Cup_Stadium'], ['개막전 관중, 스포티비뉴스', 'https://www.spotvnews.co.kr/news/articleView.html?idxno=801058']].map(([a, u]) => `<a href="${u}">${a}</a>`).join(', ') + '. 경기별 점수는 나무위키 2026 경기 기록을 따랐습니다.';

// ---- 메뉴: 주소의 #이름에 맞는 칸만 보여 준다. 칸이 여럿인 메뉴는 아래에 작은 메뉴가 붙는다
{ const all = [...document.querySelectorAll('[data-p]')].filter(e => !e.closest('#nav')), nav = $('nav'), sub = $('sub');
  const open = () => {
    const at = all.find(e => e.id && '#' + e.id === location.hash) || $('home'), p = at.dataset.p, tabs = all.filter(e => e.dataset.p === p && e.dataset.s);
    all.forEach(e => { e.hidden = p === 'home' ? e.dataset.p !== p : e !== at; });
    nav.querySelectorAll('a').forEach(x => x.dataset.p === p ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
    sub.hidden = tabs.length < 2;
    sub.innerHTML = tabs.map(e => `<a href="#${e.id}"${e === at ? ' aria-current="page"' : ''}>${esc(e.dataset.s)}</a>`).join('');
    scrollTo({ top: 0, behavior: 'instant' });
    dispatchEvent(new CustomEvent('page', { detail: at.id }));
  };
  addEventListener('hashchange', open); open(); }

// ---- 맨 위로: 화면 하나만큼 내려가면 나타난다
{ const up = $('up'), f = () => { const on = scrollY > innerHeight; up.classList.toggle('on', on); up.inert = !on; };
  addEventListener('scroll', f, { passive: true }); f(); up.onclick = () => scrollTo({ top: 0 }); }
}
