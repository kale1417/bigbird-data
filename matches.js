// 2027 시즌 라운드별 결과, 포메이션, 평점, 전술 현황은 data/matches.json에서, 원정 가이드는 data/away.json에서 읽는다.
(async () => {
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const link = u => /^https:\/\//.test(u || '') ? esc(u) : '#';
let D;
try { const r = await fetch('data/matches.json'); if (!r.ok) throw r.status; D = await r.json(); }
catch { $('mbar').hidden = true; $('mview').textContent = '경기 자료를 불러오지 못했습니다. 페이지를 새로고침해 주세요.'; return; }
const done = m => Number.isInteger(m?.f) && Number.isInteger(m?.a);
const by = new Map(D.matches.map(m => [m.r, m])), played = D.matches.filter(done).sort((a, b) => a.r - b.r), last = played.at(-1);
const next = D.matches.filter(m => !done(m)).sort((a, b) => (a.date || '9').localeCompare(b.date || '9'))[0];
const day = d => { if (!d) return ''; const [y, m, x] = d.split('-').map(Number); return `${m}월 ${x}일 ${'일월화수목금토'[new Date(y, m - 1, x).getDay()]}요일`; };
const res = m => m.f > m.a ? '승' : m.f < m.a ? '패' : '무';
const sides = m => { const us = ['수원 삼성', m.f], op = [m.opp, m.a]; return m.home ? [us, op] : [op, us]; };
const score = m => { const [h, a] = sides(m); return `${h[0]} ${h[1]}-${a[1]} ${a[0]}`; };

// 평점: 7점 이상은 파랑, 6점 미만은 빨강
const rate = m => { const l = (m?.ratings?.list || []).filter(x => Number.isFinite(x[1])); return l.length ? { ...m.ratings, list: [...l].sort((a, b) => b[1] - a[1]) } : null; };
const tone = v => v >= 7 ? 'hi' : v < 6 ? 'lo' : 'mid';
const badge = v => `<em class="rt ${tone(v)}">${v.toFixed(1)}</em>`;

const tag = s => `<em class="tg ${{ 공식: 'ok', 보도: 'rp', 루머: 'rm' }[s] || 'go'}">${esc(s)}</em>`;

// 포메이션 숫자와 명단 순서(골키퍼, 뒤에서 앞으로, 줄마다 왼쪽부터)로 자리를 정한다
const pitch = m => {
  const rows = String(m?.formation || '').split('-').map(Number), L = m?.lineup || [];
  if (L.length !== 11 || rows.some(n => !(n > 0)) || rows.reduce((a, b) => a + b, 0) !== 10) return '<div class="fpitch"><p>선발 명단과 포메이션은<br>경기 뒤에 표시됩니다.</p></div>';
  const at = [[50, 92]]; rows.forEach((n, i) => { for (let k = 0; k < n; k++) at.push([(k + .5) / n * 100, 74 - i * 62 / Math.max(1, rows.length - 1)]); });
  const pt = new Map(rate(m)?.list);
  return `<div class="fpitch"><ol>${L.map(([n, k, s], i) => `<li style="left:${at[i][0]}%;top:${at[i][1]}%"${i ? '' : ' class="gk"'}><i${n === 'N' ? ' class="nn"' : ''}>${n === 'N' ? 'NEW' : esc(n)}</i>${s ? tag(s) : ''}${pt.has(k) ? badge(pt.get(k)) : ''}<b>${esc(k)}</b></li>`).join('')}</ol></div>`;
};
const ev = m => (m.events || []).map(e => `<li class="${e.us ? 'us' : 'op'}"><time>${esc(e.m)}분</time><span><b>${{ goal: '골', sub: '교체', red: '퇴장', pk: '페널티킥' }[e.t] || '기록'}</b> ${esc(e.who)}${e.x ? `<small>${esc(e.x)}</small>` : ''}${e.us ? '' : `<small>${esc(m.opp)}</small>`}</span></li>`).join('');
const ratings = m => { const t = rate(m); if (!t) return '';
  const top = t.mom || t.list[0][0], [n, u] = t.src || [];
  return `<h3>선수 평점</h3><ol class="rl">${t.list.map(([k, v]) => `<li${k === top ? ' class="mom"' : ''}><b>${esc(k)}</b>${k === top ? '<small>최고 평점</small>' : ''}${badge(v)}</li>`).join('')}</ol>${n ? `<p class="note">평점: <a href="${link(u)}">${esc(n)}</a></p>` : ''}`; };
const stats = m => (m.stats || []).map(([k, a, b]) => `<tr><td>${esc(a)}</td><th scope="row">${esc(k)}</th><td>${esc(b)}</td></tr>`).join('');

// 하이라이트: 확인한 영상 주소가 있으면 바로 열고, 없으면 유튜브에서 그 경기를 찾는 주소를 만든다
const clip = (u, h, a, r, old) => {
  const yes = /^https:\/\/(www\.youtube\.com|youtu\.be)\//.test(u || ''), s = n => String(n).replace('수원 삼성', '수원').replace(/^FC\s*/, '').replace(/(FC|시티| 드래곤즈| 그리너스| 아이파크| 프런티어)$/, (x, _, i, w) => w === '수원FC' ? x : '').trim();
  const url = yes ? u : `https://www.youtube.com/results?search_query=${encodeURIComponent(`하이라이트 하나은행 ${old ? 'K리그2 2026' : `K리그1 ${D.season}`} ${r}R ${s(h)} vs ${s(a)}`)}`;
  return `<a class="hl${yes ? '' : ' q'}" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(h)} 대 ${esc(a)} ${yes ? '하이라이트 보기' : '하이라이트를 유튜브에서 찾기'}">${yes ? '하이라이트' : '영상 찾기'}</a>`; };

// K리그1 전체: 다른 팀 결과는 league.results에서, 수원 경기는 matches에서 가져와 순위를 직접 계산한다
const G = D.league || { teams: [], results: {} }, US = '수원 삼성';
const team = n => { const s = String(n).replace(/^FC\s*/, ''); return G.teams.find(t => s === t || s.startsWith(t)) || n; };
const ours = m => { const o = team(m.opp), s = [m.f, m.a]; return m.home ? [US, ...s, o, m.date, m.time, m.hl] : [o, s[1], s[0], US, m.date, m.time, m.hl]; };
const games = r => [...(by.has(r) ? [ours(by.get(r))] : []), ...(G.results[r] || []).map(x => [team(x[0]), x[1], x[2], team(x[3]), x[4], x[5], x[6]]).filter(x => x[0] !== US && x[3] !== US)].sort((a, b) => `${a[4] || '9'} ${a[5] || ''}`.localeCompare(`${b[4] || '9'} ${b[5] || ''}`));
const fin = x => Number.isInteger(x[1]) && Number.isInteger(x[2]);
const lastR = Array.from({ length: D.rounds }, (_, i) => i + 1).filter(r => games(r).some(fin)).at(-1) || 0;
const standing = upto => {
  const T = new Map(G.teams.map(n => [n, { n, p: 0, w: 0, d: 0, l: 0, f: 0, a: 0, s: G.adjust?.[n] || 0, form: [] }])), all = [];
  for (let r = 1; r <= upto; r++) all.push(...games(r).filter(fin));
  all.sort((a, b) => (a[4] || '').localeCompare(b[4] || ''));
  for (const [h, x, y, w] of all) for (const [n, f, a] of [[h, x, y], [w, y, x]]) { const t = T.get(n); if (!t) continue;
    const k = f > a ? 'w' : f < a ? 'l' : 'd'; t.p++; t[k]++; t.f += f; t.a += a; t.s += { w: 3, d: 1, l: 0 }[k]; t.form.push(k); }
  const cmp = (a, b) => b.s - a.s || b.f - a.f || (b.f - b.a) - (a.f - a.a) || b.w - a.w;
  const h2h = (n, L) => all.reduce((s, [h, x, y, w]) => L.includes(h) && L.includes(w) ? s + (h === n ? (x > y ? 3 : x === y ? 1 : 0) : w === n ? (y > x ? 3 : x === y ? 1 : 0) : 0) : s, 0);
  const L = [...T.values()];
  for (const t of L) t.h = t.p ? h2h(t.n, L.filter(u => !cmp(t, u)).map(u => u.n)) : 0;
  return L.sort((a, b) => cmp(a, b) || b.h - a.h || G.teams.indexOf(a.n) - G.teams.indexOf(b.n));
};
const cite = s => s?.length ? `<p class="note">출처: ${s.map(([n, u]) => `<a href="${link(u)}">${esc(n)}</a>`).join(', ')}</p>` : '';
const warn = '<p class="sample">2026년 8월 K리그2로 채운 예시입니다. 2027년 K리그1이 아닙니다.</p>';
const KO = { w: '승', d: '무', l: '패' };
const board = (r, sample) => {
  const L = sample ? D.example.league.results : games(r);
  let d0;
  $('mall').innerHTML = `${sample ? warn : ''}<h3>${sample ? '2026 K리그2 22라운드' : `K리그1 ${r}라운드`} 전체 결과</h3>${L.length ? `<ol class="gm">${L.map(x => { const d = x[4] || '', hd = d !== d0 ? `<li class="gd">${d ? esc(day(d)) : '날짜 미정'}</li>` : ''; d0 = d; const c = (n, f, a) => `<b class="${n === US ? 'me ' : ''}${fin(x) && f > a ? 'win' : ''}">${esc(n)}</b>`;
    return `${hd}<li>${c(x[0], x[1], x[2])}<span>${fin(x) ? `${x[1]} : ${x[2]}` : esc(x[5] || '예정')}</span>${c(x[3], x[2], x[1])}${fin(x) ? clip(x[6], x[0], x[3], r, sample) : ''}</li>`; }).join('')}</ol>` : '<p>경기가 열리면 이 라운드의 일곱 경기 결과와 하이라이트 링크가 모두 나옵니다.</p>'}${L.some(fin) ? '<p class="note">빨간 단추는 확인한 하이라이트 영상, 테두리 단추는 유튜브에서 그 경기를 찾는 링크입니다.</p>' : ''}${cite(sample ? D.example.league.src : G.src)}`;
};
const table = (r, sample) => {
  const past = !sample && r < lastR, up = past ? r : lastR;
  const L = sample ? D.example.league.table.map(([n, p, w, d, l, f, a]) => ({ n, p, w, d, l, f, a, s: w * 3 + d, form: [] })) : standing(up);
  const fm = L.some(t => t.form.length), gd = t => t.f - t.a;
  $('mtab').innerHTML = `${sample ? warn : ''}<h3>${sample ? '2026 K리그2 순위, 22라운드까지' : `K리그1 순위${up ? `, ${up}라운드까지` : ''}`}</h3>${sample || up ? '' : '<p>개막 전이라 모두 0입니다. 첫 경기부터 순위가 매겨집니다.</p>'}
  <table class="lt"><thead><tr><th scope="col">순위</th><th scope="col">팀</th><th scope="col">경기</th><th scope="col">승</th><th scope="col">무</th><th scope="col">패</th><th scope="col">득점</th><th scope="col" class="wd">실점</th><th scope="col">득실</th><th scope="col">승점</th>${fm ? '<th scope="col" class="wd">최근 5경기</th>' : ''}</tr></thead><tbody>${L.map((t, i) => `<tr${t.n === US ? ' class="me"' : ''}><td>${sample || up ? i + 1 : '-'}</td><th scope="row">${esc(t.n)}</th><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.f}</td><td class="wd">${t.a}</td><td>${gd(t) > 0 ? '+' : ''}${gd(t)}</td><td><b>${t.s}</b></td>${fm ? `<td class="wd fm">${t.form.slice(-5).map(k => `<i class="${k}">${KO[k]}</i>`).join('')}</td>` : ''}</tr>`).join('')}</tbody></table>
  <p class="note">승점이 같으면 다득점, 득실차, 다승, 승자승 순으로 가립니다. 2026년 대회요강 기준이고, 2027년 요강이 나오면 맞춥니다.</p>${sample ? '<p class="note">예시 순위는 9월 6일 순위표에서 그 앞 세 라운드 결과를 빼서 계산했습니다.</p>' : ''}${cite(sample ? D.example.league.src : G.src)}`;
};
$('mt').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('mt').children) { const on = x === b; x.setAttribute('aria-pressed', on); $(x.dataset.t).hidden = !on; } };

const view = (m, r, sample) => {
  board(r, sample); table(r, sample);
  const ok = done(m), t = m?.tactic;
  const [h, a] = m ? sides(m) : [['수원 삼성'], ['상대 미정']];
  $('mview').innerHTML = `${sample ? '<p class="sample">2026년 8월 경기로 채운 예시입니다. 2027년 경기가 아닙니다.</p>' : ''}
  <div class="sb"><p>${[sample ? '2026 K리그2 22라운드' : `${r}라운드`, day(m?.date), m?.time, m?.venue, m?.crowd ? m.crowd.toLocaleString('ko-KR') + '명' : ''].filter(Boolean).map(esc).join(', ')}</p>
   <div><b>${esc(h[0])}</b><span class="big">${ok ? `${h[1]} : ${a[1]}` : '- : -'}</span><b>${esc(a[0])}</b></div>${ok ? clip(m.hl, h[0], a[0], r, sample) : ''}
   ${ok ? '' : `<p>${m ? '아직 치르지 않은 경기입니다.' : '개막 전입니다. 상대와 날짜는 공식 일정이 나오면 채웁니다.'}</p>`}</div>
  <div class="mgrid"><div><h3>포메이션${ok && m.formation ? ` ${esc(m.formation)}` : ''}</h3>${pitch(ok ? m : null)}${ok && m.oppFormation ? `<p class="note">${esc(m.opp)}의 대형은 ${esc(m.oppFormation)}였습니다.</p>` : ''}${ok ? ratings(m) || (sample ? '' : '<p class="note">선수 평점은 평점을 매긴 기사나 기록 사이트가 확인되면 채웁니다.</p>') : ''}</div>
  <div><h3>그날의 전술</h3>${ok && t ? `<p class="lead">${esc(t.sum)}</p><ul class="dots">${(t.points || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><dl class="gb">${t.good ? `<div><dt>잘된 점</dt><dd>${esc(t.good)}</dd></div>` : ''}${t.bad ? `<div><dt>아쉬운 점</dt><dd>${esc(t.bad)}</dd></div>` : ''}</dl>` : `<p>${ok ? '경기 분석 기사가 나오면 채웁니다.' : '경기가 끝나면 이 자리에 대형 변화, 압박 방식, 골이 나온 과정, 잘된 점과 아쉬운 점, 선수 평점을 정리합니다.'}</p>`}
  ${ok && m.events?.length ? `<h3>경기 기록</h3><ol class="ev">${ev(m)}</ol>` : ''}${ok && m.stats?.length ? `<table class="mst"><thead><tr><th scope="col">수원 삼성</th><td></td><th scope="col">${esc(m.opp)}</th></tr></thead><tbody>${stats(m)}</tbody></table>` : ''}
  ${ok && m.src?.length ? `<p class="note">출처: ${m.src.map(([n, u]) => `<a href="${link(u)}">${esc(n)}</a>`).join(', ')}</p>` : ''}</div></div>`;
  [...$('mr').children].forEach(b => b.setAttribute('aria-pressed', !sample && +b.dataset.r === r));
  $('mex').setAttribute('aria-pressed', !!sample);
};

const first = last || next, cur = first ? first.r : lastR || 1;
$('mr').innerHTML = Array.from({ length: D.rounds }, (_, i) => { const r = i + 1, m = by.get(r), ok = done(m); return `<button data-r="${r}"${m || r === cur || games(r).length ? '' : ' disabled'}${ok ? ` class="${{ 승: 'w', 무: 'd', 패: 'l' }[res(m)]}"` : ''} aria-label="${r}라운드${ok ? ' ' + esc(score(m)) : ''}">${r}${ok ? `<small>${res(m)}</small>` : ''}</button>`; }).join('');
$('mr').onclick = e => { const b = e.target.closest('button'); if (b) view(by.get(+b.dataset.r), +b.dataset.r); };
$('mex').hidden = !!last || !D.example;
$('mex').onclick = () => $('mex').getAttribute('aria-pressed') === 'true' ? view(by.get(cur), cur) : view(D.example, D.example.r, true);
const cnt = k => played.filter(m => res(m) === k).length, sum = k => played.reduce((n, m) => n + m[k], 0);
$('msum').textContent = last ? `${played.length}경기 ${cnt('승')}승 ${cnt('무')}무 ${cnt('패')}패, ${sum('f')}득점 ${sum('a')}실점` : D.opening ? `${day(D.opening)} 개막` : '개막 전, 공식 개막일은 아직 나오지 않았습니다';
$('mbar').innerHTML = `<b>${D.season} 시즌</b><span>${last ? `${last.r}라운드 ${esc(score(last))}` : next ? `${next.r}라운드 ${esc(next.home ? '홈' : '원정')} ${esc(next.opp)}전, ${esc(day(next.date))}` : '개막 전, 1라운드부터 기록합니다'}</span><em>경기 보기</em>`;
view(by.get(cur), cur);
// 고른 라운드와 팀이 보이게 옆으로 맞춘다. 숨은 칸은 위치를 잴 수 없어 메뉴가 열릴 때 다시 맞춘다
const center = id => { const b = $(id), on = b.querySelector('[aria-pressed=true]'); if (on) b.scrollLeft = on.offsetLeft - b.offsetLeft - 60; };
addEventListener('page', () => { center('mr'); center('ac'); center('xc'); }); center('mr');

// 다른 팀 예상 라인업: 직접 고른 베스트 11이라 공식 명단이 아니다. data/lineups.json만 고치면 된다
try {
  const r = await fetch('data/lineups.json'); if (!r.ok) throw r.status; const X = await r.json();
  const show = t => {
    // 줄마다 나눠 담아서 후보가 몇 명이든 겹치지 않는다. 자료 순서는 골키퍼부터, 화면은 공격수가 위
    let at = 0;
    const rows = [1, ...t.formation.split('-').map(Number)].map(n => { const from = at; at += n; return t.lineup.slice(from, at).map(([n, k, s], i) => `<li${from ? '' : ' class="gk"'}><i${n === 'N' ? ' class="nn"' : ''}>${n === 'N' ? 'NEW' : esc(n)}</i>${s ? tag(s) : ''}<div><b>${esc(k)}</b>${(t.subs[from + i] || []).map(([k, s]) => `<small>${esc(k)}${s ? tag(s) : ''}</small>`).join('')}</div></li>`).join(''); });
    $('xi11').innerHTML = `<div class="ah"><h4>${esc(t.name)}</h4><p>감독 <b>${esc(t.coach)}</b>, 대형 <b>${esc(t.formation)}</b></p></div>
    <div class="mgrid xg"><div><div class="fpitch xp">${rows.map(r => `<ol>${r}</ol>`).join('')}</div><p class="note">큰 글씨는 선발, 그 아래 작은 글씨는 같은 자리 후보입니다.</p></div>
    <div><h3>이렇게 고른 이유</h3><ul class="dots">${t.why.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>들어온 선수</h3><p>${esc(t.in)}</p><h3>나간 선수, 나갈 수 있는 선수</h3><p>${esc(t.out)}</p>
    <p class="note">${esc(day(X.checked))} 소식까지 반영했습니다. 출처: ${t.src.map(([n, u]) => `<a href="${link(u)}">${esc(n)}</a>`).join(', ')}</p></div></div>`;
    for (const b of $('xc').children) b.setAttribute('aria-pressed', b.dataset.t === t.name);
  };
  $('xc').innerHTML = X.teams.map(t => `<button data-t="${esc(t.name)}">${esc(t.name)}</button>`).join('');
  $('xc').onclick = e => { const b = e.target.closest('button'); if (b) show(X.teams.find(t => t.name === b.dataset.t)); };
  show(X.teams[0]); center('xc');
  // 예상 순위: data/forecast.json의 점수 합이 큰 순서
  try {
    const q = await fetch('data/forecast.json'); if (!q.ok) throw q.status; const F = await q.json();
    const tot = t => t.score.reduce((a, b) => a + b, 0);
    $('fc').innerHTML = [...F.teams].sort((a, b) => tot(b) - tot(a)).map((t, i) => `<li${t.name === US ? ' class="me"' : ''}><b class="no">${i + 1}</b>
      <div class="ft"><a href="#rivals" data-t="${esc(t.name)}">${esc(t.name)}</a><small>${esc(X.teams.find(x => x.name === t.name)?.coach === '감독 미정' ? '감독 미정' : `${X.teams.find(x => x.name === t.name)?.coach} 감독`)}</small><small>2026년 ${esc(t.last)}</small><small>예상 폭 ${esc(t.range)}</small></div>
      <div class="fw"><p>${esc(t.why)}</p><p><b>변수</b> ${esc(t.key)}</p></div>
      <div class="fs"><b>${tot(t)}<small>/30</small></b>${['선발', '후보', '감독·조직력'].map((k, j) => `<span><em>${k}</em><i><u style="width:${t.score[j] * 10}%"></u></i>${t.score[j]}</span>`).join('')}</div></li>`).join('');
    $('fc').onclick = e => { const a = e.target.closest('a'); if (a) show(X.teams.find(t => t.name === a.dataset.t)); };
    $('fn').innerHTML = `점수는 기록으로 계산한 값이 아니라 라인업을 보고 직접 매긴 의견입니다. ${esc(day(F.checked))} 소식 기준이고, 겨울 이적이 끝나면 달라질 수 있습니다. 2026년 순위 출처: ${F.src.map(([n, u]) => `<a href="${link(u)}">${esc(n)}</a>`).join(', ')}`;
  } catch { $('fc').innerHTML = '<li>순위 자료를 불러오지 못했습니다. 페이지를 새로고침해 주세요.</li>'; }
} catch { $('xi11').textContent = '라인업 자료를 불러오지 못했습니다. 페이지를 새로고침해 주세요.'; }

// 원정 가이드: 다음 경기가 원정이면 그 팀을 먼저 펼치고, 아니면 팀을 골라 볼 수 있다
let A;
try { const r = await fetch('data/away.json'); if (!r.ok) throw r.status; A = await r.json(); } catch { $('aw').textContent = '원정 자료를 불러오지 못했습니다. 페이지를 새로고침해 주세요.'; return; }
const find = opp => A.teams.find(t => t.name === opp || t.alias.includes(opp));
const away = D.matches.filter(m => !done(m) && !m.home).sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
const before = (d, n) => { const [y, m, x] = d.split('-').map(Number), t = new Date(y, m - 1, x - n); return `${t.getMonth() + 1}월 ${t.getDate()}일`; };
const when = s => { const [d, h] = s.split(' '); return `${day(d)}${h ? ` ${h}` : ''}`; };
const ticket = (t, m) => {
  const k = m?.ticket || {}, n = t.ticket.days, url = k.url || t.ticket.url, no = k.note || t.ticket.rule;
  const head = k.open ? `<b class="dt">${esc(when(k.open))}</b> 예매 시작`
    : m?.date ? `<b class="dt">${n ? before(m.date, n[0]) : `${before(m.date, 7)}~${before(m.date, 5)}`}쯤</b> 예상일입니다. 공식 공지가 나오면 바꿉니다.`
    : '경기 날짜가 나오면 채웁니다. 보통 경기 5~7일 전에 열립니다.';
  return `<p>${head}</p><p><a href="${link(url)}">${esc(t.ticket.sell)}</a>에서 삽니다.${no ? ` ${esc(no)}.` : ''}</p>`;
};
const guide = t => {
  const m = away.find(x => find(x.opp) === t), nx = m && m === next;
  $('aw').innerHTML = `<div class="ah"><h4>${esc(t.name)} 원정</h4><p>${[m ? `${m.r}라운드` : '', day(m?.date), m?.time, m?.venue || t.stadium].filter(Boolean).map(esc).join(', ')}</p><p>${esc(t.addr)}</p>${nx ? '<em>다음 경기</em>' : ''}</div>
  <div class="ag"><section><h5>예매</h5>${ticket(t, m)}<p>원정석: ${t.seat ? esc(t.seat) : '위치를 아직 확인하지 못했습니다. 예매 화면에서 원정 구역을 고르세요.'}</p></section>
  <section><h5>중립석</h5><p>홈 팬과 원정 팬이 함께 앉는 자리입니다. 유니폼은 입어도 되지만 북, 큰 깃발, 응원 이끌기는 안 됩니다.</p><p>${esc(t.neutral)}</p></section>
  <section><h5>가는 법, ${esc(A.from)} 출발</h5><p><b class="dt">추천: ${esc(t.pick)}.</b> ${esc(t.why)}</p>${t.km ? `<p>자가용으로 약 ${t.km}km, 막히지 않으면 대략 ${esc(t.time)}</p>` : ''}<dl>${t.ways.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${t.rail ? `<p>${esc(A.rail)}</p>` : ''}</section>
  <section><h5>자가용 주차 꿀팁</h5><ul class="dots">${t.park.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
  <section><h5>꿀팁</h5><ul class="dots">${t.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
  <section><h5>근처 맛집</h5><ul class="fd">${t.food.map(([a, b, c]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span><small>${esc(c)}</small></li>`).join('')}</ul></section></div>
  <p class="note">거리와 시간은 대략 계산한 값입니다. 몇 해 전 자료도 있으니 식당 영업과 버스, 기차 시간은 가기 전에 확인하세요. ${esc(day(A.checked))} 정리. 출처: ${t.src.map(([n, u]) => `<a href="${esc(/^https?:\/\//.test(u) ? u : '#')}">${esc(n)}</a>`).join(', ')}</p>`;
  [...$('ac').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t.name));
};
$('ac').innerHTML = A.teams.map(t => `<button data-t="${esc(t.name)}">${esc(t.alias[0] || t.name)}</button>`).join('');
$('ac').onclick = e => { const b = e.target.closest('button'); if (b) guide(A.teams.find(t => t.name === b.dataset.t)); };
const hit = away[0] && find(away[0].opp);
$('as').textContent = next && !next.home ? `다음 경기는 ${next.opp} 원정입니다.` : next ? `다음 경기는 홈에서 ${next.opp}전입니다.${away[0] ? ` 그다음 원정은 ${away[0].r}라운드 ${away[0].opp}전입니다.` : ''}` : '일정이 나오면 다음 원정 상대가 자동으로 먼저 나옵니다. 지금은 팀을 골라 미리 볼 수 있습니다.';
guide(hit || A.teams[0]);
center('ac');
})();
