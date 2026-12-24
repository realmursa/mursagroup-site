/* =========================================================================
   Cliente Fiel, Agenda Cheia · main.js
   JavaScript puro, sem bibliotecas. Não é preciso editar este arquivo:
   os dados da venda ficam em assets/js/config.js.
   ========================================================================= */
(function () {
  'use strict';

  window.__cfReady = true;

  var root = document.documentElement;
  root.classList.add('cf-js');

  /* As animações ficam ativas em todos os dispositivos, mesmo com "reduzir movimento" ligado no sistema. */
  var reduceMotion = false;
  var hasIO = 'IntersectionObserver' in window;

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function thousands(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function restart(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* ---------- 1. Dados de config.js ---------- */
  function applyConfig() {
    var cfg = window.CLIENTE_FIEL_CONFIG || {};
    var labels = {
      preco: '[preço]',
      precoDe: '[preço antigo]',
      parcelas: '[parcelamento]',
      formasPagamento: '[formas de pagamento]',
      plataforma: '[plataforma]',
      garantiaDias: '[X]',
      entrega: '[como a compradora recebe o ebook]',
      suporte: '[contato do suporte]'
    };
    var missing = [];
    var optional = ['precoDe', 'parcelas'];

    function val(key) {
      var v = cfg[key];
      return v === undefined || v === null ? '' : String(v).trim();
    }

    $$('[data-cf]').forEach(function (el) {
      var key = el.getAttribute('data-cf');
      var v = val(key);
      if (key === 'entrega') {
        v = v.replace(/[.\s]+$/, '');
      }
      if (key === 'garantiaDias') {
        v = v.replace(/\s*dias?$/i, '');
      }
      if (!v) {
        el.textContent = labels[key] || '[preencher]';
        if (optional.indexOf(key) !== -1) {
          return;
        }
        el.classList.add('cf-missing');
        if (missing.indexOf(key) === -1) {
          missing.push(key);
        }
        return;
      }
      el.classList.remove('cf-missing');
      if (key === 'suporte' && /^\S+@\S+\.\S+$/.test(v)) {
        el.textContent = '';
        var mail = document.createElement('a');
        mail.href = 'mailto:' + v;
        mail.textContent = v;
        el.appendChild(mail);
      } else {
        el.textContent = v;
      }
    });

    $$('[data-cf-if]').forEach(function (el) {
      el.hidden = !val(el.getAttribute('data-cf-if'));
    });

    var url = val('checkoutUrl');
    if (url) {
      var finalUrl = withTrackingParams(url);
      $$('a[data-checkout]').forEach(function (a) {
        a.href = finalUrl;
        a.rel = 'noopener';
      });
    } else {
      missing.unshift('checkoutUrl');
    }

    if (missing.length && window.console) {
      console.warn('[Cliente Fiel] Preencha em assets/js/config.js: ' + missing.join(', '));
    }
  }

  /* Repassa utm_*, src, sck, fbclid etc. da URL da página para o checkout */
  function withTrackingParams(url) {
    if (!window.location.search || typeof URL === 'undefined' || typeof URLSearchParams === 'undefined') {
      return url;
    }
    try {
      var target = new URL(url, window.location.href);
      var params = new URLSearchParams(window.location.search);
      params.forEach(function (value, key) {
        if (!target.searchParams.has(key)) {
          target.searchParams.set(key, value);
        }
      });
      return target.toString();
    } catch (e) {
      return url;
    }
  }

  /* ---------- 2. Cabeçalho, progresso e voltar ao topo ---------- */
  function initScroll() {
    var header = $('.cf-header');
    var bar = $('.cf-progress__bar');
    var toTop = $('.cf-totop');
    var ticking = false;

    function update() {
      var y = window.pageYOffset || root.scrollTop || 0;
      var max = Math.max(1, root.scrollHeight - window.innerHeight);
      if (header) {
        header.classList.toggle('cf-is-scrolled', y > 10);
      }
      if (bar) {
        bar.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
      }
      if (toTop) {
        // some quando a linha de direitos do rodapé entra na tela, para não cobrir o texto
        var endLine = $('.mursa-footer__bottom');
        var atEnd = endLine ? endLine.getBoundingClientRect().top < window.innerHeight - 8 : false;
        toTop.classList.toggle('cf-is-on', y > window.innerHeight * 0.9 && !atEnd);
      }
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();

    if (toTop) {
      toTop.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        var logo = $('.cf-logo');
        if (logo) {
          logo.focus({ preventScroll: true });
        }
      });
    }
  }

  /* ---------- 3. Entrada ao rolar ---------- */
  function initReveal() {
    var items = $$('.cf-reveal');
    items.forEach(function (el) {
      var parent = el.parentElement;
      if (!parent) {
        return;
      }
      var siblings = Array.prototype.filter.call(parent.children, function (c) {
        return c.classList.contains('cf-reveal');
      });
      var i = siblings.indexOf(el);
      if (i > 0) {
        el.style.transitionDelay = Math.min(i, 6) * 90 + 'ms';
      }
    });

    if (reduceMotion || !hasIO) {
      items.forEach(function (el) {
        el.classList.add('cf-is-in');
      });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('cf-is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    items.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- 4. Contadores ---------- */
  function initCounters() {
    var nums = $$('[data-count]');
    if (!nums.length || reduceMotion || !hasIO) {
      return;
    }
    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      var start = performance.now();
      var dur = 1400;
      function frame(now) {
        var p = Math.min(1, (now - start) / dur);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) {
          window.requestAnimationFrame(frame);
        }
      }
      el.textContent = '0';
      window.requestAnimationFrame(frame);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- 5. Calculadora ---------- */
  function initCalculator() {
    var valor = $('#calc-valor');
    var dias = $('#calc-dias');
    var clientes = $('#calc-clientes');
    if (!valor || !dias || !clientes) {
      return;
    }
    var out = {
      valor: $('#calc-valor-out'),
      dias: $('#calc-dias-out'),
      clientes: $('#calc-clientes-out'),
      ano: $('#calc-ano'),
      visitas: $('#calc-visitas'),
      extra: $('#calc-extra')
    };

    function fill(input) {
      var min = parseFloat(input.min);
      var max = parseFloat(input.max);
      var p = ((parseFloat(input.value) - min) / (max - min)) * 100;
      input.style.setProperty('--p', p.toFixed(2) + '%');
    }

    function update(bump) {
      var v = parseFloat(valor.value);
      var d = parseFloat(dias.value);
      var c = parseFloat(clientes.value);
      var visitas = Math.floor(365 / d);
      out.valor.textContent = 'R$ ' + thousands(v);
      out.dias.textContent = d + (d === 1 ? ' dia' : ' dias');
      out.clientes.textContent = thousands(c) + ' clientes';
      out.visitas.textContent = String(visitas);
      out.ano.textContent = 'R$ ' + thousands(visitas * v);
      out.extra.textContent = '+ R$ ' + thousands(c * v);
      [valor, dias, clientes].forEach(fill);
      if (bump && !reduceMotion) {
        restart(out.ano, 'cf-is-bump');
        restart(out.extra, 'cf-is-bump');
      }
    }

    [valor, dias, clientes].forEach(function (input) {
      input.addEventListener('input', function () {
        update(false);
      });
      input.addEventListener('change', function () {
        update(true);
      });
    });
    update(false);
  }

  /* ---------- 6. Os 7 vazamentos ---------- */
  function initLeaks() {
    $$('.cf-leak__toggle').forEach(function (btn) {
      var card = btn.closest('.cf-leak');
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!card || !panel) {
        return;
      }
      function set(open) {
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        card.classList.toggle('cf-is-closed', !open);
        panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      }
      set(false);
      btn.addEventListener('click', function () {
        set(btn.getAttribute('aria-expanded') !== 'true');
      });
    });
  }

  /* ---------- 7. Método VOLTA (rolagem guiada) ---------- */
  function initMethod() {
    var steps = $$('[data-step]');
    var letter = $('[data-method-letter]');
    var word = $('[data-method-word]');
    var dots = $$('.cf-method__dot');
    if (!steps.length) {
      return;
    }
    var current = -1;

    function activate(i) {
      if (i === current) {
        return;
      }
      current = i;
      steps.forEach(function (s, k) {
        s.classList.toggle('cf-is-active', k === i);
      });
      dots.forEach(function (d, k) {
        d.classList.toggle('cf-is-on', k === i);
      });
      if (letter && word) {
        letter.textContent = steps[i].getAttribute('data-letter');
        word.textContent = steps[i].getAttribute('data-word');
        if (!reduceMotion) {
          restart(letter, 'cf-is-swap');
        }
      }
    }

    activate(0);
    if (!hasIO) {
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          activate(steps.indexOf(entry.target));
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    steps.forEach(function (s) {
      io.observe(s);
    });
  }

  /* ---------- 8. Demonstração das mensagens (abas) ---------- */
  function initChat() {
    var box = $('[data-chat]');
    if (!box) {
      return;
    }
    var list = $('[role="tablist"]', box);
    var tabs = $$('[role="tab"]', box);
    var panels = tabs.map(function (t) {
      return document.getElementById(t.getAttribute('aria-controls'));
    });
    var index = 0;
    var timer = null;
    var touched = false;

    function select(i, focus) {
      index = i;
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
        if (panels[k]) {
          panels[k].classList.toggle('cf-is-current', on);
        }
      });
      if (list && list.scrollWidth > list.clientWidth) {
        list.scrollTo({ left: Math.max(0, tabs[i].offsetLeft - 20), behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      if (focus) {
        tabs[i].focus();
      }
    }

    function stopAuto() {
      touched = true;
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        stopAuto();
        select(i, false);
      });
      t.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') {
          next = (i + 1) % tabs.length;
        } else if (e.key === 'ArrowLeft') {
          next = (i - 1 + tabs.length) % tabs.length;
        } else if (e.key === 'Home') {
          next = 0;
        } else if (e.key === 'End') {
          next = tabs.length - 1;
        }
        if (next !== null) {
          e.preventDefault();
          stopAuto();
          select(next, true);
        }
      });
    });
    box.addEventListener('focusin', stopAuto);
    box.addEventListener('pointerdown', stopAuto);

    select(0, false);

    if (reduceMotion || !hasIO) {
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (touched) {
          return;
        }
        if (entry.isIntersecting && !timer) {
          timer = window.setInterval(function () {
            select((index + 1) % tabs.length, false);
          }, 5200);
        } else if (!entry.isIntersecting && timer) {
          window.clearInterval(timer);
          timer = null;
        }
      });
    }, { threshold: 0.5 });
    io.observe(box);
  }

  /* ---------- 9. Barra de compra no celular ---------- */
  function initBuybar() {
    var bar = $('.cf-buybar');
    if (!bar || !hasIO) {
      return;
    }
    var link = $('a', bar);
    var watch = [$('#inicio'), $('#oferta'), $('#final'), $('.mursa-footer')].filter(Boolean);
    var visible = new Map();

    function apply() {
      var anyVisible = false;
      visible.forEach(function (v) {
        if (v) {
          anyVisible = true;
        }
      });
      var show = !anyVisible;
      bar.classList.toggle('cf-is-on', show);
      root.classList.toggle('cf-bar-on', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      if (link) {
        link.setAttribute('tabindex', show ? '0' : '-1');
      }
    }

    watch.forEach(function (el) {
      visible.set(el, el.id === 'inicio');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible.set(entry.target, entry.isIntersecting);
      });
      apply();
    });
    watch.forEach(function (el) {
      io.observe(el);
    });
    apply();
  }

  /* ---------- 10. Efeito 3D no livro (computador) ---------- */
  function initTilt() {
    var area = $('.cf-hero__art');
    var tilt = $('.cf-tilt');
    if (!area || !tilt || reduceMotion || !window.matchMedia) {
      return;
    }
    var mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 960px)');
    area.addEventListener('pointermove', function (e) {
      if (!mq.matches) {
        return;
      }
      var r = area.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'rotateY(' + (x * 14).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg)';
    });
    area.addEventListener('pointerleave', function () {
      tilt.style.transform = '';
    });
  }

  function start() {
    [applyConfig, initScroll, initReveal, initCounters, initCalculator, initLeaks, initMethod, initChat, initBuybar, initTilt].forEach(function (fn) {
      try {
        fn();
      } catch (err) {
        $$('.cf-reveal').forEach(function (el) {
          el.classList.add('cf-is-in');
        });
        if (window.console) {
          console.error('[Cliente Fiel]', err);
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
