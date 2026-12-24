/* =====================================================================
   CÃO OBEDIENTE EM 15 MINUTOS POR DIA — interações da página (versão jovem)

   >>> ANTES DE PUBLICAR, PREENCHA SÓ ESTE BLOCO <<<
   Tudo o que ficar vazio aparece na página como [[PREENCHER]] em amarelo.
   ===================================================================== */
const CONFIG = {
  checkoutUrl: 'https://pay.kiwify.com.br/ysjC9Tl',      // link do checkout
  preco: 'R$ 19,90',            // Ex.: 'R$ 29,90'
  precoParcelado: '',           // opcional. Ex.: 'ou 3x de R$ 10,90'
  formasPagamento: 'as opções do checkout da Kiwify',  // Ex.: 'Pix e cartão de crédito'
  garantiaDias: '7',            // só o número
  plataforma: 'Kiwify',
  entrega: 'Pagamento confirmado, a Kiwify libera o ebook e os 5 bônus. O acesso é seu pra sempre.',
  suporte: ''                   // Ex.: 'Escreva para contato@seudominio.com.br'
};

(function () {
  'use strict';

  document.documentElement.classList.add('lp-js');

  const ready = (fn) => {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  };

  ready(() => {
    const $ = (sel, ctx) => (ctx || document).querySelector(sel);
    const $$ = (sel, ctx) => Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
    const fine = window.matchMedia('(hover: hover)').matches || window.matchMedia('(pointer: fine)').matches;
    const hasIO = 'IntersectionObserver' in window;

    /* ---------- 1. Dados do CONFIG ---------- */
    $$('[data-lp-config]').forEach((el) => {
      const value = String(CONFIG[el.getAttribute('data-lp-config')] || '').trim();
      if (value) {
        el.textContent = value;
        el.classList.remove('lp-pending');
      } else if (el.hasAttribute('data-lp-optional')) {
        el.hidden = true;
      } else {
        el.classList.add('lp-pending');
      }
    });

    /* ---------- 2. Links de compra + repasse de UTM ---------- */
    const checkout = String(CONFIG.checkoutUrl || '').trim();
    if (/^https?:\/\//i.test(checkout)) {
      const incoming = new URLSearchParams(window.location.search);
      const extraKeys = ['src', 'sck', 'xcod', 'fbclid', 'gclid', 'ttclid'];
      let finalUrl = checkout;
      try {
        const url = new URL(checkout);
        incoming.forEach((value, key) => {
          const k = key.toLowerCase();
          if ((k.indexOf('utm_') === 0 || extraKeys.indexOf(k) !== -1) && !url.searchParams.has(key)) url.searchParams.set(key, value);
        });
        finalUrl = url.toString();
      } catch (err) {
        finalUrl = checkout;
      }
      $$('.lp-buy').forEach((a) => a.setAttribute('href', finalUrl));
    }

    /* ---------- 3. Imagens ausentes ---------- */
    $$('img').forEach((img) => {
      const fail = () => img.classList.add('lp-img-missing');
      if (img.complete && img.naturalWidth === 0) fail();
      img.addEventListener('error', fail);
    });

    /* ---------- 4. Cabeçalho, progresso, topo e barra de compra ---------- */
    const header = $('#lp-header');
    const bar = $('#lp-progress-bar');
    const toTop = $('#lp-totop');
    const buybar = $('#lp-buybar');
    const hero = $('#inicio');
    const hideZones = ['#oferta', '#final', '.lp-legal', '.mursa-footer'].map((s) => $(s)).filter(Boolean);
    let ticking = false;
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.classList.toggle('lp-is-scrolled', y > 10);
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      if (toTop) toTop.classList.toggle('lp-is-shown', y > window.innerHeight * 1.2);
      if (buybar && hero) {
        const pastHero = hero.getBoundingClientRect().bottom < 0;
        const inZone = hideZones.some((z) => {
          const r = z.getBoundingClientRect();
          return r.top < window.innerHeight && r.bottom > 0;
        });
        buybar.classList.toggle('lp-is-shown', pastHero && !inZone);
      }
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    /* ---------- 5. Confete de patinhas ---------- */
    const PAW = '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="5.6" cy="9.4" rx="2.1" ry="2.7"/><ellipse cx="9.6" cy="5.6" rx="2.1" ry="2.7"/><ellipse cx="14.4" cy="5.6" rx="2.1" ry="2.7"/><ellipse cx="18.4" cy="9.4" rx="2.1" ry="2.7"/><path d="M12 11c-3.3 0-6 3.4-6 6.1 0 1.9 1.4 2.9 3.1 2.9 1.2 0 1.9-.6 2.9-.6s1.7.6 2.9.6c1.7 0 3.1-1 3.1-2.9C18 14.4 15.3 11 12 11z"/></svg>';
    const COLORS = ['#FF6FB5', '#FF7A1A', '#FFD93D', '#3DDCB1', '#7CC8FF', '#2B1B5E'];
    const burst = (x, y, n) => {
      for (let i = 0; i < (n || 10); i++) {
        const el = document.createElement('span');
        el.className = 'lp-paw-fx';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = PAW;
        const ang = Math.random() * Math.PI * 2;
        const dist = 60 + Math.random() * 90;
        el.style.left = (x - 13) + 'px';
        el.style.top = (y - 13) + 'px';
        el.style.color = COLORS[i % COLORS.length];
        el.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
        el.style.setProperty('--dy', Math.sin(ang) * dist - 40 + 'px');
        el.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg');
        document.body.appendChild(el);
        window.setTimeout(() => el.remove(), 1200);
      }
    };
    const centerOf = (el) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    };

    /* ---------- 6. Mascote que obedece ---------- */
    const pup = $('#lp-pup');
    const bubble = $('#lp-bubble');
    const treats = $('#lp-treats');
    const cmds = $$('[data-lp-cmd]');
    let count = 0;
    let poseTimer = null;
    const LINES = {
      senta: ['Bumbum no chão!', 'Sentei! Cadê o petisco?'],
      deita: ['Deitadinho.', 'Barriga no chão, beleza.'],
      fica: ['Esperando você liberar…', 'Paradinho aqui.'],
      vem: ['Tô indo!', 'Já cheguei!'],
      feliz: ['Isso!', 'Valeu pelo petisco!', 'De novo, de novo!']
    };
    const say = (text) => {
      if (!bubble) return;
      bubble.textContent = text;
      bubble.classList.remove('lp-is-pop');
      void bubble.offsetWidth;
      bubble.classList.add('lp-is-pop');
    };
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const giveTreat = () => {
      count += 1;
      if (treats) {
        treats.querySelector('b').textContent = String(count);
        treats.classList.remove('lp-is-pop');
        void treats.offsetWidth;
        treats.classList.add('lp-is-pop');
      }
    };
    const setPose = (pose, hold) => {
      if (!pup) return;
      pup.setAttribute('data-pose', pose);
      window.clearTimeout(poseTimer);
      poseTimer = window.setTimeout(() => {
        pup.setAttribute('data-pose', 'idle');
        cmds.forEach((b) => b.classList.remove('lp-is-on'));
      }, hold || 2200);
    };
    cmds.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-lp-cmd');
        cmds.forEach((b) => b.classList.toggle('lp-is-on', b === btn));
        setPose(cmd, cmd === 'fica' ? 2800 : 2200);
        say(pick(LINES[cmd]));
        window.setTimeout(() => {
          if (pup && pup.getAttribute('data-pose') === cmd) {
            giveTreat();
            const c = centerOf(pup);
            burst(c[0], c[1] - 20, 8);
          }
        }, 900);
      });
    });
    if (pup) {
      pup.addEventListener('click', () => {
        giveTreat();
        setPose('feliz', 1300);
        say(pick(LINES.feliz));
        const c = centerOf(pup);
        burst(c[0], c[1] - 20, 12);
      });
    }
    // olhos seguem o ponteiro
    const pupils = $$('.lp-dog-pupils');
    if (pupils.length) {
      let raf = 0;
      let px = 0;
      let py = 0;
      const look = () => {
        raf = 0;
        pupils.forEach((g) => {
          const svg = g.ownerSVGElement;
          if (!svg) return;
          const r = svg.getBoundingClientRect();
          if (r.bottom < 0 || r.top > window.innerHeight) return;
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height * 0.3;
          const dx = px - cx;
          const dy = py - cy;
          const d = Math.max(1, Math.hypot(dx, dy));
          const k = Math.min(1, d / 260);
          g.setAttribute('transform', 'translate(' + (dx / d * 3.2 * k).toFixed(2) + ' ' + (dy / d * 2.6 * k).toFixed(2) + ')');
        });
      };
      window.addEventListener('pointermove', (e) => {
        px = e.clientX;
        py = e.clientY;
        if (!raf) raf = window.requestAnimationFrame(look);
      }, { passive: true });
    }

    /* ---------- 7. Cartões de problema que viram ---------- */
    $$('.lp-tile').forEach((t) => {
      t.addEventListener('click', () => {
        t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });

    /* ---------- 8. Cronômetro de 5 minutos ---------- */
    const tNum = $('#lp-timer-num');
    const tBar = $('#lp-timer-bar');
    const tGo = $('#lp-timer-go');
    const tReset = $('#lp-timer-reset');
    const tText = $('#lp-timer-text');
    const tBox = $('#lp-timer');
    if (tNum && tBar && tGo && tReset) {
      const TOTAL = 300;
      const CIRC = 326.73;
      let left = TOTAL;
      let iv = null;
      const draw = () => {
        const m = Math.floor(left / 60);
        const s = left % 60;
        tNum.textContent = m + ':' + (s < 10 ? '0' : '') + s;
        tBar.style.strokeDashoffset = String(CIRC * (1 - left / TOTAL));
      };
      const stop = () => { window.clearInterval(iv); iv = null; };
      tGo.addEventListener('click', () => {
        if (iv) {
          stop();
          tGo.textContent = 'Continuar';
          if (tText) tText.textContent = 'Pausado. Respira e volta quando quiser.';
          return;
        }
        if (left === 0) left = TOTAL;
        if (tBox) tBox.classList.remove('lp-is-done');
        tGo.textContent = 'Pausar';
        if (tText) tText.textContent = 'Valendo! Treine o comando da vez até o tempo acabar.';
        iv = window.setInterval(() => {
          left -= 1;
          draw();
          if (left <= 0) {
            stop();
            tGo.textContent = 'De novo';
            if (tText) tText.textContent = 'Missão cumprida! Mais duas e o dia tá feito.';
            if (tBox) tBox.classList.add('lp-is-done');
            const c = centerOf(tNum);
            burst(c[0], c[1], 14);
          }
        }, 1000);
      });
      tReset.addEventListener('click', () => {
        stop();
        left = TOTAL;
        draw();
        tGo.textContent = 'Começar';
        if (tBox) tBox.classList.remove('lp-is-done');
        if (tText) tText.textContent = 'Aperte o play e veja como 5 minutos passam rápido.';
      });
      draw();
    }

    /* ---------- 9. Fases acendendo + contadores ---------- */
    const levels = $$('.lp-level');
    const counters = $$('.lp-count');
    if (hasIO) {
      const lvObs = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('lp-is-on'); lvObs.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -30% 0px' });
      levels.forEach((l) => lvObs.observe(l));
      const cObs = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          cObs.unobserve(e.target);
          const el = e.target;
          const to = parseInt(el.getAttribute('data-lp-to'), 10) || 0;
          const t0 = performance.now();
          const step = (now) => {
            const k = Math.min(1, (now - t0) / 1100);
            el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
            if (k < 1) window.requestAnimationFrame(step);
          };
          window.requestAnimationFrame(step);
        });
      }, { threshold: 0.6 });
      counters.forEach((c) => cObs.observe(c));
    } else {
      levels.forEach((l) => l.classList.add('lp-is-on'));
    }

    /* ---------- 10. Páginas de amostra: setas e arrastar ---------- */
    const track = $('#lp-peek-track');
    const prev = $('#lp-peek-prev');
    const next = $('#lp-peek-next');
    if (track && prev && next) {
      const stepW = () => {
        const item = track.querySelector('.lp-peek-item');
        return item ? item.getBoundingClientRect().width + 22 : 300;
      };
      const update = () => {
        prev.disabled = track.scrollLeft <= 4;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      };
      prev.addEventListener('click', () => track.scrollBy({ left: -stepW(), behavior: 'smooth' }));
      next.addEventListener('click', () => track.scrollBy({ left: stepW(), behavior: 'smooth' }));
      track.addEventListener('scroll', () => window.requestAnimationFrame(update), { passive: true });
      track.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowRight') { ev.preventDefault(); next.click(); }
        if (ev.key === 'ArrowLeft') { ev.preventDefault(); prev.click(); }
      });
      if (fine) {
        let down = false;
        let sx = 0;
        let sl = 0;
        track.addEventListener('pointerdown', (e) => {
          if (e.pointerType !== 'mouse') return;
          down = true; sx = e.clientX; sl = track.scrollLeft;
          track.classList.add('lp-is-drag');
        });
        window.addEventListener('pointermove', (e) => { if (down) track.scrollLeft = sl - (e.clientX - sx); });
        window.addEventListener('pointerup', () => { if (down) { down = false; track.classList.remove('lp-is-drag'); } });
      }
      window.addEventListener('resize', update);
      update();
    }

    /* ---------- 11. Antes e depois ---------- */
    const ba = $('#lp-ba');
    const range = $('#lp-ba-range');
    if (ba && range) {
      let touched = false;
      const set = (v) => {
        ba.style.setProperty('--p', v + '%');
        range.style.setProperty('--p', v + '%');
        range.setAttribute('aria-valuetext', v < 50 ? 'Mostrando mais o antes' : 'Mostrando mais o depois');
      };
      range.addEventListener('input', () => { touched = true; set(range.value); });
      set(range.value);
      if (hasIO) {
        const obs = new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            obs.disconnect();
            let v = 0;
            const t0 = performance.now();
            const anim = (now) => {
              if (touched) return;
              const k = Math.min(1, (now - t0) / 1600);
              v = Math.round(100 * (1 - Math.pow(1 - k, 3)));
              range.value = String(v);
              set(v);
              if (k < 1) window.requestAnimationFrame(anim);
            };
            window.setTimeout(() => window.requestAnimationFrame(anim), 500);
          });
        }, { threshold: 0.5 });
        obs.observe(ba);
      } else {
        range.value = '100';
        set(100);
      }
    }

    /* ---------- 12. Bônus com inclinação 3D ---------- */
    if (fine) {
      $$('[data-lp-tilt]').forEach((card) => {
        const base = getComputedStyle(card).transform;
        const baseT = base && base !== 'none' ? base + ' ' : '';
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = baseT + 'perspective(800px) rotateX(' + (-y * 12).toFixed(2) + 'deg) rotateY(' + (x * 14).toFixed(2) + 'deg) translateZ(10px)';
        });
        card.addEventListener('pointerleave', () => { card.style.transform = ''; });
      });
    }

    /* ---------- 13. Comemoração no botão final ---------- */
    const finalCta = $('#lp-final-cta');
    if (finalCta && fine) {
      let last = 0;
      finalCta.addEventListener('pointerenter', () => {
        const now = Date.now();
        if (now - last < 1500) return;
        last = now;
        const c = centerOf(finalCta);
        burst(c[0], c[1], 10);
      });
    }
  });
})();
