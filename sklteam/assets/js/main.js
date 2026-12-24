/* ==========================================================================
   SKL TEAM — Direção de cena
   Um único laço de animação (requestAnimationFrame) controla câmera,
   cenas, luz, partículas e transições. Nada de bibliotecas externas.
   ========================================================================== */
(function () {
  "use strict";

  /* Garantia: se o script do <head> não estiver na página (o Bootstrap Studio
     costuma removê-lo ao importar), o próprio main.js marca a página.
     Sem essas classes, a vitrine mostraria todas as peças de uma vez. */
  // true = respeitar a opção "reduzir movimento" do sistema (mesma opção do <head>)
  var RESPEITAR_MENOS_MOVIMENTO = false;
  var root = document.documentElement;
  if (!root.classList.contains("js")) {
    var calmPref = RESPEITAR_MENOS_MOVIMENTO && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("js", calmPref ? "calm" : "motion", calmPref ? "no-intro" : "has-intro");
    if (calmPref) root.classList.add("ready");
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  function start() {
  var body = document.body;
  var calm = root.classList.contains("calm");
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var clamp = function (v, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v)); };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ======================================================================
     FONTES: garantia
     As fontes vêm embutidas no styles.css. Se algum editor/hospedagem
     remover esse trecho (o site cairia em Arial/Roboto, finas e pequenas
     no celular), as mesmas fontes são carregadas do Google Fonts.
     ====================================================================== */
  (function ensureFonts() {
    var need = ["Archivo Black", "Fira Sans", "DM Sans"];
    function has(fam) {
      var ok = false;
      if (document.fonts && document.fonts.forEach) document.fonts.forEach(function (f) { if (f.family.replace(/["']/g, "") === fam && f.status !== "error") ok = true; });
      return ok;
    }
    function inject() {
      if (document.getElementById("skl-gfonts")) return;
      var pc = document.createElement("link"); pc.rel = "preconnect"; pc.href = "https://fonts.gstatic.com"; pc.crossOrigin = "anonymous"; document.head.appendChild(pc);
      var l = document.createElement("link"); l.id = "skl-gfonts"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Archivo+Black&family=DM+Sans:wght@400;600&family=Fira+Sans:wght@400;500;600&display=swap";
      document.head.appendChild(l);
    }
    if (!document.fonts) { inject(); return; }
    var missing = need.some(function (f) { return !has(f); });
    if (missing) { inject(); return; }
    // existem, mas confirma que carregaram de verdade
    Promise.all(need.map(function (f) { return document.fonts.load((f === "Archivo Black" ? "400" : "600") + ' 20px "' + f + '"'); })).then(function (r) {
      if (r.some(function (list) { return !list || !list.length; })) inject();
    }, inject);
  })();

  /* ======================================================================
     TEXTO: divide o título do hero em letras e o manifesto em palavras
     ====================================================================== */
  var ci = 0;
  $$(".hero__line[data-split]:not(.hero__line--grad)").forEach(function (line) {
    line.innerHTML = line.textContent.trim().split(" ").map(function (word) {
      return '<span class="w">' + word.split("").map(function (ch) {
        return '<span class="c" style="--ci:' + (ci++) + '">' + ch + "</span>";
      }).join("") + "</span>";
    }).join(" ");
  });

  var manifesto = $("[data-words]");
  var words = [];
  if (manifesto) {
    var highlight = ["SKL", "Fortnite.", "seriedade."];
    manifesto.innerHTML = manifesto.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="w' + (highlight.indexOf(w) > -1 ? " hl" : "") + '">' + w + "</span>";
    }).join(" ");
    words = $$(".w", manifesto);
    if (calm) words.forEach(function (w) { w.classList.add("on"); });
  }

  /* ======================================================================
     ABERTURA
     ====================================================================== */
  var intro = $(".intro");
  var skipBtn = $(".intro__skip");
  var introTimer = null;
  var introRunning = false;

  function endIntro() {
    if (!introRunning) return;
    introRunning = false;
    clearTimeout(introTimer);
    root.classList.add("intro-out", "ready");
    setTimeout(function () { root.classList.add("intro-done"); }, 1300);
  }
  function startIntro() {
    if (!intro) return;
    introRunning = true;
    introTimer = setTimeout(endIntro, 4900);
  }
  if (root.classList.contains("has-intro")) startIntro();
  if (intro) intro.addEventListener("click", endIntro);
  if (skipBtn) skipBtn.addEventListener("click", endIntro);
  document.addEventListener("keydown", function (e) { if (introRunning && e.key !== "Tab") endIntro(); });

  // "Rever do início": volta ao topo e reexibe a abertura
  var replay = $(".ftr__replay");
  if (replay && !calm) {
    replay.addEventListener("click", function (e) {
      e.preventDefault();
      root.classList.remove("intro-out", "intro-done", "ready", "no-intro");
      root.classList.add("has-intro");
      void intro.offsetWidth; // reinicia as animações
      window.scrollTo({ top: 0, behavior: "auto" });
      startIntro();
    });
  }

  /* ======================================================================
     MEDIDAS (guardadas para não medir a cada quadro)
     ====================================================================== */
  var vw = window.innerWidth, vh = window.innerHeight;
  var M = {};
  var sceneEls = $$("main [data-scene]");
  var heroStage = $(".hero__stage"), heroEl = $(".hero");
  var aboutTrack = $("[data-about]"), aboutStage = $(".about__stage");
  var bridgeEl = $(".bridge"), bridgeStage = $(".bridge__stage"), creditsEl = $(".credits");
  var postersWrap = $("[data-posters]"), posters = $$(".poster");
  var partnerTitle = $("[data-fill]");
  var reel = $("[data-reel]"), reelTrack = $(".reel__track");
  var locker = $("[data-locker]");
  var curtainBars = $$(".curtain > i");
  var curtainEl = $(".curtain"), tagLetters = $$(".tunnel__tag b");
  var tunnelEl = $(".tunnel"), tunnelTag = $(".tunnel__tag"), tunnelFlash = $(".tunnel__flash");
  var tunnelT = 0, jumboEl = $(".jumbo"), countEl = $(".jumbo__count"), logoEl = $(".jumbo__logo"), logoK = 1, onairEl = $(".onair"), tagK = 1, countK = 1;
  // posição inicial (espalhada) de cada letra do #GOSKL antes de se montar no fundo do túnel
  // cada letra ganha espessura: uma face da frente + camadas recuadas em Z (letra 3D de verdade)
  var tagFronts = tagLetters.map(function (b) {
    var ch = b.textContent, h = '<i class="tl-f">' + ch + '</i>';
    for (var d = 1; d <= 10; d++) h += '<i class="tl-x" style="--d:' + d + '">' + ch + '</i>';
    b.innerHTML = h;
    return b.querySelector(".tl-f");
  });
  var tagFrom = [[-520, -260, -60], [-300, 300, 40], [-90, -340, -30], [120, 320, 50], [330, -280, -45], [540, 240, 35]];
  var kitTrack = $("[data-kit-intro]"), kitStage = $(".kit__stage");
  var warp = 0, warpTarget = 0, lockerLit = false;
  curtainBars.forEach(function (b) { b.dataset.k = getComputedStyle(b).getPropertyValue("--k").trim() || "0"; });

  function box(el) {
    if (!el) return null;
    var r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, h: el.offsetHeight };
  }
  function measure() {
    vw = window.innerWidth; vh = window.innerHeight;
    M.kit = box(kitTrack);
    M.hero = box(heroEl); M.about = box(aboutTrack); M.bridge = box(bridgeEl); M.credits = box(creditsEl);
    M.posters = box(postersWrap); M.title = box(partnerTitle); M.reel = box(reel); M.locker = box(locker);
    M.reelW = reelTrack ? reelTrack.scrollWidth : 0;
    M.scenes = sceneEls.map(function (el) { var b = box(el); return { n: Number(el.dataset.scene), title: el.dataset.title, top: b.top, h: b.h }; });
    M.max = document.documentElement.scrollHeight - vh;
    M.lb = parseFloat(getComputedStyle(root).getPropertyValue("--lb")) * vh / 100 || 0;
    if (typeof fxMeasure === "function" && FX) fxMeasure();
  }
  measure();
  window.addEventListener("load", measure);
  var rzT;
  window.addEventListener("resize", function () { measure(); sizeDust(); clearTimeout(rzT); rzT = setTimeout(buildReel, 250); });
  if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); }).observe(body);

  /* ======================================================================
     CENAS: HUD, menu, barras de cinema
     ====================================================================== */
  var hudNum = $("[data-hud-num]"), hudTitle = $("[data-hud-title]"), tc = $("[data-timecode]");
  var ticks = $$("[data-tick]");
  var menuLinks = $$(".scenes__list a");
  var letterbox = $(".letterbox");
  var currentScene = 1;

  function setScene(n, title) {
    if (n === currentScene) return;
    var prev = currentScene;
    currentScene = n;
    body.dataset.scene = n;
    ticks.forEach(function (t) { t.classList.toggle("is-current", Number(t.dataset.tick) === n); });
    menuLinks.forEach(function (a, i) { a.classList.toggle("is-current", i + 1 === n); });
    if (hudTitle) {
      hudTitle.classList.add("is-swap");
      setTimeout(function () { hudTitle.textContent = title; hudNum.textContent = ("0" + n).slice(-2); hudTitle.classList.remove("is-swap"); }, 280);
    }
    // "corte" de cinema: as barras fecham e abrem rapidamente
    var smooth = (prev === 3 && n === 4) || (prev === 4 && n === 3) || (prev === 5 && n === 6) || (prev === 6 && n === 5);
    if (!calm && prev !== 1 && n !== 1 && !smooth && letterbox) {
      letterbox.classList.add("is-cut");
      setTimeout(function () { letterbox.classList.remove("is-cut"); }, 460);
    }
  }
  if (ticks[0]) ticks[0].classList.add("is-current");
  if (menuLinks[0]) menuLinks[0].classList.add("is-current");

  /* Menu de cenas */
  var scenesBtn = $(".scenes-btn"), scenesMenu = $("#scenes");
  function setMenu(open) {
    scenesBtn.setAttribute("aria-expanded", String(open));
    scenesMenu.classList.toggle("is-open", open);
    body.classList.toggle("is-locked", open);
    if (open) setTimeout(function () { var a = $(".scenes__list a"); if (a) a.focus(); }, 300);
  }
  if (scenesBtn && scenesMenu) {
    scenesBtn.addEventListener("click", function () { setMenu(scenesBtn.getAttribute("aria-expanded") !== "true"); });
    scenesMenu.addEventListener("click", function (e) { var a = e.target.closest("a"); if (a && !a.hasAttribute("target")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && scenesMenu.classList.contains("is-open")) { setMenu(false); scenesBtn.focus(); } });
  }


  /* ======================================================================
     ROLAGEM COM RITMO (mouse/trackpad no computador)
     A roda do mouse não "pula" mais: a página desliza com velocidade
     máxima controlada, então mesmo girando a roda rápido as cenas passam
     num ritmo bonito. Toque (celular), teclado e barra de rolagem
     continuam nativos.
     ====================================================================== */
  var SS = { on: !calm && finePointer && !("ontouchstart" in window && navigator.maxTouchPoints > 0 && !finePointer), cur: window.scrollY, tgt: window.scrollY, active: false, own: -1 };
  var SS_MAXV = 1.7;      // velocidade máxima, em alturas de tela por segundo
  var SS_AHEAD = 1.2;     // o quanto a rolagem pode "acumular" à frente (em telas)
  if (SS.on) root.classList.add("has-ss");
  function ssMax() { return Math.max(0, document.documentElement.scrollHeight - window.innerHeight); }
  function ssSet(y) { SS.own = y; window.scrollTo(0, y); }
  if (SS.on) {
    window.addEventListener("wheel", function (e) {
      if (e.ctrlKey || body.classList.contains("is-locked") || introRunning) return;
      var el = e.target;
      // listas que rolam sozinhas (ex.: menu em telas baixas) continuam nativas
      while (el && el !== body) { if (el.scrollHeight > el.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) return; el = el.parentElement; }
      e.preventDefault();
      var d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (!SS.active) { SS.cur = window.scrollY; SS.tgt = SS.cur; }
      var h = window.innerHeight;
      SS.tgt = clamp(SS.tgt + d, Math.max(0, SS.cur - h * SS_AHEAD), Math.min(ssMax(), SS.cur + h * SS_AHEAD));
      SS.active = true;
    }, { passive: false });
    window.addEventListener("scroll", function () {
      // rolagem que não veio daqui (teclado, barra, toque): sincroniza
      if (Math.abs(window.scrollY - (SS.own < 0 ? SS.cur : SS.own)) > 4) { SS.cur = SS.tgt = window.scrollY; SS.active = false; }
    }, { passive: true });
  }
  var ssLast = 0;
  function ssStep(now) {
    var dt = ssLast ? Math.min(50, now - ssLast) : 16.7; ssLast = now;
    if (!SS.active) return;
    var diff = SS.tgt - SS.cur;
    if (Math.abs(diff) < .6) { SS.cur = SS.tgt; ssSet(SS.cur); SS.active = false; return; }
    var step = diff * (1 - Math.pow(1 - .085, dt / 16.7));
    var cap = SS_MAXV * window.innerHeight * dt / 1000;
    if (step > cap) step = cap; else if (step < -cap) step = -cap;
    SS.cur += step;
    ssSet(SS.cur);
  }

  /* ======================================================================
     NAVEGAÇÃO ENTRE CENAS (menu, marcadores, botões com #)
     Perto: desliza. Longe: corte de cinema (escurece, troca, clareia).
     ====================================================================== */
  var cutEl = document.createElement("div");
  cutEl.className = "cutfade"; cutEl.setAttribute("aria-hidden", "true");
  body.appendChild(cutEl);
  var cutting = false;
  function goTo(y, forceCut) {
    y = clamp(y, 0, ssMax());
    var far = Math.abs(y - window.scrollY) > window.innerHeight * 2.5;
    if (calm) { window.scrollTo(0, y); return; }
    if ((far || forceCut) && !cutting) {
      cutting = true;
      cutEl.classList.add("is-on");
      setTimeout(function () {
        SS.active = false; SS.cur = SS.tgt = y; ssSet(y); sy = y;
        setTimeout(function () { cutEl.classList.remove("is-on"); cutting = false; }, 120);
      }, 380);
      return;
    }
    if (SS.on) { SS.cur = window.scrollY; SS.tgt = y; SS.active = true; }
    else window.scrollTo({ top: y, behavior: "smooth" });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    var id = a.getAttribute("href").slice(1);
    if (!id) return;
    var t = document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    if (body.classList.contains("is-locked")) setMenu(false);
    var top = t.getBoundingClientRect().top + window.scrollY;
    // a cena da ponte/arena divide o "Elenco": o atalho leva ao começo da arena
    if (id === "elenco" && M.bridge) top = M.bridge.top;
    goTo(top, !!a.closest(".scenes, .hud__ticks"));
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  });


  /* ======================================================================
     COREOGRAFIA DA ROLAGEM
     Cada bloco de conteúdo entra subindo do fundo (desfocado → nítido) e,
     quando chega na parte de cima da tela, se dissolve para trás (some,
     desfoca e encolhe), deixando o palco limpo para o próximo assunto.
     As cenas presas na tela (Quem somos, a arena/jersey) também se
     dissolvem quando a cena termina, em vez de só subirem.
     ====================================================================== */
  var FX = [];
  var fxBlur = finePointer;   // desfoque só em computador (no celular pesa)
  function fxAdd(sel, mode) { $$(sel).forEach(function (el) { FX.push({ el: el, mode: mode, top: 0, h: 0, k: "" }); }); }
  if (!calm) {
    fxAdd(".about__pillars", "item");

    fxAdd(".posters", "item");
    fxAdd(".cast .note", "item");
    fxAdd(".partner > .frame", "item");
    fxAdd(".reel", "item");
    fxAdd(".credits__in > .kicker, .roll, .credits__end, .handle", "enter");
    FX.push({ el: $(".about__stage .frame"), sec: aboutTrack, mode: "stage", k: "" });
    FX.push({ el: bridgeStage, sec: bridgeEl, mode: "stage", k: "" });
    FX.push({ el: $(".ct-stage .ct-frame"), sec: $("[data-cast-track]"), mode: "stage", k: "" });
    FX = FX.filter(function (f) { return f.el; });
    FX.forEach(function (f) { f.el.classList.add("sfx"); });
  }
  // logo dos créditos: começa desfocada e vai ficando nítida conforme a página desce (no fim fica 100% nítida)
  var creditsLogo = $(".credits__logo");
  if (creditsLogo && !calm) FX.push({ el: creditsLogo, mode: "focus", top: 0, h: 0, k: "" });
  fxMeasure();
  window.addEventListener("load", fxMeasure);


  function docTop(el) { var t = 0; while (el) { t += el.offsetTop; el = el.offsetParent; } return t; }
  function fxMeasure() {
    FX.forEach(function (f) {
      if (f.mode === "stage") { f.top = f.sec ? docTop(f.sec) : 0; f.h = f.sec ? f.sec.offsetHeight : 0; }
      else { f.top = docTop(f.el); f.h = f.el.offsetHeight; }
    });
  }
  function fxApply(f, en, ex, push) {
    var o = en * (1 - ex), ty, sc, bl;
    if (f.mode === "stage") { ty = ex * vh * .3; sc = 1 - ex * .08; bl = ex * 14; }
    else { ty = (1 - en) * 70 - ex * 50 + (push || 0); sc = 1 - ex * .05 - (1 - en) * .02; bl = (1 - en) * 9 + ex * 10; }
    var key = o.toFixed(3) + "|" + ty.toFixed(1) + "|" + sc.toFixed(4) + "|" + bl.toFixed(1);
    if (key === f.k) return;
    f.k = key;
    var st = f.el.style;
    st.opacity = o >= .999 ? "" : o.toFixed(3);
    st.translate = Math.abs(ty) < .1 ? "" : "0 " + ty.toFixed(1) + "px";
    st.scale = Math.abs(sc - 1) < .0005 ? "" : sc.toFixed(4);
    st.filter = fxBlur && bl > .2 ? "blur(" + bl.toFixed(1) + "px)" : "";
    st.visibility = o <= .001 ? "hidden" : "";
  }
  function fxFrame(yy) {
    for (var i = 0; i < FX.length; i++) {
      var f = FX[i];
      if (f.mode === "stage") {
        var R = (f.top + f.h - yy) / vh;                    // base da cena presa (1 = ainda presa)
        if (R > 1.2 || R < -0.2) { fxApply(f, 1, R < 0 ? 1 : 0); continue; }
        fxApply(f, 1, clamp((.94 - R) / .5));
        continue;
      }
      var topR = (f.top - yy) / vh, botR = (f.top + f.h - yy) / vh;
      // perto do fim da página o bloco nunca sobe até 70% da tela: a entrada termina no fundo da rolagem
      var atMax = (f.top - (M.max || 0)) / vh;              // posição do bloco quando a página chega ao fim
      var endR = Math.max(.7, atMax);
      var en = f.mode === "exit" ? 1 : clamp((1.04 - topR) / Math.max(.12, 1.04 - endR));
      if (f.mode === "focus") {
        var fr = clamp((1.0 - topR) / Math.max(.12, 1.0 - Math.max(.38, atMax)));
        fr = fr * fr * (3 - 2 * fr);
        var fk = fr.toFixed(3);
        if (fk !== f.k) { f.k = fk; f.el.style.setProperty("--cl", fk); }
        continue;
      }
      var ex = f.mode === "enter" ? 0 : clamp((.6 - botR) / .5);
      fxApply(f, en, ex);
    }
  }


  /* ======================================================================
     ENTRADA DO ELENCO ("Quatro papéis. Uma só camisa.") — cena presa
     1) os quatro papéis passam como letreiros de transmissão, em sentidos
        alternados; 2) as faixas se comprimem numa única linha de luz
        ("quatro papéis, uma só camisa"); 3) a linha se abre e revela o
        título, cada linha chegando de um lado com um leve desdobramento de
        cor; 4) o "4" é desenhado com traço de luz e o texto aparece.
     ====================================================================== */
  var castTrack = $("[data-cast-track]"), castHead = $("[data-cast-head]"), castLede = $("[data-cast-lede]");
  var ctBandsEl = $(".ct-bands"), ctBands = $$(".ct-band"), ctSlit = $(".ct-slit"), ctMain = $(".ct-main");
  var ctLines = $$(".ct-line"), ctKicker = $(".ct-kicker"), ctFourT = $(".ct-four text"), ctFour = $(".ct-four");
  var ctWords = [], ctTop = 0, ctH = 0, ctLast = -9;
  if (castLede && !calm) {
    castLede.innerHTML = castLede.textContent.trim().split(" ").map(function (w) { return '<span class="ct-wd">' + w + "</span>"; }).join(" ");
    ctWords = $$(".ct-wd", castLede);
  }
  function ctMeasure() { if (castTrack) { ctTop = docTop(castTrack); ctH = castTrack.offsetHeight; } }
  ctMeasure(); window.addEventListener("load", ctMeasure); window.addEventListener("resize", ctMeasure);
  function sm(x) { x = clamp(x); return x * x * (3 - 2 * x); }
  function ctFrame(yy) {
    if (!castTrack || calm) return;
    var span = Math.max(1, ctH - vh);
    var t = (yy - ctTop) / span;                 // 0 = cena presa no início, 1 = fim da cena
    t = Math.max(-.6, Math.min(1.2, t));
    if (Math.abs(t - ctLast) < .0004) return;
    ctLast = t;
    // 1) letreiros dos papéis (entram já durante a chegada da cena)
    var collapse = sm((t - .28) / .16);           // 0 → 1: as faixas viram uma linha
    for (var i = 0; i < ctBands.length; i++) {
      var dir = i % 2 ? 1 : -1;
      var appear = sm((t + .5 - i * .06) / .25);
      var x = dir > 0 ? -(t + .6) * 38 - 10 : -75 + (t + .6) * 38;   // em vw: rolam em sentidos opostos
      var b = ctBands[i].style;
      b.transform = "translate3d(" + x.toFixed(2) + "vw,0,0) skewX(" + (dir * (1 - appear) * -14).toFixed(1) + "deg)";
      b.opacity = (appear * (1 - collapse * .4)).toFixed(3);
    }
    if (ctBandsEl) {
      ctBandsEl.style.transform = "scaleY(" + Math.max(.004, 1 - collapse).toFixed(4) + ")";
      ctBandsEl.style.opacity = (1 - sm((t - .4) / .05)).toFixed(3);
      ctBandsEl.style.visibility = t > .46 ? "hidden" : "";
    }
    // 2) linha de luz: nasce da compressão e se abre revelando o título
    var open = sm((t - .44) / .2);
    if (ctSlit) {
      var lineIn = sm((t - .33) / .1);
      ctSlit.style.opacity = (lineIn * (1 - sm((t - .52) / .14))).toFixed(3);
      ctSlit.style.transform = "scaleX(" + (lineIn).toFixed(4) + ") scaleY(" + (1 + open * 4).toFixed(2) + ")";
    }
    if (ctMain) {
      var ins = (1 - open) * 50;
      ctMain.style.clipPath = open >= 1 ? "" : "inset(" + ins.toFixed(2) + "% -10% " + ins.toFixed(2) + "% -10%)";
    }
    // 3) cada linha do título chega de um lado, com desdobramento de cor (verde-água / azul da logo)
    for (var k = 0; k < ctLines.length; k++) {
      var e = sm((t - .44 - k * .035) / .2), kk = 1 - e, side = k % 2 ? 1 : -1;
      var ls = ctLines[k].style;
      ls.transform = kk < .001 ? "" : "translate3d(" + (side * kk * 9).toFixed(2) + "vw,0,0) scale(" + (1 + kk * .06).toFixed(4) + ")";
      ls.letterSpacing = kk < .001 ? "" : (kk * .22).toFixed(3) + "em";
      ls.textShadow = kk < .01 ? "" : (-kk * 14).toFixed(1) + "px 0 rgba(0,247,203," + (kk * .85).toFixed(2) + "), " + (kk * 14).toFixed(1) + "px 0 rgba(0,180,238," + (kk * .85).toFixed(2) + ")";
      ls.opacity = Math.min(1, e * 1.6 + .15).toFixed(3);
    }
    if (ctKicker) { var kp = sm((t - .5) / .12); ctKicker.style.opacity = kp.toFixed(3); ctKicker.style.transform = kp >= 1 ? "" : "translateX(" + ((1 - kp) * -30).toFixed(1) + "px)"; }
    // 4) "4" desenhado com luz, depois preenchido
    if (ctFourT) {
      var dr = sm((t - .52) / .26), fl = sm((t - .74) / .14);
      ctFourT.style.strokeDashoffset = (420 * (1 - dr)).toFixed(1);
      ctFourT.style.fill = "rgba(0,218,216," + (fl * .08).toFixed(3) + ")";
      if (ctFour) ctFour.style.transform = "translateY(-50%) scale(" + (1.12 - dr * .12).toFixed(4) + ")";
      if (ctFour) ctFour.style.opacity = Math.min(1, dr * 2).toFixed(3);
    }
    for (var w = 0; w < ctWords.length; w++) {
      var we = sm((t - .62 - w * .01) / .14), wk = 1 - we;
      ctWords[w].style.opacity = we >= 1 ? "" : we.toFixed(3);
      ctWords[w].style.transform = we >= 1 ? "" : "translateY(" + (wk * 18).toFixed(1) + "px)";
      ctWords[w].style.filter = finePointer && wk > .01 ? "blur(" + (wk * 6).toFixed(1) + "px)" : "";
    }
  }

  /* ======================================================================
     REVELAÇÕES AO ENTRAR NA TELA
     ====================================================================== */
  $$("[data-stagger]").forEach(function (g) { Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--i", i); }); });
  var revealTargets = $$(".reveal-mask, [data-stagger], .kit__card, .partner__title, [data-reel]");
  if ("IntersectionObserver" in window && !calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        t.classList.add("is-in");
        if (t.hasAttribute("data-reel")) setTimeout(function () { t.classList.add("is-done"); }, 2200);
        io.unobserve(t);
      });
    }, { rootMargin: "0px 0px -14% 0px" });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ======================================================================
     VITRINE DO UNIFORME
     ====================================================================== */
  var looks = [], infos = [], lookWords = [], railBtns = [], railBox, currentLook = -1, switchTimer;
  if (locker) {
    looks = $$("[data-look]", locker); infos = $$("[data-look-info]", locker);
    lookWords = $$("[data-look-word]", locker); railBtns = $$("[data-goto]", locker);
    railBox = $(".locker__rail", locker);
  }
  function setState(list, attr, idx) {
    list.forEach(function (el) {
      var i = Number(el.getAttribute(attr));
      el.dataset.state = i === idx ? "active" : (i < idx ? "before" : "after");
      if (attr === "data-look-info") el.toggleAttribute("inert", i !== idx);
    });
  }
  function resetFlips() {
    $$(".look__card.is-flipped", locker).forEach(function (c) { c.classList.remove("is-flipped"); });
    $$(".flip", locker).forEach(function (f) { f.setAttribute("aria-pressed", "false"); f.querySelector("span").textContent = "Ver costas"; });
  }
  function showLook(idx) {
    if (idx === currentLook) return;
    if (currentLook !== -1) {
      locker.classList.add("is-switching");
      clearTimeout(switchTimer);
      switchTimer = setTimeout(function () { locker.classList.remove("is-switching"); }, 900);
    }
    currentLook = idx;
    setState(looks, "data-look", idx);
    setState(infos, "data-look-info", idx);
    lookWords.forEach(function (w) { w.classList.toggle("is-active", Number(w.dataset.lookWord) === idx); });
    railBtns.forEach(function (b) {
      var on = Number(b.dataset.goto) === idx;
      b.classList.toggle("is-active", on);
      if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    resetFlips();
  }
  if (locker) {
    railBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.dataset.goto);
        var range = calm ? M.locker.h - vh : (looks.length - 1) * vh; // a última tela é da transição
        goTo(M.locker.top + range * ((i + .5) / looks.length));
      });
    });
    $$("[data-flip]", locker).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = $('[data-look="' + btn.dataset.flip + '"] .look__card', locker);
        var flipped = card.classList.toggle("is-flipped");
        btn.setAttribute("aria-pressed", String(flipped));
        btn.querySelector("span").textContent = flipped ? "Ver frente" : "Ver costas";
      });
    });
    $$("[data-flippable] .look__card", locker).forEach(function (card) {
      card.addEventListener("click", function () {
        var btn = $('[data-flip="' + card.closest("[data-look]").dataset.look + '"]', locker);
        if (btn) btn.click();
      });
    });
    if (finePointer && !calm) {
      var stage = $(".locker__stage", locker);
      stage.addEventListener("pointermove", function (e) {
        var r = stage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        $$(".look__float", locker).forEach(function (f) {
          f.style.setProperty("--px", (x * -22).toFixed(1) + "px");
          f.style.setProperty("--py", (y * -14).toFixed(1) + "px");
          f.style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
          f.style.setProperty("--rx", (y * -10).toFixed(2) + "deg");
        });
      });
    }
    showLook(0);
  }

  /* ======================================================================
     ROLO DE FILME (parcerias): laço infinito
     ====================================================================== */
  var reelSet = reelTrack ? $$(".reel__frame", reelTrack) : [];
  var reelSetW = 0, reelX = 0, reelSpeed = 1, reelHold = false;
  function buildReel() {
    if (!reelTrack || calm) return;
    $$(".reel__frame--copy", reelTrack).forEach(function (c) { c.remove(); });
    reelSetW = reelTrack.scrollWidth;
    var copies = Math.ceil((window.innerWidth * 1.15) / Math.max(1, reelSetW)) + 1;
    for (var c = 0; c < copies; c++) {
      reelSet.forEach(function (f) {
        var k = f.cloneNode(true);
        k.classList.add("reel__frame--copy");
        k.setAttribute("aria-hidden", "true");
        reelTrack.appendChild(k);
      });
    }
  }
  buildReel();
  if (reel) {
    reel.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") reelHold = true; });
    reel.addEventListener("pointerleave", function () { reelHold = false; });
    reel.addEventListener("pointerdown", function () { reelHold = true; });
    window.addEventListener("pointerup", function () { if (!finePointer) reelHold = false; });
    reel.addEventListener("focusin", function () { reelHold = true; });
    reel.addEventListener("focusout", function () { reelHold = false; });
  }

  /* ======================================================================
     CARTAZES DO ELENCO: inclinação e reflexo com o mouse
     ====================================================================== */
  if (finePointer && !calm) {
    posters.forEach(function (p) {
      p.addEventListener("pointermove", function (e) {
        var r = p.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        p.style.setProperty("--ry", ((x - .5) * 14).toFixed(2) + "deg");
        p.style.setProperty("--rx", ((.5 - y) * 10).toFixed(2) + "deg");
        p.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        p.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      });
      p.addEventListener("pointerleave", function () { p.style.setProperty("--rx", "0deg"); p.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ======================================================================
     BOTÕES MAGNÉTICOS
     ====================================================================== */
  if (finePointer && !calm) {
    $$(".cta, .flip, .ftr__replay, .scenes-btn").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .32).toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ======================================================================
     CURSOR
     ====================================================================== */
  var cur = $(".cursor"), mX = vw / 2, mY = vh / 2, rX = mX, rY = mY, gX = mX, gY = mY;
  var cDot, cRing, cGlow, cLabel;
  if (cur && finePointer && !calm) {
    root.classList.add("has-cursor");
    cDot = $(".cursor__dot", cur); cRing = $(".cursor__ring", cur); cGlow = $(".cursor__glow", cur); cLabel = $(".cursor__label", cur);
    cur.classList.add("is-hidden");
    window.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; mX = e.clientX; mY = e.clientY; cur.classList.remove("is-hidden"); }, { passive: true });
    root.addEventListener("mouseleave", function () { cur.classList.add("is-hidden"); });
    window.addEventListener("pointerdown", function () { cur.classList.add("is-down"); });
    window.addEventListener("pointerup", function () { cur.classList.remove("is-down"); });
    document.addEventListener("pointerover", function (e) {
      var labelled = e.target.closest("[data-cursor]");
      var label = labelled && labelled.dataset.state === "active" ? labelled.dataset.cursor : "";
      var interactive = e.target.closest("a, button");
      cur.classList.toggle("has-label", !!label && !interactive);
      cLabel.textContent = label;
      cur.classList.toggle("is-hover", !!interactive);
    });
  }

  /* ======================================================================
     POEIRA DE LUZ (partículas em profundidade que reagem à câmera)
     ====================================================================== */
  var dust = $(".dust"), dctx = dust && dust.getContext ? dust.getContext("2d") : null;
  var dpr = Math.min(2, window.devicePixelRatio || 1), parts = [], DW = 0, DH = 0;
  var tints = ["112,250,223", "0,247,203", "0,218,216", "0,180,238", "255,255,255"];
  function sizeDust() {
    if (!dctx || calm) return;
    DW = window.innerWidth; DH = window.innerHeight;
    dust.width = DW * dpr; dust.height = DH * dpr;
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = DW < 700 ? 60 : 130;
    parts = [];
    for (var i = 0; i < n; i++) {
      var z = Math.pow(Math.random(), 1.6);
      parts.push({ x: Math.random() * DW, y: Math.random() * DH, z: z, t: Math.random() * 6.28, v: .05 + Math.random() * .2, c: tints[(Math.random() * tints.length) | 0] });
    }
  }
  sizeDust();
  var pmx = 0, pmy = 0, smx = 0, smy = 0;
  if (finePointer) window.addEventListener("pointermove", function (e) { pmx = e.clientX / vw - .5; pmy = e.clientY / vh - .5; }, { passive: true });

  function drawDust(dy) {
    if (!dctx || calm || document.hidden) return;
    smx += (pmx - smx) * .05; smy += (pmy - smy) * .05;
    dctx.clearRect(0, 0, DW, DH);
    dctx.globalCompositeOperation = "lighter";
    warp += (warpTarget - warp) * (warpTarget > warp ? .05 : .035);
    if (warp < .002) warp = 0;
    var cx = DW / 2, cy = DH / 2;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (warp > 0) {
        // velocidade da luz: cada partícula foge do centro e vira um risco
        var vx = p.x - cx, vy = p.y - cy, dist = Math.sqrt(vx * vx + vy * vy) || 1;
        var spd = (1.5 + p.z * 16) * warp * (.35 + dist / (DW * .35));
        p.x += vx / dist * spd; p.y += vy / dist * spd;
        if (p.x < -40 || p.x > DW + 40 || p.y < -40 || p.y > DH + 40) {
          var ang = Math.random() * 6.283, rad = Math.random() * Math.min(DW, DH) * .12;
          p.x = cx + Math.cos(ang) * rad; p.y = cy + Math.sin(ang) * rad;
        }
        var len = spd * (3 + p.z * 5), aw = (.2 + p.z * .7) * Math.min(1, warp * 1.5);
        dctx.strokeStyle = "rgba(" + p.c + "," + aw.toFixed(3) + ")";
        dctx.lineWidth = .6 + p.z * 1.8;
        dctx.beginPath(); dctx.moveTo(p.x, p.y); dctx.lineTo(p.x - vx / dist * len, p.y - vy / dist * len); dctx.stroke();
        if (warp > .6) continue;
      }
      p.t += .012;
      p.y -= p.v + dy * (.12 + p.z * .9) * .55;
      p.x += Math.sin(p.t) * .12;
      if (p.y < -20) p.y += DH + 40; else if (p.y > DH + 20) p.y -= DH + 40;
      if (p.x < -20) p.x += DW + 40; else if (p.x > DW + 20) p.x -= DW + 40;
      var x = p.x + smx * -60 * p.z, y = p.y + smy * -40 * p.z;
      var r = .5 + p.z * 2.1;
      var a = (.12 + p.z * .55) * (.6 + .4 * Math.sin(p.t * 2.4));
      dctx.fillStyle = "rgba(" + p.c + "," + a.toFixed(3) + ")";
      dctx.beginPath(); dctx.arc(x, y, r, 0, 6.283); dctx.fill();
      if (p.z > .6) {
        dctx.fillStyle = "rgba(" + p.c + "," + (a * .1).toFixed(3) + ")";
        dctx.beginPath(); dctx.arc(x, y, r * 5, 0, 6.283); dctx.fill();
      }
    }
  }

  /* ======================================================================
     ARENA (#GOSKL) — desenhada em canvas 2D com uma câmera 3D simples.
     Túnel dos jogadores com fitas de LED e arcos que acendem em sequência;
     depois a arena: torcida com milhares de luzes (e "ola"), placas de LED
     correndo nas arquibancadas, canhões de luz varrendo, lasers, palco com
     anéis, telão suspenso, contagem 3-2-1, confete e faíscas no "GO".
     O #GOSKL e a contagem são HTML/CSS 3D colocados exatamente no telão.
     ====================================================================== */
  var tcv = $(".tunnel__cv"), tctx = tcv && tcv.getContext ? tcv.getContext("2d") : null;
  var TW = 0, TH = 0, tdpr = 1, AF = 900, AU = 900;            // AF = distância focal; AU = unidade do mundo
  var A = {};                                                    // medidas do mundo (em px)
  var seats = [], confetti = [], sparks = [], flashes = [], goAt = 0;
  var camX = 0, camY = 0, camZ = 0, cpx = 0, cpy = 0, cps = 0;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  // brilho redondo pré-desenhado (mais leve que criar um degradê a cada quadro)
  var glowSprite = document.createElement("canvas"); glowSprite.width = glowSprite.height = 64;
  (function () { var g = glowSprite.getContext("2d"), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(.3, "rgba(255,255,255,.55)"); rg.addColorStop(1, "rgba(112,250,223,0)"); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); })();
  function sizeArena() {
    if (!tctx) return;
    tdpr = Math.min(1.5, window.devicePixelRatio || 1);
    TW = window.innerWidth; TH = window.innerHeight;
    tcv.width = Math.round(TW * tdpr); tcv.height = Math.round(TH * tdpr);
    AF = Math.sqrt(TW * TH) * .85; AU = AF;
    var U = AU;
    A.yf = .5 * U; A.yc = -.62 * U;
    A.wc = Math.min(1.1, Math.max(.55, TW / TH * .62)) * U;
    A.lt = 7 * U;                       // comprimento do túnel
    A.zs = A.lt + 6 * U;                // centro do palco
    A.jy = -1.25 * U; A.jw = 1.25 * U; A.jh = .55 * U; A.jd = 1.25 * U;   // telão
    // torcida: arquibancada em ferradura ao redor do palco
    seats = [];
    var gap = (TW < 700 ? .2 : .13) * U, tints = ["255,255,255", "255,255,255", "255,255,255", "0,247,203", "0,247,203", "0,180,238", "255,244,214"];
    for (var r = 0; r < 22; r++) {
      var R = 2.7 * U + r * .22 * U, y = A.yf - .15 * U - r * .21 * U;
      var span = 2 * 2.8, n = Math.floor(R * span / gap);
      for (var i = 0; i < n; i++) {
        var th = -2.8 + (i + Math.random() * .6) / n * span;
        seats.push({ x: Math.sin(th) * R, y: y + rnd(-.03, .03) * U, z: A.zs + Math.cos(th) * R, th: th, b: rnd(.15, 1), ph: rnd(0, 6.28), w: rnd(.6, 2.4), c: tints[(Math.random() * tints.length) | 0] });
      }
    }
    seats.sort(function (a, b) { return a.c < b.c ? -1 : a.c > b.c ? 1 : 0; });   // agrupa por cor (menos trocas de cor no desenho)
  }
  function sizeJumbo() {
    if (!tunnelTag) return;
    // o #GOSKL ocupa ~80% da largura do telão; a contagem, ~85% da altura
    tagK = (A.jw * 1.6) / (tunnelTag.offsetWidth || 1);
    countK = (A.jh * 1.7) / (countEl ? countEl.offsetHeight || 1 : 1);
    logoK = (A.jh * 1.5) / (575 / 851 * 300);
  }
  sizeArena(); sizeJumbo();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeJumbo);
  window.addEventListener("load", sizeJumbo);
  window.addEventListener("resize", function () { sizeArena(); sizeJumbo(); });
  // projeta um ponto do mundo na tela (resultado em cpx, cpy, cps)
  function proj(x, y, z) {
    var dz = z - camZ;
    if (dz < AU * .04) return false;
    cps = AF / dz; cpx = TW / 2 + (x - camX) * cps; cpy = TH * .58 + (y - camY) * cps;
    return true;
  }
  function quad3(x1, y1, z1, x2, y2, z2, x3, y3, z3, x4, y4, z4) {
    var c = tctx;
    if (!proj(x1, y1, z1)) return; c.beginPath(); c.moveTo(cpx, cpy);
    proj(x2, y2, z2); c.lineTo(cpx, cpy); proj(x3, y3, z3); c.lineTo(cpx, cpy); proj(x4, y4, z4); c.lineTo(cpx, cpy);
    c.closePath();
  }
  function line3(x1, y1, z1, x2, y2, z2) {
    if (!proj(x1, y1, z1)) return false; var ax = cpx, ay = cpy, as = cps;
    if (!proj(x2, y2, z2)) return false;
    tctx.moveTo(ax, ay); tctx.lineTo(cpx, cpy); return as;
  }
  function spawnConfetti(p, near) {
    var U = AU;
    p.x = rnd(-3.2, 3.2) * U; p.y = near ? rnd(-3, .3) * U : rnd(-3.4, -2.6) * U; p.z = camZ + rnd(.6, 6) * U;
    p.vy = rnd(.0011, .0022) * U; p.vx = rnd(-.0004, .0004) * U; p.a = rnd(0, 6.28); p.va = rnd(-.008, .008); p.sp = rnd(0, 6.28); p.vs = rnd(.006, .014);
    p.c = ["0,247,203", "0,180,238", "255,255,255", "112,250,223"][(Math.random() * 4) | 0];
  }

  function drawArena(now, dt, bp, go) {
    if (!tctx) return;
    var c = tctx, U = AU, t = now, i, k, cx = TW / 2, cy = TH / 2;
    c.setTransform(tdpr, 0, 0, tdpr, 0, 0);
    c.globalCompositeOperation = "source-over";
    // céu da arena
    var sky = c.createLinearGradient(0, 0, 0, TH);
    sky.addColorStop(0, "#01040a"); sky.addColorStop(.55, "#041318"); sky.addColorStop(1, "#020809");
    c.fillStyle = sky; c.fillRect(0, 0, TW, TH);
    var goB = goAt ? Math.max(0, 1 - (t - goAt) / 1600) : 0;      // explosão de luz no "GO"

    // ---------------- piso da arena + palco
    c.fillStyle = "#03090b";
    quad3(-14 * U, A.yf, A.lt, 14 * U, A.yf, A.lt, 14 * U, A.yf, A.zs + 10 * U, -14 * U, A.yf, A.zs + 10 * U); c.fill();
    c.globalCompositeOperation = "lighter";
    if (proj(0, A.yf, A.zs)) {
      var pr = 2.6 * U * cps, pool = c.createRadialGradient(cpx, cpy, 0, cpx, cpy, pr);
      pool.addColorStop(0, "rgba(0,247,203," + (.22 + goB * .3).toFixed(3) + ")"); pool.addColorStop(1, "rgba(0,247,203,0)");
      c.save(); c.translate(cpx, cpy); c.scale(1, .32); c.translate(-cpx, -cpy); c.fillStyle = pool; c.beginPath(); c.arc(cpx, cpy, pr, 0, 6.2832); c.fill(); c.restore();
    }
    // linhas do piso saindo do palco
    c.beginPath();
    for (k = 0; k < 24; k++) { var fa2 = k / 24 * 6.2832; line3(Math.cos(fa2) * 1.5 * U, A.yf, A.zs + Math.sin(fa2) * 1.5 * U, Math.cos(fa2) * 8 * U, A.yf, A.zs + Math.sin(fa2) * 8 * U); }
    c.strokeStyle = "rgba(0,218,216,.1)"; c.lineWidth = 1; c.stroke();
    // anéis do palco girando (tracejados)
    for (k = 0; k < 4; k++) {
      var rr = (1.4 - k * .28) * U, segs = 48, rot = t * .0004 * (k % 2 ? 1 : -1);
      c.beginPath();
      for (i = 0; i <= segs; i++) {
        var a = rot + i / segs * 6.2832;
        if (!proj(Math.cos(a) * rr, A.yf - .01 * U, A.zs + Math.sin(a) * rr)) continue;
        if (i) c.lineTo(cpx, cpy); else c.moveTo(cpx, cpy);
      }
      c.setLineDash(k % 2 ? [] : [26, 14]); c.lineDashOffset = -t * .05;
      c.strokeStyle = "rgba(" + (k % 2 ? "0,180,238" : "0,247,203") + "," + (.55 + goB * .4).toFixed(3) + ")"; c.lineWidth = 2; c.stroke();
    }
    c.setLineDash([]);

    // ---------------- arquibancadas: degraus levemente iluminados (dão forma à torcida)
    c.globalCompositeOperation = "source-over";
    for (var tr0 = 0; tr0 < 22; tr0 += 1) {
      var Rt = 2.7 * U + tr0 * .22 * U, yt = A.yf - .15 * U - tr0 * .21 * U, okp = false, sumS = 0, nS = 0;
      c.beginPath();
      for (i = 0; i <= 40; i++) {
        var tht = -2.8 + i / 40 * 5.6;
        if (!proj(Math.sin(tht) * Rt, yt + .06 * U, A.zs + Math.cos(tht) * Rt)) { okp = false; continue; }
        if (okp) c.lineTo(cpx, cpy); else { c.moveTo(cpx, cpy); okp = true; }
        sumS += cps; nS++;
      }
      if (!nS) continue;
      c.lineWidth = Math.max(1, .17 * U * sumS / nS);
      c.strokeStyle = tr0 % 2 ? "rgba(6,30,36,.9)" : "rgba(8,38,44,.9)"; c.stroke();
    }
    c.globalCompositeOperation = "lighter";
    // ---------------- torcida: milhares de luzes (celulares) com "ola" passando
    var wave = (t * .0011) % 6.2832 - 3.1416, lastCol = "";
    for (i = 0; i < seats.length; i++) {
      var s = seats[i];
      if (!proj(s.x, s.y, s.z)) continue;
      if (cpx < -4 || cpx > TW + 4 || cpy < -4 || cpy > TH + 4) continue;
      var dth = s.th - wave * 1.2; dth -= Math.round(dth / 6.2832) * 6.2832;
      var wv = Math.exp(-dth * dth * 6);
      var br = .22 + s.b * (.55 + .45 * Math.sin(t * .001 * s.w + s.ph)) + wv * 1.1 + goB * .8;
      if (br < .06) continue;
      var sz = Math.max(1.8, .009 * U * cps);
      if (s.c !== lastCol) { lastCol = s.c; c.fillStyle = "rgb(" + s.c + ")"; }
      c.globalAlpha = br > 1 ? 1 : br;
      c.fillRect(cpx - sz / 2, cpy - sz / 2, sz, sz);
    }
    c.globalAlpha = 1;
    // flashes de câmera na torcida
    for (i = 0; i < (go ? 7 : 3); i++) flashes.push({ s: seats[(Math.random() * seats.length) | 0], life: 1 });
    for (i = flashes.length - 1; i >= 0; i--) {
      var fl = flashes[i]; fl.life -= dt / 260;
      if (fl.life <= 0) { flashes.splice(i, 1); continue; }
      if (!proj(fl.s.x, fl.s.y, fl.s.z)) continue;
      var fr2 = Math.max(3, .03 * U * cps) * (.6 + fl.life * .6);
      c.globalAlpha = fl.life; c.drawImage(glowSprite, cpx - fr2, cpy - fr2, fr2 * 2, fr2 * 2);
    }
    c.globalAlpha = 1;
    // placas de LED das arquibancadas (faixa animada correndo)
    for (var rb = 0; rb < 2; rb++) {
      var Rr = 2.6 * U + rb * 2.42 * U, yy = A.yf - .08 * U - rb * 2.31 * U;
      c.beginPath(); var started = false, lw = 0, cnt = 0;
      for (i = 0; i <= 60; i++) {
        var th2 = -2.8 + i / 60 * 5.6;
        if (!proj(Math.sin(th2) * Rr, yy, A.zs + Math.cos(th2) * Rr)) { started = false; continue; }
        if (started) c.lineTo(cpx, cpy); else { c.moveTo(cpx, cpy); started = true; }
        lw += cps; cnt++;
      }
      lw = cnt ? lw / cnt : 0;
      c.lineWidth = Math.max(2, .028 * U * lw);
      c.strokeStyle = "rgba(0,196,228,.4)"; c.stroke();
      c.lineWidth *= .55;
      c.setLineDash([Math.max(6, 90 * lw), Math.max(4, 50 * lw)]); c.lineDashOffset = (rb ? 1 : -1) * t * .12;
      c.strokeStyle = "rgba(" + (rb ? "0,180,238" : "0,247,203") + "," + (.75 + goB * .25).toFixed(3) + ")"; c.stroke();
      c.setLineDash([]);
    }

    // ---------------- canhões de luz (do teto) varrendo torcida e palco
    var nb = 8;
    for (k = 0; k < nb; k++) {
      var fa = k / nb * 6.2832, sx = Math.cos(fa) * 2.4 * U, sz2 = A.zs + Math.sin(fa) * 2.4 * U, sy = -2.7 * U;
      var conv = Math.min(1, goB * 1.6);
      var ta = fa + Math.sin(t * .0006 + k * 1.7) * 1.1, tr = (2.2 + Math.sin(t * .0004 + k) * 1.6) * U * (1 - conv);
      var tx = Math.cos(ta) * tr, tz = A.zs + Math.sin(ta) * tr;
      if (!proj(sx, sy, sz2)) continue; var ax = cpx, ay = cpy;
      if (!proj(tx, A.yf, tz)) continue; var bx = cpx, by = cpy, bs = cps;
      var dx = bx - ax, dy2 = by - ay, dl = Math.sqrt(dx * dx + dy2 * dy2) || 1, half = .42 * U * bs;
      var nx = -dy2 / dl * half, ny = dx / dl * half;
      var col = k % 3 === 0 ? "255,255,255" : (k % 2 ? "0,180,238" : "0,247,203");
      var bg = c.createLinearGradient(ax, ay, bx, by);
      bg.addColorStop(0, "rgba(" + col + ",.55)"); bg.addColorStop(.6, "rgba(" + col + ",.12)"); bg.addColorStop(1, "rgba(" + col + ",.05)");
      // cone com bordas suaves: três camadas (larga e fraca → fina e forte), sem linha dura na borda
      c.fillStyle = bg;
      for (var fe = 0; fe < 3; fe++) {
        var wf = [1.45, 1.05, .6][fe];
        c.globalAlpha = [.28, .4, .55][fe];
        c.beginPath(); c.moveTo(ax - nx * .08 * wf, ay - ny * .08 * wf); c.lineTo(ax + nx * .08 * wf, ay + ny * .08 * wf); c.lineTo(bx + nx * wf, by + ny * wf); c.lineTo(bx - nx * wf, by - ny * wf); c.closePath(); c.fill();
      }
      c.globalAlpha = 1;
      var spot = c.createRadialGradient(bx, by, 0, bx, by, half * 1.2);
      spot.addColorStop(0, "rgba(" + col + ",.35)"); spot.addColorStop(1, "rgba(" + col + ",0)");
      c.save(); c.translate(bx, by); c.scale(1, .35); c.translate(-bx, -by); c.fillStyle = spot; c.beginPath(); c.arc(bx, by, half * 1.2, 0, 6.2832); c.fill(); c.restore();
      c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(ax, ay, Math.max(1.5, .05 * U * (AF / (sz2 - camZ))), 0, 6.2832); c.fill();
    }

    // ---------------- telão suspenso (cubo de LED)
    c.globalCompositeOperation = "source-over";
    var jx0 = -A.jw, jx1 = A.jw, jy0 = A.jy - A.jh, jy1 = A.jy + A.jh, jz0 = A.zs - A.jd, jz1 = A.zs + A.jd;
    if (camZ < jz0 - AU * .05) {
      // cabos até o teto
      c.strokeStyle = "rgba(112,250,223,.25)"; c.lineWidth = 1; c.beginPath();
      line3(jx0 * .8, jy0, jz0, jx0 * .6, -4 * U, A.zs); line3(jx1 * .8, jy0, jz0, jx1 * .6, -4 * U, A.zs); c.stroke();
      // face de baixo (aparece porque a câmera está abaixo do telão)
      if (camY > jy1) { c.fillStyle = "#06161a"; quad3(jx0, jy1, jz0, jx1, jy1, jz0, jx1, jy1, jz1, jx0, jy1, jz1); c.fill(); }
      if (camX < jx0) { c.fillStyle = "#071a1f"; quad3(jx0, jy0, jz0, jx0, jy1, jz0, jx0, jy1, jz1, jx0, jy0, jz1); c.fill(); }
      if (camX > jx1) { c.fillStyle = "#071a1f"; quad3(jx1, jy0, jz0, jx1, jy1, jz0, jx1, jy1, jz1, jx1, jy0, jz1); c.fill(); }
      // face da frente
      proj(jx0, jy0, jz0); var fx0 = cpx, fy0 = cpy; proj(jx1, jy1, jz0); var fx1 = cpx, fy1 = cpy, fs = cps;
      var scr = c.createLinearGradient(0, fy0, 0, fy1);
      scr.addColorStop(0, "#031c22"); scr.addColorStop(1, "#02262b");
      c.fillStyle = scr; c.fillRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
      c.globalCompositeOperation = "lighter";
      var glow = c.createRadialGradient((fx0 + fx1) / 2, (fy0 + fy1) / 2, 0, (fx0 + fx1) / 2, (fy0 + fy1) / 2, (fx1 - fx0) * .55);
      glow.addColorStop(0, "rgba(0,247,203," + (.28 + goB * .5).toFixed(3) + ")"); glow.addColorStop(1, "rgba(0,247,203,0)");
      c.fillStyle = glow; c.fillRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
      // linhas de varredura do LED
      if (fy1 - fy0 > 60) {
        c.fillStyle = "rgba(0,0,0,.28)"; c.globalCompositeOperation = "source-over";
        var stepL = Math.max(3, (fy1 - fy0) / 70);
        for (var ly = fy0; ly < fy1; ly += stepL) c.fillRect(fx0, ly, fx1 - fx0, stepL * .35);
        c.globalCompositeOperation = "lighter";
      }
      // moldura acesa
      c.strokeStyle = "rgba(0,247,203,.85)"; c.lineWidth = Math.max(1.5, .018 * U * fs); c.strokeRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
      c.strokeStyle = "rgba(0,247,203,.2)"; c.lineWidth = Math.max(6, .07 * U * fs); c.strokeRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
      // fita de LED embaixo do telão
      if (proj(jx0, jy1 + .06 * U, jz0)) {
        var rx0 = cpx, ry = cpy; proj(jx1, jy1 + .06 * U, jz0);
        c.setLineDash([Math.max(4, 30 * fs), Math.max(3, 18 * fs)]); c.lineDashOffset = -t * .1;
        c.strokeStyle = "rgba(0,180,238,.9)"; c.lineWidth = Math.max(2, .05 * U * fs); c.beginPath(); c.moveTo(rx0, ry); c.lineTo(cpx, ry); c.stroke(); c.setLineDash([]);
      }
    }
    c.globalCompositeOperation = "lighter";

    // ---------------- lasers saindo da frente do palco
    for (var e = -1; e <= 1; e += 2) {
      var ex = e * 1.2 * U, ey = A.yf - .1 * U, ez = A.zs - 1.7 * U;
      if (!proj(ex, ey, ez)) continue; var lx0 = cpx, ly0 = cpy;
      var nL = go ? 6 : 2;
      for (k = 0; k < nL; k++) {
        var sw = Math.sin(t * .0011 + k * .9 + e) * .5 + goB * Math.sin(t * .02 + k) * .25;
        var spread = .25 + k * .17 + sw * .2, dirX = e * (.35 + spread), dirY = -(.55 + .2 * Math.sin(t * .0017 + k)), dirZ = .55 + k * .05;
        var L = 9 * U;
        if (!proj(ex + dirX * L, ey + dirY * L, ez + dirZ * L)) continue;
        var lcol = k % 2 ? "0,180,238" : "0,247,203";
        c.lineCap = "round";
        c.strokeStyle = "rgba(" + lcol + ",.18)"; c.lineWidth = 7; c.beginPath(); c.moveTo(lx0, ly0); c.lineTo(cpx, cpy); c.stroke();
        c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.3; c.stroke();
      }
      c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(lx0, ly0, 3, 0, 6.2832); c.fill();
    }

    // ---------------- faíscas (pirotecnia) no "GO"
    if (go && goB > .2 && sparks.length < 420) {
      for (k = 0; k < 4; k++) {
        var px0 = (k < 2 ? -1 : 1) * (k % 2 ? 1.75 : 1.05) * U;
        for (var q = 0; q < 6; q++) sparks.push({ x: px0, y: A.yf, z: A.zs - 1.2 * U, vx: rnd(-.12, .12) * U / 60, vy: -rnd(.9, 1.6) * U / 60, vz: rnd(-.12, .12) * U / 60, life: 1 });
      }
    }
    // jatos de CO2 (colunas de fumaça clara) nos 4 cantos do palco
    if (goB > .05) {
      for (k = 0; k < 4; k++) {
        var jx = (k < 2 ? -1 : 1) * (k % 2 ? 1.75 : 1.05) * U;
        if (!proj(jx, A.yf, A.zs - 1.2 * U)) continue; var jbx = cpx, jby = cpy, jbs = cps;
        var jhgt = 1.6 * U * jbs * Math.min(1, goB * 2), jwid = .22 * U * jbs;
        var jg = c.createLinearGradient(0, jby, 0, jby - jhgt);
        jg.addColorStop(0, "rgba(255,255,255," + (.55 * goB).toFixed(3) + ")"); jg.addColorStop(1, "rgba(112,250,223,0)");
        c.fillStyle = jg; c.beginPath(); c.moveTo(jbx - jwid * .2, jby); c.lineTo(jbx + jwid * .2, jby); c.lineTo(jbx + jwid, jby - jhgt); c.lineTo(jbx - jwid, jby - jhgt); c.closePath(); c.fill();
      }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      var sp = sparks[i], k2 = dt / 16.7;
      var ox = sp.x, oy = sp.y, oz = sp.z;
      sp.vy += .028 * U / 60 * k2; sp.x += sp.vx * k2; sp.y += sp.vy * k2; sp.z += sp.vz * k2; sp.life -= .012 * k2;
      if (sp.life <= 0 || sp.y > A.yf) { sparks.splice(i, 1); continue; }
      c.strokeStyle = "rgba(" + (sp.life > .6 ? "255,255,255" : "112,250,223") + "," + Math.min(1, sp.life * 1.3).toFixed(3) + ")"; c.lineWidth = 2.2;
      c.beginPath(); if (line3(ox - sp.vx * 2, oy - sp.vy * 2, oz, sp.x, sp.y, sp.z)) c.stroke();
    }

    // ---------------- túnel dos jogadores (por cima, enquanto a câmera ainda está nele)
    c.globalCompositeOperation = "source-over";
    if (camZ < A.lt) {
      var zN = camZ + AU * .05, segL = U, wc = A.wc, yf = A.yf, yc = A.yc;
      for (var z0 = Math.floor(A.lt / segL) * segL - segL; z0 >= 0 || z0 + segL > zN; z0 -= segL) {
        var za = Math.max(z0, zN), zb = z0 + segL;
        if (zb <= za) break;
        var near = 1 - Math.min(1, (A.lt - (za + zb) / 2) / (4 * U));    // perto da saída: luz da arena nas paredes
        var shade = (z0 / segL) % 2 ? 1 : .86;
        c.fillStyle = "rgb(" + (5 + near * 8) * shade + "," + (14 + near * 40) * shade + "," + (18 + near * 44) * shade + ")";
        quad3(-wc, yc, za, -wc, yf, za, -wc, yf, zb, -wc, yc, zb); c.fill();
        quad3(wc, yc, za, wc, yf, za, wc, yf, zb, wc, yc, zb); c.fill();
        c.fillStyle = "rgb(" + (3 + near * 5) * shade + "," + (8 + near * 26) * shade + "," + (10 + near * 30) * shade + ")";
        quad3(-wc, yc, za, wc, yc, za, wc, yc, zb, -wc, yc, zb); c.fill();
        c.fillStyle = "rgb(" + (2 + near * 6) + "," + (7 + near * 30) + "," + (9 + near * 34) + ")";
        quad3(-wc, yf, za, wc, yf, za, wc, yf, zb, -wc, yf, zb); c.fill();
        if (z0 <= 0) break;
      }
      c.globalCompositeOperation = "lighter";
      // arcos de LED que acendem em sequência na direção da arena
      for (k = 1; k < 7; k++) {
        var az = k * U;
        if (az < zN) continue;
        var pulse = Math.pow(Math.max(0, Math.sin(((t * .0016 - k * .28) % 1) * 3.1416)), 8);
        var al = .25 + pulse * .75;
        c.beginPath();
        if (!proj(-wc * .97, yc * .97, az)) continue; var ax1 = cpx, ay1 = cpy, as1 = cps; proj(wc * .97, yf * .97, az);
        c.rect(ax1, ay1, cpx - ax1, cpy - ay1);
        c.strokeStyle = "rgba(0,247,203," + (al * .25).toFixed(3) + ")"; c.lineWidth = Math.max(4, .09 * U * as1); c.stroke();
        c.strokeStyle = "rgba(255,255,255," + al.toFixed(3) + ")"; c.lineWidth = Math.max(1.2, .014 * U * as1); c.stroke();
      }
      // fitas de LED nos cantos e nas paredes (as cores do uniforme), com pulsos correndo
      var strips = [[-wc, yf, "0,247,203"], [wc, yf, "0,247,203"], [-wc, yc, "0,180,238"], [wc, yc, "0,180,238"], [-wc, -.05 * U, "0,218,216"], [wc, -.05 * U, "0,218,216"], [-wc, .05 * U, "0,180,238"], [wc, .05 * U, "0,180,238"]];
      for (k = 0; k < strips.length; k++) {
        var st = strips[k];
        c.beginPath(); if (line3(st[0], st[1], zN, st[0], st[1], A.lt)) {
          c.strokeStyle = "rgba(" + st[2] + ",.22)"; c.lineWidth = 6; c.stroke();
          c.strokeStyle = "rgba(" + st[2] + ",.85)"; c.lineWidth = 1.6; c.stroke();
        }
        for (var pk = 0; pk < 5; pk++) {
          var pz = ((t * .0026 * U + pk * 1.4 * U + k * .3 * U) % A.lt);
          if (pz < zN || pz + .6 * U > A.lt) continue;
          c.beginPath(); var ps = line3(st[0], st[1], pz, st[0], st[1], pz + .6 * U);
          if (ps) { c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = Math.min(4, Math.max(1.5, .016 * U * ps)); c.stroke(); }
        }
      }
      // reflexo das fitas no piso molhado/brilhante
      c.beginPath(); line3(-wc * .6, yf, zN, -wc * .6, yf, A.lt); line3(wc * .6, yf, zN, wc * .6, yf, A.lt);
      c.strokeStyle = "rgba(0,247,203,.08)"; c.lineWidth = 10; c.stroke();
      // saída do túnel: contorno muito brilhante
      if (proj(-wc, yc, A.lt)) {
        var ex0 = cpx, ey0 = cpy, es = cps; proj(wc, yf, A.lt);
        c.strokeStyle = "rgba(0,247,203,.25)"; c.lineWidth = Math.max(6, .08 * U * es); c.strokeRect(ex0, ey0, cpx - ex0, cpy - ey0);
        c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = Math.max(1.5, .012 * U * es); c.strokeRect(ex0, ey0, cpx - ex0, cpy - ey0);
        var halo = c.createRadialGradient((ex0 + cpx) / 2, (ey0 + cpy) / 2, 0, (ex0 + cpx) / 2, (ey0 + cpy) / 2, (cpx - ex0) * .7);
        halo.addColorStop(0, "rgba(112,250,223,.18)"); halo.addColorStop(1, "rgba(112,250,223,0)");
        c.fillStyle = halo; c.fillRect(ex0 - (cpx - ex0), ey0 - (cpy - ey0), (cpx - ex0) * 3, (cpy - ey0) * 3);
      }
    }

    // ---------------- confete (depois do "GO")
    c.globalCompositeOperation = "source-over";
    if (go) {
      if (!confetti.length) for (i = 0; i < (TW < 700 ? 110 : 190); i++) { var cf = {}; spawnConfetti(cf, true); confetti.push(cf); }
      var byCol = {};
      for (i = 0; i < confetti.length; i++) {
        var p = confetti[i], kk = dt / 16.7;
        p.y += p.vy * kk; p.x += p.vx * kk + Math.sin(p.sp) * .0006 * U * kk; p.a += p.va * kk; p.sp += p.vs * kk;
        if (p.y > A.yf || p.z < camZ + .15 * U) spawnConfetti(p, false);
        if (!proj(p.x, p.y, p.z)) continue;
        var w = Math.min(22, .028 * U * cps) * Math.abs(Math.cos(p.sp)) + .5, hh = Math.min(9, Math.max(1, .016 * U * cps));
        (byCol[p.c] = byCol[p.c] || []).push(cpx, cpy, w, hh, p.a);
      }
      for (var colr in byCol) {
        var arr = byCol[colr]; c.strokeStyle = "rgb(" + colr + ")";
        for (i = 0; i < arr.length; i += 5) {
          c.lineWidth = arr[i + 3]; c.beginPath();
          c.moveTo(arr[i] - Math.cos(arr[i + 4]) * arr[i + 2], arr[i + 1] - Math.sin(arr[i + 4]) * arr[i + 2]);
          c.lineTo(arr[i] + Math.cos(arr[i + 4]) * arr[i + 2], arr[i + 1] + Math.sin(arr[i + 4]) * arr[i + 2]); c.stroke();
        }
      }
    } else if (confetti.length) { confetti = []; sparks = []; }

    // brilho ao atravessar a saída do túnel + vinheta
    var exitG = Math.max(0, 1 - Math.abs(camZ - A.lt) / (.4 * U));
    if (exitG > 0) { c.fillStyle = "rgba(255,255,255," + (exitG * exitG * .3).toFixed(3) + ")"; c.fillRect(0, 0, TW, TH); }
    var vg = c.createRadialGradient(cx, cy, Math.min(TW, TH) * .3, cx, cy, Math.sqrt(cx * cx + cy * cy));
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.6)");
    c.fillStyle = vg; c.fillRect(0, 0, TW, TH);
  }

  /* ======================================================================
     LAÇO PRINCIPAL (câmera)
     ====================================================================== */
  var sy = window.scrollY, lastSy = sy;
  var progressBar = $(".playhead span");
  var hmx = 0, hmy = 0, hcx = 0, hcy = 0;
  if (heroStage && finePointer && !calm) {
    heroStage.addEventListener("pointermove", function (e) { hmx = e.clientX / vw - .5; hmy = e.clientY / vh - .5; });
    heroStage.addEventListener("pointerleave", function () { hmx = hmy = 0; });
  }
  function pad(n) { return ("0" + n).slice(-2); }

  function frame(now) {
    ssStep(now || performance.now());
    var y = window.scrollY;
    sy = calm ? y : sy + (y - sy) * .14;
    if (Math.abs(y - sy) < .1) sy = y;
    if (FX.length) fxFrame(sy);
    ctFrame(sy);
    var dy = sy - lastSy; lastSy = sy;

    // barra de progresso e timecode (o site "dura" 2min30s)
    var prog = M.max > 0 ? clamp(y / M.max) : 0;
    if (progressBar) progressBar.style.setProperty("--p", prog.toFixed(4));
    if (tc) {
      var secs = prog * 150, fr = Math.floor((secs % 1) * 24);
      tc.textContent = "00:" + pad(Math.floor(secs / 60)) + ":" + pad(Math.floor(secs % 60)) + ":" + pad(fr);
    }

    // cena atual
    var mid = y + vh * .5;
    for (var s = M.scenes.length - 1; s >= 0; s--) {
      if (mid >= M.scenes[s].top) { setScene(M.scenes[s].n, M.scenes[s].title); break; }
    }
    root.style.setProperty("--lb-now", (currentScene === 1 && root.classList.contains("ready") ? M.lb : 0) + "px");

    if (!calm) {
      // CENA 01: a câmera avança e atravessa a logo
      if (heroStage && M.hero) {
        var hp = clamp((sy - M.hero.top) / (M.hero.h - vh));
        if (hp < 1.02) {
          heroStage.style.setProperty("--p", hp.toFixed(4));
          heroStage.style.setProperty("--o", clamp(1 - hp * 2.6).toFixed(3));
          heroStage.style.setProperty("--lo", clamp(1 - (hp - .52) * 3.2).toFixed(3));
          heroStage.style.setProperty("--fl", (clamp(1 - Math.abs(hp - .8) / .17) * .92).toFixed(3));
          hcx += (hmx - hcx) * .06; hcy += (hmy - hcy) * .06;
          heroStage.style.setProperty("--mx", hcx.toFixed(4));
          heroStage.style.setProperty("--my", hcy.toFixed(4));
        }
      }
      // CENA 02: palavras acendem; feixe de luz cruza
      if (aboutStage && M.about) {
        var ap = clamp((sy - M.about.top) / (M.about.h - vh));
        aboutStage.style.setProperty("--p", ap.toFixed(4));
        var count = Math.round(clamp((ap - .04) / .72) * words.length);
        for (var w = 0; w < words.length; w++) words[w].classList.toggle("on", w < count);
      }
      // PONTE: aproxima das costas da jersey
      // CENA 03 (entrada): título se forma, câmera acelera (velocidade da luz) e atravessa o título
      if (kitStage && M.kit) {
        var kp = clamp((y - M.kit.top) / (M.kit.h - vh));
        if (y + vh > M.kit.top && y < M.kit.top + M.kit.h + vh) {
          kitStage.style.setProperty("--kt", clamp(kp / .26).toFixed(3));
          kitStage.style.setProperty("--kz", clamp((kp - .5) / .42).toFixed(3));
        }
        warpTarget = (kp > .45 && kp < 1) ? clamp((kp - .45) / .2) : 0;
      }
      root.style.setProperty("--warp", (warp * .9).toFixed(3));
      // a vitrine "acende" quando prende na tela (holofote pisca, faixas sobem, peça sobe do chão)
      if (locker && M.locker) {
        var lit = y >= M.locker.top - 2;
        if (lit !== lockerLit) {
          lockerLit = lit;
          locker.classList.toggle("is-lit", lit);
          if (lit) {
            locker.classList.add("is-switching");
            clearTimeout(switchTimer);
            switchTimer = setTimeout(function () { locker.classList.remove("is-switching"); }, 1100);
          }
        }
      }

      // PONTE: a cortina de faixas sobe sobre a vitrine, o #GOSKL acende e as faixas se abrem na jersey
      if (bridgeStage && M.bridge && y + vh > M.bridge.top - 10 && y < M.bridge.top + M.bridge.h) {
        var arrive = clamp((y - (M.bridge.top - vh)) / vh);          // 0 → 1 enquanto a ponte sobe
        var bp = clamp((y - M.bridge.top) / (M.bridge.h - vh));       // progresso depois de presa na tela
        // 1) as faixas sobem por cima da vitrine e, presas na tela, se abrem como portas
        var open = clamp(bp / .06), openE = open * open * (3 - 2 * open);
        for (var c = 0; c < curtainBars.length; c++) {
          var bar = curtainBars[c], k = Number(bar.dataset.k), sd = Number(bar.dataset.side);
          var lift = (1 - arrive) * k * 7;                               // as faixas do centro chegam primeiro
          var push = sd * openE * (52 + k * 9);                          // portas correm para os lados
          bar.style.transform = "translate3d(" + push.toFixed(2) + "vw," + lift.toFixed(2) + "vh,0)" + (sd === 0 ? " scaleX(" + (1 - openE).toFixed(4) + ")" : "");
        }
        curtainEl.style.visibility = open >= 1 ? "hidden" : "";
        // 2) arena: a câmera anda pelo túnel dos jogadores, sai na arena, sobe até o telão e voa para dentro dele
        var tv = clamp((arrive - .92) / .08) * (1 - clamp((bp - .47) / .02));
        if (tunnelEl) {
          tunnelEl.style.opacity = tv.toFixed(3);
          tunnelEl.style.visibility = tv > 0 ? "" : "hidden";
        }
        if (tunnelEl && tv > 0) {
          var now = performance.now(), dt = Math.min(64, tunnelT ? now - tunnelT : 16); tunnelT = now;
          var bs = clamp((sy - M.bridge.top) / (M.bridge.h - vh));       // versão suave do progresso (câmera com inércia)
          var U = AU;
          var walk = clamp((bs - .03) / .27), walkE = walk < .5 ? 2 * walk * walk : 1 - Math.pow(-2 * walk + 2, 2) / 2;
          var crane = clamp((bs - .29) / .12), craneE = crane * crane * (3 - 2 * crane);
          var rush = clamp((bs - .425) / .05), rushE = rush * rush * rush;
          var z1 = A.lt + .35 * U, z2 = A.lt + 1 * U, z3 = A.zs - A.jd - .32 * U;
          camZ = walkE * z1 + craneE * (z2 - z1) + rushE * (z3 - z2);
          camY = -.3 * U * craneE + rushE * (A.jy + .3 * U) + Math.sin(camZ / (.55 * U) * 3.1416) * .012 * U * (1 - craneE);
          camX = smx * .35 * U * (1 - rushE);
          camY += smy * .2 * U * (1 - rushE);
          var goOn = bs >= .375;
          if (goOn && !goAt) goAt = now; else if (!goOn) goAt = 0;
          drawArena(now, dt, bs, goOn);
          tunnelEl.style.perspective = AF.toFixed(0) + "px";
          // telão: contagem 3-2-1 e #GOSKL colocados exatamente na face da frente do telão
          var jdz = Math.max(AF * .12, (A.zs - A.jd) - camZ), jzc = AF - jdz;
          jumboEl.style.transform = "translate3d(" + (-camX).toFixed(1) + "px," + (A.jy - camY).toFixed(1) + "px," + jzc.toFixed(1) + "px)";
          var cnt = bs < .3 ? 0 : bs < .325 ? 3 : bs < .35 ? 2 : bs < .375 ? 1 : 0;
          if (cnt) {
            var cl = (bs - .3) / .025 % 1, pop = 1 + (1 - Math.min(1, cl * 3)) * .5;
            if (countEl.textContent !== String(cnt)) countEl.textContent = cnt;
            countEl.style.opacity = (Math.min(1, cl * 6) * (1 - clamp((cl - .8) / .2))).toFixed(3);
            countEl.style.transform = "scale(" + (countK * pop).toFixed(4) + ") translate(-50%,-50%)";
          } else countEl.style.opacity = "0";
          if (logoEl) {
            var lo = clamp((bs - .2) / .05) * (1 - clamp((bs - .285) / .015));
            logoEl.style.opacity = lo.toFixed(3);
            logoEl.style.transform = "scale(" + (logoK * (1 + Math.sin(now / 700) * .015)).toFixed(4) + ") translate(-50%,-50%)";
          }
          // 3) #GOSKL: letras 3D (com espessura) se montam no telão no "GO" e voam na direção da câmera
          var tagFade = clamp((jdz - AF * .16) / (AF * .3));
          var hit = clamp((bs - .425) / .05);
          tunnelTag.style.transform = "scale(" + tagK.toFixed(4) + ") translate(-50%,-50%) rotateY(" + (-smx * 12).toFixed(2) + "deg) rotateX(" + (smy * 8).toFixed(2) + "deg)";
          tunnelTag.style.setProperty("--tg", tagFade.toFixed(3));
          for (var L = 0; L < tagLetters.length; L++) {
            var la = clamp((bs - .376 - L * .006) / .03), le = 1 - Math.pow(1 - la, 3), f = tagFrom[L] || [0, 0, 0];
            var pulse = la >= 1 ? Math.sin(now / 260 + L * .9) * 4 : 0;
            var lt = tagLetters[L].style;
            lt.transform = "translate3d(" + (f[0] * .35 * (1 - le)).toFixed(1) + "px," + (f[1] * .35 * (1 - le) + pulse).toFixed(1) + "px," + (300 * (1 - le)).toFixed(1) + "px) rotateY(" + (f[2] * 2.2 * (1 - le)).toFixed(1) + "deg) rotateX(" + (f[2] * 1.4 * (1 - le)).toFixed(1) + "deg) rotateZ(" + (f[2] * .6 * (1 - le)).toFixed(1) + "deg)";
            lt.setProperty("--la", la.toFixed(3));
            if (tagFronts[L]) tagFronts[L].style.filter = "drop-shadow(0 3px 2px rgba(0,30,32,.65)) drop-shadow(0 0 " + (14 + hit * 30).toFixed(0) + "px rgba(0,247,203," + (.4 + .5 * le).toFixed(2) + "))";
          }
          if (onairEl) onairEl.style.setProperty("--oa", (clamp((bs - .3) / .03) * (1 - clamp((bs - .425) / .02))).toFixed(3));
        } else tunnelT = 0;
        // 4) clarão branco e, dentro dele, a jersey aparece
        if (tunnelFlash) {
          var tf = bp < .468 ? clamp((bp - .44) / .028) : 1 - clamp((bp - .468) / .1);
          tunnelFlash.style.setProperty("--tf", (tf * tf * (3 - 2 * tf)).toFixed(3));
        }
        // fundo opaco só enquanto a vitrine ainda está atrás; no fim fica transparente e se funde ao elenco
        bridgeStage.style.setProperty("--bg", y >= M.bridge.top ? (1 - clamp((bp - .8) / .14)).toFixed(3) : "0");
        var jp = clamp((bp - .465) / .535);
        bridgeStage.style.setProperty("--p", (.12 + jp * .88).toFixed(4));
        bridgeStage.style.setProperty("--bo", (clamp((bp - .465) / .06) * (1 - clamp((bp - .86) / .14) * .8)).toFixed(3));
        bridgeStage.style.setProperty("--t", (clamp((bp - .6) / .12) * (1 - clamp((bp - .92) / .08) * .6)).toFixed(3));
      }
      // CENA 04: cartazes sobem e se endireitam, um de cada vez
      if (M.posters) {
        var base = (y + vh - M.posters.top) / (vh * .6);
        for (var k = 0; k < posters.length; k++) posters[k].style.setProperty("--e", clamp(base - k * .14).toFixed(3));
      }
      // CENA 05: título acende; rolo de filme desliza
      // PARCERIAS → CRÉDITOS: a tela escurece aos poucos (fade para o preto) e volta já nos créditos
      if (M.credits) {
        var edge = (M.credits.top - y) / vh;                     // posição da passagem na tela (1 = embaixo, 0 = no topo)
        var veil = clamp(1 - Math.abs(edge - .45) / .5) * .85;
        root.style.setProperty("--veil", veil.toFixed(3));

      }
      if (partnerTitle && M.title) {
        var f = clamp((y + vh * .85 - M.title.top) / (vh * .55));
        partnerTitle.style.setProperty("--f", (f * 125).toFixed(1) + "%");
      }
      if (reel && reelSetW > 0 && M.reel && sy + vh > M.reel.top - 200 && sy < M.reel.top + M.reel.h + 200) {
        // anda sozinho, desacelera com o mouse por cima e acelera com a rolagem
        reelSpeed += ((reelHold ? .08 : 1) - reelSpeed) * .06;
        var base = vw < 700 ? .55 : .7;
        reelX -= base * reelSpeed + clamp(dy * .9, -14, 14);
        if (reelX <= -reelSetW) reelX += reelSetW;
        if (reelX > 0) reelX -= reelSetW;
        reel.style.setProperty("--x", reelX.toFixed(2) + "px");
      }
    }

    // CENA 03: troca de peças (usa a rolagem real, sem suavização)
    if (locker && M.locker) {
      var lp = clamp((y - M.locker.top) / (calm ? M.locker.h - vh : (looks.length - 1) * vh));
      if (railBox) railBox.style.setProperty("--rp", lp.toFixed(4));
      showLook(Math.min(looks.length - 1, Math.floor(lp * looks.length * .9999)));
    }

    // cursor
    if (cDot) {
      rX += (mX - rX) * .2; rY += (mY - rY) * .2; gX += (mX - gX) * .07; gY += (mY - gY) * .07;
      cDot.style.transform = "translate3d(" + mX + "px," + mY + "px,0)";
      cRing.style.transform = "translate3d(" + rX + "px," + rY + "px,0)";
      cGlow.style.transform = "translate3d(" + gX + "px," + gY + "px,0)";
    }

    drawDust(dy);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  }
})();
