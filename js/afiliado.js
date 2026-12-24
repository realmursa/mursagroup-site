/* ==========================================================================
   MURSA GROUP — PÁGINA DO PROGRAMA DE AFILIADOS
   Os ebooks e os links vêm de js/data.js (mesma fonte do site principal).
   ========================================================================== */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const soft = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const COM = (window.MURSA_AFILIADOS || {}).comissao || 50;
  const BOOKS = (window.MURSA_EBOOKS || []).filter((b) => b.aff);
  const cover = (b) => b.coverSrc || "../" + b.cover;
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  /* ---------- menu do celular ---------- */
  const menu = $("#eaMenu"), nav = $("#eaNav");
  if (menu && nav) {
    const setMenu = (open) => { menu.setAttribute("aria-expanded", open); menu.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu"); nav.classList.toggle("is-open", open); };
    menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", (e) => { if (!e.target.closest(".ea-top")) setMenu(false); });
  }

  /* ---------- número de ebooks ---------- */
  const cnt = $("#eaCount"); if (cnt) cnt.textContent = BOOKS.length;

  /* ---------- parede de capas do topo ---------- */
  const wall = $("#eaWall");
  if (wall && BOOKS.length) {
    const cols = innerWidth < 620 ? 4 : 6;
    let html = "";
    for (let c = 0; c < cols; c++) {
      const order = BOOKS.map((_, i) => BOOKS[(i + c * 3) % BOOKS.length]);
      const imgs = order.concat(order).map((b) => `<img src="${esc(cover(b))}" alt="" width="320" height="480" loading="${c < 3 ? "eager" : "lazy"}" decoding="async">`).join("");
      html += `<div class="ea-wall__col" style="--t:${(40 + c * 7)}s">${imgs}</div>`;
    }
    wall.innerHTML = html;
  }

  /* ---------- "metade." se parte de vez em quando ---------- */
  const half = $(".ea-half");
  if (half) setInterval(() => { if (document.hidden) return; half.classList.add("is-cut"); setTimeout(() => half.classList.remove("is-cut"), soft ? 1600 : 900); }, soft ? 9000 : 4000);

  /* ---------- faixas ---------- */
  const fill = (el, words, rep) => { if (!el) return; const chunk = words.map((w) => `<span>${esc(w)}<i>✦</i></span>`).join(""); el.innerHTML = chunk.repeat(rep); };
  fill($("#eaBand1"), [`${COM}% de cada venda`, "Aberto pra todos", `${BOOKS.length} ebooks`, "Cadastro pela Kiwify", "Divulga onde quiser"], 4);
  fill($("#eaBand2"), ["Escolhe", "Pega o link", "Posta", `Fica com ${COM}%`], 6);
  const big = $("#eaBig"); if (big) big.innerHTML = "<span>Bora vender ✦</span>".repeat(6);

  /* ---------- vitrine ---------- */
  const grid = $("#eaGrid"), filters = $("#eaFilters");
  const tags = []; BOOKS.forEach((b) => { if (!tags.includes(b.tag)) tags.push(b.tag); });
  filters.innerHTML = [`<button class="ea-chip is-on" type="button" data-tag="" aria-pressed="true">Todos <i>${BOOKS.length}</i></button>`]
    .concat(tags.map((t) => `<button class="ea-chip" type="button" data-tag="${esc(t)}" aria-pressed="false">${esc(t)} <i>${BOOKS.filter((b) => b.tag === t).length}</i></button>`)).join("");
  grid.innerHTML = BOOKS.map((b, i) => {
    const c = b.colors || {};
    return `<li class="ea-bk" data-tag="${esc(b.tag)}" style="--acc:${esc(c.acc || "#ffd2a2")};--bg:${esc(c.bg || "#1a120a")};--bg2:${esc(c.bg2 || "#2e1f10")};--d:${((i % 4) * 0.07).toFixed(2)}s">
      <a class="ea-bk__cover" href="${esc(b.url)}" aria-label="Ver a página do ebook ${esc(b.title)}"><span class="ea-bk__in"><img src="${esc(cover(b))}" alt="Capa do ebook ${esc(b.title)}" width="320" height="480" loading="lazy" decoding="async"></span><span class="ea-bk__pct" aria-hidden="true">${COM}%</span></a>
      <p class="ea-bk__tag">${esc(b.tag)}</p>
      <h3 class="ea-bk__t">${esc(b.title)}</h3>
      <p class="ea-bk__p">${esc(b.para || b.sub)}</p>
      <ul class="ea-bk__chips">${(b.chips || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <div class="ea-bk__acts">
        <a class="ea-get" href="${esc(b.aff)}" target="_blank" rel="noopener" aria-label="Pegar meu link de afiliado de ${esc(b.title)} (abre a Kiwify em nova aba)"><span>Pegar meu link</span>${ARROW}</a>
        <a class="ea-see" href="${esc(b.url)}">Ver o ebook</a>
      </div>
    </li>`;
  }).join("");
  const cards = $$(".ea-bk", grid);

  // aparecem ao entrar na tela
  const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  cards.forEach((c) => io.observe(c));
  $$(".ea-up, #eaSteps, #eaChan, #eaPie").forEach((el) => io.observe(el));
  $$(".ea-step").forEach((s, i) => s.style.setProperty("--i", i));
  $$(".ea-ch").forEach((s, i) => s.style.setProperty("--i", i));

  // filtros
  // filtros + "Ver mais": mostra os primeiros e abre o resto no botão
  const LIMIT = 4;
  const moreBt = $("#eaMore");
  let curTag = "", expanded = false;
  function applyGrid(animate) {
    const list = cards.filter((c) => !curTag || c.dataset.tag === curTag);
    let k = 0;
    cards.forEach((c) => {
      const pos = list.indexOf(c);
      const show = pos > -1 && (expanded || pos < LIMIT);
      const wasHidden = c.classList.contains("is-gone");
      c.classList.toggle("is-gone", !show);
      if (show && (animate || wasHidden)) { c.classList.remove("is-in"); c.style.setProperty("--d", (k++ * 0.06).toFixed(2) + "s"); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add("is-in"))); }
    });
    const extra = list.length - LIMIT;
    if (moreBt) {
      moreBt.parentElement.classList.toggle("is-gone", extra <= 0);
      moreBt.setAttribute("aria-expanded", expanded ? "true" : "false");
      moreBt.classList.toggle("is-open", expanded);
      $(".ea-more__t", moreBt).textContent = expanded ? "Ver menos" : "Ver mais";
      $(".ea-more__n", moreBt).textContent = expanded ? "" : `(+${extra})`;
    }
  }
  filters.addEventListener("click", (e) => {
    const bt = e.target.closest(".ea-chip"); if (!bt) return;
    curTag = bt.dataset.tag;
    $$(".ea-chip", filters).forEach((x) => { x.classList.toggle("is-on", x === bt); x.setAttribute("aria-pressed", x === bt); });
    applyGrid(true);
  });
  if (moreBt) moreBt.addEventListener("click", () => {
    expanded = !expanded;
    applyGrid(false);
    if (!expanded) grid.scrollIntoView({ behavior: soft ? "auto" : "smooth", block: "start" });
  });
  applyGrid(false);

  // inclinação 3D das capas com o mouse
  if (fine) cards.forEach((c) => {
    const cv = $(".ea-bk__cover", c);
    cv.addEventListener("pointermove", (e) => {
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.classList.add("is-tilt");
      cv.style.setProperty("--ry", ((x - 0.5) * 18).toFixed(1) + "deg"); cv.style.setProperty("--rx", ((0.5 - y) * 18).toFixed(1) + "deg");
      cv.style.setProperty("--gx", (x * 100).toFixed(0) + "%"); cv.style.setProperty("--gy", (y * 100).toFixed(0) + "%");
    });
    cv.addEventListener("pointerleave", () => { c.classList.remove("is-tilt"); cv.style.setProperty("--rx", "0deg"); cv.style.setProperty("--ry", "0deg"); });
  });

  /* ---------- "Me surpreende" ---------- */
  const luck = $("#eaLuck");
  luck.addEventListener("click", () => {
    if (luck.classList.contains("is-rolling")) return;
    // volta para "Todos" antes de sortear
    const all = $('.ea-chip[data-tag=""]', filters); if (!all.classList.contains("is-on")) all.click();
    if (!expanded) { expanded = true; applyGrid(false); }
    const pool = cards.slice(); const target = pool[Math.floor(Math.random() * pool.length)];
    luck.classList.add("is-rolling");
    cards.forEach((c) => c.classList.remove("is-lucky"));
    grid.scrollIntoView({ behavior: soft ? "auto" : "smooth", block: "start" });
    let n = 0, steps = 12 + Math.floor(Math.random() * 6), last = null;
    const spin = () => {
      if (last) last.classList.remove("is-flash");
      const c = n >= steps ? target : pool[Math.floor(Math.random() * pool.length)];
      c.classList.add("is-flash"); last = c; n++;
      if (n <= steps) setTimeout(spin, 70 + n * 14);
      else {
        c.classList.remove("is-flash"); c.classList.add("is-lucky");
        c.scrollIntoView({ behavior: soft ? "auto" : "smooth", block: "center" });
        luck.classList.remove("is-rolling");
        toast(`Que tal vender “${$(".ea-bk__t", c).textContent}”?`);
        setTimeout(() => c.classList.remove("is-lucky"), 4200);
      }
    };
    setTimeout(spin, 350);
  });

  /* ---------- confete + aviso ao pegar o link ---------- */
  const tEl = $("#eaToast"); let tT = 0;
  function toast(msg) { tEl.textContent = msg; tEl.classList.add("is-on"); clearTimeout(tT); tT = setTimeout(() => tEl.classList.remove("is-on"), 3200); }
  const COLORS = ["#ffd2a2", "#ffc56b", "#fff1dc", "#c98a3a", "#ffffff"];
  function confetti(x, y) {
    const n = soft ? 10 : 26;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span"); p.className = "ea-conf";
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 120;
      p.style.left = x + "px"; p.style.top = y + "px"; p.style.background = COLORS[i % COLORS.length];
      p.style.setProperty("--x", (Math.cos(a) * d).toFixed(0) + "px"); p.style.setProperty("--y", (Math.sin(a) * d - 60).toFixed(0) + "px"); p.style.setProperty("--r", (Math.random() * 720 - 360).toFixed(0) + "deg");
      document.body.appendChild(p); setTimeout(() => p.remove(), 1200);
    }
  }
  grid.addEventListener("click", (e) => {
    const a = e.target.closest(".ea-get"); if (!a) return;
    const r = a.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2);
    toast("Abrindo a Kiwify em nova aba. Boa venda! 🚀");
  });

  /* ---------- onde divulgar: toque abre a dica ---------- */
  $$(".ea-ch button").forEach((b) => b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") === "true";
    $$(".ea-ch button").forEach((x) => x.setAttribute("aria-expanded", "false"));
    b.setAttribute("aria-expanded", open ? "false" : "true");
  }));

  /* ---------- rolagem: progresso e linha dos passos ---------- */
  const prog = $("#eaProg"), line = $("#eaLine"), steps = $("#eaSteps");
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const h = document.documentElement.scrollHeight - innerHeight;
    if (prog) prog.style.transform = `scaleX(${h > 0 ? (scrollY / h).toFixed(4) : 0})`;
    if (line && steps) { const r = steps.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3))); line.style.transform = `scaleX(${p.toFixed(3)})`; }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll); onScroll();

  /* ---------- botões magnéticos (só com mouse) ---------- */
  if (fine && !soft) $$(".ea-btn--main, .ea-top__cta").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 10}px ${((e.clientY - r.top) / r.height - 0.5) * 8}px`; });
    b.addEventListener("pointerleave", () => { b.style.translate = ""; });
  });
})();
