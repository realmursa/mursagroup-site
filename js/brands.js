/* Mursa Group · mundos da Lasta Design, da Nexora Web Studio e da Veltrix Software */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; // continua animando, só mais devagar
  const rnd = (a, b) => a + Math.random() * (b - a);

  // roda só enquanto o elemento está na tela
  const whenVisible = (el, on, off, margin) => {
    if (!el) return;
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? on() : off && off())), { rootMargin: margin || "80px 0px" }).observe(el);
  };

  /* ---------- faixas infinitas (mesma lógica das outras faixas do site) ---------- */
  function fillLoop(track, chunk, speed) {
    if (!track) return;
    const build = () => {
      track.innerHTML = chunk;
      const one = Math.max(1, track.scrollWidth);
      const need = Math.max(innerWidth, screen.width || 0) * 1.25;
      const n = Math.max(1, Math.ceil(need / one));
      track.innerHTML = chunk.repeat(n * 2);
      if (speed) track.style.animationDuration = ((one * n) / speed).toFixed(1) + "s";
    };
    build();
    let rt = 0, lastW = innerWidth;
    addEventListener("resize", () => { if (Math.abs(innerWidth - lastW) < 40) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(build, 200); });
    if (document.fonts) document.fonts.ready.then(build);
  }
  const words = (list, cls, mark) => list.map((t, k) => `<span class="${cls}" style="--i:${k}">${esc(t)}<i aria-hidden="true">${mark}</i></span>`).join("");
  fillLoop($("#laBand"), words(["Lasta Design", "Impossível de esquecer", "Branding", "Motion", "Camisas", "Zero fórmula pronta"], "la-bw", "✦"), 70);
  fillLoop($("#nxBand"), words(["Nexora Web Studio", "Outro nível", "Websites inteligentes", "Design estratégico", "Resultados reais"], "nx-bw", "★"), 70);
  fillLoop($("#vxBand"), words(["Veltrix Software", "Tecnologia que transforma possibilidades em realidade", "Poderoso por dentro", "Simples por fora"], "vx-bw", "◆"), 70);
  fillLoop($("#vxStack"), ["Python", "JavaScript", "TypeScript", "Java", "Kotlin", "Swift", "C#", "C++", "Dart", "PHP", "React", "Next.js", "React Native", "Flutter", "Electron", ".NET", "Node.js", "Django", "FastAPI", "Spring Boot", "Qt", "PostgreSQL", "MySQL", "MongoDB", "SQLite", "Firebase", "Redis", "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "CI/CD"].map((t) => `<span>${esc(t)}</span>`).join(""), 40);

  /* ==================== LASTA ==================== */
  const la = $("#lasta");
  if (la) {
    // letras gigantes: cada uma chega de um lugar e tem um estilo; ao passar/tocar, troca de estilo
    const giant = $("#laGiant"), letters = $$(".la-l", giant);
    const STY = ["s0", "s1", "s2", "s3", "s4", "s5"];
    letters.forEach((l, i) => {
      l.style.setProperty("--n", i);
      l.style.setProperty("--dx", rnd(-60, 60).toFixed(0) + "vw");
      l.style.setProperty("--dy", rnd(-30, 40).toFixed(0) + "vh");
      l.style.setProperty("--dr", rnd(-180, 180).toFixed(0) + "deg");
      l.dataset.s = i % STY.length; l.classList.add(STY[i % STY.length]);
      const swap = () => {
        l.classList.remove(STY[l.dataset.s]);
        l.dataset.s = (+l.dataset.s + 1 + Math.floor(Math.random() * 3)) % STY.length;
        l.classList.add(STY[l.dataset.s]);
        l.classList.remove("is-jump"); void l.offsetWidth; l.classList.add("is-jump");
      };
      l.addEventListener("pointerenter", swap);
      l.addEventListener("click", swap);
      l.addEventListener("animationend", (e) => { if (e.animationName === "laJump") l.classList.remove("is-jump"); });
    });
    new IntersectionObserver((es, o) => es.forEach((e) => { if (!e.isIntersecting) return; setTimeout(() => giant.classList.add("is-ready"), 1100 + letters.length * 90); o.disconnect(); }), { threshold: 0.15 }).observe(la);
    // de vez em quando uma letra troca sozinha (o nome nunca fica parado)
    let auto = 0;
    whenVisible(giant, () => { clearInterval(auto); auto = setInterval(() => { if (giant.classList.contains("is-ready")) letters[Math.floor(Math.random() * letters.length)].dispatchEvent(new Event("click")); }, calm ? 5000 : 2600); }, () => clearInterval(auto));

    // remixar: troca a paleta inteira da seção com uma cortina colorida
    const remix = $("#laRemix");
    remix.addEventListener("click", (e) => {
      const r = la.getBoundingClientRect();
      la.style.setProperty("--wx", ((e.clientX || r.left + r.width / 2) - r.left) + "px");
      la.style.setProperty("--wy", ((e.clientY || r.top + 200) - r.top) + "px");
      la.classList.remove("is-remix"); void la.offsetWidth; la.classList.add("is-remix");
      setTimeout(() => { la.dataset.pal = (+la.dataset.pal + 1) % 3; }, 420);
    });
    la.addEventListener("animationend", (e) => { if (e.animationName === "laWipe") la.classList.remove("is-remix"); });

    // figurinhas: arrastar (mouse) ou tocar para ver o que é cada serviço
    const play = $("#laPlay"), cap = $("#laCap");
    const capTxt = cap.innerHTML;
    let capT = 0;
    const showCap = (st) => {
      st.classList.remove("is-pop"); void st.offsetWidth; st.classList.add("is-pop");
      cap.innerHTML = `<b>✦</b> <span><strong>${esc(st.textContent)}:</strong> ${esc(st.dataset.d)}</span>`;
      cap.classList.add("is-on");
      clearTimeout(capT); capT = setTimeout(() => { cap.innerHTML = capTxt; cap.classList.remove("is-on"); }, 4200);
    };
    let top = 10;
    $$(".la-stk", play).forEach((st) => {
      st.addEventListener("animationend", (e) => { if (e.animationName === "laPop") st.classList.remove("is-pop"); });
      let sx = 0, sy = 0, bx = 0, by = 0, moved = false, drag = false;
      st.addEventListener("pointerdown", (e) => {
        if (!fine || e.button > 0) return;
        drag = true; moved = false; sx = e.clientX; sy = e.clientY;
        bx = parseFloat(st.style.getPropertyValue("--tx")) || 0; by = parseFloat(st.style.getPropertyValue("--ty")) || 0;
        st.setPointerCapture(e.pointerId); st.classList.add("is-drag"); st.style.zIndex = ++top;
      });
      st.addEventListener("pointermove", (e) => {
        if (!drag) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        // mantém a figurinha dentro do playground
        const pr = play.getBoundingClientRect(), r = st.getBoundingClientRect();
        const curX = parseFloat(st.style.getPropertyValue("--tx")) || 0, curY = parseFloat(st.style.getPropertyValue("--ty")) || 0;
        let nx = bx + dx, ny = by + dy;
        const left0 = r.left - curX, top0 = r.top - curY;
        nx = Math.max(pr.left - left0 + 6, Math.min(pr.right - (left0 + r.width) - 6, nx));
        ny = Math.max(pr.top - top0 + 6, Math.min(pr.bottom - (top0 + r.height) - 6, ny));
        st.style.setProperty("--tx", nx.toFixed(1) + "px"); st.style.setProperty("--ty", ny.toFixed(1) + "px");
      });
      const end = () => { if (!drag) return; drag = false; st.classList.remove("is-drag"); if (!moved) showCap(st); };
      st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
      if (!fine) st.addEventListener("click", () => showCap(st));
    });
  }

  /* ==================== NEXORA ==================== */
  const game = $("#nxGame");
  if (game) {
    const screenEl = $("#nxScreen"), site = $(".nx-site", screenEl), bubble = $("#nxBubble"), bot = $("#nxBot");
    const lvlEl = $("#nxLvl"), xp = $("#nxXp"), reset = $("#nxReset"), conf = $("#nxConfetti");
    const adds = $$(".nx-add", game), devBtns = $$(".nx-dev", game);
    const SAY = { nav: "Menu no lugar!", hero: "Banner que chama atenção!", cards: "Vitrine pronta!", cta: "Botão de compra brilhando!" };
    let level = 0, touched = false, demo = 0, sayT = 0;
    const say = (t) => { bubble.classList.add("is-swap"); clearTimeout(sayT); sayT = setTimeout(() => { bubble.textContent = t; bubble.classList.remove("is-swap"); }, 220); };
    const party = () => {
      conf.innerHTML = Array.from({ length: 36 }, () => `<i style="--x:${rnd(0, 100).toFixed(0)}%;--dx:${rnd(-60, 60).toFixed(0)}px;--rot:${rnd(-540, 540).toFixed(0)}deg;--d:${rnd(0, .5).toFixed(2)}s;--c:${["#ffcc29", "#7b4dff", "#3de1ff", "#ff6b6b", "#5cf2b5"][Math.floor(rnd(0, 5))]}"></i>`).join("");
      bot.classList.remove("is-party"); void bot.offsetWidth; bot.classList.add("is-party");
      say("Próximo nível! 🚀");
      reset.hidden = false;
      setTimeout(() => { conf.innerHTML = ""; }, 2600);
    };
    const add = (b, byUser) => {
      const blk = $(`.nx-b[data-b="${b}"]`, site), btn = adds.find((x) => x.dataset.b === b);
      if (!blk || blk.classList.contains("is-on")) return;
      if (byUser) { touched = true; clearInterval(demo); }
      blk.classList.add("is-on"); site.classList.add("has-blocks");
      btn.classList.add("is-done"); btn.setAttribute("aria-pressed", "true");
      level++; lvlEl.textContent = level; lvlEl.classList.remove("is-up"); void lvlEl.offsetWidth; lvlEl.classList.add("is-up");
      xp.style.width = (level / 4 * 100) + "%";
      if (level === 4) party(); else say(SAY[b]);
    };
    const clear = () => {
      $$(".nx-b", site).forEach((b) => b.classList.remove("is-on")); site.classList.remove("has-blocks");
      adds.forEach((b) => { b.classList.remove("is-done"); b.setAttribute("aria-pressed", "false"); });
      level = 0; lvlEl.textContent = "0"; xp.style.width = "0%"; reset.hidden = true; say("Bora montar de novo?");
    };
    adds.forEach((b) => { b.setAttribute("aria-pressed", "false"); b.addEventListener("click", () => add(b.dataset.b, true)); });
    reset.addEventListener("click", () => { touched = true; clear(); });
    devBtns.forEach((b) => b.addEventListener("click", () => {
      screenEl.dataset.dev = b.dataset.dev;
      devBtns.forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
      say({ desk: "No computador fica assim!", tab: "No tablet também!", cel: "E no celular, perfeito!" }[b.dataset.dev]);
    }));
    // se ninguém mexer, o mascote monta sozinho pra mostrar como funciona
    whenVisible(game, () => {
      if (touched || level === 4) return;
      clearInterval(demo);
      setTimeout(() => { if (!touched && level === 0) say("Toca nos blocos aí embaixo!"); }, 1800);
      demo = setInterval(() => {
        if (touched) return clearInterval(demo);
        const next = adds.find((x) => !x.classList.contains("is-done"));
        if (next) add(next.dataset.b, false); else clearInterval(demo);
      }, calm ? 4200 : 2600);
    }, () => clearInterval(demo), "-20% 0px");
    // olhos seguem o cursor (ou passeiam sozinhos no celular)
    const pupils = $$(".nx-pupil", bot);
    const look = (x, y) => pupils.forEach((p) => p.style.transform = `translate(${(x * 4).toFixed(2)}px, ${(y * 3.5).toFixed(2)}px)`);
    if (fine) addEventListener("pointermove", (e) => {
      const r = bot.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.4), d = Math.hypot(dx, dy) || 1;
      look(dx / d, dy / d);
    }, { passive: true });
    else { let a = 0, eye = 0; whenVisible(game, () => { clearInterval(eye); eye = setInterval(() => { a += 1.3; look(Math.cos(a), Math.sin(a * 0.7)); }, 1600); }, () => clearInterval(eye)); }
  }

  /* ==================== VELTRIX ==================== */
  const os = $(".vx-os");
  if (os) {
    // o nome se decifra letra por letra quando a janela liga
    const mark = $("#vxMark"), FINAL = mark.textContent, GLY = "01#$%&*<>/\\{}[]=+";
    const decrypt = () => {
      let f = 0; const total = calm ? 40 : 26;
      const t = setInterval(() => {
        f++;
        mark.textContent = FINAL.split("").map((ch, i) => (f / total > i / FINAL.length ? ch : GLY[Math.floor(Math.random() * GLY.length)])).join("");
        if (f >= total) { clearInterval(t); mark.textContent = FINAL; }
      }, 45);
    };
    new IntersectionObserver((es, o) => es.forEach((e) => { if (!e.isIntersecting) return; setTimeout(decrypt, 1000); o.disconnect(); }), { threshold: 0.15 }).observe(os);

    // console: cada comando roda uma cena
    const scr = $("#vxScreen"), cmds = $$(".vx-cmd", os), outTxt = $("#vxOutTxt");
    const ORDER = ["build", "fast", "safe", "scale"];
    const OUT = { build: "app pronto.", fast: "leve até em PC simples.", safe: "seguro desde o início.", scale: "cresce com você." };
    let cur = 0, autoC = true, t = 0, typer = 0;
    const type = (txt) => { clearInterval(typer); let n = 0; outTxt.textContent = ""; typer = setInterval(() => { n++; outTxt.textContent = txt.slice(0, n); if (n >= txt.length) clearInterval(typer); }, calm ? 45 : 24); };
    const run = (i) => {
      cur = i; const s = ORDER[i];
      scr.dataset.s = s;
      cmds.forEach((c) => { const on = c.dataset.s === s; c.classList.toggle("is-on", on); c.setAttribute("aria-selected", on ? "true" : "false"); });
      const sc = $(`.vx-scene--${s}`, scr); sc.classList.remove("is-run"); void sc.offsetWidth; sc.classList.add("is-run");
      type(OUT[s]);
    };
    cmds.forEach((c, i) => c.addEventListener("click", () => { autoC = false; clearInterval(t); run(i); }));
    // setas do teclado entre os comandos (padrão de abas)
    $(".vx-cmds", os).addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const i = (cur + (e.key === "ArrowRight" ? 1 : ORDER.length - 1)) % ORDER.length;
      autoC = false; clearInterval(t); run(i); cmds[i].focus();
    });
    whenVisible($("#vxConsole"), () => {
      run(cur);
      clearInterval(t);
      if (autoC) t = setInterval(() => run((cur + 1) % ORDER.length), calm ? 7000 : 4200);
    }, () => clearInterval(t));
  }
})();
