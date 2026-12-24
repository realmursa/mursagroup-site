/* ==========================================================================
   MURSA GROUP — montagem do conteúdo e animações
   Sem dependências. Tudo vem de js/data.js.
   ========================================================================== */
(function () {
  "use strict";

  /* As animações rodam sempre, inclusive com "reduzir movimento" ligado. */
  const reduceMotion = false;

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const BASE = (window.MURSA_BASE_URL || "/").replace(/\/?$/, "/");
  const link = (slug) => BASE + slug;
  const go = (o) => o.url || link(o.slug);
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  // ebooks agrupados por categoria (Negócios com Negócios, Finanças com Finanças...),
  // na ordem em que cada categoria aparece primeiro no data.js
  const softMotion = matchMedia("(prefers-reduced-motion: reduce)").matches; // animações continuam, só mais calmas
  // faixas infinitas: repete o texto até cada metade passar com folga da largura da tela;
  // como as duas metades são idênticas, a volta ao início acontece sem a pessoa perceber.
  // speed = pixels por segundo (0 = a faixa é movida pelo próprio código, como a do início)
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
  const EBOOKS = (() => {
    const list = window.MURSA_EBOOKS || [], order = [];
    list.forEach((b) => { if (!order.includes(b.tag)) order.push(b.tag); });
    return order.flatMap((t) => list.filter((b) => b.tag === t));
  })();
  const COM = (window.MURSA_AFILIADOS || {}).comissao || 50;
  const AREAS = window.MURSA_AREAS || [];
  const SKL = window.MURSA_SKL || { fronts: [] };
  const EV = window.MURSA_ELEVATS || {};
  const HISTORY = window.MURSA_HISTORY || [];
  const VALUES = window.MURSA_VALUES || [];
  let vw = innerWidth, vh = innerHeight;

  const ICONS = {
    tecnologia: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    educacao: '<path d="M3 5.5C5.5 4 9 4 12 6c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/>',
    design: '<path d="M12 3l6 7-6 11-6-11z"/><circle cx="12" cy="10.5" r="1.8"/><path d="M12 12.3V21"/>',
    esports: '<path d="M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6L14 14h-4l-1 1.6A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4z"/><path d="M7 10.5v3M5.5 12h3M16 11h.01M18 13h.01"/>',
    marketing: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    servicos: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    novos: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19"/>'
  };
  const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ICONS.novos}</svg>`;

  /* ------------------------------------------------------------------
     1. CONTEÚDO
     ------------------------------------------------------------------ */
  // órbita: as frentes ao redor do monograma
  const nodesEl = $("#nodes");
  nodesEl.innerHTML = AREAS.map((a) => `<li class="mg-node${a.isNew ? " mg-node--new" : ""}"><a href="#frente-${a.key}"><span class="mg-node__ic">${icon(a.key)}</span>${esc(a.title)}</a></li>`).join("");
  const nodes = $$(".mg-node", nodesEl);

  // faixa: todos os produtos e marcas
  const ticker = $("#ticker");
  const star = '<svg viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg>';
  // faixa do início: poucas palavras, no estilo da faixa dos ebooks
  const tickWords = ["Mursa Group", "Ecossistema de marcas", `${EBOOKS.length} ebooks`, "SKL Team", "Elevats", "Lasta Design", "Nexora", "Veltrix"];
  const chunk = Array.from({ length: 2 }, () => tickWords).flat().map((w, k) => `<span class="mg-tw" style="--i:${k}">${esc(w)}<i>✦</i></span>`).join("");

  fillLoop(ticker, chunk, 0);
  let tickHold = 0, tickSpd = 1;
  const evBandChunk = ["Elevats", "Não é só divulgação", "Atrair e converter", "Orçamento grátis e sem compromisso"].map((t, k) => `<span class="ev-bw" style="--i:${k}">${esc(t)}<i aria-hidden="true">✦</i></span>`).join("");
  fillLoop($("#evBand"), evBandChunk, 70);
  const unrollFx = $$(".mg-ticker, .sk-band, .ev-band, .la-band, .nx-band, .vx-band, .bk-tape");
  // barra fixa do celular: aparece depois do início e some na biblioteca e no rodapé
  const dock = $("#dock"), libSec = $("#biblioteca"), footEl = $(".mursa-footer");
  const tickDock = () => {
    const lr = libSec.getBoundingClientRect(), fr = footEl.getBoundingClientRect(), H = innerHeight;
    const show = scrollY > H * 0.8 && !(lr.top < H * 0.6 && lr.bottom > H * 0.3) && fr.top > H;
    dock.classList.toggle("is-on", show);
  };
  addEventListener("scroll", tickDock, { passive: true }); tickDock();
  ticker.parentElement.addEventListener("pointerenter", () => { tickHold = 1; });
  ticker.parentElement.addEventListener("pointerleave", () => { tickHold = 0; });

  // números
  const nums = $("#nums");
  nums.innerHTML = (window.MURSA_STATS ? window.MURSA_STATS() : []).map((s, i) => {
    const odo = String(s.n).split("").map((d, k) => `<span class="mg-odo"><span style="--k:${k}" data-d="${d}">${"0123456789".split("").map((x) => `<b>${x}</b>`).join("")}</span></span>`).join("");
    return `<li class="mg-num" style="--d:${i * 0.08}s"><p class="mg-num__n" aria-label="${s.n}">${odo}</p><span class="mg-num__l">${esc(s.label)}</span></li>`;
  }).join("");

  // linha do tempo
  const time = $("#time");
  time.innerHTML = HISTORY.map((h) => `<li><small>${esc(h.tag)}</small><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></li>`).join("");

  // frentes
  const areas = $("#areas");
  areas.innerHTML = AREAS.map((a, i) => `<li class="mg-area${a.isNew ? " mg-area--new mg-area--wide" : ""}" id="frente-${a.key}" style="--d:${(i % 4) * 0.08}s">
      <div class="mg-area__top"><span class="mg-area__ic">${icon(a.key)}</span>${a.isNew ? '<span class="mg-area__new">Nova frente</span>' : `<span class="mg-area__n">${pad(i + 1)}</span>`}</div>
      <h3 class="mg-area__t">${esc(a.title)}</h3>
      <p class="mg-area__p">${esc(a.text)}</p>
      ${a.link ? `<a class="mg-area__go" href="${a.link}">${esc(a.linkText)}${ARROW}</a>` : ""}
    </li>`).join("");

  // portal: três capas na porta da biblioteca
  // as capas já vêm no HTML (compatível com Bootstrap Studio); só preenche se estiver vazio
  const doorBooks = $("#doorBooks");
  if (doorBooks && !doorBooks.querySelector("img")) doorBooks.innerHTML = [EBOOKS[1], EBOOKS[0], EBOOKS[3]].filter(Boolean).map((b, k) => `<img src="${esc(b.coverSrc || b.cover)}" alt="" width="320" height="480" style="--o:${k - 1};z-index:${k === 1 ? 2 : 1}">`).join("");

  /* ---------- MUNDO SKL ---------- */
  $("#sklFronts").innerHTML = SKL.fronts.map((f, i) => `<li style="--d:${i * 0.08}s"><span>${pad(i + 1)}</span><h4>${esc(f.title)}</h4><p>${esc(f.text)}</p></li>`).join("");
  { const skR = $(".sk-roles"); if (skR) { const setH = () => skR.style.setProperty("--sk-scan-h", skR.offsetHeight + "px"); setH(); addEventListener("resize", setH); } }
  $("#sklLink").href = SKL.url || link(SKL.slug || "skl");
  if (SKL.instagram) $("#sklInsta").href = SKL.instagram;
  const tapeChunk = ["Built to compete", "#GOSKL", "Made to stand out", "SKL Team"].map((t, k) => `<span class="sk-bw" style="--i:${k}">${esc(t)}<i aria-hidden="true">★★</i></span>`).join("");
  fillLoop($("#skTape"), tapeChunk, 70);
  // o kit acompanha o mouse em camadas (cada peça numa profundidade) e as artes andam com a rolagem
  const skKit = $("#skKit"), skWorld = $("#skl");
  if (fine) {
    skKit.addEventListener("pointermove", (e) => { const r = skKit.getBoundingClientRect(); skKit.style.setProperty("--kx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); skKit.style.setProperty("--ky", ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); });
    skKit.addEventListener("pointerleave", () => { skKit.style.setProperty("--kx", 0); skKit.style.setProperty("--ky", 0); });
  }
  const skScroll = () => {
    const r = skWorld.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) skWorld.style.setProperty("--sp", clamp((innerHeight - r.top) / (innerHeight + r.height)).toFixed(4));
    requestAnimationFrame(skScroll);
  };
  requestAnimationFrame(skScroll);

  /* ---------- MUNDO ELEVATS ---------- */
  $("#evHeroCta").href = EV.discord || "#";
  if (EV.url) $("#evSite").href = EV.url;
  const msg = (i, body) => `<div class="ev-msg" style="--i:${i}"><span class="ev-av"><img src="assets/img/elevats-icone.png" alt="" width="113" height="113"></span><div><p class="ev-who"><b>Elevats</b><i>Oficial</i><span>mensagem fixada</span></p>${body}</div></div>`;
  const evCta = `<a class="ev-cta" href="${esc(EV.discord || "#")}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>Pedir orçamento grátis no Discord</a>`;
  const free = '<p class="ev-free">Orçamento grátis e sem compromisso.</p>';
  const stance = EV.stance || "";
  const PANES = [
    { name: "comece-aqui", topic: EV.tagline, html:
      msg(0, `<h4 class="ev-h">Não é só <span>divulgação.</span></h4><p class="ev-txt">${esc(EV.about || "")}</p>`) +
      msg(1, `<p class="ev-txt"><strong>Tudo gira em torno de duas coisas:</strong></p><div class="ev-embeds">${(EV.goals || []).map((g, k) => `<div class="ev-embed${k ? " ev-embed--coral" : ""}"><h4>${pad(k + 1)} · ${esc(g.title)}</h4><p>${esc(g.text)}</p></div>`).join("")}</div>`) +
      msg(2, `${free}<div>${evCta}</div>`) },
    { name: "serviços", topic: "O que a Elevats faz pelo teu servidor.", html:
      msg(0, `<p class="ev-txt"><strong>Serviços.</strong> Escolhe o que tu precisa:</p><div class="ev-embeds">${(EV.services || []).map((x, k) => `<div class="ev-embed${k % 2 ? " ev-embed--coral" : ""}"><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p></div>`).join("")}</div>`) +
      msg(1, `<p class="ev-txt"><strong>Do teu jeito:</strong></p><ul class="ev-tags">${(EV.formats || []).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`) },
    { name: "postura", topic: "Sem milagre. Com dados.", html:
      msg(0, `<h4 class="ev-h">${esc(stance.split(".")[0])}<span>.</span></h4><p class="ev-txt">${esc(stance.split(".").slice(1).join(".").trim())}</p>`) +
      msg(1, `<p class="ev-txt"><strong>Regras da casa:</strong></p><ul class="ev-tags ev-tags--coral">${(EV.rules || []).map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`) },
    { name: "nichos", topic: "Pra quem vende pelo Discord.", html:
      msg(0, `<p class="ev-txt"><strong>Nichos</strong> que a gente atende:</p><ul class="ev-tags">${(EV.niches || []).map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`) +
      msg(1, `<p class="ev-txt">Vende pelo Discord? Então é com a gente.</p>`) },
    { name: "orçamento-grátis", topic: "Grátis e sem compromisso.", html:
      msg(0, `<div class="ev-cta-box"><h4 class="ev-h">Bora ver onde tua venda <span>trava?</span></h4><p class="ev-txt">Chama no Discord e pede teu orçamento.</p>${free}<div>${evCta}</div></div><p class="ev-typing"><i><span></span><span></span><span></span></i>Elevats tá esperando tua mensagem</p>`) }
  ];
  const panes = $("#evPanes");
  panes.innerHTML = PANES.map((p, i) => `<div class="ev-pane${i ? "" : " is-on"}" role="tabpanel" id="ev-p${i}" aria-labelledby="ev-t${i}">${p.html}</div>`).join("");
  const evTabs = $$(".ev-tab"), evPanes = $$(".ev-pane", panes), evChannel = $("#evChannel"), evTopic = $("#evTopic");
  // a área de mensagens fica com a altura do canal mais longo: trocar de canal não pula nem corta nada
  const sizePanes = () => {
    let mh = 0;
    const cs = getComputedStyle(panes);
    evPanes.forEach((p) => { p.style.cssText = `display:block;position:absolute;visibility:hidden;left:${cs.paddingLeft};right:${cs.paddingRight};top:0`; mh = Math.max(mh, p.offsetHeight); p.style.cssText = ""; });
    panes.style.setProperty("--ev-ph", Math.ceil(mh + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) + "px");
  };
  sizePanes(); addEventListener("resize", sizePanes); if (document.fonts) document.fonts.ready.then(sizePanes);
  const showPane = (i, focus) => {
    evTabs.forEach((t, k) => { t.classList.toggle("is-on", k === i); t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
    evPanes.forEach((p, k) => { p.classList.toggle("is-on", k === i); if (k === i) $$(".ev-msg", p).forEach((m) => { m.style.animation = "none"; void m.offsetWidth; m.style.animation = ""; }); });
    evChannel.textContent = PANES[i].name; evTopic.textContent = PANES[i].topic;
    $("#evCompose").textContent = "#" + PANES[i].name; panes.scrollTop = 0;
    if (i === 4) { const bd = $(".ev-badge"); if (bd) bd.remove(); }
    if (focus) evTabs[i].focus();
  };
  evTabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener("click", () => showPane(i));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); showPane((i + 1) % evTabs.length, true); }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); showPane((i - 1 + evTabs.length) % evTabs.length, true); }
    });
  });
  // método em ciclo
  const evSteps = $("#evSteps");
  evSteps.innerHTML = (EV.method || []).map((m) => `<li>${esc(m)}</li>`).join("");
  evSteps.insertAdjacentHTML("afterend", '<p class="ev-cycle__loop">↻ Chegou no fim? Recomeça com o que os números mostraram.</p>');
  const evStepEls = $$("li", evSteps);
  let stepI = 0;
  setInterval(() => { evStepEls.forEach((s, k) => s.classList.toggle("is-on", k === stepI)); stepI = (stepI + 1) % evStepEls.length; }, 1100);
  // bolhas de conversa subindo
  const bubbles = $("#evBubbles"), evWorld = $("#elevats");
  const BUB = (EV.services || []).map((x) => x.title).concat(EV.method || [], ["Orçamento grátis", "Sem spam", "Comunidade → negócio"]);
  let evVisible = false;
  new IntersectionObserver((e) => { evVisible = e[0].isIntersecting; }).observe(evWorld);
  setInterval(() => {
    if (!evVisible || document.hidden) return;
    const b = document.createElement("span");
    b.className = "ev-bubble";
    b.style.left = (2 + Math.random() * 72) + "%";
    b.style.setProperty("--t", (12 + Math.random() * 8) + "s");
    b.style.setProperty("--c", Math.random() < 0.5 ? "#2140ff" : "#ff5b3a");
    b.innerHTML = `<b></b>${esc(BUB[(Math.random() * BUB.length) | 0])}`;
    bubbles.appendChild(b);
    setTimeout(() => b.remove(), 21000);
  }, 1400);

  /* ---------- MUNDO BIBLIOTECA ---------- */
  const N = EBOOKS.length;
  $("#libCount").textContent = N;
  $("#bkTotal").textContent = pad(N);
  const bkRing = $("#bkRing"), bkTrack = $("#bkTrack"), bkStage = $("#bkStage"), bkInfo = $("#bkInfo"), bkWord = $("#bkWord"), bkIndex = $("#bkIndex");
  bkRing.innerHTML = EBOOKS.map((b, i) => `<a class="bk-item" href="${esc(go(b))}" tabindex="-1" data-i="${i}"><img src="${esc(b.coverSrc || b.cover)}" alt="" width="320" height="480"></a>`).join("");
  bkIndex.innerHTML = EBOOKS.map((b, i) => `<li><button type="button" data-i="${i}" aria-label="${esc(b.title)}" title="${esc(b.title)}"><img src="${esc(b.coverSrc || b.cover)}" alt="" width="320" height="480" loading="lazy"></button></li>`).join("");
  const bkItems = $$(".bk-item", bkRing), bkBtns = $$("button", bkIndex);
  const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`; };
  let bkActive = -1, bkSwapT = 0, bkAcc = "#ffd2a2";
  const setBook = (i, instant) => {
    if (i === bkActive || !EBOOKS[i]) return;
    bkActive = i;
    const b = EBOOKS[i], c = b.colors || { bg: "#120d09", bg2: "#2a1d12", acc: "#ffd2a2", ink: "#f4efe9" };
    bkStage.style.setProperty("--bk-bg", c.bg); bkStage.style.setProperty("--bk-bg2", c.bg2);
    bkStage.style.setProperty("--bk-acc", c.acc); bkStage.style.setProperty("--bk-ink", c.ink);
    bkAcc = c.acc;
    document.documentElement.style.setProperty("--bk-acc-live", c.acc);
    document.documentElement.style.setProperty("--bk-acc-rgb", hexRgb(c.acc));
    bkItems.forEach((it, k) => it.classList.toggle("is-front", k === i));
    bkBtns.forEach((bt, k) => { bt.classList.toggle("is-on", k === i); bt.setAttribute("aria-current", k === i ? "true" : "false"); });
    const fill = () => {
      $("#bkIdx").textContent = pad(i + 1); $("#bkTag").textContent = b.tag;
      $("#bkT").textContent = b.title; $("#bkS").textContent = b.sub; { const pq = (b.para || "").replace(/^pra quem\s*/i, "").replace(/\.$/, ""); $("#bkFor").textContent = pq ? pq.charAt(0).toUpperCase() + pq.slice(1) : ""; $("#bkForRow").hidden = !pq; $("#bkIncRow").hidden = !(b.chips || []).length; }
      $("#bkChips").innerHTML = (b.chips || []).map((x) => `<li>${esc(x)}</li>`).join("");
      const l = $("#bkLink"); l.href = go(b); l.setAttribute("aria-label", "Quero esse: " + b.title);
      bkWord.textContent = b.tag;
      bkInfo.classList.remove("is-swap"); bkWord.classList.remove("is-swap");
    };
    clearTimeout(bkSwapT);
    if (instant) fill(); else { bkInfo.classList.add("is-swap"); bkWord.classList.add("is-swap"); bkSwapT = setTimeout(fill, 280); }
  };
  const STEP = 0.75;
  // telas baixas (celular deitado): a biblioteca deixa de ficar presa e passa a trocar só por setas/arrasto
  const bkFree = () => innerHeight < 600;
  let bkFreeA = 0, bkFreeT = 0;
  const sizeTrack = () => { bkTrack.style.height = bkFree() ? "" : (vh + (N - 1) * vh * STEP) + "px"; };
  const trackTop = () => bkTrack.getBoundingClientRect().top + scrollY;
  const goBook = (i) => { i = clamp(i, 0, N - 1); if (bkFree()) { bkFreeT = i; return; } window.scrollTo({ top: trackTop() + (i / Math.max(1, N - 1)) * (bkTrack.offsetHeight - vh) + 1, behavior: "smooth" }); };
  bkBtns.forEach((bt) => bt.addEventListener("click", () => goBook(+bt.dataset.i)));
  bkItems.forEach((it) => it.addEventListener("click", (e) => { const i = +it.dataset.i; if (i !== bkActive) { e.preventDefault(); goBook(i); } }));
  $("#bkPrev").addEventListener("click", () => goBook(bkActive - 1));
  $("#bkNext").addEventListener("click", () => goBook(bkActive + 1));
  document.addEventListener("keydown", (e) => {
    const r = bkStage.getBoundingClientRect();
    if ((bkFree() ? (r.top > vh * 0.5 || r.bottom < vh * 0.5) : Math.abs(r.top) > 2) || document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === "ArrowRight") { e.preventDefault(); goBook(bkActive + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goBook(bkActive - 1); }
  });
  // arrastar/deslizar o anel
  let dragX = null;
  bkStage.addEventListener("pointerdown", (e) => { if (e.target.closest("a,button")) return; dragX = e.clientX; });
  addEventListener("pointerup", (e) => { if (dragX === null) return; const dx = e.clientX - dragX; dragX = null; if (Math.abs(dx) > 50) goBook(bkActive + (dx < 0 ? 1 : -1)); });
  addEventListener("pointercancel", () => { dragX = null; });
  // no celular: arrastar pro lado troca de ebook, como nos stories (o arrasto vertical continua rolando a página)
  let tX = null, tY = 0;
  bkStage.addEventListener("touchstart", (e) => { if (e.target.closest("a,button")) return; tX = e.touches[0].clientX; tY = e.touches[0].clientY; }, { passive: true });
  bkStage.addEventListener("touchend", (e) => {
    if (tX === null) return; const t = e.changedTouches[0], dx = t.clientX - tX, dy = t.clientY - tY; tX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { goBook(bkActive + (dx < 0 ? 1 : -1)); bkStage.classList.add("is-swiped"); }
  }, { passive: true });
  if (EBOOKS.length) setBook(0, true);
  // encaixa no ebook mais próximo quando a rolagem para
  let snapT = 0;
  addEventListener("scroll", () => {
    clearTimeout(snapT);
    snapT = setTimeout(() => {
      if (bkFree()) return;
      const r = bkTrack.getBoundingClientRect();
      if (r.top > 0 || r.bottom < vh) return;
      const p = clamp(-r.top / Math.max(1, r.height - vh)), a = p * (N - 1), near = Math.round(a);
      if (Math.abs(a - near) > 0.04) goBook(near);
    }, 260);
  }, { passive: true });

  // grade "todos de uma vez"
  const lib = $("#lib"), filters = $("#filters");
  if (lib && filters) {
  const tags = [];
  EBOOKS.forEach((b) => { if (!tags.includes(b.tag)) tags.push(b.tag); });
  filters.innerHTML = [`<button class="mg-filter is-on" type="button" data-tag="" aria-pressed="true">Todos <i>${N}</i></button>`]
    .concat(tags.map((t) => `<button class="mg-filter" type="button" data-tag="${esc(t)}" aria-pressed="false">${esc(t)} <i>${EBOOKS.filter((b) => b.tag === t).length}</i></button>`)).join("");
  lib.innerHTML = EBOOKS.map((b, i) => {
    const c = b.colors || {};
    return `<li class="mg-book" data-tag="${esc(b.tag)}" style="--bacc:${esc(c.acc || "#ffd2a2")};--bbg:${esc(c.bg || "#120d09")};--bink:${esc(c.ink || "#f4efe9")}">
      <a class="mg-book__a" href="${esc(go(b))}">
        <div class="mg-book__cover" style="--d:${(i % 5) * 0.06}s"><div class="mg-book__in">
          <img src="${esc(b.coverSrc || b.cover)}" alt="Capa do ebook ${esc(b.title)}" width="320" height="480" loading="lazy">
          <div class="mg-book__card">
            <span class="mg-book__tag">${esc(b.tag)}</span>
            <h3 class="mg-book__t">${esc(b.title)}</h3>
            <p class="mg-book__s">${esc(b.para || b.sub)}</p>
            <span class="mg-book__go">Quero esse${ARROW}</span>
          </div>
        </div></div>
      </a>${b.aff ? `<a class="mg-book__sell" href="${esc(b.aff)}" target="_blank" rel="noopener" aria-label="Vender ${esc(b.title)} como afiliado e ganhar ${COM}% (abre a Kiwify)"><b>${COM}%</b><span><i>Quero </i>vender</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>` : ""}</li>`;
  }).join("");
  lib.insertAdjacentHTML("afterend", '<div class="mg-more"><button class="mg-more__btn" type="button" id="libMore" aria-expanded="false"><span>Mostrar mais</span><i aria-hidden="true">+</i></button></div>');
  const books = $$(".mg-book", lib), fBtns = $$(".mg-filter", filters), moreBtn = $("#libMore");
  const allCount = $("#allCount"); if (allCount) allCount.textContent = EBOOKS.length;
  let curTag = "", expanded = false;
  const perRow = () => (vw <= 620 ? 2 : vw <= 860 ? 3 : vw <= 1100 ? 4 : 5);
  const applyLib = (animate) => {
    const match = books.filter((bk) => !curTag || bk.dataset.tag === curTag);
    const limit = expanded ? Infinity : perRow() * (vw <= 620 ? 2 : 1);
    books.forEach((bk) => {
      const k = match.indexOf(bk), show = k > -1 && k < limit;
      const was = !bk.classList.contains("is-gone");
      bk.classList.toggle("is-gone", !show);
      if (show && (!was || animate)) { bk.classList.add("is-out"); requestAnimationFrame(() => requestAnimationFrame(() => bk.classList.remove("is-out"))); }
    });
    const hidden = match.length - Math.min(match.length, limit);
    moreBtn.parentElement.hidden = match.length <= perRow() * (vw <= 620 ? 2 : 1);
    moreBtn.setAttribute("aria-expanded", expanded);
    $("span", moreBtn).textContent = expanded ? "Mostrar menos" : `Mostrar mais (+${hidden})`;
    $("i", moreBtn).textContent = expanded ? "−" : "+";
  };
  applyLib(false);
  moreBtn.addEventListener("click", () => {
    expanded = !expanded; applyLib(false);
    if (!expanded) lib.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  let libW = vw; addEventListener("resize", () => { if (Math.abs(innerWidth - libW) > 40) { libW = innerWidth; applyLib(false); } });
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".mg-filter"); if (!btn) return;
    curTag = btn.dataset.tag; expanded = false;
    fBtns.forEach((b) => { b.classList.toggle("is-on", b === btn); b.setAttribute("aria-pressed", b === btn); });
    books.forEach((bk) => { if (!bk.classList.contains("is-gone")) bk.classList.add("is-out"); });
    setTimeout(() => applyLib(true), 300);
  });
  // no toque: o primeiro toque vira o card, o segundo abre o produto
  if (!fine) books.forEach((bk) => $(".mg-book__a", bk).addEventListener("click", (e) => {
    if (!bk.classList.contains("is-card")) { e.preventDefault(); books.forEach((o) => o.classList.toggle("is-card", o === bk)); }
  }));
  }
  /* ---------- AFILIADOS ---------- */
  const affBooks = EBOOKS.filter((b) => b.aff);
  const bkTapeChunk = ["Biblioteca Mursa", `${EBOOKS.length} ebooks`, `Venda e ganhe ${COM}%`, "Programa de afiliados", "Aberto para todos", "Cadastro pela Kiwify"].map((t, k) => `<span style="--i:${k}">${esc(t)}<i>✦</i></span>`).join("");
  fillLoop($("#bkTape"), bkTapeChunk, 70);
  const band = $("#afBand");
  const bandChunk = [`Ganhe ${COM}% por venda`, "Todos podem ser afiliados", `${affBooks.length} ebooks para vender`, "Cadastro pela Kiwify"].map((t) => `<span>${esc(t)}<i>✦</i></span>`).join("");
  if (band) band.innerHTML = bandChunk + bandChunk + bandChunk + bandChunk;

  // valores
  $("#vals").innerHTML = VALUES.map((v, i) => `<li class="mg-val" tabindex="0"><span class="mg-val__n">${pad(i + 1)}</span><h3 class="mg-val__t">${esc(v.title)}</h3><p class="mg-val__p"><span class="mg-val__line" aria-hidden="true"></span><span class="mg-val__txt">${esc(v.text).split(" ").map((w, k) => `<span style="--k:${k}">${w}</span>`).join(" ")}</span></p><span class="mg-val__big" aria-hidden="true">${pad(i + 1)}</span></li>`).join("");

  if (!fine) $$(".mg-val").forEach((v) => v.addEventListener("click", () => $$(".mg-val").forEach((o) => o.classList.toggle("is-open", o === v && !o.classList.contains("is-open")))));

  /* ------------------------------------------------------------------
     2. TIPOGRAFIA E ENTRADAS
     ------------------------------------------------------------------ */
  $$("[data-split]").forEach((el) => {
    let i = 0;
    const wrap = (node) => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "mg-w";
          const s = document.createElement("span"); s.style.setProperty("--i", i++); s.textContent = part;
          w.appendChild(s); frag.appendChild(w);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1) Array.from(node.childNodes).forEach(wrap);
    };
    Array.from(el.childNodes).forEach(wrap);
  });
  $$(".mg-sheet__links a").forEach((a, i) => a.style.setProperty("--i", i));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      if (e.target === nums) $$(".mg-odo > span", nums).forEach((c) => { c.style.transform = `translateY(-${c.dataset.d * 10}%)`; });
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".mg-sep, .mg-up, [data-split], #nums, #areas, #lib, .sk-world, .sk-roles, .ev-world, .la-world, .la-play, .nx-world, .nx-levels, .vx-world, .vx-os, #afSteps").forEach((el) => io.observe(el));

  const valIO = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("is-on", e.isIntersecting)), { rootMargin: "-18% 0px -18% 0px" });
  $$(".mg-val").forEach((v) => valIO.observe(v));

  /* ------------------------------------------------------------------
     3. MENU
     ------------------------------------------------------------------ */
  const top = $("#top"), burger = $("#burger"), sheet = $("#sheet");
  const setSheet = (open) => {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    sheet.classList.toggle("is-open", open);
    sheet.setAttribute("aria-hidden", !open);
    document.body.classList.toggle("is-locked", open);
  };
  burger.addEventListener("click", () => setSheet(burger.getAttribute("aria-expanded") !== "true"));
  $$(".mg-sheet a").forEach((a) => a.addEventListener("click", () => setSheet(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet.classList.contains("is-open")) setSheet(false); });

  /* ------------------------------------------------------------------
     4. CURSOR, LUZ, MAGNETISMO E INCLINAÇÃO
     ------------------------------------------------------------------ */
  let mx = vw / 2, my = vh / 2, lx = mx, ly = my, nmx = 0, nmy = 0, hasMouse = false;
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; nmx = mx / vw * 2 - 1; nmy = my / vh * 2 - 1; hasMouse = e.pointerType === "mouse"; }, { passive: true });

  if (fine) {
    $$(".mg-cta, .ev-cta, .sk-cta, .af-cta, .bk-cta, .bk-aff, .mg-more__btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px"); b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px"); });
      b.addEventListener("pointerleave", () => { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
    const tilt = (els, max, cls, target) => els.forEach((el) => {
      const t = target ? target(el) : el;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.classList.add(cls);
        t.style.setProperty("--rx", ((0.5 - py) * max).toFixed(2) + "deg");
        t.style.setProperty("--ry", ((px - 0.5) * max).toFixed(2) + "deg");
        t.style.setProperty("--px", px * 100 + "%"); t.style.setProperty("--py", py * 100 + "%");
        t.style.setProperty("--gx", px * 100 + "%"); t.style.setProperty("--gy", py * 100 + "%");
      });
      el.addEventListener("pointerleave", () => { el.classList.remove(cls); t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); });
    });
    tilt($$(".mg-area"), 10, "is-tilt");
    tilt($$(".mg-book"), 18, "is-tilt", (el) => $(".mg-book__in", el));
    tilt($$(".mg-door"), 8, "is-tilt");
  }

  /* ------------------------------------------------------------------
     5. PARTÍCULAS (céu da abertura e campo da SKL)
     ------------------------------------------------------------------ */
  const field = (canvas, o) => {
    if (matchMedia("(max-width: 620px)").matches) { canvas.style.display = "none"; return; }
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, pts = [], vis = true;
    const make = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(o.max, W * H / o.density));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.8 + 0.2, vx: (Math.random() - 0.5) * 0.15, vy: -(Math.random() * 0.25 + 0.05) * o.rise, tw: Math.random() * 6.28, c: Math.random() < o.accent }));
    };
    make(); addEventListener("resize", make);
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(canvas);
    const loop = (now) => {
      requestAnimationFrame(loop);
      if (!vis) return;
      ctx.clearRect(0, 0, W, H);
      const r = canvas.getBoundingClientRect(), qx = mx - r.left, qy = my - r.top;
      for (const p of pts) {
        p.x += p.vx * p.z; p.y += p.vy * p.z;
        const dx = p.x - qx, dy = p.y - qy, d2 = dx * dx + dy * dy;
        if (hasMouse && d2 < 14000) { const f = (1 - d2 / 14000) * 1.4, d = Math.sqrt(d2) + 1; p.x += dx / d * f; p.y += dy / d * f; }
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        const a = (0.35 + 0.65 * Math.abs(Math.sin(now / 900 + p.tw))) * p.z;
        ctx.fillStyle = p.c ? `rgba(${o.color},${a.toFixed(3)})` : `rgba(244,239,233,${(a * 0.6).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x + nmx * 14 * p.z, p.y + nmy * 10 * p.z, p.z * o.size, 0, 6.283); ctx.fill();
      }
      if (o.links) {
        ctx.lineWidth = 0.6;
        for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < 6500) { ctx.strokeStyle = `rgba(${o.color},${((1 - d2 / 6500) * 0.2).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
      }
    };
    requestAnimationFrame(loop);
  };
  field($("#sklField"), { max: 70, density: 14000, rise: 1.2, accent: 0.6, color: "0,250,212", size: 1.4, links: false });
  // poeira da biblioteca na cor de cada ebook
  (function () {
    const cv = $("#bkDust"), ctx = cv.getContext("2d");
    let W = 0, H = 0, pts = [], vis = false;
    const make = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); pts = Array.from({ length: W < 700 ? 40 : 80 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.8 + 0.2, t: Math.random() * 6.28 })); };
    make(); addEventListener("resize", make);
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(cv);
    const loop = (now) => {
      requestAnimationFrame(loop); if (!vis) return;
      ctx.clearRect(0, 0, W, H); const rgb = hexRgb(bkAcc);
      for (const p of pts) {
        p.y -= 0.25 * p.z; p.x += Math.sin(now / 1500 + p.t) * 0.2;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        const a = (0.3 + 0.7 * Math.abs(Math.sin(now / 800 + p.t))) * p.z;
        ctx.fillStyle = `rgba(${rgb},${(a * 0.8).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.z * 2.2, 0, 6.283); ctx.fill();
      }
    };
    requestAnimationFrame(loop);
  })();

  /* ------------------------------------------------------------------
     6. LAÇO PRINCIPAL (rolagem, órbita, faixa, luz)
     ------------------------------------------------------------------ */
  const bar = $("#bar"), heroCopy = $(".mg-hero__copy"), orbit = $("#orbit"), orbitTilt = $("#orbitTilt");
  const photoBox = $("#aboutMedia"), photo = $(".mg-about__photo", photoBox), photoImg = $("img", photoBox);
  const timeItems = $$("li", time);
  const navLinks = $$(".mg-top__links a"), spy = navLinks.map((a) => $(a.getAttribute("href")));
  let spaceClean = false;
  // partes que se dissolvem na rolagem (o fundo de cada mundo continua; só o conteúdo some)
  const dissolveSecs = $$("main > section, body > section").filter((sec) => sec.id !== "inicio" && sec.id !== "biblioteca");
  const dissolve = dissolveSecs.map((sec, i, arr) => ({
    sec, first: false, last: i === arr.length - 1, key: "",
    els: Array.from(sec.children).filter((c) => !c.hasAttribute("aria-hidden") && !c.matches("canvas, .af-bg, .af-band"))
  }));
  dissolve.forEach((d) => d.els.forEach((el) => { el.style.willChange = "opacity, translate, filter"; }));
  const progBar = document.createElement("div"); progBar.className = "mg-prog"; progBar.setAttribute("aria-hidden", "true");
  document.body.appendChild(progBar);
  let lastY = scrollY, vel = 0, dir = 0, tickX = 0, orbitA = 0, orbitHover = false, lastT = performance.now();
  nodesEl.addEventListener("pointerenter", () => { orbitHover = true; });
  nodesEl.addEventListener("pointerleave", () => { orbitHover = false; });
  nodesEl.addEventListener("focusin", () => { orbitHover = true; });
  nodesEl.addEventListener("focusout", () => { orbitHover = false; });
  addEventListener("resize", () => { vw = innerWidth; vh = innerHeight; });

  /* ---------- universo infinito (fundo fixo) ---------- */
  if (!fine && $("#warpHint")) $("#warpHint").innerHTML = '<span class="mg-warp__key"><i></i></span><span><b>Segure o dedo</b> na tela para acelerar</span>';
  const space = $("#space"), sctx = space.getContext("2d"), warpHint = $("#warpHint");
  let SW = 0, SH = 0, stars = [], warp = 0, warpTarget = 0, flow = 0, worldNow = "mursa";
  // miniaturas do monograma Mursa, pré-desenhadas com brilho e desfoque (3 níveis de profundidade)
  const BLURS = [2.5, 5, 9];
  const sprites = BLURS.map(() => document.createElement("canvas"));
  let spriteReady = false;
  const ctxFilter = "filter" in document.createElement("canvas").getContext("2d");
  if (!ctxFilter) space.style.filter = "blur(3px)"; // Safari: desfoque no canvas inteiro
  const logoImg = new Image();
  logoImg.onload = () => {
    const w = 150, h = Math.round(w * logoImg.naturalHeight / logoImg.naturalWidth), padS = 50;
    sprites.forEach((cv, k) => {
      cv.width = w + padS * 2; cv.height = h + padS * 2;
      const c = cv.getContext("2d");
      if (ctxFilter) c.filter = `blur(${BLURS[k]}px)`;
      c.shadowColor = "rgba(255,186,120,.7)"; c.shadowBlur = 26;
      c.drawImage(logoImg, padS, padS, w, h);
    });
    spriteReady = true;
  };
  logoImg.src = "assets/img/monograma-mursa.png";
  // cada miniatura tem seu próprio ciclo: aparece devagar, fica um tempo e some devagar, sozinha (sem depender da rolagem)
  const newMark = (any, stagger) => { const life = 5000 + Math.random() * 7000, now = performance.now(); return { x: (Math.random() - 0.5) * 2.4, y: (Math.random() - 0.5) * 2.4, z: any ? 0.15 + Math.random() * 0.85 : 1, r: (Math.random() - 0.5) * 0.6, vr: (Math.random() - 0.5) * 0.012, tilt: Math.random() * 6.28, ghost: Math.random() < 0.45, life, born: stagger ? now - Math.random() * life : now }; };
  const sizeSpace = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    SW = innerWidth; SH = innerHeight; space.width = SW * d; space.height = SH * d; sctx.setTransform(d, 0, 0, d, 0, 0);
    stars = Array.from({ length: SW < 700 ? 34 : 70 }, () => newMark(true, true));
  };
  sizeSpace(); addEventListener("resize", sizeSpace);
  // segurar o clique (ou o dedo) acelera a viagem
  const startWarp = (e) => {
    if (worldNow !== "mursa" || e.button > 0 || e.target.closest("a, button, input, .ev-app, .bk-stage")) return;
    warpTarget = 1; document.documentElement.classList.add("is-warping");
    if (warpHint) warpHint.classList.add("is-used");
  };
  const stopWarp = () => { warpTarget = 0; document.documentElement.classList.remove("is-warping"); };
  addEventListener("pointerdown", startWarp);
  addEventListener("pointerup", stopWarp); addEventListener("pointercancel", stopWarp); addEventListener("blur", stopWarp);
  addEventListener("contextmenu", (e) => { if (warpTarget) e.preventDefault(); });

  // os monogramas são do mundo Mursa: somem onde SKL, Elevats, Biblioteca, Afiliados e Futuro cobrem a tela
  const worldEls = $$(".sk-world, .ev-world, .la-world, .nx-world, .vx-world, .bk-world, .mg-end");
  let markVis = 0; // monogramas do fundo desligados a pedido
  const drawSpace = (dt) => {
    warp = lerp(warp, warpTarget, 0.06);
    let cover = 0;
    for (const el of worldEls) { const r = el.getBoundingClientRect(); cover += Math.max(0, Math.min(r.bottom, SH) - Math.max(r.top, 0)); }
    // conforme outro mundo entra na tela, as miniaturas vão sumindo aos poucos
    const markTarget = 0;
    markVis = lerp(markVis, markTarget, markTarget < markVis ? 0.045 : 0.03);
    if (markVis < 0.003) markVis = 0;
    const speed = (0.0016 + Math.min(Math.abs(vel), 60) * 0.00003 + warp * 0.028) * (dt / 16.7);
    const cx = SW / 2 + (hasMouse ? (mx - SW / 2) * -0.12 : 0), cy = SH * 0.42 + (hasMouse ? (my - SH / 2) * -0.08 : 0);
    const f = Math.max(SW, SH) * 0.55;
    sctx.fillStyle = warp > 0.05 ? `rgba(7,6,5,${(0.55 - warp * 0.35).toFixed(3)})` : "rgb(7,6,5)";
    sctx.fillRect(0, 0, SW, SH);
    if (spriteReady) {
      stars.sort((p, q) => q.z - p.z);
      const now = performance.now(), dimText = 1 - 0.55 * clamp(scrollY / vh);
      for (let k = 0; k < stars.length; k++) {
        const st = stars[k];
        st.z -= speed * 0.55; st.r += st.vr * (1 + warp * 3);
        const age = (now - st.born) / st.life;
        if (age >= 1) { stars[k] = newMark(true); continue; }
        const life = Math.pow(Math.sin(Math.PI * age), 1.6);
        if (st.z <= 0.06) { stars[k] = newMark(true); continue; }
        const sx = cx + (st.x / st.z) * f, sy = cy + (st.y / st.z) * f;
        const size = (26 / st.z) * (SW < 700 ? 0.7 : 1);
        if (sx < -size * 2 || sx > SW + size * 2 || sy < -size * 2 || sy > SH + size * 2) { stars[k] = newMark(true); continue; }
        const fadeIn = clamp((1 - st.z) * 3), fadeOut = clamp((st.z - 0.06) * 3);
        const sp = sprites[size > 70 ? 2 : size > 40 ? 1 : 0];
        const w = size * (sp.width / 150), h = w * sp.height / sp.width;
        const flip = Math.cos(now / 1800 + st.tilt);
        sctx.save();
        sctx.globalAlpha = fadeIn * fadeOut * life * (st.ghost ? 0.06 : 0.12) * dimText * markVis; // bem discretas, quase invisíveis
        if (sctx.globalAlpha < 0.004) { sctx.restore(); continue; }
        sctx.translate(sx, sy + Math.sin(now / 1300 + st.tilt) * 4 / st.z);
        sctx.rotate(st.r + flip * 0.08);
        sctx.drawImage(sp, -w / 2, -h / 2, w, h);
        sctx.restore();
      }
    }
    flow += speed * 26;
  };

  /* ---------- relevo de energia: linhas de luz que ondulam e respondem ao mouse ---------- */
  const terrain = $("#terrain"), tctx = terrain.getContext("2d");
  let TW = 0, TH = 0, rippleX = 0.35, rippleT = 0, pulses = [];
  const sizeTerrain = () => { const d = Math.min(devicePixelRatio || 1, 1.5); TW = terrain.clientWidth; TH = terrain.clientHeight; terrain.width = TW * d; terrain.height = TH * d; tctx.setTransform(d, 0, 0, d, 0, 0); };
  sizeTerrain(); addEventListener("resize", sizeTerrain);
  // cada clique solta uma onda de luz no relevo
  $("#inicio").addEventListener("pointerdown", (e) => { if (e.target.closest("a, button")) return; pulses.push({ x: (e.clientX - TW / 2) / TW, t: 0 }); if (pulses.length > 5) pulses.shift(); });
  const LINES = vw < 700 ? 26 : 40;
  const drawTerrain = (now, dt) => {
    if (!TW) return;
    const t = now / 1000;
    tctx.clearRect(0, 0, TW, TH);
    const cx = TW / 2 + (hasMouse ? (mx - TW / 2) * -0.06 : 0);
    const f = TH * 0.95, camH = 1.25, zNear = 0.9, zFar = 16, span = (zFar - zNear) / LINES;
    const off = flow % span;
    if (hasMouse) rippleX = lerp(rippleX, (mx - TW / 2) / TW, 0.04);
    else rippleX = 0.25 * Math.sin(t * 0.3);
    pulses.forEach((p) => { p.t += dt / 1000; });
    pulses = pulses.filter((p) => p.t < 6);
    const step = TW < 700 ? 14 : 18;
    for (let li = LINES; li >= 0; li--) {
      const z = zNear + li * span - off;
      if (z <= 0.35) continue;
      const depth = 1 - (z - zNear) / (zFar - zNear); // 0 longe · 1 perto
      tctx.beginPath();
      let first = true;
      for (let sx = -step; sx <= TW + step; sx += step) {
        const wx = (sx - cx) * z / f; // posição no mundo
        const zz = z + flow;
        let h = Math.sin(wx * 0.9 + zz * 0.55 + t * 0.5) * 0.18 + Math.sin(wx * 2.3 - zz * 0.9 + t * 0.8) * 0.08 + Math.sin(wx * 4.1 + zz * 1.7 - t * 1.1) * 0.035;
        // ondulação contínua que nasce perto do mouse
        const rx = rippleX * 3.2, d = Math.hypot(wx - rx, (z - 3) * 0.9);
        h += Math.sin(d * 3.2 - t * 2.6) * 0.16 * Math.exp(-d * 0.45);
        // ondas soltas pelos cliques
        for (const p of pulses) { const dp = Math.hypot(wx - p.x * 3.2, (z - 2.2)); const front = p.t * 2.4; h += Math.exp(-Math.pow(dp - front, 2) * 3) * 0.42 * Math.max(0, 1 - p.t / 6); }
        h *= 1 + warp * 0.8;
        const sy = (camH - h) * f / z - camH * f / zFar * 0.98 + 6;
        if (first) { tctx.moveTo(sx, sy); first = false; } else tctx.lineTo(sx, sy);
      }
      tctx.lineTo(TW + step, TH + 10); tctx.lineTo(-step, TH + 10); tctx.closePath();
      tctx.fillStyle = "rgb(7,6,5)"; tctx.fill();
      const a = Math.pow(depth, 1.4);
      tctx.strokeStyle = `rgba(255,${(196 + depth * 20) | 0},${(140 + depth * 30) | 0},${(0.12 + a * 0.75).toFixed(3)})`;
      tctx.lineWidth = 0.6 + depth * 1.3;
      tctx.shadowColor = "rgba(255,190,130,.6)"; tctx.shadowBlur = depth > 0.75 ? 8 : 0;
      tctx.stroke();
    }
    tctx.shadowBlur = 0;
  };

  /* ---------- mundos: o site muda de identidade em cada marca ---------- */
  const worldSecs = $$("[data-world]");
  const setWorld = (w) => {
    if (w === worldNow) return;
    worldNow = w; document.documentElement.setAttribute("data-world", w);
    if (w !== "mursa") stopWarp();
  };
  document.documentElement.setAttribute("data-world", "mursa");
  sizeTrack(); addEventListener("resize", sizeTrack);

  const placeRing = (now) => {
    const r = bkTrack.getBoundingClientRect();
    if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
    let a;
    if (bkFree()) { bkFreeA += (bkFreeT - bkFreeA) * 0.14; if (Math.abs(bkFreeT - bkFreeA) < 0.002) bkFreeA = bkFreeT; a = bkFreeA; }
    else { const p = clamp(-r.top / Math.max(1, r.height - vh)); a = p * (N - 1); bkFreeA = bkFreeT = Math.round(a); }
    $("#bkProg").style.transform = `scaleX(${(N > 1 ? a / (N - 1) : 1).toFixed(4)})`;
    setBook(Math.round(a));
    const mob = vw < 860;
    const bw = mob ? Math.min(vw * 0.5, 230) : clamp(vw * 0.19, 210, 320);
    const R = bw * 2.6, cz = R * 0.7, th = Math.max(360 / N, 42);
    bkRing.style.setProperty("--bw", bw + "px");
    bkItems.forEach((it, i) => {
      let d = i - a;
      const ang = -d * th, ad = Math.abs(d);
      const bob = Math.sin(now / 1400 + i) * 6;
      const big = 1 + 0.42 * (1 - Math.min(ad, 1));
      it.style.transform = `translateZ(${cz.toFixed(1)}px) rotateY(${ang.toFixed(2)}deg) translateZ(${(-R).toFixed(1)}px) translateY(${bob.toFixed(1)}px) scale(${big.toFixed(3)})`;
      it.style.opacity = (clamp(1.7 - ad * 0.75) * (!mob && d < -0.5 ? 0.5 : 1)).toFixed(3);
      it.style.zIndex = 100 - Math.round(ad * 10);
      it.style.visibility = ad > 2.4 ? "hidden" : "visible";
      it.style.filter = `brightness(${(1 - Math.min(ad, 2) * 0.22).toFixed(3)})`;
    });
  };

  // padrão do site inteiro: tudo que fica para trás vai sumindo conforme a rolagem desce
  const OUT_SEL = "#inicio > *, .mg-ticker, #numeros > *, #sobre > *, #frentes > *, #marcas > *, .sk-world > *, .sk-band, .ev-world > :not(.ev-wrap), .ev-wrap > *, .ev-band, .la-top, .la-play, .la-band, .nx-in, .nx-levels, .nx-band, .vx-os, .vx-stack, .vx-band, .bk-stage, .bk-all > .bk-tape, .bk-all > .mg-wrap > *, #valores > *, #futuro > *, .mursa-footer > *";
  const outEls = $$(OUT_SEL).filter((el) => !/^(SCRIPT|STYLE)$/.test(el.tagName));
  const outLink = new Map(); const fl = $("#filters"), libGrid = $("#lib"); if (fl && libGrid) outLink.set(fl, libGrid);
  const outVal = (el) => { const r = (outLink.get(el) || el).getBoundingClientRect(); return r.bottom >= vh ? 0 : r.bottom <= 0 ? 1 : clamp(1 - r.bottom / (vh * 0.6)); };
  const outFx = () => {
    for (const el of outEls) {
      const o = +outVal(el).toFixed(3);
      if (el._out === o) continue;
      if (!el._out && o > 0) { // guarda o estado original na hora em que começa a sumir
        const cs = getComputedStyle(el), t = cs.translate === "none" ? ["0px", "0px"] : cs.translate.split(" ");
        el._b = { op: +cs.opacity || 1, tx: t[0], ty: t[1] || "0px", tz: t[2] || "", sc: cs.scale === "none" ? 1 : parseFloat(cs.scale) || 1 };
      }
      el._out = o;
      if (o <= 0) { el.style.opacity = el.style.translate = ""; continue; }
      const B = el._b;
      el.style.opacity = (B.op * (1 - o)).toFixed(3);
      el.style.translate = `${B.tx} calc(${B.ty} - ${(o * 48).toFixed(1)}px)${B.tz ? " " + B.tz : ""}`;
    }
  };
  const frame = (now) => {
    const dt = Math.min(64, now - lastT); lastT = now;
    const y = scrollY;
    vel = lerp(vel, y - lastY, 0.2);
    if (Math.abs(y - lastY) > 2) dir = Math.sign(y - lastY);
    lastY = y;

    // barra, topo
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${clamp(y / Math.max(1, max))})`;
    top.classList.toggle("is-solid", y > 30);
    top.classList.toggle("is-hidden", y > vh * 0.7 && dir > 0 && !sheet.classList.contains("is-open"));

    // luz
    if (!hasMouse) { mx = vw * (0.5 + 0.35 * Math.sin(now / 2700)); my = vh * (0.45 + 0.3 * Math.cos(now / 3300)); }

    // abertura
    const hp = clamp(y / (vh * 0.85));
    heroCopy.style.setProperty("--hp", hp.toFixed(3));
    orbit.style.setProperty("--hp", hp.toFixed(3));
    if (hp < 1) {
      orbitTilt.style.setProperty("--ox", (nmy * -8).toFixed(2) + "deg");
      orbitTilt.style.setProperty("--oy", (nmx * 12).toFixed(2) + "deg");
      orbitA += (orbitHover ? 0.00006 : 0.00022) * dt;
      const W = orbit.clientWidth, H = orbit.clientHeight;
      const R = Math.min(W * 0.46, H * 0.62), squash = 0.42 + nmy * 0.06;
      nodes.forEach((n, i) => {
        const a = orbitA + (i / nodes.length) * Math.PI * 2;
        const s = Math.sin(a), c = Math.cos(a);
        const depth = (s + 1) / 2; // 0 atrás · 1 na frente
        const sc = 0.72 + depth * 0.38;
        n.style.transform = `translate3d(${(c * R).toFixed(1)}px, ${(s * R * squash).toFixed(1)}px, ${((depth - 0.5) * 240).toFixed(1)}px) scale(${sc.toFixed(3)})`;
        n.style.zIndex = depth > 0.5 ? 60 + Math.round(depth * 10) : 10 + Math.round(depth * 10);
        n.style.opacity = (0.45 + depth * 0.55).toFixed(3);
        n.style.filter = depth < 0.35 ? `blur(${((0.35 - depth) * 5).toFixed(2)}px)` : "none";
      });
    }

    // faixa
    tickSpd = lerp(tickSpd, tickHold ? 0.08 : 1, 0.06);
    tickX -= 0.55 * tickSpd * (dt / 16.7); // velocidade constante: a rolagem não mexe na faixa
    const tw = ticker.scrollWidth / 2;
    if (tw > 0) { if (-tickX > tw) tickX += tw; if (tickX > 0) tickX -= tw; }
    ticker.style.transform = `translate3d(${tickX.toFixed(1)}px,0,0)`;
    // faixas que se desenrolam quando chegam na tela
    outFx();
    for (const fx of unrollFx) if (!fx.classList.contains("is-open") && fx.getBoundingClientRect().top < vh * 0.92) fx.classList.add("is-open");

    // foto do fundador
    const pr = photoBox.getBoundingClientRect();
    if (pr.bottom > 0 && pr.top < vh) {
      const t = clamp((vh - pr.top) / (vh * 0.75));
      photo.style.setProperty("--c", ((1 - t) * 18).toFixed(2) + "%");
      photoImg.style.setProperty("--py", (-clamp((vh - pr.top) / (vh + pr.height)) * 12).toFixed(2) + "%");
      photoImg.style.setProperty("--ps", (1.2 - t * 0.12).toFixed(3));
    }
    const tr = time.getBoundingClientRect();
    if (tr.bottom > 0 && tr.top < vh) {
      time.style.setProperty("--t", clamp((vh * 0.72 - tr.top) / tr.height).toFixed(3));
      timeItems.forEach((li) => li.classList.toggle("is-on", li.getBoundingClientRect().top < vh * 0.75));
    }

    // menu ativo
    let act = -1;
    spy.forEach((s, i) => { if (s) { const r = s.getBoundingClientRect(); if (r.top < vh * 0.4 && r.bottom > vh * 0.4) act = i; } });
    navLinks.forEach((a, i) => a.classList.toggle("is-on", i === act));

    // mundo ativo (a seção no meio da tela)
    let w = worldNow;
    for (const sec of worldSecs) { const r = sec.getBoundingClientRect(); if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) { w = sec.dataset.world; break; } }
    setWorld(w);
    // o fundo continua sendo desenhado enquanto as miniaturas ainda estão sumindo, para nunca cortarem de repente
    if ((worldNow === "mursa" || markVis > 0) && !document.hidden) { drawSpace(dt); spaceClean = false; if (worldNow === "mursa" && scrollY < vh * 1.1) drawTerrain(now, dt); }
    else if (!spaceClean) { sctx.fillStyle = "rgb(7,6,5)"; sctx.fillRect(0, 0, SW, SH); markVis = 0; spaceClean = true; }

    // dissolução: cada parte some aos poucos ao subir e surge aos poucos ao chegar
    for (const d of dissolve) {
      const r = d.sec.getBoundingClientRect();
      if (r.bottom < -40 || r.top > vh + 40) continue;
      const inP = d.first ? 1 : clamp((vh - r.top) / (vh * 0.45));
      const outP = d.last ? 0 : clamp((vh * 0.55 - r.bottom) / (vh * 0.5));
      const ease = (t) => t * t * (3 - 2 * t);
      const vin = ease(inP), vout = ease(outP);
      const op = Math.min(vin, 1 - vout);
      const ty = softMotion ? 0 : (1 - vin) * 24 - vout * 30, sc = 1, bl = 0;
      const key = op.toFixed(3) + ty.toFixed(1);
      if (key === d.key) continue;
      d.key = key;
      for (const el of d.els) {
        el.style.opacity = op.toFixed(3);
        el.style.translate = `0 ${ty.toFixed(1)}px`;
        el.style.scale = sc.toFixed(4);
        el.style.filter = bl > 0.2 ? `blur(${bl.toFixed(2)}px)` : "";
      }
    }

    // barra de progresso da leitura
    progBar.style.transform = `scaleX(${clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4)})`;

    placeRing(now);

    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
