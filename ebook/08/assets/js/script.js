/* Lucrando com IA: página de vendas (v2)
   ===================================================================
   CONFIGURAÇÃO: preencha só aqui. Deixe vazio o que não for usar.
   =================================================================== */
var LP_CONFIG = {
  // Link do checkout (Kiwify, Hotmart etc.). Ex.: "https://pay.kiwify.com.br/ABC123"
  checkoutUrl: "https://pay.kiwify.com.br/JygjXMN",
  // Preço exibido na oferta. Ex.: "R$ 19,90"
  price: "R$ 19,90",
  // Preço "de" riscado. Use SOMENTE se for um preço real praticado antes.
  oldPrice: "",
  // Linha abaixo do preço. Ex.: "Pagamento único"
  priceNote: "Pagamento único, acesso para sempre",
  // Parâmetros da URL repassados ao checkout (rastreio de cada rede social)
  passParams: ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "src", "sck", "xcod"]
};

(function () {
  "use strict";

  function start() {
    var root = document.documentElement;
    root.classList.add("lp-js");

    var reduceMotion = false; // animações sempre ativas, em qualquer dispositivo
    var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    var hasIO = "IntersectionObserver" in window;
    var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
    var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

    /* ---------- Checkout, preço e repasse de UTMs ---------- */
    function buildCheckoutUrl() {
      if (!LP_CONFIG.checkoutUrl) { return ""; }
      try {
        var url = new URL(LP_CONFIG.checkoutUrl, window.location.href);
        var here = new URLSearchParams(window.location.search);
        LP_CONFIG.passParams.forEach(function (key) {
          var val = here.get(key);
          if (val && !url.searchParams.has(key)) { url.searchParams.set(key, val); }
        });
        return url.toString();
      } catch (e) {
        return LP_CONFIG.checkoutUrl;
      }
    }
    var checkout = buildCheckoutUrl();
    if (checkout) {
      $$(".lp-buy").forEach(function (a) { a.setAttribute("href", checkout); });
    } else if (window.console) {
      console.info("[Lucrando com IA] Preencha LP_CONFIG.checkoutUrl em assets/js/script.js para ativar os botões de compra.");
    }
    var priceEl = $("[data-price]");
    if (priceEl && LP_CONFIG.price) { priceEl.textContent = LP_CONFIG.price; priceEl.classList.add("lp-has-price"); }
    var oldEl = $("[data-old-price]");
    if (oldEl && LP_CONFIG.oldPrice) { oldEl.textContent = "De " + LP_CONFIG.oldPrice + " por"; }
    var noteEl = $("[data-price-note]");
    if (noteEl && LP_CONFIG.priceNote) { noteEl.textContent = LP_CONFIG.priceNote; }

    /* ---------- Faixa com os nomes das formas ---------- */
    var items = $$(".lp-forms li").map(function (li) {
      var chap = li.closest("[data-cap]");
      var name = $("b", li);
      return { n: parseInt(li.getAttribute("data-n"), 10), name: name ? name.textContent : "", cap: chap ? chap.getAttribute("data-cap") : "1" };
    });
    function fillTrack(track, list) {
      if (!track || !list.length) { return; }
      var frag = document.createDocumentFragment();
      for (var copy = 0; copy < 2; copy++) {
        list.forEach(function (it) {
          var pill = document.createElement("span");
          pill.className = "lp-mq";
          pill.setAttribute("data-cap", it.cap);
          var num = document.createElement("b");
          num.textContent = (it.n < 10 ? "0" : "") + it.n;
          pill.appendChild(num);
          pill.appendChild(document.createTextNode(it.name));
          frag.appendChild(pill);
        });
      }
      track.appendChild(frag);
    }
    fillTrack($('.lp-marquee-track[data-row="1"]'), items.filter(function (it) { return it.n <= 25; }));
    fillTrack($('.lp-marquee-track[data-row="2"]'), items.filter(function (it) { return it.n > 25; }));

    /* ---------- Cabeçalho, barra de progresso e voltar ao topo ---------- */
    var head = $(".lp-head");
    var bar = $(".lp-progress-bar");
    var toTop = $(".lp-totop");
    var narrowScreen = window.matchMedia ? window.matchMedia("(max-width: 899px)") : null;
    var ticking = false;
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (head) { head.classList.toggle("lp-is-scrolled", y > 40); }
      if (bar) { bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")"; }
      // No celular, some no fim da página para não cobrir a linha de direitos do rodapé
      var atEnd = narrowScreen && narrowScreen.matches && y >= max - 160;
      if (toTop) { toTop.classList.toggle("lp-is-visible", y > window.innerHeight * 1.2 && !atEnd); }
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    /* ---------- Capa do ebook acompanha o mouse no computador ---------- */
    var art = $(".lp-hero-art");
    var bookBody = $(".lp-book-body");
    if (art && bookBody && finePointer && !reduceMotion) {
      art.addEventListener("pointermove", function (e) {
        var r = art.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        bookBody.style.animation = "none";
        bookBody.style.transform = "rotate(-6deg) rotateY(" + (18 + dx * 18).toFixed(1) + "deg) rotateX(" + (dy * -12).toFixed(1) + "deg)";
      });
      art.addEventListener("pointerleave", function () {
        bookBody.style.transform = "";
        bookBody.style.animation = "";
      });
    }

    /* ---------- Copiar prompt ---------- */
    $$(".lp-copy").forEach(function (btn) {
      var label = $("span", btn);
      var original = label ? label.textContent : "";
      btn.addEventListener("click", function () {
        var target = document.getElementById(btn.getAttribute("data-copy"));
        if (!target) { return; }
        var text = target.textContent.trim();
        function done(ok) {
          btn.classList.toggle("lp-is-done", ok);
          if (label) { label.textContent = ok ? "Prompt copiado" : "Selecione o texto e copie"; }
          if (!ok) {
            var range = document.createRange();
            range.selectNodeContents(target);
            var sel = window.getSelection();
            if (sel) { sel.removeAllRanges(); sel.addRange(range); }
          }
          window.setTimeout(function () {
            btn.classList.remove("lp-is-done");
            if (label) { label.textContent = original; }
          }, 2400);
        }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
          } else {
            done(false);
          }
        } catch (e) {
          done(false);
        }
      });
    });

    /* ---------- Contadores com os números reais do ebook ---------- */
    function runCounter(el) {
      var end = parseInt(el.getAttribute("data-count"), 10);
      var t0 = null;
      function frame(t) {
        if (!t0) { t0 = t; }
        var p = Math.min(1, (t - t0) / 1000);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) { window.requestAnimationFrame(frame); }
      }
      window.requestAnimationFrame(frame);
    }

    /* ---------- Observadores ---------- */
    var reveals = $$(".lp-reveal");
    var scenes = $$(".lp-scene");
    var counters = $$("[data-count]");
    var buyBar = $("#barra-compra");
    var hero = $("#inicio");
    var offer = $("#oferta");
    var heroOut = false, offerIn = false;

    if (!hasIO || reduceMotion) {
      reveals.forEach(function (el) { el.classList.add("lp-in"); });
    }

    if (hasIO) {
      if (!reduceMotion) {
        var revealObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add("lp-in"); revealObserver.unobserve(en.target); }
          });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
        reveals.forEach(function (el) { revealObserver.observe(el); });

        var sceneObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { en.target.classList.toggle("lp-live", en.isIntersecting); });
        }, { threshold: 0 });
        scenes.forEach(function (el) { sceneObserver.observe(el); });

        var countObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { runCounter(en.target); countObserver.unobserve(en.target); }
          });
        }, { threshold: 0.6 });
        counters.forEach(function (c) { countObserver.observe(c); });
      }

      var barObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.target === hero) { heroOut = !en.isIntersecting; }
          if (en.target === offer) { offerIn = en.isIntersecting; }
        });
        if (buyBar) { buyBar.classList.toggle("lp-is-visible", heroOut && !offerIn); }
      }, { threshold: 0 });
      if (hero) { barObserver.observe(hero); }
      if (offer) { barObserver.observe(offer); }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
