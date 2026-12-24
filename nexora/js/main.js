/* =====================================================================
   NEXORA WEB STUDIO · interações
   ===================================================================== */

/* >>> CONFIGURE AQUI <<<
   Link do formulário de orçamento (Google Forms). Todos os botões de pedir site abrem este link
   em uma nova aba. O mesmo endereço também está escrito no index.html, para funcionar mesmo sem JavaScript. */
const NEXORA = { orcamento: 'https://forms.gle/tVhgDbtNgaAkYZ65A' };

{
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const root = document.documentElement, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* As animações funcionam em todos os aparelhos. Com "reduzir movimento" ligado no sistema,
     elas continuam, mas sem deslocamentos grandes (parallax, inclinação e cursor). */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) root.classList.add('nx-calm');
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const mouse = { x: 0, y: 0, px: innerWidth / 2, py: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2, ok: false };
  const paused = false; let vh = innerHeight, vw = innerWidth;
  const ver = (els, fn, o) => { const io = new IntersectionObserver(es => es.forEach(e => fn(e, io)), o || { rootMargin: '0px 0px -10% 0px' }); els.forEach(e => e && io.observe(e)); return io; };

  /* ---------- menu e topo ---------- */
  const menu = $('#nxMenu'), burger = $('#nxBurger'), top = $('#nxTop'); let last = 0;
  const abre = on => { menu.classList.toggle('is-open', on); burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu'); document.body.style.overflow = on ? 'hidden' : ''; };
  burger.onclick = () => abre(!menu.classList.contains('is-open'));
  menu.addEventListener('click', e => e.target.closest('a') && abre(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { abre(false); burger.focus(); } });
  matchMedia('(min-width:1081px)').addEventListener('change', () => abre(false));

  /* animações sempre ligadas: limpa uma pausa antiga que tenha ficado salva no navegador */
  try { localStorage.removeItem('nxPause'); } catch (e) {}

  /* ---------- céu estrelado ---------- */
  const sky = $('#nxStars'), sx = sky.getContext('2d'); let stars = [], shoot = null;
  const semeia = () => { const d = Math.min(devicePixelRatio || 1, 1.5); sky.width = vw * d; sky.height = vh * d; sx.setTransform(d, 0, 0, d, 0, 0); const n = Math.round(vw * vh / 6500); stars = Array.from({ length: n }, (_, i) => ({ x: Math.random() * vw, y: Math.random() * vh, z: [.15, .4, .8][i % 3], r: [.7, 1.1, 1.7][i % 3], t: Math.random() * 6, c: i % 9 === 0 ? '#ffcc29' : i % 7 === 0 ? '#9be8ff' : '#ffffff' })); };
  function ceu(t) {
    sx.clearRect(0, 0, vw, vh); const sy = scrollY, k = calm ? .35 : 1;
    for (const s of stars) { const y = ((s.y - sy * s.z * .35 * k) % vh + vh) % vh, x = s.x + (calm ? 0 : (mouse.cx / vw - .5) * -30 * s.z); sx.globalAlpha = .45 + Math.sin(t * 1.6 + s.t) * .35; sx.fillStyle = s.c; sx.beginPath(); sx.arc(x, y, s.r, 0, 7); sx.fill(); }
    if (!calm) { if (!shoot && Math.random() < .004) shoot = { x: Math.random() * vw, y: Math.random() * vh * .5, l: 0 }; if (shoot) { shoot.l += .022; const a = shoot.l, x = shoot.x + a * 420, y = shoot.y + a * 200; const g = sx.createLinearGradient(x - 120, y - 57, x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.9)'); sx.globalAlpha = 1 - a; sx.strokeStyle = g; sx.lineWidth = 2; sx.beginPath(); sx.moveTo(x - 120, y - 57); sx.lineTo(x, y); sx.stroke(); if (a >= 1) shoot = null; } }
    sx.globalAlpha = 1;
  }
  semeia();

  /* ---------- entradas ---------- */
  ver($$('[data-r]'), (e, io) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  setTimeout(() => $$('[data-r]').forEach(e => { const r = e.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) e.classList.add('on'); }), 1500);

  /* ---------- busca que digita sozinha ---------- */
  const busca = $('[data-type]'), frase = busca.dataset.type; let bn = 0, bvis = false; busca.textContent = frase;
  ver([busca], e => bvis = e.isIntersecting, {});
  setInterval(() => { if (!bvis || paused) return; bn = (bn + 1) % (frase.length + 22); busca.textContent = frase.slice(0, Math.min(bn, frase.length)); }, 110);

  /* ---------- "isso acontece aí?" ---------- */
  const dores = $$('[data-dor]'), res = $('#nxRes');
  const falas = ['Pode ser sincero, ninguém tá vendo.', 'Só 1? Isso a gente resolve fácil.', '2 de 6. Um site bem feito dá conta.', '3 de 6. Tem cliente escapando aí.', '4! Sua marca é melhor do que parece online.', '5 de 6. Bora virar esse jogo?', 'Bingo! E todas têm solução.'];
  dores.forEach(d => d.onchange = () => { res.textContent = falas[dores.filter(x => x.checked).length]; res.classList.remove('pop'); res.offsetWidth; res.classList.add('pop'); setTimeout(() => res.classList.remove('pop'), 300); });

  /* ---------- antes e depois ---------- */
  const ba = $('#nxBA'), bar = $('#nxBAr'); let mexeu = false;
  const pos = v => { ba.style.setProperty('--x', v + '%'); bar.value = v; bar.setAttribute('aria-valuetext', v < 50 ? 'Mais antes' : 'Mais depois'); };
  bar.addEventListener('input', () => { mexeu = true; pos(+bar.value); });
  ver([ba], (e, io) => { if (!e.isIntersecting) return; io.disconnect(); const seq = [[50, 88, 900], [88, 12, 1400], [12, 50, 900]]; let i = 0, t0 = 0;
    const passo = t => { if (mexeu) return; if (!t0) t0 = t; const [a, b, d] = seq[i], k = Math.min(1, (t - t0) / d), e2 = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; pos(Math.round(a + (b - a) * e2)); if (k >= 1) { i++; t0 = 0; if (i >= seq.length) return; } requestAnimationFrame(passo); };
    setTimeout(() => requestAnimationFrame(passo), 500); }, { threshold: .5 });

  /* ---------- objetos 3D dos serviços giram com o cursor ou sozinhos ---------- */
  const turns = $$('[data-turn]').map((el, i) => ({ el, a: el.closest('a'), f: 7, t: 7, vis: false, hov: false, ph: i }));
  ver(turns.map(t => t.el), e => turns.find(t => t.el === e.target).vis = e.isIntersecting, {});
  turns.forEach(t => { t.a.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = t.a.getBoundingClientRect(); t.hov = true; t.t = (1 - (e.clientX - r.left) / r.width) * 14; }); t.a.addEventListener('pointerleave', () => t.hov = false); });

  /* ---------- diferenciais: o tema muda conforme a rolagem ----------
     Computador: a seção fica fixa e cada trecho de rolagem mostra um tema.
     Celular: a imagem fica presa no topo e o tema que passa pelo meio da tela é o ativo. */
  const dsec = $('#diferenciais'), dpin = $('#nxDifPin'), dlist = $('#nxDifL'), lab = $('#nxLab'), difs = $$('.nx-difb'); let difI = 0, difFixo = false;
  const mostra = i => { if (i === difI && lab.dataset.m === difs[i].dataset.m) return; difI = i; difs.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); lab.dataset.m = difs[i].dataset.m; };
  function medeDif() { difFixo = vw > 860 && vh >= 600; dsec.classList.toggle('nx-difon', difFixo); dpin.style.height = difFixo ? Math.round(vh + difs.length * vh * .38) + 'px' : ''; }
  function difRola() {
    let i = difI;
    if (difFixo) { const r = dpin.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, dpin.offsetHeight - vh), 0, 1); dlist.style.setProperty('--dp', p.toFixed(3)); i = Math.min(difs.length - 1, Math.floor(p * difs.length)); }
    else { const lb = Math.max(0, lab.getBoundingClientRect().bottom), linha = lb + (vh - lb) * .3; let best = 1e9; difs.forEach((b, k) => { const r = b.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - linha); if (d < best) { best = d; i = k; } }); dlist.style.setProperty('--dp', (i / (difs.length - 1)).toFixed(3)); }
    mostra(i);
  }
  difs.forEach((b, i) => b.onclick = () => {
    if (difFixo) { const top = dpin.getBoundingClientRect().top + scrollY; scrollTo({ top: top + (i + .5) / difs.length * (dpin.offsetHeight - vh), behavior: 'smooth' }); }
    else { const lb = Math.max(0, lab.getBoundingClientRect().bottom), linha = lb + (vh - lb) * .3, r = b.getBoundingClientRect(); scrollBy({ top: r.top + r.height / 2 - linha, behavior: 'smooth' }); }
    mostra(i);
  });

  /* ---------- nichos: rolagem vira movimento lateral ---------- */
  const nsec = $('#nichos'), pin = $('#nxPin'), tr = $('#nxTrilho'), nis = $$('.nx-ni', tr), chips = $$('#nxChips button'), prev = $('#nxPrev'), next = $('#nxNext'), prog = $('#nxProg');
  let livre = false, maxTx = 0, ni = -1;
  function medeTrilho() {
    livre = vw < 861 || vh < 560; nsec.classList.toggle('nx-free', livre); tr.style.setProperty('--tx', 0);
    if (livre) { pin.style.height = ''; return; }
    const ult = nis[nis.length - 1]; tr.style.setProperty('--pr', Math.max(0, vw / 2 - ult.offsetWidth / 2) + 'px'); maxTx = Math.max(0, centro0(nis.length - 1)); pin.style.height = (vh + maxTx) + 'px';
  }
  const centro0 = i => nis[i].offsetLeft + nis[i].offsetWidth / 2 - vw / 2;
  const centro = i => clamp(nis[i].offsetLeft + nis[i].offsetWidth / 2 - vw / 2, 0, maxTx);
  function vai(i) {
    i = clamp(i, 0, nis.length - 1);
    if (livre) { const e = nis[i]; tr.scrollTo({ left: e.offsetLeft - (tr.clientWidth - e.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); return; }
    const y = pin.getBoundingClientRect().top + scrollY + i / (nis.length - 1) * (pin.offsetHeight - vh); scrollTo({ top: y + 2, behavior: calm ? 'auto' : 'smooth' });
  }
  function trilho() {
    let tx = 0, c, fi = -1;
    if (livre) { c = tr.scrollLeft + tr.clientWidth / 2; prog.style.width = clamp(tr.scrollLeft / Math.max(1, tr.scrollWidth - tr.clientWidth), 0, 1) * 90 + 10 + '%'; }
    else { const p = clamp(-pin.getBoundingClientRect().top / Math.max(1, pin.offsetHeight - vh), 0, 1); const f = p * (nis.length - 1), a = Math.floor(f), b2 = Math.min(nis.length - 1, a + 1); tx = clamp(centro0(a) + (centro0(b2) - centro0(a)) * (f - a), 0, maxTx); fi = Math.round(f); tr.style.setProperty('--tx', tx.toFixed(1)); c = tx + vw / 2; prog.style.width = p * 90 + 10 + '%'; }
    let best = 1e9, bi = 0;
    nis.forEach((e, i) => { const d = (e.offsetLeft + e.offsetWidth / 2 - c) / e.offsetWidth, k = clamp(d, -1, 1); e.style.setProperty('--d', Math.abs(k).toFixed(3)); e.style.setProperty('--s', k.toFixed(3)); if (Math.abs(d) < best) { best = Math.abs(d); bi = i; } });
    if (fi >= 0) bi = fi;
    if (bi !== ni) { ni = bi; chips.forEach((b, i) => b.setAttribute('aria-pressed', i === ni)); const u = $('#nxChips'), b = chips[ni]; if (u.scrollWidth > u.clientWidth + 4) u.scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' }); prev.disabled = ni === 0; next.disabled = ni === nis.length - 1; }
  }
  tr.addEventListener('scroll', () => livre && requestAnimationFrame(trilho), { passive: true });
  chips.forEach((b, i) => b.onclick = () => vai(i)); prev.onclick = () => vai(ni - 1); next.onclick = () => vai(ni + 1);
  tr.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); vai(ni + d); } });

  /* ---------- painéis, abertura, projetos e linha do tempo ---------- */
  const panels = $$('[data-panel]'), devs = $$('[data-par]'), hero = $('#nxHeroSec'), tl = $('#nxTl'), ets = $$('.nx-et');
  function rola() {
    const y = scrollY; top.classList.toggle('is-solid', y > 30); if (!menu.classList.contains('is-open')) top.classList.toggle('is-hid', y > last + 2 && y > 600); if (Math.abs(y - last) > 2) last = y;
    hero.style.setProperty('--hp', calm ? 0 : clamp(y / vh, 0, 1).toFixed(3));
    panels.forEach(p => { const r = p.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) return; p.style.setProperty('--ps', calm ? 1 : (.93 + .07 * clamp((vh - r.top) / (vh * .7), 0, 1)).toFixed(4)); });
    devs.forEach(d => { const r = d.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) d.style.setProperty('--sc', calm ? 0 : (((r.top + r.height / 2) / vh - .5) * -1).toFixed(3)); });
    const r = tl.getBoundingClientRect(), tp = clamp((vh * .75 - r.top) / (r.height || 1), 0, 1); tl.style.setProperty('--tp', tp.toFixed(3)); ets.forEach((e, i) => e.classList.toggle('act', tp >= i / (ets.length - 1) - .02));
    trilho(); difRola();
  }
  addEventListener('scroll', rola, { passive: true });
  addEventListener('resize', () => { if (innerWidth === vw && Math.abs(innerHeight - vh) < 120) return; vw = innerWidth; vh = innerHeight; semeia(); medeTrilho(); medeDif(); rola(); });
  medeTrilho(); medeDif(); rola(); addEventListener('load', () => { medeTrilho(); medeDif(); rola(); });

  /* ---------- cursor ---------- */
  const cur = $('#nxCursor');
  addEventListener('pointermove', e => { mouse.px = e.clientX; mouse.py = e.clientY; mouse.ok = true; mouse.x = e.clientX / vw * 2 - 1; mouse.y = 1 - e.clientY / vh * 2; if (e.pointerType === 'mouse' && fine && !calm) { cur.classList.toggle('on', !e.target.closest('input,textarea,select')); cur.classList.toggle('big', !!e.target.closest('a,button,label,summary')); } }, { passive: true });
  root.addEventListener('pointerleave', () => cur.classList.remove('on'));

  /* ---------- relógio único da página ---------- */
  const cenas = [];
  function quadro(ms) {
    requestAnimationFrame(quadro); if (paused || document.hidden) return; const t = ms / 1000;
    mouse.cx += (mouse.px - mouse.cx) * .18; mouse.cy += (mouse.py - mouse.cy) * .18; if (cur.classList.contains('on')) cur.style.transform = 'translate(' + mouse.cx.toFixed(1) + 'px,' + mouse.cy.toFixed(1) + 'px)';
    ceu(t);
    turns.forEach(k => { if (!k.vis) return; if (!k.hov) k.t = 7 + Math.sin(t * .8 + k.ph) * (calm ? 3 : 6); k.f += (k.t - k.f) * .14; k.el.style.setProperty('--f', Math.round(clamp(k.f, 0, 14))); });
    if (fine && !calm) devs.forEach(d => { d.style.setProperty('--x', mouse.x.toFixed(3)); d.style.setProperty('--y', (-mouse.y).toFixed(3)); });
    cenas.forEach(c => c.vis && c.draw(t));
  }
  requestAnimationFrame(quadro);

  /* ---------- 3D: mascote na abertura e foguete no final ----------
     A página abre com imagens animadas; o 3D entra depois, se o aparelho tiver WebGL. */
  const temGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  const js = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });
  let kit; const carrega = () => kit || (kit = js('/nexora/js/three.min.js').then(() => js('/nexora/js/three-extras.js')).then(() => Promise.all([js('/nexora/js/nexora3d.js'), js('/nexora/js/telas.js')])).then(() => {
    const T = THREE, tl2 = new T.TextureLoader(), tx = u => new Promise((ok, no) => tl2.load(u, t => { t.encoding = T.sRGBEncoding; t.anisotropy = 4; ok(t); }, 0, no));
    return Promise.all([Promise.all(NX_TELAS.sites.map(tx)), tx(NX_TELAS.celular)]);
  }));
  function monta(box, make, anim) {
    return carrega().then(tex => {
      const K = NX3D, cv = $('canvas', box), st = K.stage(cv), sc = K.scene(st.env, 6), g = make(K, tex), pai = new K.T.Group(), cam = new K.T.PerspectiveCamera(g.fov, 1, 1, 60); pai.add(g); sc.add(pai); cam.position.z = g.dist;
      const tam = () => { const w = box.clientWidth; if (w) { st.r.setPixelRatio(Math.min(devicePixelRatio || 1, vw < 860 ? 1.5 : 1.75)); st.r.setSize(w, w, false); } }; new ResizeObserver(tam).observe(box); tam();
      let mx = 0, my = 0;
      const c = { vis: false, draw(t) {
        const r = box.getBoundingClientRect(), tx = mouse.ok && fine ? clamp((mouse.px - r.left - r.width / 2) / vw * 1.7, -1, 1) : Math.sin(t * .7) * .6, ty = mouse.ok && fine ? clamp((r.top + r.height * .42 - mouse.py) / vh * 1.7, -1, 1) : Math.sin(t * .9) * .3;
        mx += (tx - mx) * .08; my += (ty - my) * .08; const amp = calm ? .4 : 1; pai.rotation.set(-my * .1 * amp, mx * .2 * amp, 0);
        g.floats.forEach(f => { f.position.set(f.home.x + mx * .22 * f.depth * amp, f.home.y + Math.sin(t * 1.1 + f.ph) * .16 + my * .16 * f.depth * amp, f.home.z); f.rotation.set(f.rot.x + Math.sin(t * .8 + f.ph) * .12, f.rot.y + Math.sin(t * .6 + f.ph) * .3, f.rot.z + Math.cos(t * .9 + f.ph) * .07); });
        const b = t % 4.3; g.mascot.look(mx, my); g.mascot.blink(b < .18 ? Math.sin(b / .18 * Math.PI) : 0);
        anim(g, t); st.r.render(sc, cam); } };
      c.draw(performance.now() / 1000); box.classList.add('is-live'); cenas.push(c); ver([box], e => c.vis = e.isIntersecting, {});
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); box.classList.remove('is-live'); c.vis = false; }); return { g, tex };
    }).catch(() => box.classList.remove('is-live'));
  }
  const leve = navigator.connection && navigator.connection.saveData;
  let pulo = 0, site = 0;
  if (temGL && !leve) {
    const inicia = () => setTimeout(() => monta($('#nxHero'), (K, t) => K.hero([t[0][0], t[1]]), (g, t) => {
      const m = g.mascot, k = Math.min(1, (performance.now() - pulo) / 620), j = pulo && k < 1 ? Math.sin(k * Math.PI) : 0; m.position.y = -.6 + j * 1.05; m.rotation.y = pulo && k < 1 ? (1 - Math.pow(1 - k, 3)) * Math.PI * 2 : 0;
      m.R.rotation.z = Math.sin(t * 5) * .16 * (t % 6 < 2.6 ? 1 : .15); m.body.position.y = Math.sin(t * 2.2) * .045; m.body.rotation.z = Math.sin(t * 1.1) * .018; m.legs.forEach((l, i) => l.rotation.x = j * (i ? .5 : -.5));
    }).then(o => { if (o && o.g) $('#nxPoke').onclick = () => { if (performance.now() - pulo < 640) return; pulo = performance.now(); $('#nxHero').classList.add('is-poked'); setTimeout(() => o.g.mascot.screen.setMap(o.tex[0][site = (site + 1) % o.tex[0].length]), 260); }; }), 300);
    document.readyState === 'complete' ? inicia() : addEventListener('load', inicia);
    ver([$('#nxFog')], (e, io) => { if (!e.isIntersecting) return; io.disconnect(); monta($('#nxFog'), (K, t) => K.launch([t[0][1]]), (g, t) => {
      g.ship.position.set(-.25 + Math.sin(t * 1.3) * .12, .1 + Math.sin(t * 1.9) * .2, 0); g.ship.rotation.z = -.5 + Math.sin(t * 1.2) * .035; g.rocket.flame.scale.set(1, 1 + Math.sin(t * 31) * .1 + Math.sin(t * 17) * .08, 1); g.mascot.R.rotation.z = Math.sin(t * 5) * .2;
      g.puffs.forEach((p, i) => { const k = (t * .42 + i / g.puffs.length) % 1; p.position.set(-1.75 - k * 1.5 + Math.sin(i * 2.3) * .55 * k, -2.35 - k * 1.9, p.home.z); p.scale.setScalar(Math.sin(Math.min(1, k * 1.15) * Math.PI) + .001); });
    }); }, { rootMargin: '500px' });
  }

  /* ---------- botões de orçamento ---------- */
  if (NEXORA.orcamento) $$('[data-orc]').forEach(a => { a.href = NEXORA.orcamento; a.target = '_blank'; a.rel = 'noopener'; });
}
