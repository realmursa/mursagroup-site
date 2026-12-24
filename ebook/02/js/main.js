/* =========================================================
   Hábitos Inquebráveis — scripts da página
   ========================================================= */

/* ---------- CONFIGURAÇÃO: edite apenas este bloco ---------- */
const CONFIG = {
  // Link do checkout (Kiwify, Hotmart, Eduzz, Perfect Pay, Mercado Pago...)
  checkoutUrl: "https://pay.kiwify.com.br/P8KStjY",
  // Preço exibido na página (sem "R$")
  preco: "19,90",
  // Texto abaixo do preço
  notaPreco: "pagamento único · acesso vitalício ao ebook e aos bônus",
  // Dias de garantia (o mínimo legal para compras on-line no Brasil é 7)
  diasGarantia: 7,
  // Repassa UTMs e parâmetros da URL (ex.: ?utm_source=instagram) para o checkout
  repassarUtms: true
};
/* ---------------------------------------------------------- */

document.documentElement.classList.add("js");

(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  // As animações rodam em todos os dispositivos, inclusive quando o sistema
  // está com "reduzir movimento" ligado (pedido do dono do site).
  const reduceMotion = false;

  /* ----- Preço, garantia e ano ----- */
  $$("[data-price]").forEach(el => (el.textContent = CONFIG.preco));
  $$("[data-price-note]").forEach(el => (el.textContent = CONFIG.notaPreco));
  $$("[data-guarantee]").forEach(el => (el.textContent = CONFIG.diasGarantia));
  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ----- Link de checkout + repasse de UTMs ----- */
  function buildCheckoutUrl() {
    let url = CONFIG.checkoutUrl;
    if (!CONFIG.repassarUtms || !location.search) return url;
    try {
      const out = new URL(url);
      new URLSearchParams(location.search).forEach((v, k) => {
        if (!out.searchParams.has(k)) out.searchParams.set(k, v);
      });
      return out.toString();
    } catch (e) {
      return url;
    }
  }
  const checkoutUrl = buildCheckoutUrl();
  $$("[data-checkout]").forEach(a => {
    a.href = checkoutUrl;
    a.rel = "noopener";
  });

  /* ----- Topo: fundo ao rolar + relógio do amanhecer ----- */
  const topbar = $(".topbar");
  const clock = $("[data-clock]");
  const sticky = $("#stickyCta");
  const hero = $(".hero");
  const offer = $("#oferta");

  function fmt(min) {
    const h = Math.floor(min / 60) % 24;
    const m = Math.floor(min % 60);
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }

  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    topbar.classList.toggle("is-scrolled", y > 24);

    // 05:00 no topo da página → 07:00 no fim
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (clock) clock.textContent = fmt(300 + Math.round((p * 120) / 5) * 5);

    // Barra fixa: aparece depois do hero e some na seção de oferta
    if (sticky && hero && offer) {
      const pastHero = y > hero.offsetHeight * 0.8;
      const r = offer.getBoundingClientRect();
      const inOffer = r.top < window.innerHeight && r.bottom > 0;
      const fb = document.querySelector(".mursa-footer");
      const atBottom = fb ? fb.getBoundingClientRect().top < window.innerHeight : false;
      const show = pastHero && !inOffer && !atBottom;
      sticky.classList.toggle("is-visible", show);
      sticky.setAttribute("aria-hidden", show ? "false" : "true");
      const link = sticky.querySelector("a");
      if (link) link.tabIndex = show ? 0 : -1;
    }
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ----- Animações de entrada ----- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach((el, i) => {
      // pequeno escalonamento entre itens vizinhos
      const sib = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
      el.style.transitionDelay = Math.min(sib, 6) * 70 + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add("is-in"));
  }

  /* ----- Contador "66 dias" ----- */
  const counter = $("[data-count]");
  if (counter) {
    const target = Number(counter.dataset.count);
    if (!reduceMotion) counter.textContent = "0";
    const run = () => {
      if (reduceMotion) { counter.textContent = target; return; }
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        counter.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => {
        if (en[0].isIntersecting) { run(); io.disconnect(); }
      }, { threshold: 0.6 });
      io.observe(counter);
    } else { run(); }
  }

  /* ----- Abas do Método RITMO ----- */
  const tabs = $$(".ritmo__tab");
  function selectTab(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) { panel.hidden = !on; panel.classList.toggle("is-active", on); }
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      let n = null;
      if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") n = tabs[0];
      if (e.key === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ----- Ferramenta: primeiro passo do hábito (Método RITMO) ----- */
  const HABITS = {
    acordar: {
      start: "Acordar 15 minutos antes do horário de hoje",
      plan: [
        ["Gatilho", "Depois de desligar o despertador, sente-se na cama e beba um copo d'água."],
        ["Torne fácil", "Deixe o despertador longe da cama e a roupa do dia separada na noite anterior."],
        ["Dia ruim", "Acorde no horário e beba o copo d'água. Isso já conta."]
      ]
    },
    estudar: {
      start: "Abrir o material e ler 1 página",
      plan: [
        ["Gatilho", "Depois de passar o café, abra o caderno de estudos."],
        ["Torne fácil", "Deixe o material aberto na página certa, com a caneta ao lado, e o celular em outro cômodo."],
        ["Dia ruim", "Faça só 10 minutos de revisão com flashcards."]
      ]
    },
    treinar: {
      start: "Colocar a roupa de treino e fazer 10 agachamentos",
      plan: [
        ["Gatilho", "Depois de chegar em casa e trocar de roupa, coloque o tênis."],
        ["Torne fácil", "Separe a roupa e o tênis na noite anterior, com a garrafa d'água cheia."],
        ["Dia ruim", "2 minutos: 10 agachamentos e 20 segundos de prancha."]
      ]
    }
  };
  const choices = $$(".tool__choice");
  function showHabit(key) {
    const h = HABITS[key];
    if (!h) return;
    choices.forEach(b => {
      const on = b.dataset.habit === key;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    const start = $("[data-h-start]");
    start.textContent = h.start;
    start.style.animation = "none"; void start.offsetWidth; start.style.animation = "";
    $("[data-h-plan]").innerHTML = h.plan
      .map(([t, txt], i) => `<li style="animation-delay:${i * 70}ms"><b>${t}</b>${txt}</li>`).join("");
  }
  choices.forEach(b => b.addEventListener("click", () => showHabit(b.dataset.habit)));
  if (choices.length) showHabit("acordar");

  /* ----- Inclinação suave do livro (só em telas com mouse) ----- */
  const book = $("[data-tilt]");
  if (book && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const area = book.parentElement;
    area.addEventListener("mousemove", (e) => {
      const r = area.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      book.style.transform = `rotateY(${-22 + x * 18}deg) rotateX(${6 - y * 12}deg)`;
    });
    area.addEventListener("mouseleave", () => { book.style.transform = ""; });
  }

  /* ----- FAQ: mantém só uma resposta aberta por vez ----- */
  const items = $$(".faq__item");
  items.forEach(d => d.addEventListener("toggle", () => {
    if (d.open) items.forEach(o => { if (o !== d) o.open = false; });
  }));
})();
