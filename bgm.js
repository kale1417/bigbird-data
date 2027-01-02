// 응원 BGM. 브라우저 규칙상 누른 뒤에만 소리가 난다.
{
const $ = i => document.getElementById(i), NAME = { aida: '개선 행진곡', drum: '응원 북과 박수' };
const audio = new Audio('audio/aida.mp3'); audio.loop = true; audio.preload = 'none';
let on = null, last = 'aida', ctx, master, crowd, timer, next = 0, beat = 0;
const vol = () => (+$('bgmv').value / 100) ** 1.5;
// 북소리: 두 마디 16박 패턴. K 큰북, C 박수, S 작은북
const PAT = ['K', '', '', 'K', 'K', '', 'C', '', 'K', '', 'K', '', 'C', 'C', 'C', '', 'K', '', '', 'K', 'K', '', 'C', '', 'S', 'S', 'K', '', 'C', '', 'C', ''], STEP = 60 / 112 / 2;
const setup = () => {
  ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain();
  const comp = ctx.createDynamicsCompressor(); master.connect(comp).connect(ctx.destination);
  const n = ctx.sampleRate * 4, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); let b = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = b * 3 + w * .12; }
  setup.noise = buf;
};
const hiss = (t, len, freq, q, g) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = setup.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(a).connect(master); s.start(t, Math.random() * 3, len + .05); };
const thump = (t, f0, f1, len, g) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * .6); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a).connect(master); o.start(t); o.stop(t + len + .02); };
const hit = (k, t) => { if (k === 'K') { thump(t, 130, 48, .42, .9); hiss(t, .05, 900, .7, .5); } else if (k === 'S') { thump(t, 210, 120, .16, .4); hiss(t, .13, 2200, .6, .8); } else if (k === 'C') for (let i = 0; i < 7; i++) hiss(t + Math.random() * .035, .09, 1100 + Math.random() * 900, 1.2, .55); };
const pump = () => { while (next < ctx.currentTime + .35) { const k = PAT[beat % PAT.length]; if (k) hit(k, next); if (beat % 64 === 56) swell(next); next += STEP; beat++; } };
const swell = t => { const g = crowd.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.75, t, .6); g.setTargetAtTime(.3, t + 2.2, 1.2); };
const drum = go => {
  clearInterval(timer);
  if (!go) { if (crowd) { crowd.s.stop(); crowd = null; } if (ctx) ctx.suspend(); return; }
  if (!ctx) setup(); ctx.resume(); master.gain.value = vol();
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = setup.noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5; g.gain.value = .3; s.connect(f).connect(g).connect(master); s.start(); crowd = { s, g };
  next = ctx.currentTime + .1; beat = 0; pump(); timer = setInterval(pump, 120);
};
const show = () => {
  $('bgm').classList.toggle('on', !!on); $('bgmt').setAttribute('aria-pressed', !!on); $('bgmn').textContent = on ? NAME[on] : '응원 BGM';
  $('bgmi').setAttribute('d', on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8z');
  document.querySelectorAll('[data-play]').forEach(b => { b.textContent = b.dataset.play === on ? '멈추기' : '듣기'; });
};
const play = k => {
  if (on === 'drum') drum(false); audio.pause();
  on = on === k ? null : k;
  if (on) { last = on; if (on === 'drum') drum(true); else { audio.volume = vol(); audio.play().catch(() => { if (on === 'aida') { on = null; show(); $('bgmn').textContent = '다시 눌러 주세요'; } }); } }
  show();
};
$('bgmt').onclick = () => play(on || last);
document.querySelectorAll('[data-play]').forEach(b => { b.onclick = () => play(b.dataset.play); });
$('bgmv').oninput = () => { audio.volume = vol(); if (master) master.gain.value = vol(); };
window.__bgm = () => ({ on, t: audio.currentTime, ctx: ctx && ctx.state });

// 곡을 누르면 부르는 때, 원곡, 가사와 영상 링크가 열린다. 가사는 저작권 때문에 옮겨 적지 않는다
// [제목, 부르는 때, 원곡, 덧붙임, 유튜브, 나무위키 문단]
const LY = 'https://namu.wiki/w/%EC%88%98%EC%9B%90%20%EC%82%BC%EC%84%B1%20%EB%B8%94%EB%A3%A8%EC%9C%99%EC%A6%88/%EC%9D%91%EC%9B%90%EA%B0%80#s-';
const yt = v => `https://www.youtube.com/watch?v=${v.replace('&', '&amp;')}`;
$('sl').innerHTML = [
  ["나의 사랑 나의 수원", "홈경기 선수 소개가 끝난 뒤, 경기 시작 전", "노브레인 ‘Little Baby’", "구단 공식 클럽송입니다.", "qnmuDSXLY80&t=82", "2.1.4.1"],
  ["개선 행진곡", "선수들이 입장할 때 머플러를 펼치며", "베르디 오페라 ‘아이다’의 개선 행진곡", "", "NLXqtCfBrUg", "2.1.4.2"],
  ["청백적의 챔피언", "후반이 시작할 때", "아타케 77 ‘Soy de Attaque’", "우산을 돌리는 응원으로 유명합니다.", "Nr8idNWa6p4&t=218", "2.1.4.17"],
  ["이 사랑은 변하지 않아", "경기 중", "", "프렌테 트리콜로의 대표곡입니다.", "EV31bH6fqik", "2.1.4.14"],
  ["나의 마음에 환희를 또 한 번 더", "경기 중", "피토 파에스 ‘Y dale alegría a mi corazón’", "2008년 우승을 떠올리는 노래입니다.", "sfLYhVTM3Ok", "2.1.4.3"],
  ["지지자는 승리를 원한다", "경기 중", "미국 민요 ‘홍하의 골짜기’", "2000년부터 이어진 곡입니다.", "E-1QGidNzVs", "2.1.4.16"],
  ["오 나의 수원", "경기 중", "멘 위드아웃 햇츠 ‘Pop Goes The World’", "", "GgsCezY0eNc", "2.1.4.4"],
  ["이 사랑에 후회는 없다", "경기 중", "에스텔라레스 ‘Ella dijo’", "", "KxpGIscBc_8", "2.1.4.13"],
  ["우리는 아시아의 챔피언", "아시아 대회와 컵대회의 큰 경기", "", "", "1EywLcid2UQ", "2.1.4.11"],
  ["우리에겐 승리뿐이다", "경기 중", "", "조용히 시작해 박수와 함성으로 터지는 구호입니다.", "R4IoyezCmYE", "2.1.1.3"],
  ["수원 골", "코너킥과 프리킥 때", "", "짧게 반복하는 구호입니다.", "7PIyGWAmtWs", "2.1.1.10"]
].map(([a, w, o, x, v, s]) => `<details name="song"><summary><b>${a}</b><small>${w}</small></summary><div>${x ? `<p>${x}</p>` : ''}${o ? `<p>원곡: ${o}</p>` : ''}<p class="btns"><a class="ly" href="${LY}${s}">가사 전문 보기</a><a href="${yt(v)}">영상으로 듣기</a></p></div></details>`).join('') + `<a class="mixall" href="${yt('0jyEG88Q43k')}"><b>응원가 모음</b>여러 곡을 유튜브에서 한 번에 듣기</a>`;
show();
}
