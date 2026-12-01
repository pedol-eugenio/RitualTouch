/*
  =========================================================
  PAGINA DEL PERCORSO (ritualtouch.it/percorso)
  Cambia solo quello che c'è dopo i due punti, poi salva.
  =========================================================

  PREZZO / CHECKOUT
    Il prezzo pieno (solo il numero, es. "97") e il link del checkout
    di Systeme.io per quel prezzo.
    Finché CHECKOUT è vuoto, il pulsante dice «In apertura a breve».

  PREZZO_CREATURE / CHECKOUT_CREATURE / CREATURE_FINO_AL
    Il prezzo riservato alle Meravigliose Creature, il suo checkout
    e la scadenza da mostrare (es. "giovedì 14 gennaio, ore 21").
    Compare solo a chi apre il link ritualtouch.it/percorso?per=creature
    Quando le 48 ore finiscono, svuota CHECKOUT_CREATURE: chi riapre
    il link vede di nuovo il prezzo pieno.

  MOZZICONI_PER_PERSONA
    Quanti mozziconi raccogli per ogni persona che entra.

  MOZZICONI_RACCOLTI
    Quanti ne hai raccolti finora (es. "3.200").
    Finché è vuoto, la riga «Finora raccolti» non compare.
*/
window.RITUAL_TOUCH_PERCORSO = {
  PREZZO: "",
  CHECKOUT: "",
  PREZZO_CREATURE: "",
  CHECKOUT_CREATURE: "",
  CREATURE_FINO_AL: "",
  MOZZICONI_PER_PERSONA: "10",
  MOZZICONI_RACCOLTI: ""
};

/* Le domande della pagina del percorso (stesse regole di faq.js) */
window.RITUAL_TOUCH_FAQ_PERCORSO = [
  {
    domanda: "Come ricevo il percorso?",
    risposta: "Subito dopo il pagamento arriva un’email con il link per entrare. Resta sempre lì: basta un tocco per tornare ai rituali. Puoi anche salvare il percorso sulla schermata del telefono, come un’app."
  },
  {
    domanda: "Devo saper fare massaggi?",
    risposta: "No, non serve nessuna preparazione. Ogni rituale ti guida passo dopo passo: ti mostro dove appoggiare le mani, come muoverle e con quale ritmo. Conta come ti senti mentre lo fai, non la tecnica. Se un gesto non viene perfetto, va bene così."
  },
  {
    domanda: "Cosa mi serve?",
    risposta: "Un tappetino o un letto, un asciugamano, un olio vegetale per la parte finale (per esempio di mandorle dolci) e 15–20 minuti in cui nessuno ti cerca."
  },
  {
    domanda: "Per quanto tempo posso vedere i video?",
    risposta: "L’accesso non scade. Rivedi i rituali tutte le volte che vuoi, da telefono, tablet o computer: puoi ripeterne uno ogni giorno o tornarci quando ne senti il bisogno."
  },
  {
    domanda: "Posso viverlo con il partner o con una persona cara?",
    risposta: "Sì. Il rituale della schiena è pensato per essere donato a una persona cara, e potete scambiarvi i ruoli. Anche gli altri rituali si possono vivere insieme, ognuno su di sé, nello stesso momento."
  },
  {
    domanda: "Come funziona la raccolta dei mozziconi?",
    risposta: "Ogni volta che una persona entra nel percorso, raccolgo 10 mozziconi da terra insieme a 10ksteps4future. Un mese dopo l’apertura andiamo a raccoglierli e pubblichiamo la raccolta insieme, sui profili di entrambi, con foto, luoghi e numeri. Il totale lo aggiorno anche su questa pagina."
  },
  {
    domanda: "È un trattamento per dolori o problemi di salute?",
    risposta: "No. I rituali sono esperienze di benessere e presenza: non sono una terapia e non sostituiscono trattamenti o indicazioni mediche. Se hai dolori, una patologia o sei in gravidanza, chiedi prima al tuo medico se i gesti proposti sono adatti a te. E durante il rituale ascolta sempre il tuo corpo: se qualcosa non ti fa stare bene, fermati."
  }
];

/* ---------- Da qui in giù non serve modificare niente ---------- */
(function () {
  "use strict";
  var c = window.RITUAL_TOUCH_PERCORSO;
  function v(x) { return String(x || "").trim(); }

  function avvia() {
    var creature = /[?&]per=creature\b/.test(location.search) && v(c.CHECKOUT_CREATURE) && v(c.PREZZO_CREATURE);
    var prezzo = creature ? v(c.PREZZO_CREATURE) : v(c.PREZZO);
    var checkout = creature ? v(c.CHECKOUT_CREATURE) : v(c.CHECKOUT);

    function scrivi(selettore, testo) {
      [].forEach.call(document.querySelectorAll(selettore), function (el) {
        if (testo) {
          el.textContent = testo;
          el.classList.remove("da-definire");
        }
      });
    }
    scrivi("[data-prezzo]", prezzo);
    scrivi("[data-mozziconi]", v(c.MOZZICONI_PER_PERSONA));
    if (v(c.MOZZICONI_RACCOLTI)) {
      scrivi("[data-raccolti]", v(c.MOZZICONI_RACCOLTI));
      [].forEach.call(document.querySelectorAll("[data-raccolti-box]"), function (el) { el.hidden = false; });
    }

    // Prezzo riservato: mostra anche il prezzo pieno barrato e la scadenza
    if (creature) {
      document.documentElement.classList.add("prezzo-creature");
      scrivi("[data-prezzo-pieno]", v(c.PREZZO));
      scrivi("[data-creature-fino]", v(c.CREATURE_FINO_AL));
      [].forEach.call(document.querySelectorAll("[data-solo-creature]"), function (el) { el.hidden = false; });
      if (!v(c.PREZZO)) [].forEach.call(document.querySelectorAll("[data-prezzo-pieno-box]"), function (el) { el.hidden = true; });
      if (!v(c.CREATURE_FINO_AL)) [].forEach.call(document.querySelectorAll("[data-creature-scadenza]"), function (el) { el.hidden = true; });
    }

    [].forEach.call(document.querySelectorAll("[data-checkout]"), function (el) {
      if (checkout) {
        el.href = checkout;
      } else {
        el.removeAttribute("href");
        el.setAttribute("aria-disabled", "true");
        el.classList.add("pulsante--attesa");
        el.textContent = "In apertura a breve";
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", avvia);
  } else {
    avvia();
  }
})();
