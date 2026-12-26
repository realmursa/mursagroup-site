/* Candidatura SKL
   Envia as respostas para o e-mail da SKL pelo FormSubmit (formsubmit.co), sem servidor próprio.
   Sem JavaScript, o formulário também funciona: ele é enviado direto para o FormSubmit. */
(function () {
  "use strict";
  var form = document.getElementById("apply-form");
  if (!form) return;

  var ENDPOINT = "https://formsubmit.co/ajax/mursagroup@gmail.com";

  var vaga = document.getElementById("ap-vaga");
  var extra = document.getElementById("ap-extra");
  var extraLabel = document.getElementById("ap-extra-label");
  var whats = document.getElementById("ap-whats");
  var status = document.getElementById("apply-status");
  var btn = form.querySelector(".apply__btn");

  // pergunta que muda conforme a vaga
  var EXTRA = {
    "Pro Player":    { label: "Seu Epic ID e melhores resultados *", ph: "Ex.: SKLnick, top 100 na FNCS" },
    "Influencer":    { label: "Link do seu canal ou perfil principal *", ph: "Ex.: youtube.com/@seucanal" },
    "Designer":      { label: "Link do seu portfólio *", ph: "Ex.: behance.net/voce ou link do Drive" },
    "Administrator": { label: "Que experiência você tem com organização ou gestão? *", ph: "Ex.: já organizei campeonatos no Discord" },
    "Outra função":  { label: "Qual função você quer ocupar na SKL? *", ph: "Ex.: editor de vídeo, social media" }
  };
  function syncExtra() {
    var e = EXTRA[vaga.value];
    extraLabel.textContent = e ? e.label : "Conte sua experiência na função *";
    extra.placeholder = e ? e.ph : "";
    extra.name = e ? e.label.replace(" *", "") : "Experiência";
  }
  vaga.addEventListener("change", syncExtra);

  // os botões "Quero me candidatar" já escolhem a vaga
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("[data-apply-role]");
    if (!a) return;
    vaga.value = a.getAttribute("data-apply-role");
    syncExtra();
    clearErr(vaga);
  });

  // máscara simples de WhatsApp brasileiro: (11) 91234-5678
  whats.addEventListener("input", function () {
    var d = whats.value.replace(/\D/g, "").slice(0, 11);
    var out = d;
    if (d.length > 2) out = "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length > 7) out = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
    whats.value = out;
  });

  function errBox(el) { return document.getElementById(el.id + "-err"); }
  function setErr(el, msg) {
    el.setAttribute("aria-invalid", "true");
    var b = errBox(el); if (b) { b.textContent = msg; el.setAttribute("aria-describedby", b.id); }
  }
  function clearErr(el) {
    el.removeAttribute("aria-invalid");
    var b = errBox(el); if (b) b.textContent = "";
  }

  function check(el) {
    var v = (el.type === "checkbox") ? el.checked : el.value.trim();
    if (!v) {
      setErr(el, el.type === "checkbox" ? "Marque para enviar a candidatura." : (el.tagName === "SELECT" ? "Escolha uma opção." : "Preencha este campo."));
      return false;
    }
    if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setErr(el, "Digite um e-mail válido, como nome@gmail.com."); return false; }
    if (el === whats && v.replace(/\D/g, "").length < 10) { setErr(el, "Digite o WhatsApp com DDD."); return false; }
    if (el.type === "number") {
      var n = Number(v);
      if (!(n >= 12 && n <= 99)) { setErr(el, "A candidatura é para quem tem 12 anos ou mais."); return false; }
    }
    clearErr(el);
    return true;
  }

  var fields = Array.prototype.slice.call(form.querySelectorAll("[required]"));
  fields.forEach(function (el) {
    el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "blur", function () {
      if (el.type === "checkbox" || el.tagName === "SELECT" || el.value.trim()) check(el);
    });
    el.addEventListener("input", function () { if (el.getAttribute("aria-invalid")) check(el); });
  });

  function say(msg, kind) { status.textContent = msg; status.setAttribute("data-kind", kind || ""); }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var firstBad = null;
    fields.forEach(function (el) { if (!check(el) && !firstBad) firstBad = el; });
    if (firstBad) { say("Confira os campos marcados.", "error"); firstBad.focus(); return; }
    if (form.elements._honey && form.elements._honey.value) return;

    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.name === "_honey") return;
      if (el.type === "checkbox") { data[el.name] = el.checked ? "Sim" : "Não"; return; }
      data[el.name] = el.value.trim();
    });
    data._subject = "Nova candidatura SKL: " + data.Vaga + " (" + data.Nome + ")";

    btn.disabled = true;
    say("Enviando sua candidatura…", "wait");
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        var ok = res.ok && String(res.j.success) === "true";
        if (!ok) throw new Error(res.j.message || "falha");
        form.reset(); syncExtra();
        say("Candidatura enviada. A SKL vai analisar e falar com você pelo WhatsApp ou e-mail.", "ok");
      })
      .catch(function () {
        say("Não foi possível enviar agora. Confira sua internet e tente de novo em alguns minutos.", "error");
      })
      .then(function () { btn.disabled = false; });
  });
})();
