// 블루윙즈 스토어: 새 상품, 판매 예정, 사이즈별 구매 가능 여부. 내용은 data/store.json에서 읽는다.
(async () => {
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let D;
try { const r = await fetch('data/store.json'); if (!r.ok) throw r.status; D = await r.json(); }
catch { $('stl').textContent = '스토어 자료를 불러오지 못했습니다. 페이지를 새로고침해 주세요.'; return; }
const NEW = 45, G = [['uni', '유니폼·마킹'], ['wear', '의류'], ['cheer', '머플러·응원'], ['goods', '굿즈·잡화'], ['', '전체']];
const day = d => { const [, m, x] = d.slice(0, 10).split('-').map(Number); return `${m}월 ${x}일`; };
const row = x => `<li${x.x ? ' class="out"' : ''}><a href="https://store.bluewings.kr/pages/product/product-detail.html?productNo=${+x.u}"><b>${esc(x.n)}</b></a><span>${(+x.p).toLocaleString('ko-KR')}원</span>${x.t ? `<p>${esc(day(x.t))} ${esc(x.t.slice(11))} 판매 시작</p>` : x.x ? '<p>품절</p>' : x.s ? `<ul aria-label="사이즈">${x.s.map(([k, ok]) => `<li${ok ? '' : ' class="no"'}>${esc(k.replace(/^0/, ''))}${ok ? '' : '<i> 품절</i>'}</li>`).join('')}</ul>` : '<p class="ok">구매 가능</p>'}</li>`;
$('stu').textContent = `${day(D.checked)} ${D.checked.slice(11)} 확인`;
const soon = D.items.filter(x => x.t).sort((a, b) => a.t.localeCompare(b.t)), from = new Date(new Date(D.checked.slice(0, 10)) - NEW * 864e5).toISOString().slice(0, 10);
const fresh = D.items.filter(x => !x.t && x.d >= from);
$('sts').innerHTML = soon.length ? `<ul class="st">${soon.map(row).join('')}</ul>` : '<p>지금 예고된 상품이 없습니다.</p>';
$('stn').innerHTML = fresh.length ? `<ul class="st">${fresh.map(row).join('')}</ul>` : `<p>최근 ${NEW}일 동안 새로 나온 상품이 없습니다.</p>`;
let g = 'uni', only = false, size = '';
const sizes = [...new Set(D.items.flatMap(x => (x.s || []).map(s => s[0])))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
$('stz').innerHTML = '<option value="">전체</option>' + sizes.map(s => `<option value="${esc(s)}">${esc(s.replace(/^0/, ''))}</option>`).join('');
const of = k => D.items.filter(x => !k || x.g === k);
const draw = () => {
  const a = of(g).filter(x => size ? x.s?.some(([k, ok]) => k === size && ok) : !only || !x.x).sort((p, q) => (p.x || 0) - (q.x || 0));
  $('stl').innerHTML = a.length ? `<ul class="st">${a.map(row).join('')}</ul>` : '<p>조건에 맞는 상품이 없습니다. 다른 종류나 사이즈를 골라 보세요.</p>';
  $('stc').textContent = `${a.length}개`;
  [...$('stg').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g));
};
$('stg').innerHTML = G.map(([k, n]) => `<button data-g="${k}">${n} ${of(k).length}</button>`).join('');
$('stg').onclick = e => { const b = e.target.closest('button'); if (b) { g = b.dataset.g; draw(); } };
$('sto').onchange = e => { only = e.target.checked; draw(); };
$('stz').onchange = e => { size = e.target.value; draw(); };
draw();
})();
