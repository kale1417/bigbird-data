// 빅버드 3D 경기장. 1단위 = 약 10m. 북쪽(N석)이 -x, 본부석(W석)이 +z.
(() => {
  const box = document.getElementById('stadium');
  const fail = () => { box.classList.add('nogl'); };
  if (!window.THREE) return fail();
  if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;   // 색을 화면 색 그대로
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return fail(); }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputEncoding = THREE.sRGBEncoding;
  box.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a2f9e, 34, 75);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  const BLUE = new THREE.Color(0x1450e0), WHITE = new THREE.Color(0xffffff), RED = new THREE.Color(0xe3152f);

  scene.add(new THREE.HemisphereLight(0xdbe6ff, 0x1c3a9c, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 0.8); key.position.set(-8, 16, 10); scene.add(key);
  const mid = new THREE.PointLight(0xffffff, 0.9, 40); mid.position.set(0, 9, 0); scene.add(mid);

  // ---- 잔디와 라인
  const cv = document.createElement('canvas'); cv.width = 1050; cv.height = 680;
  const g = cv.getContext('2d');
  for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#2f9a45' : '#3aad52'; g.fillRect(i * 75, 0, 75, 680); }
  g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineJoin = 'round';
  g.strokeRect(6, 6, 1038, 668);
  g.beginPath(); g.moveTo(525, 6); g.lineTo(525, 674); g.stroke();
  g.beginPath(); g.arc(525, 340, 91, 0, 7); g.stroke();
  for (const m of [0, 1]) {
    g.save(); if (m) { g.translate(1050, 0); g.scale(-1, 1); }
    g.strokeRect(6, 138, 165, 404); g.strokeRect(6, 248, 55, 184);
    g.beginPath(); g.arc(110, 340, 91, -0.92, 0.92); g.stroke(); g.restore();
  }
  const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 6.8), new THREE.MeshLambertMaterial({ map: tex, emissive: 0x2a7d3c, emissiveIntensity: 0.35 }));
  pitch.rotation.x = -Math.PI / 2; pitch.position.y = 0.02; scene.add(pitch);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 8.9), new THREE.MeshLambertMaterial({ color: 0x1f7f38 }));
  apron.rotation.x = -Math.PI / 2; apron.position.y = 0.005; scene.add(apron);

  // 골대
  const post = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const bar = (x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), post); m.position.set(x, y, z); scene.add(m); };
  for (const s of [-1, 1]) { bar(s * 5.2, .14, -.37, .035, .28, .035); bar(s * 5.2, .14, .37, .035, .28, .035); bar(s * 5.2, .28, 0, .035, .035, .77); }

  // ---- 관중석: 모서리가 둥근 사각형을 바깥으로 넓혀 가며 쌓는다
  const ringPt = (t, off) => {              // t: 0~1 둘레, off: 피치에서 떨어진 거리
    const a = 4.1, b = 2.35, r = 2 + off, q = Math.PI / 2 * r;
    const L = [2 * b, q, 2 * a, q, 2 * b, q, 2 * a, q], T = L.reduce((x, y) => x + y);
    let d = ((t % 1) + 1) % 1 * T, i = 0;
    while (d > L[i]) d -= L[i++];
    const k = L[i] ? d / L[i] : 0, arc = (cx, cz, s) => { const n = s + k * Math.PI / 2; return [cx + r * Math.cos(n), cz + r * Math.sin(n), Math.cos(n), Math.sin(n)]; };
    switch (i) {
      case 0: return [a + r, -b + 2 * b * k, 1, 0];
      case 1: return arc(a, b, 0);
      case 2: return [a - 2 * a * k, b + r, 0, 1];
      case 3: return arc(-a, b, Math.PI / 2);
      case 4: return [-a - r, b - 2 * b * k, -1, 0];
      case 5: return arc(-a, -b, Math.PI);
      case 6: return [-a + 2 * a * k, -b - r, 0, -1];
      default: return arc(a, -b, Math.PI * 1.5);
    }
  };
  const ribbon = (o1, y1, o2, y2, mat) => {
    const N = 200, v = [], ix = [];
    for (let i = 0; i <= N; i++) { const p = ringPt(i / N, o1), q = ringPt(i / N, o2); v.push(p[0], y1, p[1], q[0], y2, q[1]); if (i < N) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(ix); geo.computeVertexNormals();
    scene.add(new THREE.Mesh(geo, mat));
  };
  const conc = new THREE.MeshLambertMaterial({ color: 0x24409a, side: THREE.DoubleSide });
  const wall = new THREE.MeshLambertMaterial({ color: 0xdfe7fb, side: THREE.DoubleSide, emissive: 0x3a57b5, emissiveIntensity: .35 });
  const tiers = [{ o: 0, y: .22, n: 12, s: .2, h: .085 }, { o: 2.6, y: 1.65, n: 11, s: .2, h: .134 }];
  ribbon(-.08, 0, -.08, .22, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
  tiers.forEach(t => ribbon(t.o - .08, t.y - .06, t.o + t.n * t.s, t.y + t.n * t.h - .06, conc));
  ribbon(2.4, 1.18, 2.5, 1.58, wall);
  ribbon(4.85, 0, 4.85, 3.2, wall);

  const seats = [];
  tiers.forEach((t, ti) => {
    for (let r = 0; r < t.n; r++) {
      const off = t.o + r * t.s, per = 2 * (8.2 + 4.7) + 2 * Math.PI * (2 + off), n = Math.floor(per / .155);
      for (let i = 0; i < n; i++) {
        const u = i / n, [x, z, nx, nz] = ringPt(u, off);
        if (Math.floor(u * 44) !== Math.floor((u + .9 / n) * 44)) continue;   // 통로
        const north = x < -4.2, th = Math.atan2(z, x);
        let c;
        if (north) c = [BLUE, WHITE, RED][((Math.floor((z + 20) / .62)) % 3 + 3) % 3];
        else {
          const seed = Math.random();
          c = ti === 0 && r > 8 ? WHITE : ti === 1 && r > 8 ? RED : seed < .86 ? BLUE : seed < .95 ? WHITE : RED;
        }
        seats.push({ x, y: t.y + r * t.h, z, ry: Math.atan2(nx, nz), c, th, north });
      }
    }
  });
  const uni = { uT: { value: 0 } };
  const sm = new THREE.MeshLambertMaterial({ emissive: 0xffffff, emissiveIntensity: 0 });
  sm.onBeforeCompile = s => {
    s.uniforms.uT = uni.uT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aP; uniform float uT; varying float vW;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float a = mod(aP.x + 3.14159 - uT * .75, 6.28318) - 3.14159;
        vW = exp(-a * a * 14.);
        float jump = aP.y * .05 * max(0., sin(uT * 7. + aP.z * 6.28));
        transformed.y += vW * .13 + jump;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vW;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb += vW * .35;');
  };
  const sg = new THREE.BoxGeometry(.105, .12, .1);
  const im = new THREE.InstancedMesh(sg, sm, seats.length), dm = new THREE.Object3D(), ap = new Float32Array(seats.length * 3);
  seats.forEach((s, i) => {
    dm.position.set(s.x, s.y + .05, s.z); dm.rotation.y = s.ry; dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); im.setColorAt(i, s.c);
    ap.set([s.th, s.north ? 1 : Math.random() < .12 ? .5 : 0, Math.random()], i * 3);
  });
  sg.setAttribute('aP', new THREE.InstancedBufferAttribute(ap, 3));
  im.frustumCulled = false; scene.add(im);

  // ---- 새 날개 지붕: 본부석(W)과 맞은편(E)에만
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(225,236,255,.55)'); r.addColorStop(1, 'rgba(160,190,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const lineMat = new THREE.LineBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: .75 });
  const mastMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8fa9ee, emissiveIntensity: .4 });
  const strut = (a, b, w) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, d.length(), 8), mastMat); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); scene.add(m); };
  for (const s of [1, -1]) {
    const len = s > 0 ? 10 : 8.8, y0 = s > 0 ? 4.05 : 3.75;
    const at = (u, v) => { // u -1~1 길이 방향, v 0 바깥 ~ 1 안쪽
      const k = Math.abs(u), depth = 4.1 * (1 - .62 * k ** 2.2), back = 7.7 - 1.0 * k ** 2;
      return new THREE.Vector3(u * len, y0 + 1.25 * k ** 1.7 + .5 * Math.sin(v * Math.PI * .8) + v * .28, s * (back - v * depth));
    };
    const NU = 64, NV = 10, v = [], c = [], ix = [];
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
      const p = at(i / NU * 2 - 1, j / NV); v.push(p.x, p.y, p.z);
      const col = j >= NV - 1 ? WHITE : (i % 8 === 0 ? BLUE.clone().lerp(WHITE, .55) : new THREE.Color(0xe9f0ff)); c.push(col.r, col.g, col.b);
      if (i < NU && j < NV) { const q = i * (NV + 1) + j; ix.push(q, q + 1, q + NV + 1, q + 1, q + NV + 2, q + NV + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.setIndex(ix); geo.computeVertexNormals();
    scene.add(new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .93, shininess: 60, specular: 0x7f9ff0, emissive: 0x2b4fc0, emissiveIntensity: .3 })));
    const edge = (vv, color, w) => { const pts = []; for (let i = 0; i <= 40; i++) pts.push(at(i / 20 - 1, vv)); scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, w, 6), new THREE.MeshBasicMaterial({ color }))); };
    edge(1, 0xffffff, .05); edge(0, 0xe3152f, .055);
    // V자 기둥과 케이블
    for (const u of [-.72, -.43, -.14, .14, .43, .72]) {
      const foot = at(u, 0).setY(0); foot.z += s * .9;
      const root = at(u, .06), top = root.clone().add(new THREE.Vector3(0, 1.75, s * .75));
      strut(foot, root, .06); strut(root, top, .05);
      const seg = []; for (const du of [-.12, .12]) for (const vv of [.55, .95]) seg.push(top, at(u + du, vv)); seg.push(top, foot);
      scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), lineMat));
    }
    // 조명
    for (let i = 0; i < 15; i++) { const p = at(-.84 + i * .12, 1), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); sp.position.copy(p).add(new THREE.Vector3(0, -.05, 0)); sp.scale.setScalar(.85); scene.add(sp); }
  }

  // ---- 바닥과 도시 불빛
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshLambertMaterial({ color: 0x0a2a86 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.03; scene.add(ground);
  const ply = new THREE.Mesh(new THREE.RingGeometry(9, 13.5, 80), new THREE.MeshLambertMaterial({ color: 0x3f5fc4 })); ply.rotation.x = -Math.PI / 2; ply.position.y = -.015; ply.scale.x = 1.15; scene.add(ply);
  const pts = (n, f, size, color) => { const v = []; for (let i = 0; i < n; i++) v.push(...f()); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const p = new THREE.Points(b, new THREE.PointsMaterial({ map: glowTex, size, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(p); return p; };
  pts(700, () => { const a = Math.random() * 6.283, r = 17 + Math.random() * 34; return [Math.cos(a) * r, .1 + Math.random() * .8, Math.sin(a) * r]; }, .5, 0xffe9c9);

  // ---- 청백적 꽃가루
  const NC = 420, cg = new THREE.PlaneGeometry(.1, .06), conf = new THREE.InstancedMesh(cg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC), cd = [];
  for (let i = 0; i < NC; i++) { cd.push([(Math.random() - .5) * 15, Math.random() * 7, (Math.random() - .5) * 10, Math.random() * 6, .3 + Math.random() * .5]); conf.setColorAt(i, [BLUE.clone().lerp(WHITE, .25), WHITE, RED][i % 3]); }
  conf.frustumCulled = false; scene.add(conf);

  // ---- 카메라
  const VIEWS = {
    air: { r: 25, el: .74, az: .5, t: [0, 1.4, 0], f: 38 },
    north: { r: 7.6, el: .3, az: Math.PI, t: [-1.2, .3, 0], f: 62 },
    pitch: { r: 6.2, el: .05, az: .12, t: [0, 1.35, 0], f: 72 },
    roof: { r: 16.5, el: .2, az: 1.36, t: [0, 2.7, 0], f: 42 }
  };
  const cur = { ...VIEWS.air, t: [...VIEWS.air.t] }; let goal = VIEWS.air, spin = 0, dAz = 0, dEl = 0, drag = null, moved = false;
  const labels = [...box.querySelectorAll('[data-at]')].map(el => ({ el, v: new THREE.Vector3(...el.dataset.at.split(',').map(Number)) }));
  const cvEl = renderer.domElement;
  cvEl.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cvEl.setPointerCapture(e.pointerId); moved = true; });
  cvEl.addEventListener('pointermove', e => { if (!drag) return; dAz += (e.clientX - drag[0]) * .006; dEl = Math.max(-.35, Math.min(.9, dEl + (e.clientY - drag[1]) * .004)); drag = [e.clientX, e.clientY]; if (calm) draw(); });
  for (const t of ['pointerup', 'pointercancel']) cvEl.addEventListener(t, () => { drag = null; });
  const bar2 = document.getElementById('views');
  bar2.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.v); });
  const go = v => { goal = VIEWS[v]; spin = dAz = dEl = 0; [...bar2.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); box.parentNode.classList.toggle('look', v !== 'air'); if (calm) { Object.assign(cur, goal, { t: [...goal.t] }); draw(); } };

  let W = 1, H = 1, wide = true;
  const size = () => { if (!box.clientWidth) return; W = box.clientWidth; H = box.clientHeight; renderer.setSize(W, H); wide = W > 860; draw(); };
  const lerp = (a, b, k) => a + (b - a) * k;
  function draw(dt = 0) {
    const k = dt ? 1 - Math.exp(-dt * 2.6) : 0;
    for (const p of ['r', 'el', 'az', 'f']) cur[p] = lerp(cur[p], goal[p], k);
    cur.t = cur.t.map((x, i) => lerp(x, goal.t[i], k));
    const far = goal === VIEWS.air || goal === VIEWS.roof;
    if (!drag && !calm && far) spin += dt * .07;
    const asp = W / H, el = Math.max(.03, Math.min(1.45, cur.el + dEl)), az = cur.az + spin - dAz;
    const r = cur.r * (far ? Math.max(1, 1.5 / asp) : 1);
    camera.fov = cur.f; camera.aspect = asp;
    if (wide && far) camera.setViewOffset(W, H, -W * .23, -H * .01, W, H); else camera.clearViewOffset();
    camera.position.set(cur.t[0] + r * Math.cos(el) * Math.cos(az), cur.t[1] + r * Math.sin(el), cur.t[2] + r * Math.cos(el) * Math.sin(az));
    camera.lookAt(...cur.t); camera.updateProjectionMatrix();
    for (const l of labels) { const p = l.v.clone().project(camera), x = (p.x * .5 + .5) * W, y = (-p.y * .5 + .5) * H, on = goal === VIEWS.air && p.z < 1 && x > (wide ? W * .44 : 40) && x < W - 60 && y > 20 && y < H - 60; l.el.style.transform = `translate(-50%,-100%) translate(${x}px,${y}px)`; l.el.style.opacity = on ? 1 : 0; }
    renderer.render(scene, camera);
  }
  let clock = 0, last = 0, seen = true, raf = 0;
  function confetti(t) { for (let i = 0; i < NC; i++) { const c = cd[i]; dm.position.set(c[0] + Math.sin(t * .8 + c[3]) * .4, 7 - ((7 - c[1] + t * c[4]) % 7), c[2]); dm.rotation.set(t * 2 + c[3], t + c[3], 0); dm.updateMatrix(); conf.setMatrixAt(i, dm.matrix); } conf.instanceMatrix.needsUpdate = true; }
  function step(dt) { clock += dt; uni.uT.value = clock; confetti(clock); draw(dt); }
  function loop(ts) { raf = 0; if (!seen || document.hidden) return; step(Math.min(.05, (ts - last) / 1000 || .016)); last = ts; raf = requestAnimationFrame(loop); }
  const wake = () => { if (!raf && !calm && !window.__still) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  confetti(0); size();
  const ro = new ResizeObserver(size); ro.observe(box);
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }); io.observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  window.stadium = { step, go };   // 화면 점검용
  box.classList.add('ready');
})();
