/* Nexora Web Studio · formulário de orçamento
   Os pedidos são enviados pelo FormSubmit (formsubmit.co) para o e-mail abaixo. */
(function () {
  'use strict';
  var DESTINO = 'mursagroup@gmail.com';
  var ENVIO = 'https://formsubmit.co/ajax/' + DESTINO;

  var form = document.getElementById('nxfForm');
  if (!form) return;
  var btn = document.getElementById('nxfSend');
  var status = document.getElementById('nxfStatus');
  var done = document.getElementById('nxfDone');
  var whats = document.getElementById('f-whats');
  var linkBox = document.getElementById('c-link');

  /* máscara do WhatsApp: (11) 91234-5678 */
  function digitos(v) { return (v || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11); }
  function mascara(v) {
    var d = digitos(v);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  whats.addEventListener('input', function () { whats.value = mascara(whats.value); });

  /* campo do link aparece só para quem já tem site */
  form.addEventListener('change', function (e) {
    if (linkBox && e.target.name === 'Já tem site') linkBox.hidden = e.target.value.indexOf('Sim') !== 0;
    var box = e.target.closest('.nxf-field');
    if (box && box.classList.contains('is-bad')) checar(box);
  });
  form.addEventListener('input', function (e) {
    var box = e.target.closest('.nxf-field');
    if (box && box.classList.contains('is-bad')) checar(box);
  });

  function valido(el) {
    var v = (el.value || '').trim();
    if (el.id === 'f-whats') { var n = digitos(v).length; return n === 10 || n === 11; }
    if (el.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (el.minLength > 0 && v.length < el.minLength) return false;
    return v.length > 0;
  }
  function checar(box) {
    var ok = true;
    var grupo = box.querySelectorAll('input[type=radio],input[type=checkbox]');
    var req = box.querySelector('[required]');
    if (!req) return true;
    if (grupo.length && (req.type === 'radio' || req.type === 'checkbox')) {
      ok = Array.prototype.some.call(grupo, function (i) { return i.checked; });
    } else {
      ok = valido(req);
    }
    box.classList.toggle('is-bad', !ok);
    var alvo = req.type === 'radio' ? box.querySelector('[role=radiogroup]') : req;
    if (alvo) alvo.setAttribute('aria-invalid', ok ? 'false' : 'true');
    var err = box.querySelector('.nxf-err');
    if (err) {
      if (!err.id) err.id = 'err-' + Math.random().toString(36).slice(2, 8);
      var d = (alvo.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x !== err.id; });
      if (!ok) d.push(err.id);
      if (d.length) alvo.setAttribute('aria-describedby', d.join(' ')); else alvo.removeAttribute('aria-describedby');
    }
    return ok;
  }

  function dados() {
    var out = {};
    var fd = new FormData(form);
    fd.forEach(function (v, k) {
      if (k === '_honey') return;
      v = String(v).trim();
      if (!v) return;
      out[k] = out[k] ? out[k] + ', ' + v : v;
    });
    var d = digitos(whats.value);
    if (d) out['Abrir conversa no WhatsApp'] = 'https://wa.me/55' + d;
    return out;
  }

  function textoEmail(o) {
    return Object.keys(o).map(function (k) { return k + ': ' + o[k]; }).join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.hidden = true;
    if (form.querySelector('[name=_honey]').value) return;

    var caixas = form.querySelectorAll('.nxf-field');
    var primeira = null;
    Array.prototype.forEach.call(caixas, function (b) { if (!checar(b) && !primeira) primeira = b; });
    if (primeira) {
      var foco = primeira.querySelector('input,select,textarea');
      primeira.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (foco) setTimeout(function () { foco.focus({ preventScroll: true }); }, 350);
      return;
    }

    var o = dados();
    var corpo = {};
    corpo._subject = 'Novo pedido de orçamento: ' + (o['Negócio'] || o.Nome) + ' · Nexora Web Studio';
    corpo._template = 'table';
    corpo._captcha = 'false';
    Object.keys(o).forEach(function (k) { corpo[k] = o[k]; });

    btn.disabled = true;
    var rotulo = btn.innerHTML;
    btn.textContent = 'Enviando...';

    fetch(ENVIO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(corpo)
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || String(res.j.success) === 'false') throw new Error(res.j.message || 'falha');
        document.getElementById('nxfNome').textContent = (o.Nome || 'você').split(' ')[0];
        form.hidden = true;
        done.hidden = false;
        done.scrollIntoView({ behavior: 'smooth', block: 'center' });
        done.focus({ preventScroll: true });
      })
      .catch(function () {
        var mail = 'mailto:' + DESTINO + '?subject=' + encodeURIComponent(corpo._subject) + '&body=' + encodeURIComponent(textoEmail(o));
        status.innerHTML = 'Não conseguimos enviar agora. Confira sua internet e tente de novo, ou <a href="' + mail + '">mande suas respostas por e-mail</a>.';
        status.hidden = false;
        btn.disabled = false;
        btn.innerHTML = rotulo;
      });
  });
})();
