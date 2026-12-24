/* =========================================================
   OPERAÇÃO SALÁRIO BLINDADO · versão jovem
   >>> EDITE AQUI: tudo o que muda de uma venda para outra <<<
   ========================================================= */
const CONFIG = {
  checkoutUrl: "https://pay.kiwify.com.br/5Ki4GZs",
  preco: "19,90",
  precoAntigo: "",            // opcional: use só se for um preço anterior real
  parcelas: "",               // opcional, ex.: "ou 2x de R$ 10,45"
  garantiaDias: 7             // 0 esconde a garantia
};
/* ========================================================= */

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const brl = n => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 });
  const parseBRL = s => Number(String(s).replace(/[^\d,]/g, "").replace(",", ".")) || 0;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const icon = (id, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} aria-hidden="true"><use href="#${id}"/></svg>`;
  const C = { lime: "#c8ff2e", pink: "#ff3ea5", cyan: "#2ee6ff", orange: "#ff8a1f", violet: "#7a5cff", lilac: "#b89cff", yellow: "#ffd23e", ink: "#0d0a1f" };

  /* ---------- Conteúdo (o mesmo do ebook, sem inventar nada) ---------- */
  const villains = [
    ["Assinaturas esquecidas", '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>', C.lime, -2],
    ["Delivery e lanches", '<path d="M4 10h16l-1.5 9h-13z"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', C.pink, 1.6],
    ["Tarifas do banco", '<path d="M3 10 12 4l9 6M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18"/>', C.cyan, -1.2],
    ["Juros do cartão", '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', C.orange, 2],
    ["Compras por impulso", '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', C.lilac, -1.6],
    ["Mercado sem lista", '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11L21 7H6"/>', C.yellow, 1.2],
    ["Gastinhos diários", '<path d="M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3"/>', C.cyan, -2]
  ];
  $("#villains").innerHTML = villains.map(([t, p, c, r], i) =>
    `<li class="sb-villain" style="--c:${c};--r:${r}deg"><span class="sb-villain__ico"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg></span>` +
    `<small>Vilão 0${i + 1}</small><h3>${t}</h3><span class="sb-stamp" aria-hidden="true">Na mira</span></li>`).join("") +
    `<li class="sb-villain sb-villain--end" style="--r:1.4deg"><h3>O ebook mostra como <span>derrotar cada um.</span></h3><a href="#missoes">Ver as missões ${icon("i-arrow")}</a></li>`;

  const cofres = [
    { n: "Sobrevivência", d: "Contas da casa", p: [70, 60], c: C.cyan },
    { n: "Escudo", d: "Reserva", p: [5, 10], c: C.lime },
    { n: "Liberdade", d: "Dívidas e futuro", p: [15, 20], c: C.pink },
    { n: "Vida", d: "Lazer sem culpa", p: [10, 10], c: C.orange }
  ];

  const missions = [
    ["Raio-X do Salário", "Descobre pra onde seu dinheiro foge."],
    ["Mentalidade Blindada", "Para de sabotar o próprio bolso."],
    ["Os 4 Cofres", "A divisão que faz o dinheiro sobrar."],
    ["Corte Cirúrgico", "30 cortes que não doem."],
    ["Fim das Dívidas", "Negocia e sai do vermelho."],
    ["O Escudo", "Sua reserva começando com R$ 5."],
    ["Renda Extra", "Formas rápidas de ganhar mais."],
    ["Plano de 30 Dias", "O passo a passo, dia após dia."]
  ];
  const mColors = [C.cyan, C.pink, C.lime, C.orange, C.lilac, C.yellow, C.pink, C.lime];
  $("#missions").innerHTML = missions.map(([t, d], i) =>
    `<li class="sb-map__item"><span class="sb-node" aria-hidden="true">${i + 1}</span>` +
    `<article class="sb-mission" style="--c:${mColors[i]}"><span class="sb-mission__tag">Missão 0${i + 1}</span><h3>${t}</h3><p>${d}</p></article></li>`).join("");

  const bonuses = [
    ["Planner Financeiro Mensal", "Pra imprimir e controlar o mês inteiro.", C.violet, C.pink, "#fff"],
    ["Cardápio Econômico + Lista de Compras", "Uma semana de refeições baratas, já planejada.", C.cyan, C.violet, C.ink],
    ["Scripts de Negociação de Dívidas", "4 mensagens prontas pra copiar e enviar.", C.pink, C.orange, C.ink],
    ["Desafio 30 Dias", "Uma tarefa rápida por dia pra marcar.", C.lime, C.cyan, C.ink],
    ["20 Ideias de Renda Extra", "Sem precisar investir pra começar.", C.orange, C.yellow, C.ink]
  ];
  $("#bonuses").innerHTML = bonuses.map(([t, d, g1, g2, fg], i) =>
    `<article class="sb-holo" style="--g1:${g1};--g2:${g2};--fg:${fg};--sd:${i * .7}s"><span class="sb-holo__shine" aria-hidden="true"></span>` +
    `<span class="sb-holo__lock"><svg viewBox="0 0 32 32" aria-hidden="true"><use href="#i-lock"/></svg></span>` +
    `<span class="sb-holo__stars" aria-hidden="true">${icon("i-star").repeat(3)}</span><small>Bônus 0${i + 1}</small><h3>${t}</h3><p>${d}</p></article>`).join("");

  const stack = [
    ["Ebook Operação Salário Blindado", "8 missões, do diagnóstico à sobra"],
    ["Planner Financeiro Mensal", "Bônus 1"],
    ["Cardápio Econômico + Lista", "Bônus 2"],
    ["Scripts de Negociação", "Bônus 3"],
    ["Desafio 30 Dias", "Bônus 4"],
    ["20 Ideias de Renda Extra", "Bônus 5"]
  ];
  $("#stack").innerHTML = stack.map(([t, d]) => `<li>${icon("i-shield")}<div><b>${t}</b><span>${d}</span></div></li>`).join("");

  const faqs = [
    ["O acesso é vitalício?", "Sim. Você paga uma vez só e o ebook é seu pra sempre, sem mensalidade."],
    ["Ganho pouco. Funciona pra mim?", "Foi feito pra isso. Os exemplos usam salários de R$ 1.800 e R$ 2.500."],
    ["E se minhas contas já passam do salário?", "O ebook mostra o que fazer: proteger o essencial e cobrir a diferença com cortes, negociação ou renda extra."],
    ["Preciso de planilha ou aplicativo?", "Não. Dá pra usar as \"caixinhas\" do banco ou até envelopes. O planner é pra imprimir."],
    ["Tenho dívidas. Ajuda?", "Sim. Uma missão inteira ensina a negociar, e o bônus traz 4 mensagens prontas."],
    ["Como eu recebo?", "Logo depois que o pagamento é confirmado, o acesso chega pela Kiwify no e-mail que você informar."],
    [`E se eu não curtir?`, `Você tem ${CONFIG.garantiaDias} dias de garantia. É só pedir o reembolso pela Kiwify.`]
  ].filter(f => CONFIG.garantiaDias > 0 || !f[0].includes("curtir"));
  $("#faqList").innerHTML = faqs.map(([q, a], i) =>
    `<details class="sb-msg"${i ? "" : " open"}><summary><span class="sb-msg__q">${q}<i aria-hidden="true">+</i></span></summary>` +
    `<div class="sb-msg__a"><span class="sb-msg__av" aria-hidden="true">${icon("i-shield")}</span><div class="sb-msg__bubble"><span class="sb-typing" aria-hidden="true"><i></i><i></i><i></i></span><p>${a}</p></div></div></details>`).join("");

  /* ---------- Faixas ---------- */
  const tapeA = ["Acesso vitalício", "Método dos 4 Cofres", "8 missões", "5 bônus inclusos", "Reserva começando com R$ 5", "Lê no celular"];
  const tapeB = [`R$ ${CONFIG.preco} uma vez só`, `Garantia de ${CONFIG.garantiaDias} dias`, "Sem planilha chata", "Plano de 30 dias", "Fim das dívidas", "Renda extra"];
  const tape = list => { const h = `<span>${list.map(t => `${t}${icon("i-star")}`).join(" ")}</span>`; return h + h; };
  $("#tapeA").innerHTML = tape(tapeA);
  $("#tapeB").innerHTML = tape(tapeB);

  /* ---------- Números que "rolam" ---------- */
  const tweens = new WeakMap();
  const countTo = (el, to, fmt) => {
    const from = tweens.get(el) ?? to, t0 = performance.now(), dur = 550;
    tweens.set(el, to);
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (k < 1 && tweens.get(el) === to) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------- Calculadora dos 4 Cofres ---------- */
  const salEl = $("#sal");
  let mode = 0;
  $("#tanks").innerHTML = cofres.map(c =>
    `<div class="sb-cofre" style="--c:${c.c}"><div class="sb-tank"><span class="sb-tank__pct"></span><div class="sb-tank__fill"><i></i><i></i><i></i></div></div>` +
    `<div class="sb-cofre__name">${c.n}</div><div class="sb-cofre__val"></div><div class="sb-cofre__desc">${c.d}</div></div>`).join("");
  const tanks = $$(".sb-cofre");
  const salary = () => parseBRL(salEl.value);
  const renderTanks = () => {
    const s = salary();
    tanks.forEach((b, i) => {
      const p = cofres[i].p[mode];
      $(".sb-tank__pct", b).textContent = p + "%";
      $(".sb-tank__fill", b).style.height = Math.max(8, p / 70 * 80) + "%";
      countTo($(".sb-cofre__val", b), Math.round(s * p) / 100, v => brl(Math.round(v)));
    });
    renderAnt();
  };
  salEl.addEventListener("input", () => {
    const digits = salEl.value.replace(/\D/g, "").slice(0, 7);
    salEl.value = digits ? Number(digits).toLocaleString("pt-BR") : "";
    renderTanks();
  });
  $$(".sb-chips button").forEach(b => b.addEventListener("click", () => { salEl.value = Number(b.dataset.sal).toLocaleString("pt-BR"); renderTanks(); }));
  const sw = $(".sb-switch");
  $$(".sb-switch button").forEach(b => b.addEventListener("click", () => {
    mode = Number(b.dataset.mode);
    sw.dataset.mode = mode;
    $$(".sb-switch button").forEach(x => x.setAttribute("aria-checked", x === b));
    renderTanks();
  }));

  /* ---------- Efeito Formiga ---------- */
  const ant = $("#ant");
  function renderAnt() {
    const d = Number(ant.value), m = d * 30, y = m * 12;
    const s = salary() || 1800, hour = s / 220;
    ant.style.setProperty("--p", ((d - ant.min) / (ant.max - ant.min) * 100) + "%");
    $("#antOut").textContent = brl(d);
    countTo($("#antMonth"), m, v => brl(Math.round(v)));
    countTo($("#antYear"), y, v => brl(Math.round(v)));
    countTo($("#antHours"), m / hour, v => Math.round(v) + " h");
    $("#antNote").textContent = `Conta feita com um salário de ${brl(s)} (220 horas no mês). Muda o salário na calculadora dos 4 Cofres e a conta acompanha.`;
  }
  ant.addEventListener("input", renderAnt);
  renderTanks();

  /* ---------- Preço, garantia e checkout ---------- */
  $$(".js-price").forEach(el => { el.textContent = CONFIG.preco; });
  $("#price").innerHTML = (CONFIG.precoAntigo ? `<span class="sb-price__old">De R$ ${CONFIG.precoAntigo}</span>` : "") +
    `<span class="sb-price__now"><small>R$</small>${CONFIG.preco}</span><span class="sb-price__inst">${CONFIG.parcelas || "pagamento único · acesso vitalício"}</span>`;
  if (CONFIG.garantiaDias > 0) $("#guarantee").lastChild.textContent = `Garantia de ${CONFIG.garantiaDias} dias`;
  else { $("#guarantee").hidden = true; $(".sb-seal").hidden = true; }
  if (CONFIG.checkoutUrl) {
    let url = null;
    try {
      url = new URL(CONFIG.checkoutUrl);
      new URLSearchParams(location.search).forEach((v, k) => {
        if (/^(utm_|src|sck|fbclid|ttclid|gclid)/.test(k) && !url.searchParams.has(k)) url.searchParams.set(k, v);
      });
    } catch (e) { url = null; }
    if (url) $$(".js-checkout").forEach(a => { a.href = url.toString(); a.rel = "noopener"; });
  }

  /* ---------- Painel do topo: quanto sobra do salário no mês ---------- */
  const hud = $(".sb-hud"), bar = $("#hudBar"), ghost = $("#hudGhost"), pct = $("#hudPct"), dayEl = $("#hudDay"), msg = $("#hudMsg"), phase = $("#hudPhase");
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let hudVisible = true;
  const setHP = v => { v = Math.max(0, Math.round(v)); bar.style.width = v + "%"; setTimeout(() => { ghost.style.width = v + "%"; }, 10); pct.textContent = v + "%"; hud.classList.toggle("is-low", v <= 30 && !hud.classList.contains("is-shielded")); };
  const setDay = d => { dayEl.textContent = d; };
  const say = (txt, kind = "") => { msg.textContent = txt; msg.className = "sb-hud__msg" + (kind ? " is-" + kind : ""); void msg.offsetWidth; msg.classList.add("is-new"); };
  const days = async (from, to, ms) => { for (let d = from; d <= to; d++) { setDay(d); await wait(ms); } };
  async function fight() {
    while (true) {
      while (!hudVisible) await wait(400);
      /* mês 1: sem método */
      hud.classList.remove("is-shielded", "is-low"); phase.textContent = "Mês sem método"; setDay(1);
      bar.style.transition = "none"; bar.style.width = "100%"; ghost.style.width = "100%"; pct.textContent = "100%";
      await wait(60); bar.style.transition = "";
      say("Dia do pagamento. O salário caiu!");
      await wait(2200);
      let hp = 100, day = 1;
      for (const [d, txt, dmg] of [[3, "Delivery levou", 22], [6, "Assinatura esquecida levou", 14], [9, "Juros do cartão levaram", 30], [12, "Compras por impulso levaram", 20], [15, "Gastinhos do dia a dia levaram", 14]]) {
        await days(day + 1, d, 260); day = d;
        hp -= dmg; setHP(hp);
        say(`${txt} ${dmg}% do salário`, "bad");
        hud.classList.remove("is-hit"); void hud.offsetWidth; hud.classList.add("is-hit");
        await wait(2000);
      }
      say("O salário acabou no dia 15.", "bad");
      await wait(3200);
      /* mês 2: com os 4 Cofres */
      hud.classList.remove("is-low"); hud.classList.add("is-shielded"); phase.textContent = "Mês com os 4 Cofres";
      setDay(1); setHP(100);
      say("Salário dividido nos 4 Cofres.", "good");
      await wait(2600);
      say("Cada gasto já tem seu lugar.", "good");
      for (let d = 2; d <= 30; d++) { setDay(d); setHP(100 - d * 2.7); await wait(170); }
      say(`Dia 30 e ainda sobrou ${Math.round(100 - 30 * 2.7)}%!`, "good");
      await wait(5000);
    }
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { hudVisible = e.isIntersecting; }).observe($(".sb-hero"));
  setTimeout(fight, 1500);

  /* ---------- Parallax do hero e cursor ---------- */
  if (fine) {
    const art = $("#heroArt"), pars = $$(".sb-par", art);
    $(".sb-hero").addEventListener("pointermove", e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      pars.forEach(p => { const k = Number(p.dataset.depth || 10); p.style.setProperty("--px", (-x * k).toFixed(1) + "px"); p.style.setProperty("--py", (-y * k).toFixed(1) + "px"); });
    });
    const cur = $("#sbCursor");
    let cx = -100, cy = -100, tx = -100, ty = -100;
    addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; cur.classList.add("is-on"); }, { passive: true });
    document.addEventListener("pointerleave", () => cur.classList.remove("is-on"));
    document.addEventListener("pointerover", e => cur.classList.toggle("is-big", !!e.target.closest("a, button, summary, input, .sb-holo, .sb-villain")));
    const loop = () => { cx += (tx - cx) * .22; cy += (ty - cy) * .22; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
    /* botões "magnéticos" */
    $$(".sb-magnet").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .3}px`; });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });
    /* cartas holográficas */
    $$(".sb-holo").forEach(c => {
      c.addEventListener("pointermove", e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
        c.style.setProperty("--rx", ((x - .5) * 18).toFixed(1) + "deg"); c.style.setProperty("--ry", ((.5 - y) * 18).toFixed(1) + "deg");
      });
      c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ---------- Vilões: toque no celular ---------- */
  $$(".sb-villain:not(.sb-villain--end)").forEach(v => v.addEventListener("click", () => {
    $$(".sb-villain.is-tap").forEach(o => o !== v && o.classList.remove("is-tap"));
    v.classList.toggle("is-tap");
  }));

  /* ---------- FAQ: "digitando..." ---------- */
  $$(".sb-msg").forEach(d => d.addEventListener("toggle", () => {
    if (!d.open) return;
    d.classList.add("is-typing");
    clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove("is-typing"), 650);
  }));

  /* ---------- Confete do final ---------- */
  const colors = [C.lime, C.cyan, C.yellow, "#fff", C.ink, C.lime];
  $("#confetti").innerHTML = Array.from({ length: 26 }, (_, i) => {
    const kind = ["", " sb-confetti--round", " sb-confetti--pill"][i % 3];
    return `<span class="sb-confetti${kind}" style="left:${(i * 37 + 7) % 100}%;--t:${7 + (i * 13) % 7}s;--dl:-${(i * 1.7) % 9}s;--s:${10 + (i * 7) % 12}px;--sw:${(i % 2 ? -1 : 1) * (20 + i % 5 * 12)}px;--sp:${2 + i % 4}s"><i style="--c:${colors[i % colors.length]}"></i></span>`;
  }).join("");

  /* ---------- Menu do celular ---------- */
  const burger = $(".sb-burger"), menu = $("#sbMenu");
  const setMenu = open => {
    menu.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("is-open")) { setMenu(false); burger.focus(); } });
  document.addEventListener("click", e => { if (menu.classList.contains("is-open") && !e.target.closest(".sb-top")) setMenu(false); });
  addEventListener("resize", () => { if (innerWidth > 980) setMenu(false); });

  /* ---------- Rolagem: topo, barra, mapa e frase ---------- */
  const top = $("#sbTop"), prog = $("#sbProgress"), map = $("#map"), quote = $("#sbQuote"), items = $$(".sb-map__item");
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    top.classList.toggle("is-solid", y > 40);
    top.classList.toggle("is-hidden", y > lastY && y > 500 && !top.contains(document.activeElement) && !menu.classList.contains("is-open"));
    lastY = y;
    const mr = map.getBoundingClientRect(), mid = innerHeight * .6;
    const mp = Math.min(1, Math.max(0, (mid - mr.top) / mr.height));
    map.style.setProperty("--mp", mp.toFixed(3));
    items.forEach(it => { const n = $(".sb-node", it).getBoundingClientRect(); it.classList.toggle("is-on", n.top + n.height / 2 < mid); });
    const qr = quote.getBoundingClientRect();
    quote.style.setProperty("--q", Math.min(1, Math.max(0, (innerHeight - qr.top) / (innerHeight + qr.height))).toFixed(3));
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Entradas ao rolar ---------- */
  const show = (els, cls = "is-in", step = 0) => els.forEach((el, i) => setTimeout(() => el.classList.add(cls), i * step));
  if (!("IntersectionObserver" in window)) {
    show($$(".sb-reveal, .sb-villain, .sb-holo")); show($$(".sb-map__item"), "is-seen");
  } else {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      const t = e.target; io.unobserve(t);
      if (t.id === "villains") show($$(".sb-villain", t), "is-in", 90);
      else if (t.id === "bonuses") show($$(".sb-holo", t), "is-in", 120);
      else if (t.classList.contains("sb-map__item")) t.classList.add("is-seen");
      else t.classList.add("is-in");
    }), { threshold: .12, rootMargin: "0px 0px -8% 0px" });
    $$(".sb-reveal, .sb-map__item").forEach(el => io.observe(el));
    io.observe($("#villains")); io.observe($("#bonuses"));
  }

  /* ---------- Botão fixo no celular ---------- */
  const sticky = $("#sticky");
  let pastHero = false, atOffer = false, atFoot = false;
  const sync = () => {
    const on = pastHero && !atOffer && !atFoot;
    sticky.classList.toggle("is-on", on);
    sticky.setAttribute("aria-hidden", !on);
    $("a", sticky).tabIndex = on ? 0 : -1;
  };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe($("#heroCta"));
    new IntersectionObserver(([e]) => { atOffer = e.isIntersecting; sync(); }, { threshold: .15 }).observe($("#oferta"));
    new IntersectionObserver(([e]) => { atFoot = e.isIntersecting; sync(); }).observe($(".legal-note"));
  }
})();
