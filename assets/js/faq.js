/*
  =========================================================
  DOMANDE FREQUENTI DI RITUAL TOUCH
  Questo è l'unico posto dove scriverle: compaiono identiche
  nella pagina principale e nella pagina /faq.

  Per cambiare un testo: modifica solo le parole tra le virgolette.
  Se dentro una frase serve una virgoletta dritta ("), scrivila così: \"
  Per aggiungere una domanda: copia un blocco { domanda: ..., risposta: ... },
  incollalo sotto l'ultimo e separa i blocchi con una virgola.
  Con «inHome: true» la domanda compare anche nella pagina principale
  (lì ne teniamo 5); tutte compaiono nella pagina /faq.
  =========================================================
*/
window.RITUAL_TOUCH_FAQ = [
  {
    inHome: true,
    domanda: "Cosa trovo nel percorso?",
    risposta: "10 rituali guidati in video, da 15 a 20 minuti l’uno. Ti accompagno passo dopo passo con massaggio, digitopressione, stretching, respiro e consapevolezza. Ci sono rituali per prenderti cura di te, rituali da vivere in due con una persona cara e un rituale per il mattino. Puoi rivedere i video tutte le volte che vuoi."
  },
  {
    inHome: true,
    domanda: "Devo saper fare massaggi?",
    risposta: "No, non serve nessuna preparazione. Ogni rituale ti guida passo dopo passo: ti mostro dove appoggiare le mani, come muoverle e con quale ritmo. Non devi imparare una tecnica da professionista: conta come ti senti mentre lo fai. Se un gesto non ti viene perfetto, va bene così."
  },
  {
    inHome: true,
    domanda: "Posso viverlo con il partner o con una persona cara?",
    risposta: "Sì. Nel percorso ci sono rituali per prenderti cura di te e rituali pensati per essere vissuti in due: impari a donare il rituale a una persona a cui vuoi bene, o a riceverlo da lei. Non serve esperienza a nessuna delle due persone: bastano la voglia di esserci e un po’ di attenzione reciproca."
  },
  {
    inHome: true,
    domanda: "Quando apre il percorso?",
    risposta: "La data non è ancora fissata. Le Meravigliose Creature lo sapranno via email un giorno prima di tutti. Il percorso apre con un prezzo di lancio che dura 48 ore per tutti: chi è tra le Meravigliose Creature ha un giorno in più, quindi 72 ore."
  },
  {
    domanda: "Entrare nelle Meravigliose Creature costa qualcosa?",
    risposta: "No, non costa nulla. Bastano nome ed email. Non c’è nessun obbligo di acquisto e puoi cancellarti in ogni momento con il link in fondo a ogni email."
  },
  {
    domanda: "Cosa succede se lascio il numero di cellulare?",
    risposta: "È facoltativo. Se lo lasci e sei tra le prime 10 persone a scegliere il percorso, ti chiamo io per conoscerti. Non lo uso per altro e non lo passo a nessuno."
  },
  {
    domanda: "Cos’è il canale WhatsApp?",
    risposta: "È il canale delle Meravigliose Creature: pubblico piccoli gesti di cura da provare subito. Scrivo solo io, poche volte. Nel canale nessuno vede il tuo numero, nemmeno io, e puoi uscire quando vuoi."
  },
  {
    domanda: "Cosa mi serve per vivere il rituale?",
    risposta: "Qualche minuto e un angolo dove nessuno ti disturbi: il divano, il letto, un tappeto. Abiti comodi aiutano. Se un rituale richiede qualcosa in più, per esempio un olio, lo trovi indicato all’inizio, così puoi prepararlo prima di cominciare."
  },
  {
    inHome: true,
    domanda: "È un trattamento per dolori o problemi di salute?",
    risposta: "No. I rituali sono esperienze di benessere, cura e presenza: non sono una terapia e non sostituiscono trattamenti o indicazioni mediche. Se hai dolori, una patologia o sei in gravidanza, chiedi prima al tuo medico se i gesti proposti sono adatti a te. E durante il rituale ascolta sempre il tuo corpo: se qualcosa non ti fa stare bene, fermati."
  }
];

/* ---------- Da qui in giù non serve modificare niente ---------- */
(function () {
  "use strict";
  var contenitori = document.querySelectorAll("[data-faq]");

  [].forEach.call(contenitori, function (contenitore, n) {
    // data-faq-elenco sceglie un altro elenco (es. le domande della pagina /percorso)
    var domande = window[contenitore.getAttribute("data-faq-elenco") || "RITUAL_TOUCH_FAQ"] || [];
    var livello = contenitore.getAttribute("data-faq-livello") === "2" ? "h2" : "h3";
    var soloHome = contenitore.hasAttribute("data-faq-home");
    var elenco = soloHome ? domande.filter(function (d) { return d.inHome; }) : domande;
    var pulsanti = [];

    elenco.forEach(function (voce, i) {
      var idDomanda = "faq-" + n + "-d" + i;
      var idRisposta = "faq-" + n + "-r" + i;
      var aperta = i === 0; // la prima risposta è aperta all'arrivo

      var blocco = document.createElement("div");
      blocco.className = "domanda";

      var titolo = document.createElement(livello);
      var pulsante = document.createElement("button");
      pulsante.type = "button";
      pulsante.className = "domanda__pulsante";
      pulsante.id = idDomanda;
      pulsante.setAttribute("aria-expanded", aperta ? "true" : "false");
      pulsante.setAttribute("aria-controls", idRisposta);

      var testo = document.createElement("span");
      testo.textContent = voce.domanda;
      var segno = document.createElement("span");
      segno.className = "domanda__segno";
      segno.setAttribute("aria-hidden", "true");
      segno.textContent = aperta ? "–" : "+";
      pulsante.appendChild(testo);
      pulsante.appendChild(segno);
      titolo.appendChild(pulsante);

      var risposta = document.createElement("div");
      risposta.className = "risposta";
      risposta.id = idRisposta;
      risposta.setAttribute("role", "region");
      risposta.setAttribute("aria-labelledby", idDomanda);
      risposta.hidden = !aperta;
      var paragrafo = document.createElement("p");
      paragrafo.textContent = voce.risposta;
      risposta.appendChild(paragrafo);

      blocco.appendChild(titolo);
      blocco.appendChild(risposta);
      contenitore.appendChild(blocco);
      pulsanti.push(pulsante);
    });

    function imposta(pulsante, aperta) {
      pulsante.setAttribute("aria-expanded", aperta ? "true" : "false");
      pulsante.querySelector(".domanda__segno").textContent = aperta ? "–" : "+";
      document.getElementById(pulsante.getAttribute("aria-controls")).hidden = !aperta;
    }

    // Una sola risposta aperta alla volta.
    pulsanti.forEach(function (pulsante) {
      pulsante.addEventListener("click", function () {
        var apri = pulsante.getAttribute("aria-expanded") !== "true";
        pulsanti.forEach(function (altro) {
          imposta(altro, altro === pulsante ? apri : false);
        });
      });
    });
  });
})();
