/* =====================================================================
   NEXORA · kit 3D (three.js r147)
   Peças, mascote, foguete e luz. Usado na abertura e no foguete do final.
   ===================================================================== */
(function (w) {
  if (!w.THREE) return;
  const T = w.THREE, C = { sun:'#ffc61a', ink:'#1a0d42', violet:'#6d3bff', lilac:'#b9a3ff', coral:'#ff5a4d', cyan:'#28c8ff', mint:'#3fe0a8', white:'#ffffff', pink:'#ff86c8' };
  const LIMB = '#9a7bff', cache = {};
  const col = c => new T.Color(c).convertSRGBToLinear();
  function mat(c, o) {
    o = o || {}; const k = c + JSON.stringify(o);
    return cache[k] || (cache[k] = new T.MeshStandardMaterial({ color: col(c), roughness: o.r === undefined ? .38 : o.r, metalness: o.m || 0, emissive: col(o.e || '#000'), emissiveIntensity: o.ei || 1, envMapIntensity: .62, transparent: !!o.a, opacity: o.a || 1, side: o.d ? 2 : 0 }));
  }
  function mesh(g, c, o) { const m = new T.Mesh(g, c && c.isMaterial ? c : mat(c, o)); m.castShadow = m.receiveShadow = true; return m; }
  function at(m, x, y, z, rx, ry, rz) { m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); return m; }
  const box = (a, b, d, r, c, o) => mesh(new T.RoundedBoxGeometry(a, b, d, 5, Math.min(r, a / 2.01, b / 2.01, d / 2.01)), c, o);
  const sph = (r, c, o) => mesh(new T.SphereGeometry(r, 36, 26), c, o);
  const cyl = (a, b, h, c, o) => mesh(new T.CylinderGeometry(a, b, h, 40), c, o);
  const tor = (R, r, c, arc, o) => mesh(new T.TorusGeometry(R, r, 16, 48, arc || Math.PI * 2), c, o);
  const cap = (r, l, c, o) => mesh(new T.CapsuleGeometry(r, l, 8, 20), c, o);
  const tube = (pts, r, c, o) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0))), 32, r, 14), c, o);
  const lathe = (pts, c, o) => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 48), c, o);
  function ext(pts, depth, bev, c, o) {
    let s = pts;
    if (Array.isArray(pts)) { s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); }
    const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 20 });
    g.translate(0, 0, -depth / 2); return mesh(g, c, o);
  }
  function grp() { const g = new T.Group(); for (const m of arguments) if (m) g.add(m); return g; }
  /* tela com imagem (ou cor, enquanto a imagem não chega) */
  function screen(W, H, tex, R) {
    R = R || .1; const s = new T.Shape(), x = -W / 2, y = -H / 2;
    s.moveTo(x + R, y); s.lineTo(x + W - R, y); s.quadraticCurveTo(x + W, y, x + W, y + R); s.lineTo(x + W, y + H - R); s.quadraticCurveTo(x + W, y + H, x + W - R, y + H); s.lineTo(x + R, y + H); s.quadraticCurveTo(x, y + H, x, y + H - R); s.lineTo(x, y + R); s.quadraticCurveTo(x, y, x + R, y);
    const g = new T.ShapeGeometry(s, 10), p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + W / 2) / W, (p.getY(i) + H / 2) / H);
    const m = new T.Mesh(g, new T.MeshBasicMaterial(tex ? { map: tex, toneMapped: false } : { color: col(C.violet) }));
    m.setMap = t => { m.material.map = t; m.material.color.set('#fff'); m.material.needsUpdate = true; };
    return m;
  }

  /* ---------- mascote: uma janela de navegador com pernas ---------- */
  function hand(c) {
    const g = grp(at(sph(.25, c), 0, 0, 0));
    [-.16, 0, .16].forEach((x, i) => g.add(at(cap(.085, .2, c), x, .27 - Math.abs(x) * .3, 0, 0, 0, -x * 1.6)));
    g.add(at(cap(.085, .16, c), .27, .04, .05, 0, 0, -1.15)); return g;
  }
  function arm(side, up) {
    const a = grp(), p = up ? [[0, 0], [.42, -.12], [.72, .32], [.78, .82]] : [[0, 0], [.4, -.22], [.55, -.62], [.42, -.98]];
    a.add(tube(p, .1, LIMB)); const h = hand(C.white), e = p[3]; at(h, e[0], e[1] + (up ? .14 : -.14), 0, 0, up ? 0 : 0, up ? -.15 : Math.PI + .2); if (!up) h.scale.x = -1;
    a.add(h); a.hand = h; a.scale.x = side; return a;
  }
  function shoe(c) {
    const s = sph(.36, c); s.scale.set(.8, .62, 1.25);
    const g = grp(at(s, 0, .16, .14), at(box(.62, .15, .98, .07, C.white), 0, -.03, .14), at(tor(.17, .07, C.white), 0, .34, -.08, Math.PI / 2));
    return g;
  }
  function mascot(o) {
    o = o || {}; const g = grp(), b = grp(); g.add(b);
    const Y = o.c || C.sun; b.add(box(3.5, 2.75, .7, .32, Y));
    b.add(at(box(3.12, 2.04, .1, .05, C.ink), 0, .18, .335));
    const s = screen(2.96, 1.88, o.tex, .1); b.add(at(s, 0, .18, .392));
    b.add(at(tor(.17, .042, C.ink, Math.PI), 0, -1.03, .36, 0, 0, Math.PI));
    [['-', C.coral], ['', C.cyan]].forEach((k, i) => b.add(at(sph(.065, k[1]), i ? 1.38 : 1.18, -1.1, .36)));
    b.add(at(box(2.5, 1.5, .3, .15, '#f0a800'), 0, 0, -.38));
    /* olhos que seguem o cursor */
    const eyes = []; [-.52, .52].forEach(x => {
      const e = grp(), ball = sph(.47, C.white, { r: .16 }), piv = grp(at(sph(.25, C.ink, { r: .12 }), 0, 0, .285), at(sph(.07, C.white, { r: .1, e: '#ffffff', ei: .6 }), .09, .11, .5));
      const lid = mesh(new T.SphereGeometry(.505, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2), Y, { d: 1 }); lid.rotation.x = -.62;
      e.add(ball, piv, lid); at(e, x, 1.55, .08); b.add(e); eyes.push({ piv, lid });
    });
    const L = arm(-1, o.left !== 'down'), R = arm(1, o.right !== 'down'); at(L, -1.7, -.25, 0); at(R, 1.7, -.25, 0); b.add(L, R);
    const legs = []; [-.72, .72].forEach(x => { const l = grp(tube(o.sit ? [[0, 0], [x * .35, -.15, .4], [x * .5, -.75, .55]] : [[0, 0], [x * .1, -.4, .03], [0, -.82]], .11, LIMB)), f = shoe(C.coral); at(f, o.sit ? x * .5 : 0, o.sit ? -.95 : -1, o.sit ? .55 : 0, 0, x * .35); l.add(f); at(l, x, -1.3, 0); g.add(l); legs.push(l); });
    return Object.assign(g, { body: b, eyes, L, R, legs, screen: s,
      look(x, y) { eyes.forEach(e => e.piv.rotation.set(-y * .5, x * .6, 0)); },
      blink(k) { eyes.forEach(e => e.lid.rotation.x = -.62 + k * 1.75); } });
  }

  /* ---------- objetos que flutuam ---------- */
  const O = {
    cursor(c) { const k = ext([[0, 0], [0, -1.62], [.38, -1.27], [.65, -1.86], [.93, -1.73], [.67, -1.16], [1.17, -1.12]], .26, .07, c || C.white); k.geometry.center(); return grp(k); },
    chat(c) { const g = grp(box(1.7, 1.15, .42, .3, c || C.cyan), at(ext([[0, 0], [.45, 0], [0, -.42]], .22, .05, c || C.cyan), -.52, -.5, 0)); [-.4, 0, .4].forEach(x => g.add(at(sph(.13, C.white), x, .02, .2))); return g; },
    heart(c) { const s = new T.Shape(); s.moveTo(0, -.75); s.bezierCurveTo(-1.35, .1, -.75, .95, 0, .35); s.bezierCurveTo(.75, .95, 1.35, .1, 0, -.75); return grp(ext(s, .22, .16, c || C.coral)); },
    star(c) { const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .42 : .85; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return grp(ext(p, .16, .12, c || C.sun)); },
    code(c) { const g = grp(box(1.75, 1.3, .3, .24, c || C.violet)), t = (p) => at(tube(p, .075, C.white), 0, 0, .2);
      [[[-.3, .3], [-.58, 0], [-.3, -.3]], [[.3, .3], [.58, 0], [.3, -.3]]].forEach(p => { g.add(t([p[0], p[1]].map(q => q))); g.add(t([p[1], p[2]])); }); g.add(t([[.1, .33], [-.1, -.33]])); return g; },
    phone(tex, c) { const g = grp(box(1.3, 2.6, .24, .22, c || C.coral), at(box(1.14, 2.42, .06, .03, C.ink), 0, 0, .105)); const s = screen(1.06, 2.32, tex, .12); g.add(at(s, 0, 0, .142)); g.add(at(box(.3, .07, .02, .01, C.ink), 0, 1.06, .15)); g.screen = s; return g; },
    ring(c) { return grp(tor(.55, .2, c || C.mint)); },
    rocket() {
      const g = grp(lathe([[0, -1.5], [.5, -1.5], [.72, -.9], [.8, -.1], [.7, .7], [.42, 1.35], [0, 1.85]].reduce((a, p, i, r) => { if (i < 2 || i > 5) a.push(p); else a.push(p); return a; }, []), C.white));
      const cv = new T.SplineCurve([[.5, -1.5], [.74, -.9], [.8, -.1], [.68, .72], [.4, 1.38], [0, 1.9]].map(p => new T.Vector2(p[0], p[1]))).getPoints(40);
      g.children[0].geometry = new T.LatheGeometry([new T.Vector2(0, -1.5)].concat(cv), 48);
      const nose = cv.filter(p => p.y > .95).map(p => new T.Vector2(p.x + (p.x > .02 ? .02 : 0), p.y + .012)); g.add(mesh(new T.LatheGeometry(nose, 48), C.coral, { d: 1 }));
      g.add(at(tor(.79, .055, C.violet), 0, -.35, 0, Math.PI / 2));
      g.add(at(tor(.3, .085, C.violet), 0, .32, .69, -.12), at(sph(.28, C.cyan, { r: .1 }), 0, .32, .62));
      for (let i = 0; i < 3; i++) { const f = ext([[0, .5], [.62, -.25], [.66, -.95], [0, -.55]], .1, .06, C.violet), h = grp(at(f, .66, -.85, 0)); h.rotation.y = i * Math.PI * 2 / 3 + Math.PI / 2 + .5; g.add(h); }
      g.add(at(cyl(.42, .56, .3, C.ink), 0, -1.62, 0)); const fl = grp(); [[.42, 1.5, C.coral], [.3, 1.1, C.sun], [.16, .7, C.white]].forEach((k, i) => fl.add(at(lathe([[0, -k[1]], [k[0] * .55, -k[1] * .45], [k[0], -.1], [k[0] * .7, .1], [0, .12]], k[2], { e: k[2], ei: .75 }), 0, 0, 0)));
      fl.children.forEach((m, i) => { m.scale.z = 1; m.material.depthWrite = true; m.renderOrder = i; m.position.z = i * .16; }); at(fl, 0, -1.8, 0); g.add(fl); g.flame = fl; return g;
    }
  };

  /* ---------- palco ---------- */
  function stage(canvas, o) {
    o = o || {}; const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: !!o.keep, powerPreference: 'high-performance' });
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const p = new T.PMREMGenerator(r), env = p.fromScene(new T.RoomEnvironment(), .04).texture; p.dispose(); return { r, env };
  }
  function scene(env, span) {
    const s = new T.Scene(); s.environment = env; span = span || 5;
    const k = new T.DirectionalLight(0xffffff, 1.0); k.position.set(-4, 8, 7); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.radius = 5; k.shadow.bias = -.0006; k.shadow.normalBias = .03; Object.assign(k.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: .5, far: 30 });
    const rim = new T.DirectionalLight(col('#a98bff'), .9); rim.position.set(6, 2, -5); s.add(k, rim, new T.AmbientLight(col('#cbbcff'), .2)); s.key = k; return s;
  }
  /* cena da abertura: mascote + objetos em volta */
  function hero(t) {
    const g = grp(), m = mascot({ tex: t[0], left: 'down' }), f = [];
    m.position.y = -.6; m.scale.setScalar(1.2); g.add(m);
    [['phone', -3.6, .9, -1.1, .12, .5, .1, .92, t[1]], ['chat', 3.05, 3.1, -.6, .05, -.4, -.08, .95], ['cursor', 3.25, -2.1, 1.1, 0, -.3, .1, .82, C.coral], ['heart', -2.6, 3.35, -.2, 0, .4, .2, .72], ['star', -3.3, -2.75, .5, .1, .3, -.2, .62], ['code', 4.3, 1.35, -1.9, 0, -.55, .08, .82], ['ring', .5, 4.2, -1.8, .7, .3, 0, .62], ['rocket', -.95, 4.35, -2.6, 0, 0, -.7, .5]].forEach((k, i) => {
      const n = k[0] === 'phone' ? O.phone(k[8], C.coral) : O[k[0]](k[8]), h = grp(n); at(h, k[1], k[2], k[3], k[4], k[5], k[6]); h.scale.setScalar(k[7]); h.home = h.position.clone(); h.rot = h.rotation.clone(); h.ph = i * 1.3; h.depth = 1 + (k[3] + 2) * .18; g.add(h); f.push(h);
    });
    g.mascot = m; g.floats = f; g.fov = 26; g.dist = 21.5; return g;
  }
  /* cena do final: o foguete carrega o site */
  function launch(t) {
    const g = grp(), r = O.rocket(), m = mascot({ tex: t[0], sit: 1 }), all = grp(r, m), puffs = []; r.scale.setScalar(1.75); m.scale.setScalar(.8); at(m, 1.05, .75, 1.75, -.02, -.12, .06); m.L.rotation.z = -.15;
    all.rotation.z = -.5; all.position.set(-.25, .1, 0); g.add(all);
    for (let i = 0; i < 9; i++) { const s = sph(.34 + (i % 3) * .16, [C.white, C.lilac, C.white][i % 3], { r: .8 }); at(s, -2.3 - i * .16 + (i % 3) * .35, -3.1 - (i % 4) * .28, (i % 3 - 1) * .6); s.home = s.position.clone(); s.castShadow = false; g.add(s); puffs.push(s); }
    const f = [['star', 3.1, 3, -1, .6], ['ring', -3.1, 2.2, -.8, .6], ['star', 3.5, -2.3, 0, .4, C.coral], ['heart', -3.6, -.4, -.5, .5]].map((k, i) => { const h = grp(O[k[0]](k[5])); at(h, k[1], k[2], k[3], .2, .3, .2); h.scale.setScalar(k[4]); h.home = h.position.clone(); h.rot = h.rotation.clone(); h.ph = i * 1.7; h.depth = 1; g.add(h); return h; });
    g.ship = all; g.rocket = r; g.mascot = m; g.puffs = puffs; g.floats = f; g.fov = 26; g.dist = 21.5; return g;
  }
  w.NX3D = { hero, launch, T, C, col, mat, mesh, at, box, sph, cyl, tor, cap, tube, lathe, ext, grp, screen, hand, mascot, O, stage, scene };
})(window);
