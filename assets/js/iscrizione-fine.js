/* Iscrizione in fondo alla pagina: stessi campi del modulo principale.
   Non invia nulla da sola: copia i dati nel modulo principale e lo invia,
   così l'iscrizione a Kit passa da un solo punto. La fonte riceve «-fine»
   per sapere quante persone si iscrivono da qui. */
(function () {
  "use strict";

  var blocco = document.querySelector("[data-fine]");
  var corto = document.querySelector("[data-fine-modulo]");
  var principale = document.querySelector("[data-modulo]");
  var riuscitoPrincipale = document.querySelector("[data-riuscito]");
  if (!blocco || !corto || !principale) return;

  // Chi è già iscritto da questo dispositivo vede il saluto in alto: qui niente modulo.
  if (riuscitoPrincipale && !riuscitoPrincipale.hidden) {
    blocco.hidden = true;
    return;
  }

  var messaggi = {
    "nome-fine": "Scrivi il tuo nome.",
    "email-fine": "Controlla l’indirizzo email.",
    "cellulare-fine": "Controlla il numero di cellulare.",
    "consenso-fine": "Per continuare, spunta la casella."
  };
  var campi = ["nome-fine", "email-fine", "cellulare-fine", "consenso-fine"].map(function (id) {
    return document.getElementById(id);
  });

  function errato(campo) {
    if (campo.type === "checkbox") return campo.checked ? "" : messaggi[campo.id];
    var v = campo.value.trim();
    if (campo.id === "email-fine") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : messaggi[campo.id];
    if (campo.id === "cellulare-fine") {
      if (!v) return "";
      return /^\+?\d{6,15}$/.test(v.replace(/[\s().\-\/]/g, "")) ? "" : messaggi[campo.id];
    }
    return v ? "" : messaggi[campo.id];
  }

  function mostra(campo, testo) {
    var el = document.getElementById("errore-" + campo.id);
    if (!el) return;
    el.textContent = testo;
    el.hidden = !testo;
    var base = campo.getAttribute("data-descritto-da");
    if (base === null) {
      base = campo.getAttribute("aria-describedby") || "";
      campo.setAttribute("data-descritto-da", base);
    }
    if (testo) {
      campo.setAttribute("aria-invalid", "true");
      campo.setAttribute("aria-describedby", (el.id + " " + base).trim());
    } else {
      campo.removeAttribute("aria-invalid");
      if (base) campo.setAttribute("aria-describedby", base);
      else campo.removeAttribute("aria-describedby");
    }
  }

  campi.forEach(function (campo) {
    campo.addEventListener(campo.type === "checkbox" ? "change" : "input", function () {
      if (campo.getAttribute("aria-invalid") === "true") mostra(campo, errato(campo));
    });
  });

  // «Avanti» sulla tastiera del telefono: nome → email → cellulare → consenso.
  [0, 1, 2].forEach(function (i) {
    campi[i].addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        campi[i + 1].focus();
      }
    });
  });

  function copia(id, valore) {
    var campo = document.getElementById(id);
    if (!campo) return;
    if (campo.type === "checkbox") {
      campo.checked = valore;
      campo.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      campo.value = valore;
      campo.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  corto.addEventListener("submit", function (e) {
    e.preventDefault();
    var primo = null;
    campi.forEach(function (campo) {
      var t = errato(campo);
      mostra(campo, t);
      if (t && !primo) primo = campo;
    });
    if (primo) {
      primo.focus();
      return;
    }

    copia("nome", campi[0].value.trim());
    copia("email", campi[1].value.trim());
    copia("cellulare", campi[2].value.trim());
    copia("consenso", true);
    var fonte = principale.querySelector("[data-fonte]");
    if (fonte && !/-fine$/.test(fonte.value)) fonte.value = (fonte.value || "diretto") + "-fine";

    // Il modulo principale, quando riesce, cambia la pagina più in alto:
    // si tiene ferma la vista su questo blocco.
    var prima = blocco.getBoundingClientRect().top;
    if (principale.requestSubmit) principale.requestSubmit();
    else principale.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    window.scrollBy({ top: blocco.getBoundingClientRect().top - prima, left: 0, behavior: "instant" });

    if (riuscitoPrincipale && !riuscitoPrincipale.hidden) {
      var nome = campi[0].value.trim().split(/\s+/)[0];
      var campoNome = blocco.querySelector("[data-fine-nome]");
      if (campoNome && nome) campoNome.textContent = ", " + nome;
      corto.hidden = true;
      blocco.querySelector(".fine__titolo").hidden = true;
      blocco.querySelector(".fine__sotto").hidden = true;
      var ok = blocco.querySelector("[data-fine-riuscito]");
      ok.hidden = false;
      try { ok.focus({ preventScroll: true }); } catch (err) { ok.focus(); }
    }
  });
})();
