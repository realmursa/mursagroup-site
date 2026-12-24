/* Pare de Pagar Para Trabalhar: comportamento da página de vendas.
   Não precisa editar este arquivo. Preço, link de compra e garantia ficam no config.js. */
(function () {
  "use strict";

  var C = Object.assign({
    checkoutUrl: "", price: "R$ 19,90", oldPrice: "", installments: "", guaranteeDays: 7,
    deliveryNote: "", whatsapp: "", whatsappMessage: "", sellerName: ""
  }, window.CONFIG || {});

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // As animações rodam em todos os dispositivos, mesmo com "reduzir movimento"/"efeitos de animação" desligados no sistema.
  var reduce = false;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------------- configuração: preço, garantia, entrega, checkout ---------------- */
  function checkoutHref() {
    if (!C.checkoutUrl) return "#oferta";
    try {
      var u = new URL(C.checkoutUrl, location.href), p = new URLSearchParams(location.search);
      p.forEach(function (v, k) {
        if (/^(utm_|src$|sck$|fbclid$|ttclid$)/i.test(k) && !u.searchParams.has(k)) u.searchParams.set(k, v);
      });
      return u.toString();
    } catch (e) { return C.checkoutUrl; }
  }
  var buy = checkoutHref();
  /* também usada nos pedaços criados depois (resultado do teste) */
  function hydrate(root) {
    $$("[data-price]", root).forEach(function (el) { el.textContent = C.price; });
    $$("[data-days]", root).forEach(function (el) { el.textContent = C.guaranteeDays; });
    $$(".js-buy", root).forEach(function (a) { a.setAttribute("href", buy); });
  }
  hydrate(document);
  if (C.oldPrice) { $$("[data-old-price]").forEach(function (el) { el.textContent = "de " + C.oldPrice; el.hidden = false; }); }
  if (C.installments) { $$("[data-installments]").forEach(function (el) { el.textContent = C.installments; el.hidden = false; }); }
  if (C.deliveryNote) { $$("[data-delivery]").forEach(function (el) { el.textContent = C.deliveryNote; }); }
  if (C.sellerName) { $$("[data-seller]").forEach(function (el) { el.textContent = " · " + C.sellerName; }); }
  if (!C.checkoutUrl && window.console) { console.warn("Defina checkoutUrl no config.js: os botões de compra ainda não levam ao pagamento."); }
  var wa = String(C.whatsapp || "").replace(/\D/g, "");
  if (wa) {
    $$(".js-wa").forEach(function (a) { a.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(C.whatsappMessage || ""); });
    $$(".js-wa-q").forEach(function (el) { el.hidden = false; });
  }

  /* ---------------- animação de entrada, botão do topo e barra fixa ---------------- */
  var rise = $$(".rise");
  if ("IntersectionObserver" in window && !reduce) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); rio.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    rise.forEach(function (el) { rio.observe(el); });
  } else { rise.forEach(function (el) { el.classList.add("is-in"); }); }

  var top = $("#topo"), sticky = $("#sticky"), ticking = false;
  var watch = ["#heroCta", "#oferta", "#final", ".mursa-footer"].map(function (s) { return $(s); }).filter(Boolean), vis = new Set();
  function stick() {
    var on = vis.size === 0 && window.scrollY > 600;
    if (!sticky) return;
    sticky.classList.toggle("on", on);
    sticky.setAttribute("aria-hidden", on ? "false" : "true");
    $$("a", sticky).forEach(function (a) { a.tabIndex = on ? 0 : -1; });
  }
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (top) top.classList.toggle("is-scrolled", y > 520);
      stick(); ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
  if ("IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); });
      stick();
    }, { threshold: 0.01 });
    watch.forEach(function (el) { sio.observe(el); });
  }

  /* ---------------- abas (método, para quem é, bônus, conversas) ---------------- */
  function tabs(list, onSelect) {
    if (!list) return function () {};
    var items = $$('[role="tab"]', list);
    function select(t, focus) {
      items.forEach(function (x) {
        var on = x === t, p = document.getElementById(x.getAttribute("aria-controls"));
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        if (p) p.hidden = !on;
      });
      if (focus) t.focus();
      if (onSelect) onSelect(t);
    }
    items.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = items.length, j = -1;
        if (k === "ArrowRight" || k === "ArrowDown") j = (i + 1) % n;
        else if (k === "ArrowLeft" || k === "ArrowUp") j = (i - 1 + n) % n;
        else if (k === "Home") j = 0;
        else if (k === "End") j = n - 1;
        if (j > -1) { e.preventDefault(); select(items[j], true); }
      });
    });
    return select;
  }
  tabs($(".method__tabs"));
  tabs($(".who__tabs"));
  tabs($(".btabs"));
  $$(".chat__tabs").forEach(function (l) { tabs(l); });

  /* ---------------- topo: o medidor (sem números) ---------------- */
  (function () {
    var box = $("#meter"), range = $("#mRange"); if (!range) return;
    var rbox = $("#mRangeBox"), verdict = $("#mVerdict"), ico = $("#mIco"), last = "";
    var title = $("#mTitle"), text = $("#mText"), snap = $("#mSnap"), cta = $("#mBuy");
    /* Exemplo da caixa de brigadeiros do guia (valores ilustrativos, não aparecem na tela). */
    var MAT = 12.5, TIME = 40 / 60 * 20, FIX = 2, FEE = 0.10;
    var T = {
      bad: ["Você paga para trabalhar", "Esse preço não cobre o que a venda custa.", "#i-down"],
      mid: ["Quase lá", "Cobre os gastos, mas sobra muito pouco.", "#i-flat"],
      ok: ["Sobra dinheiro", "O preço paga tudo e ainda deixa lucro.", "#i-check"]
    };
    var VT = { bad: "Preço baixo demais: você paga para trabalhar.", mid: "Quase lá: sobra muito pouco.", ok: "Preço certo: sobra dinheiro de verdade." };

    function update() {
      var v = clamp(parseFloat(range.value) || 0, 0, 100), p = 20 + 0.4 * v, fee = p * FEE;
      var cost = MAT + TIME + FIX + fee, gain = p - cost;
      var st = gain < 0 ? "bad" : (gain < p * 0.2 ? "mid" : "ok");
      rbox.style.setProperty("--k", (v / 100).toFixed(3));
      box.setAttribute("data-state", st);
      if (st !== last) {
        title.textContent = T[st][0]; text.textContent = T[st][1]; ico.setAttribute("href", T[st][2]);
        if (last) { verdict.classList.remove("is-pop"); void verdict.offsetWidth; verdict.classList.add("is-pop"); }
        last = st;
      }
      snap.hidden = st === "ok"; cta.hidden = st !== "ok";
      range.setAttribute("aria-valuetext", VT[st]);
    }
    function tweenTo(target) {
      rbox.classList.add("touched");
      if (reduce) { range.value = target; update(); return; }
      var from = parseFloat(range.value) || 0, t0 = performance.now(), d = Math.min(900, 300 + Math.abs(target - from) * 10);
      (function step(t) {
        var k = clamp((t - t0) / d, 0, 1), e = 1 - Math.pow(1 - k, 3);
        range.value = from + (target - from) * e; update();
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
    range.addEventListener("input", function () { rbox.classList.add("touched"); update(); });
    snap.addEventListener("click", function () { tweenTo(50); });
    update();
  })();

  /* ---------------- Teste do Espelho ---------------- */
  (function () {
    var body = $("#quizBody"), dots = $("#quizDots"); if (!body) return;
    var Q = [
      { t: "Você sabe quanto custa, de verdade, fazer ou entregar uma unidade do que vende?", y: "Sim, sei dizer com a conta na mão", s: 1, topic: "O custo real de cada unidade" },
      { t: "O seu tempo de trabalho está dentro do preço que você cobra?", y: "Sim, ele está na conta", s: 1, topic: "O seu tempo dentro do preço" },
      { t: "Você já descontou do preço as taxas de cartão, Pix, plataforma ou comissão?", y: "Sim, já descontei", s: 2, topic: "As taxas separadas do preço" },
      { t: "O seu preço foi calculado, e não copiado de um concorrente?", y: "Sim, eu fiz a conta", s: 3, topic: "Um preço calculado, não copiado" },
      { t: "Se você vendesse o dobro amanhã, o seu lucro também dobraria?", y: "Sim, tenho certeza", s: 3, topic: "O que acontece quando as vendas crescem" }
    ];
    var ORD = ["Primeira pergunta", "Segunda pergunta", "Terceira pergunta", "Quarta pergunta", "Última pergunta"];
    var WORD = ["nenhuma", "uma", "duas", "três", "quatro", "cinco"];
    var STEP = ["", "Custo Real", "Margem Certa", "Preço Testado"];
    var ans = [], i = 0, first = true;
    body.setAttribute("aria-live", "polite");

    function paintDots(done) {
      dots.innerHTML = Q.map(function (q, k) {
        return "<i" + ((k < i || done) ? ' class="is-done"' : (k === i ? ' class="is-now"' : "")) + "></i>";
      }).join("");
    }
    function focusHead() {
      if (first) { first = false; return; }
      var h = $("[data-focus]", body); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    }
    function ask() {
      var q = Q[i];
      paintDots(false);
      body.innerHTML =
        '<p class="q__k">' + ORD[i] + '</p>' +
        '<h3 class="q__t" data-focus>' + q.t + '</h3>' +
        '<div class="q__opts">' +
        '<button type="button" class="opt opt--yes" data-a="1"><span class="opt__i"><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg></span><span>' + q.y + '</span></button>' +
        '<button type="button" class="opt opt--no" data-a="0"><span class="opt__i" aria-hidden="true"></span><span>Não ou não sei</span></button>' +
        '</div>' +
        (i > 0 ? '<button type="button" class="q__back"><svg class="ico" aria-hidden="true"><use href="#i-back"/></svg>Voltar uma pergunta</button>' : "");
      focusHead();
    }
    function result() {
      var nos = ans.filter(function (a) { return !a; }).length, lv = nos === 0 ? 0 : (nos === 1 ? 1 : 2);
      paintDots(true);
      var t, p, badge;
      if (lv === 0) {
        badge = "Bom sinal"; t = "Você já tem o hábito de conferir a conta.";
        p = "Você marcou «sim» em todas as perguntas. O guia ajuda a refinar o preço, defender o valor do seu trabalho e reajustar sem medo.";
      } else if (lv === 1) {
        badge = "Um ponto de atenção"; t = "Falta só um ponto para fechar a conta.";
        p = "Você marcou «não» em uma das cinco perguntas. Um único ponto solto já pode fazer o lucro escapar sem você perceber.";
      } else {
        badge = "Sinal de alerta"; t = "O seu preço pode estar pagando para você trabalhar.";
        p = "Você marcou «não» em " + WORD[nos] + " das cinco perguntas. Quando duas ou mais respostas são «não», é provável que falte dado ou que a venda não esteja deixando lucro. É um alerta, não um diagnóstico.";
      }
      var list = lv === 0 ? "" :
        '<p class="res__sub">Por onde começar</p><ul class="res__list">' +
        Q.map(function (q, k) {
          return ans[k] ? "" : '<li><span>' + q.topic + '</span><a class="chipbtn" href="#metodo" data-step="' + q.s + '">Passo: ' + STEP[q.s] + ' <svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a></li>';
        }).join("") + "</ul>";
      var act = lv === 0
        ? '<a class="cta cta--gold cta--lg" href="#guia">Ver o que vem no guia <svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a>'
        : '<a class="cta cta--gold cta--lg js-buy" href="#oferta"><span>Quero o guia por <span data-price>R$ 19,90</span></span> <svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a>';
      body.innerHTML =
        '<div class="res" data-lv="' + lv + '"><span class="res__badge">' + badge + '</span>' +
        '<h3 class="res__t" data-focus>' + t + '</h3><p class="res__p">' + p + '</p>' + list +
        '<div class="res__act">' + act + '<button type="button" class="res__again"><svg class="ico" aria-hidden="true"><use href="#i-refresh"/></svg>Refazer o teste</button></div></div>';
      hydrate(body);
      focusHead();
    }
    body.addEventListener("click", function (e) {
      var o = e.target.closest(".opt"), b = e.target.closest(".q__back"), r = e.target.closest(".res__again"), c = e.target.closest(".chipbtn");
      if (o) {
        ans[i] = o.getAttribute("data-a") === "1" ? 1 : 0; i++;
        if (i >= Q.length) result(); else ask();
      } else if (b) { i = Math.max(0, i - 1); ans.length = i; ask(); }
      else if (r) { ans = []; i = 0; ask(); }
      else if (c) { var t = document.getElementById("st-" + c.getAttribute("data-step")); if (t) t.click(); }
    });
    ask();
  })();

  /* ---------------- bônus: lista de verificação ---------------- */
  (function () {
    var boxes = $$(".ck input"), note = $("#ckNote"); if (!boxes.length || !note) return;
    function upd() {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      if (n === 0) note.innerHTML = "Esses são alguns dos sinais de alerta que o guia traz.";
      else if (n === 1) note.innerHTML = "Um sinal já merece atenção. O guia mostra como conferir cada um.";
      else note.innerHTML = "Mais de um sinal marcado. Vale começar pelo <a href=\"#teste\">Teste do Espelho</a> e pelo passo Custo Real.";
    }
    boxes.forEach(function (b) { b.addEventListener("change", upd); });
  })();

  /* ---------------- perguntas frequentes: abre uma por vez ---------------- */
  (function () {
    var ds = $$("#faq details");
    ds.forEach(function (d) {
      d.addEventListener("toggle", function () { if (d.open) ds.forEach(function (o) { if (o !== d) o.open = false; }); });
    });
  })();

  /* ---------------- livro 3D (só com mouse) ---------------- */
  (function () {
    var st = $("#stage"), bk = $("#book");
    if (!st || !bk || reduce || !window.matchMedia("(hover: hover)").matches) return;
    st.addEventListener("pointermove", function (e) {
      var r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      bk.style.setProperty("--ry", (x * 26 - 6).toFixed(1) + "deg");
      bk.style.setProperty("--rx", (4 - y * 16).toFixed(1) + "deg");
    });
    st.addEventListener("pointerleave", function () { bk.style.removeProperty("--ry"); bk.style.removeProperty("--rx"); });
  })();
})();
