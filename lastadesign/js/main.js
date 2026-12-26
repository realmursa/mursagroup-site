/* =====================================================================
   LASTA DESIGN · interações do site
   ===================================================================== */
{
  /* ====== CONTATO ======
     E-mail que recebe os projetos enviados pelo formulário do site (serviço FormSubmit).
     Na 1ª mensagem, o FormSubmit manda um e-mail de ativação para este endereço: é só confirmar.
     Depois, se quiser esconder o e-mail do código, troque pelo código que o FormSubmit enviar. */
  const FORM_EMAIL = "mursagroup@gmail.com";
  /* ===================== */

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  root.classList.add("ls-js");
  const sysCalm = matchMedia("(prefers-reduced-motion: reduce)");
  const calm = () => false;

  /* ---------- menu do celular ---------- */
  const menu = $("#lsMenu"), burger = $("#lsBurger");
  const openMenu = on => { menu.classList.toggle("is-open", on); burger.setAttribute("aria-expanded", on); };
  burger.addEventListener("click", () => openMenu(!menu.classList.contains("is-open")));
  menu.addEventListener("click", e => e.target.closest("a") && openMenu(false));
  addEventListener("keydown", e => e.key === "Escape" && openMenu(false));

  /* ---------- barra do topo: some ao descer, volta quando a rolagem para ---------- */
  const bar = $(".ls-top"); let lastY = scrollY, stop = 0;
  addEventListener("scroll", () => {
    const y = scrollY, down = y > lastY + 2, up = y < lastY - 2;
    if (down && y > 80 && !menu.classList.contains("is-open")) bar.classList.add("is-away");
    if (up || y <= 80) bar.classList.remove("is-away");
    lastY = y; clearTimeout(stop); stop = setTimeout(() => bar.classList.remove("is-away"), 450);
  }, { passive: true });
  bar.addEventListener("focusin", () => bar.classList.remove("is-away"));

  /* ---------- título: letras que pulam ---------- */
  const h1 = $("#lsTitle"); let li = 0;
  h1.setAttribute("aria-label", h1.textContent.trim().replace(/\s+/g, " "));
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map(w =>
    `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="c" style="--i:${li++}">${c}</span>`).join("")}</span>`).join(" ");

  /* ---------- entrada dos elementos e pausa fora da tela ---------- */
  if ("IntersectionObserver" in window) {
    const enter = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); enter.unobserve(e.target); } }), { threshold: .08 });
    $$(".ls-in").forEach(e => enter.observe(e));
    const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("is-off", !e.isIntersecting)), { rootMargin: "120px" });
    $$(".ls-hero,.ls-sec,.ls-end").forEach(e => live.observe(e));
    const here = new IntersectionObserver(es => es.forEach(e => {
      const a = $(`.ls-menu a[href="#${e.target.id}"]`); if (a) a.classList.toggle("is-here", e.isIntersecting);
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$("section[id]").forEach(e => here.observe(e));
  } else $$(".ls-in").forEach(e => e.classList.add("is-in"));

  /* ---------- scroll: profundidade e letreiros ---------- */
  const deep = $$("[data-deep]"), shout = $$(".ls-shout p"); let tick = false;
  const onScroll = () => {
    tick = false; if (calm()) return;
    const y = scrollY, vh = innerHeight;
    if (y < vh * 1.3 && !sysCalm.matches) deep.forEach(d => { d.style.transform = `translateY(${(y * d.dataset.deep).toFixed(1)}px)`; });
    const r = shout[0].parentElement.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) { const p = (vh - r.top) / (vh + r.height);
      shout[0].style.transform = `translateX(${-p * 42}%)`; shout[1].style.transform = `translateX(${-46 + p * 42}%)`; }
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- mouse: olhos, adesivos e bolinha ---------- */
  const tail = $("#lsTail"), tailTxt = $("i", tail), pups = $$(".ls-pup"), sticks = $$(".ls-stick");
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let mx = 0, my = 0, tx = 0, ty = 0, going = false;
    const step = () => {
      tx += (mx - tx) * .2; ty += (my - ty) * .2;
      tail.style.transform = `translate(${tx}px,${ty}px)`;
      if (Math.abs(mx - tx) + Math.abs(my - ty) > .3) requestAnimationFrame(step); else going = false;
    };
    let eyes = false;
    addEventListener("pointermove", e => {
      if (calm()) return;
      mx = e.clientX; my = e.clientY; tail.style.opacity = 1;
      const w = e.target.closest?.("[data-tail]"); tail.classList.toggle("has", !!w); tailTxt.textContent = w ? w.dataset.tail : "";
      if (!going) { going = true; requestAnimationFrame(step); }
      if (!eyes) { eyes = true; requestAnimationFrame(() => { eyes = false;
        const boxes = pups.map(p => p.parentNode.getBoundingClientRect());
        pups.forEach((p, i) => { const b = boxes[i]; if (b.bottom < -50 || b.top > innerHeight + 50 || !b.width) return;
          const a = Math.atan2(my - b.top - b.height / 2, mx - b.left - b.width / 2);
          p.style.transform = `translate(${(Math.cos(a) * 6).toFixed(1)}px,${(Math.sin(a) * 6).toFixed(1)}px)`; });
        if (scrollY < innerHeight) sticks.forEach(s => { const k = +s.dataset.k; s.style.transform = `translate(${(mx / innerWidth - .5) * k + (+s.dataset.x || 0)}px,${(my / innerHeight - .5) * k + (+s.dataset.y || 0)}px)`; });
      }); }
    }, { passive: true });
    document.addEventListener("pointerleave", () => { tail.style.opacity = 0; });
    /* adesivos que dá pra arrastar */
    sticks.forEach(s => s.addEventListener("pointerdown", e => {
      e.preventDefault(); s.setPointerCapture(e.pointerId);
      const x0 = e.clientX - (+s.dataset.x || 0), y0 = e.clientY - (+s.dataset.y || 0);
      const mv = m => { s.dataset.x = m.clientX - x0; s.dataset.y = m.clientY - y0; s.style.transform = `translate(${s.dataset.x}px,${s.dataset.y}px) scale(1.15)`; };
      s.addEventListener("pointermove", mv);
      s.addEventListener("lostpointercapture", () => s.removeEventListener("pointermove", mv), { once: true });
    }));
  }

  /* sem mouse por perto, o Blé olha em volta sozinho */
  let lastMove = 0; addEventListener("pointermove", e => { if (e.pointerType === "mouse") lastMove = Date.now(); }, { passive: true });
  setInterval(() => {
    if (calm() || document.hidden || Date.now() - lastMove < 2500) return;
    const a = Math.random() * 6.28; pups.forEach(p => { p.style.transform = `translate(${(Math.cos(a) * 6).toFixed(1)}px,${(Math.sin(a) * 5).toFixed(1)}px)`; });
  }, 1500);

  /* ---------- confete ---------- */
  const confetti = (x, y, n = 34) => {
    if (calm()) return;
    const cs = ["#d2ff3c", "#ff9ad5", "#2b2fe8", "#ffc928", "#fff3dc"];
    for (let i = 0; i < n; i++) {
      const d = document.createElement("i"); d.className = "ls-c";
      d.style.cssText = `left:${x}px;top:${y}px;background:${cs[i % 5]};border-radius:${i % 3 ? 4 : 50}%`;
      document.body.append(d);
      const a = Math.random() * 6.28, v = 120 + Math.random() * 260, dx = Math.cos(a) * v, dy = Math.sin(a) * v - 160;
      d.animate([{ transform: "scale(0)" }, { transform: `translate(${dx}px,${dy}px) rotate(300deg)`, offset: .45, easing: "ease-in" }, { transform: `translate(${dx * 1.2}px,${dy + 640}px) rotate(700deg)`, opacity: .9 }],
        { duration: 1500 + Math.random() * 700, easing: "cubic-bezier(.1,.7,.4,1)" }).onfinish = () => d.remove();
    }
  };

  /* ---------- resgate do Blé ---------- */
  const art = $("#lsArt"), bleBtn = $("#lsBle"), talk = $("#lsTalk"); let busy = false;
  const wait = ms => new Promise(r => setTimeout(r, calm() ? 0 : ms));
  bleBtn.addEventListener("click", async () => {
    if (busy) return; busy = true;
    if (art.classList.contains("is-up")) {
      art.classList.remove("is-up", "is-grab"); $(".ls-ble", bleBtn).classList.remove("is-free"); talk.textContent = "de novo não!";
      await wait(900); talk.textContent = "me tira daqui!";
    } else {
      talk.textContent = "opa, opa, opa..."; art.classList.add("is-down"); await wait(760);
      art.classList.add("is-grab"); await wait(320);
      art.classList.remove("is-down"); art.classList.add("is-up"); await wait(420);
      $(".ls-ble", bleBtn).classList.add("is-free"); talk.textContent = "agora sim, hein!";
      const b = bleBtn.getBoundingClientRect(); confetti(b.left + b.width / 2, b.top + b.height * .4);
    }
    busy = false;
  });

  /* se ninguém clicar, a garra faz o resgate sozinha */
  let touched = false; bleBtn.addEventListener("click", () => { touched = true; });
  const auto = setInterval(() => {
    if (touched) return clearInterval(auto);
    if (!calm() && !document.hidden && scrollY < innerHeight * .5) bleBtn.click();
  }, 4000);

  /* ---------- diagnóstico ---------- */
  const pains = $$(".ls-pain"), water = $("#lsWater"), dots = $$("#lsMeter i"), swim = $("#lsSwim");
  const VERD = [
    ["Tudo seco por aqui", "Marque uma opção."], ["Pé molhado", "Um ajuste já ajuda."], ["Água no joelho", "Dá pra melhorar."],
    ["Água na cintura", "Hora de agir."], ["Água no peito", "Sua marca precisa de ajuda."], ["Só a cabeça de fora", "Precisa de resgate."],
    ["Glub, glub", "Resgate urgente."], ["S.O.S.!", "Vem com a gente."]
  ];
  const picked = () => pains.filter(p => p.getAttribute("aria-pressed") === "true");
  const diag = () => {
    const n = picked().length;
    water.style.transform = `translateY(${92 - n * 11.6}%)`;
    dots.forEach((d, i) => d.classList.toggle("on", i < n));
    swim.classList.toggle("is-free", n === 0);
    $("#lsVerd").textContent = VERD[n][0]; $("#lsVerdTxt").textContent = VERD[n][1];
  };
  pains.forEach(p => p.addEventListener("click", () => { p.setAttribute("aria-pressed", p.getAttribute("aria-pressed") !== "true"); diag(); }));
  diag();

  /* ---------- antes e depois ---------- */
  const ba = $("#lsBA"), range = $("#lsRange");
  const slide = () => ba.style.setProperty("--x", range.value + "%");
  range.addEventListener("input", slide); slide();

  /* ---------- janelas ---------- */
  const show = d => { d.showModal ? d.showModal() : d.setAttribute("open", ""); d.scrollTop = 0; };
  $$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) (d.close ? d.close() : d.removeAttribute("open")); }));

  let service = "";
  const sd = $("#lsServ");
  $$(".ls-tile").forEach(t => t.addEventListener("click", () => {
    const pic = $("#lsServArt"); pic.replaceChildren($(".ls-s", t).cloneNode(true)); pic.firstChild.classList.add("ls-run");
    pic.style.setProperty("--bg", getComputedStyle(t).backgroundColor);
    service = $(".ls-h3", t).textContent;
    $("#lsServT").textContent = service; $("#lsServP").textContent = t.dataset.long;
    $("#lsServL").replaceChildren(...t.dataset.list.split("|").map(x => Object.assign(document.createElement("li"), { textContent: x })));
    show(sd);
  }));

  const pd = $("#lsWork"), works = $$(".ls-work"); let cur = 0;
  const openWork = i => {
    const vis = works.filter(w => !w.hidden); cur = (i + vis.length) % vis.length; const w = vis[cur];
    const pic = $("#lsWorkArt"); pic.replaceChildren($("svg,img", w).cloneNode(true)); pic.firstChild.removeAttribute("loading"); pic.style.setProperty("--bg", w.style.getPropertyValue("--bg"));
    $("#lsWorkT").textContent = $("b", w).textContent; $("#lsWorkP").textContent = w.dataset.txt;
    if (!pd.open) show(pd);
  };
  works.forEach(w => w.addEventListener("click", () => openWork(works.filter(x => !x.hidden).indexOf(w))));
  $("#lsPrevW").addEventListener("click", () => openWork(cur - 1)); $("#lsNextW").addEventListener("click", () => openWork(cur + 1));
  pd.addEventListener("keydown", e => { if (e.key === "ArrowLeft") openWork(cur - 1); if (e.key === "ArrowRight") openWork(cur + 1); });

  const tabs = $$(".ls-tab");
  tabs.forEach(t => t.addEventListener("click", () => {
    const go = () => {
      tabs.forEach(x => x.setAttribute("aria-pressed", x === t)); const f = t.dataset.f;
      works.forEach(w => { w.hidden = f !== "tudo" && !w.dataset.cat.split(" ").includes(f); });
      $("#lsWall").classList.toggle("is-cut", f !== "tudo");
    };
    document.startViewTransition && !calm() ? document.startViewTransition(go) : go();
  }));

  /* ---------- personagens ---------- */
  const cast = $("#lsCast"), heroes = $$(".ls-hero2");
  const roll = d => cast.scrollBy({ left: d * (heroes[0].offsetWidth + 20), behavior: calm() ? "auto" : "smooth" });
  $("#lsPrev").addEventListener("click", () => roll(-1)); $("#lsNext").addEventListener("click", () => roll(1));
  heroes.forEach(h => h.addEventListener("click", () => {
    const on = h.getAttribute("aria-pressed") !== "true";
    heroes.forEach(x => { x.setAttribute("aria-pressed", x === h && on); $(".ls-pick", x).textContent = x === h && on ? "Escolhido!" : "Sou eu"; });
  }));

  /* ---------- contato: rola até o formulário e já preenche o que a pessoa marcou ---------- */
  const form = $("#lsForm"), done = $("#lsDone"), statusEl = $("#fStatus"), sendBtn = $("#fSend");
  const fill = from => {
    if (from && from.hasAttribute("data-serv") && service) {
      const c = $$('input[name="Serviços"]', form).find(x => x.value === service); if (c) c.checked = true;
    }
    const h = heroes.find(x => x.getAttribute("aria-pressed") === "true");
    if (h) {
      const map = { "Servidores de Discord": "Servidor de Discord", "Times de E-Sports": "Time de E-Sports", "Empresas": "Empresa", "Marcas pessoais": "Marca pessoal", "Criadores de conteúdo": "Criador de conteúdo", "Streamers": "Streamer", "Marcas de roupas": "Marca de roupas", "Comunidades digitais": "Comunidade digital" };
      const r = $$('input[name="Perfil"]', form).find(x => x.value === map[$(".ls-h3", h).textContent]); if (r) r.checked = true;
    }
    $("#fDiag").value = picked().map(x => x.dataset.say).join("; ");
  };
  $$("[data-contact]").forEach(b => {
    b.setAttribute("href", "#contato"); b.removeAttribute("target");
    b.addEventListener("click", e => {
      e.preventDefault();
      $$("dialog[open]").forEach(d => d.close ? d.close() : d.removeAttribute("open"));
      fill(b);
      if (e.clientX) confetti(e.clientX, e.clientY, 26);
      $("#contato").scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => { (done.hidden ? $("#fNome") : done).focus({ preventScroll: true }); }, 700);
    });
  });

  /* máscara do WhatsApp: (11) 91234-5678 */
  const zap = $("#fZap");
  zap.addEventListener("input", () => {
    const d = zap.value.replace(/\D/g, "").slice(0, 11);
    zap.value = d.length > 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d.length ? `(${d}` : "";
  });

  /* validação: mensagem curta embaixo de cada campo */
  const RULES = {
    fNome: v => v.trim().length >= 2 || "Escreve seu nome.",
    fEmail: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Esse e-mail não parece certo.",
    fZap: v => v.replace(/\D/g, "").length >= 10 || "Coloca o WhatsApp com DDD.",
    fMarca: v => v.trim().length >= 2 || "Qual é o nome da marca ou do projeto?",
    fPerfil: () => !!$('input[name="Perfil"]:checked', form) || "Escolhe uma opção.",
    fServ: () => !!$('input[name="Serviços"]:checked', form) || "Marca pelo menos uma opção.",
    fChecks: () => ($("#fIdade").checked && $("#fLgpd").checked) || "Marca as duas confirmações para enviar."
  };
  const check = id => {
    const el = $("#" + id), res = RULES[id](el && el.value !== undefined ? el.value : "");
    const msg = res === true ? "" : res; $("#" + id + "E").textContent = msg;
    const t = id === "fChecks" ? null : el;
    if (t) { t.setAttribute("aria-invalid", msg ? "true" : "false"); t.setAttribute("aria-describedby", id + "E"); }
    return !msg;
  };
  const idOf = el => el.name === "Perfil" ? "fPerfil" : el.name === "Serviços" ? "fServ" : (el.id === "fIdade" || el.id === "fLgpd") ? "fChecks" : el.id;
  form.addEventListener("input", e => { const id = idOf(e.target); if (RULES[id] && $("#" + id + "E").textContent) check(id); });
  form.addEventListener("change", e => { const id = idOf(e.target); if (RULES[id] && (e.target.type === "radio" || e.target.type === "checkbox" || e.target.tagName === "SELECT")) check(id); });
  form.addEventListener("focusout", e => { const id = idOf(e.target); if (RULES[id] && e.target.value && !/radio|checkbox/.test(e.target.type)) check(id); });

  const data = () => {
    const o = {};
    for (const [k, v] of new FormData(form)) { if (k === "_honey" || v === "") continue; o[k] = o[k] ? o[k] + ", " + v : v; }
    return o;
  };
  const textOf = o => Object.entries(o).filter(([k, v]) => !k.startsWith("_") && v).map(([k, v]) => `${k}: ${v}`).join("\n");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (form.elements._honey.value) return;
    const bad = Object.keys(RULES).filter(id => !check(id));
    if (bad.length) {
      statusEl.textContent = bad.length === 1 ? "Falta 1 campo. Dá uma olhada no que ficou marcado em vermelho." : `Faltam ${bad.length} campos. Dá uma olhada no que ficou marcado em vermelho.`;
      const first = $("#" + bad[0]), f = first.matches(".ls-chips2") ? first.querySelector("input") : bad[0] === "fChecks" ? $("#fIdade") : first;
      f.closest(".ls-field, .ls-checks").scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => f.focus({ preventScroll: true }), 450);
      return;
    }
    const o = data();
    sendBtn.disabled = true; $("span", sendBtn).textContent = "Enviando..."; statusEl.textContent = "";
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${FORM_EMAIL}`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(o) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== "true") throw new Error(j.message || "falha");
      $("#fDoneName").textContent = o.Nome.trim().split(/\s+/)[0];
      form.hidden = true; done.hidden = false; done.focus();
      const b = done.getBoundingClientRect(); confetti(b.left + b.width / 2, b.top + 120, 40);
      form.reset();
    } catch (err) {
      statusEl.textContent = "Não deu para enviar agora. Tenta de novo em instantes ou ";
      const c = document.createElement("button"); c.type = "button"; c.className = "ls-linkbtn"; c.textContent = "copie suas respostas";
      c.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(textOf(o)); c.textContent = "respostas copiadas!"; } catch { c.textContent = "não deu para copiar"; }
      });
      statusEl.append(c, ` e mande para ${FORM_EMAIL}.`);
    } finally { sendBtn.disabled = false; $("span", sendBtn).textContent = "Enviar meu projeto"; }
  });
  $("#fAgain").addEventListener("click", () => { done.hidden = true; form.hidden = false; $("#fNome").focus(); });
}
