/*
  Ritual Touch — comportamenti della pagina principale.
  Le impostazioni da modificare sono in config.js, non qui.
*/
(function () {
  "use strict";

  var config = window.RITUAL_TOUCH_CONFIG || {};
  var riduciMovimento =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function scorriA(elemento) {
    elemento.scrollIntoView({ behavior: riduciMovimento ? "auto" : "smooth", block: "start" });
  }

  /* ---------- Video: copertina, poi YouTube solo al clic ---------- */

  function estraiIdYoutube(valore) {
    var testo = String(valore || "").trim();
    if (!testo) return "";
    if (/^[A-Za-z0-9_-]{11}$/.test(testo)) return testo;
    var trovato = testo.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
    return trovato ? trovato[1] : "";
  }

  // breve = etichetta dentro il video («GRATUITO · 5 MIN»); l'altra è quella sopra il titolo, da computer.
  function testoEtichetta(conVideo, breve) {
    if (!conVideo) return "In arrivo";
    var minuti = parseInt(config.VIDEO_DURATA_MINUTI, 10);
    if (breve) return minuti > 0 ? "Prima parte · " + minuti + " min" : "Prima parte";
    if (minuti > 0) return "Rituale gratuito · " + minuti + (minuti === 1 ? " minuto" : " minuti");
    return "Rituale gratuito";
  }

  // Carica una sola volta l'interfaccia di YouTube, poi chiama pronto().
  function caricaApiYoutube(pronto) {
    if (window.YT && window.YT.Player) {
      pronto();
      return;
    }
    var precedente = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof precedente === "function") precedente();
      pronto();
    };
    if (document.querySelector("script[data-youtube-api]")) return;
    var script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.setAttribute("data-youtube-api", "");
    document.head.appendChild(script);
  }

  function preparaVideo() {
    var box = document.querySelector("[data-video]");
    if (!box) return;

    var id = estraiIdYoutube(config.YOUTUBE_VIDEO_ID);
    if (config.YOUTUBE_VIDEO_ID && !id) {
      console.warn("Ritual Touch: YOUTUBE_VIDEO_ID non sembra un video YouTube valido.");
      document.documentElement.classList.remove("con-video");
      document.documentElement.classList.add("senza-video");
    }
    var titolo = String(config.VIDEO_TITOLO || "").trim() || "Un momento per te";

    [].forEach.call(document.querySelectorAll("[data-video-etichetta]"), function (el) {
      el.textContent = testoEtichetta(Boolean(id), el.hasAttribute("data-video-etichetta-breve"));
    });
    var campoTitolo = box.querySelector("[data-video-titolo]");
    if (campoTitolo) campoTitolo.textContent = titolo;

    var play = box.querySelector("[data-video-play]");
    if (!play) return;
    play.hidden = false;

    // Niente video ancora: la copertina è uguale, ma il play mostra «Il primo rituale arriva tra pochi giorni».
    if (!id) {
      var avviso = box.querySelector("[data-video-avviso]");
      var timer = null;
      play.setAttribute("aria-label", "Il primo rituale arriva tra pochi giorni");
      play.addEventListener("click", function () {
        box.classList.add("video--avviso");
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          box.classList.remove("video--avviso");
        }, 3500);
      });
      if (avviso) avviso.setAttribute("aria-live", "polite");
      return;
    }

    /*
      Un tocco solo. Il player di YouTube è già nella pagina (lo crea index.html
      mentre la pagina si apre) ed è nascosto sotto la copertina: il centro della
      copertina lascia passare il tocco al player, così il video parte con l'audio
      al primo tocco anche su iPhone. Il bordo alto e quello basso restano della
      copertina, per non aprire per sbaglio i link di YouTube (titolo, logo).
    */
    var sezione = document.getElementById("resta");
    var iframe = box.querySelector("[data-video-player]");
    var player = null;
    var avviato = false;
    var vuolePartire = false;

    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.className = "video__iframe";
      iframe.setAttribute("data-video-player", "");
      iframe.src =
        "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) +
        "?playsinline=1&rel=0&enablejsapi=1&origin=" + encodeURIComponent(window.location.origin);
      iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen");
      iframe.setAttribute("allowfullscreen", "");
      box.insertBefore(iframe, box.firstChild);
    }
    iframe.title = titolo;

    // A video finito la pagina torna com'era prima del play
    function tornaCopertina() {
      avviato = false;
      vuolePartire = false;
      box.classList.remove("video--in-corso", "video--attesa");
      play.hidden = false;
      try {
        if (player) player.seekTo(0, false);
        if (player) player.pauseVideo();
      } catch (e) {}
    }

    function mostraPlayer() {
      if (avviato) return;
      avviato = true;
      box.classList.remove("video--attesa");
      box.classList.add("video--in-corso");
      play.hidden = true;
    }

    // Appena YouTube è caricato, il centro della copertina porta il tocco al player
    function playerCaricato() {
      box.classList.add("video--pronto");
    }
    if (iframe.hasAttribute("data-caricato")) playerCaricato();
    else iframe.addEventListener("load", playerCaricato);

    function stavaPartendo(stato) {
      return stato === 1 || stato === 3; // 1 = in riproduzione, 3 = sta caricando
    }

    caricaApiYoutube(function () {
      try {
        new window.YT.Player(iframe, {
          events: {
            onReady: function (evento) {
              player = evento.target;
              playerCaricato();
              if (stavaPartendo(player.getPlayerState())) mostraPlayer();
              else if (vuolePartire) player.playVideo();
            },
            onStateChange: function (evento) {
              if (stavaPartendo(evento.data)) mostraPlayer();
              if (evento.data === 0) tornaCopertina(); // 0 = video finito: torna la copertina
            }
          }
        });
      } catch (e) {
        /* se non riesce, il tocco al centro fa comunque partire il video */
      }
    });

    // Tocco sul bordo della copertina, o prima che YouTube abbia finito di caricarsi
    play.addEventListener("click", function () {
      if (player) {
        player.playVideo();
        mostraPlayer();
        iframe.focus();
      } else {
        vuolePartire = true;
        box.classList.add("video--attesa");
      }
    });

    // Il tocco al centro arriva direttamente a YouTube: la pagina perde il focus
    window.addEventListener("blur", function () {
      window.setTimeout(function () {
        if (document.activeElement === iframe) mostraPlayer();
      }, 150);
    });
  }

  /* ---------- Modulo d'iscrizione (Kit) ---------- */

  /* Da dove arriva la persona: ?da=… (link corti /piede, /rituale, /qr, /storia, /dm)
     oppure ?utm_source=…. Resta in memoria solo per questa visita. */
  var CHIAVE_FONTE = "ritualtouch_fonte";

  function pulisciFonte(valore) {
    return (valore || "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 40);
  }

  function leggiFonte() {
    var valore = "";
    try {
      var parametri = new URLSearchParams(window.location.search);
      valore = pulisciFonte(parametri.get("da") || parametri.get("utm_source"));
    } catch (e) {}
    try {
      if (valore) window.sessionStorage.setItem(CHIAVE_FONTE, valore);
      else valore = pulisciFonte(window.sessionStorage.getItem(CHIAVE_FONTE));
    } catch (e) {}
    return valore || "diretto";
  }

  var messaggi = {
    nome: "Scrivi il tuo nome.",
    email: "Controlla l’indirizzo email.",
    cellulare: "Controlla il numero di cellulare.",
    consenso: "Per continuare, spunta la casella."
  };

  function controllaCampo(campo) {
    var valore = campo.type === "checkbox" ? campo.checked : campo.value.trim();
    switch (campo.id) {
      case "nome":
        return valore ? "" : messaggi.nome;
      case "email":
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valore) ? "" : messaggi.email;
      case "cellulare":
        if (!valore) return "";
        return /^\+?\d{6,15}$/.test(valore.replace(/[\s().\-\/]/g, "")) ? "" : messaggi.cellulare;
      case "consenso":
        return valore ? "" : messaggi.consenso;
      default:
        return "";
    }
  }

  function mostraErrore(campo, testo) {
    var errore = document.getElementById("errore-" + campo.id);
    if (!errore) return;
    // Le descrizioni già presenti (per esempio il testo d'aiuto) restano collegate al campo.
    var base = campo.getAttribute("data-descritto-da");
    if (base === null) {
      base = campo.getAttribute("aria-describedby") || "";
      campo.setAttribute("data-descritto-da", base);
    }
    if (testo) {
      errore.textContent = testo;
      errore.hidden = false;
      campo.setAttribute("aria-invalid", "true");
      campo.setAttribute("aria-describedby", (errore.id + " " + base).trim());
    } else {
      errore.textContent = "";
      errore.hidden = true;
      campo.removeAttribute("aria-invalid");
      if (base) campo.setAttribute("aria-describedby", base);
      else campo.removeAttribute("aria-describedby");
    }
  }

  function preparaModulo() {
    var modulo = document.querySelector("[data-modulo]");
    if (!modulo) return;

    var fonte = modulo.querySelector("[data-fonte]");
    if (fonte) fonte.value = leggiFonte();

    // Sul telefono il tasto «Avanti» della tastiera porta al campo successivo.
    var successivo = { nome: "email", email: "cellulare", cellulare: "consenso" };
    modulo.addEventListener("keydown", function (evento) {
      if (evento.key !== "Enter" || evento.isComposing) return;
      var prossimo = successivo[evento.target.id];
      if (!prossimo) return;
      evento.preventDefault();
      var campo = document.getElementById(prossimo);
      if (campo) campo.focus();
    });

    var pulsante = modulo.querySelector("[data-invia]");
    var stato = modulo.querySelector("[data-stato]");
    var testoPulsante = pulsante ? pulsante.textContent : "";
    var indirizzo = String(config.KIT_FORM_ACTION || "").trim();
    var collegato = /^https:\/\/\S+$/i.test(indirizzo);

    if (indirizzo && !collegato) {
      console.warn("Ritual Touch: KIT_FORM_ACTION deve iniziare con https://");
    }

    if (!collegato) {
      // Modulo non ancora collegato a Kit: pulsante disattivato, nessun invio.
      if (pulsante) pulsante.disabled = true;
      if (stato) stato.hidden = false;
      modulo.addEventListener("submit", function (evento) {
        evento.preventDefault();
      });
      return;
    }

    modulo.action = indirizzo;
    if (pulsante) pulsante.disabled = false;
    if (stato) stato.hidden = true;

    var campi = [].slice.call(modulo.querySelectorAll("#nome, #email, #cellulare, #consenso"));

    campi.forEach(function (campo) {
      var evento = campo.type === "checkbox" ? "change" : "input";
      campo.addEventListener(evento, function () {
        if (campo.getAttribute("aria-invalid") === "true") mostraErrore(campo, controllaCampo(campo));
      });
      if (campo.type !== "checkbox") {
        campo.addEventListener("blur", function () {
          if (campo.value.trim()) mostraErrore(campo, controllaCampo(campo));
        });
      }
    });

    modulo.addEventListener("submit", function (evento) {
      var primoErrato = null;
      campi.forEach(function (campo) {
        var testo = controllaCampo(campo);
        mostraErrore(campo, testo);
        if (testo && !primoErrato) primoErrato = campo;
      });
      if (primoErrato) {
        evento.preventDefault();
        primoErrato.focus();
        return;
      }
      if (pulsante) {
        pulsante.disabled = true;
        pulsante.textContent = "Invio in corso…";
      }

      // Invio istantaneo: il messaggio compare subito, l'iscrizione parte in sottofondo.
      // Niente «keepalive»: su iPhone (Safari e browser di Instagram) faceva fallire l'invio.
      // Se la richiesta non riesce a partire, si usa l'invio classico del modulo
      // (Kit iscrive comunque e rimanda a /grazie). Il modulo torna solo se Kit dice di no.
      if (!window.fetch || !window.FormData) return;
      evento.preventDefault();
      var dati = new FormData(modulo);
      mostraRiuscito();
      window
        .fetch(indirizzo, { method: "POST", body: dati, headers: { Accept: "application/json" } })
        .then(function (risposta) {
          return risposta.json().catch(function () { return null; });
        })
        .then(function (json) {
          if (!json || !json.status || json.status === "success") {
            ricorda();
            return;
          }
          // Kit a volte mette in «quarantena» un'iscrizione (per esempio dopo molti invii
          // dallo stesso indirizzo) e chiede una verifica: si apre la sua pagina, poi torna su /grazie.
          if (json.status === "quarantined" && json.url) {
            ricorda();
            window.location.href = json.url;
            return;
          }
          tornaAlModulo();
        })
        .catch(function () {
          modulo.submit();
        });
    });

    // Chi si è già iscritto da questo telefono o computer, tornando, non rivede il modulo
    // ma un saluto. Si salva solo il nome, e solo su questo dispositivo.
    var CHIAVE = "ritualtouch_iscritto";
    function ricorda() {
      try {
        var n = document.getElementById("nome");
        window.localStorage.setItem(CHIAVE, JSON.stringify({ nome: n ? n.value.trim().split(/\s+/)[0] : "" }));
      } catch (e) {}
    }
    function giaIscritto() {
      var dati = null;
      try {
        dati = JSON.parse(window.localStorage.getItem(CHIAVE) || "null");
      } catch (e) {}
      // Arrivo da Kit dopo la verifica o dopo l'invio classico (?iscritto=1):
      // si resta sulla home e compare il messaggio del primo passo, come dopo un'iscrizione normale.
      if (/[?&]iscritto=1\b/.test(window.location.search)) {
        try { window.history.replaceState(null, "", window.location.pathname); } catch (e) {}
        var nomeCampo = document.getElementById("nome");
        if (nomeCampo && dati && dati.nome) nomeCampo.value = dati.nome;
        mostraRiuscito();
        return;
      }
      if (!dati) return;
      var riuscito = document.querySelector("[data-riuscito]");
      if (!riuscito) return;
      var titolo = riuscito.querySelector("[data-riuscito-titolo]");
      var passo = riuscito.querySelector("[data-riuscito-passo]");
      if (titolo) titolo.textContent = "Che bello rivederti" + (dati.nome ? ", " + dati.nome : "") + ".";
      if (passo) passo.textContent = "Il primo passo l’hai già fatto.";
      modulo.hidden = true;
      var sotto = document.querySelector("[data-prima-iscrizione]");
      if (sotto) sotto.hidden = true;
      var titoloIscrizione = document.getElementById("titolo-iscrizione");
      if (titoloIscrizione) titoloIscrizione.hidden = true;
      riuscito.hidden = false;
      var altro = riuscito.querySelector("[data-altra-email]");
      if (altro) {
        altro.hidden = false;
        altro.addEventListener("click", function () {
          try { window.localStorage.removeItem(CHIAVE); } catch (e) {}
          window.location.reload();
        });
      }
    }
    giaIscritto();

    function tornaAlModulo() {
      var riuscito = document.querySelector("[data-riuscito]");
      if (riuscito) riuscito.hidden = true;
      modulo.hidden = false;
      var titoloIscrizione = document.getElementById("titolo-iscrizione");
      if (titoloIscrizione) titoloIscrizione.hidden = false;
      var sotto = document.querySelector("[data-prima-iscrizione]");
      if (sotto) sotto.hidden = false;
      if (pulsante) {
        pulsante.disabled = false;
        pulsante.textContent = testoPulsante;
      }
      if (stato) {
        stato.textContent = "Non sono riuscito a iscriverti. Controlla la connessione e riprova.";
        stato.hidden = false;
      }
    }

    function mostraRiuscito() {
      var riuscito = document.querySelector("[data-riuscito]");
      if (!riuscito) {
        modulo.submit();
        return;
      }
      var nome = document.getElementById("nome");
      var campoNome = riuscito.querySelector("[data-riuscito-nome]");
      var valore = nome ? nome.value.trim().split(/\s+/)[0] : "";
      if (campoNome && valore) campoNome.textContent = ", " + valore;
      // Tutto resta fermo: il messaggio compare dove la persona stava guardando
      // (il pulsante), senza far scorrere la pagina.
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      var punto = (pulsante || modulo).getBoundingClientRect().top;
      modulo.hidden = true;
      var sotto = document.querySelector("[data-prima-iscrizione]");
      if (sotto) sotto.hidden = true;
      var titoloIscrizione = document.getElementById("titolo-iscrizione");
      if (titoloIscrizione) titoloIscrizione.hidden = true;
      riuscito.hidden = false;
      var alto = window.innerHeight || 0;
      var r = riuscito.getBoundingClientRect();
      var voluto = Math.max(80, Math.min(punto - 160, alto - Math.min(r.height, alto - 100) - 20));
      window.scrollBy({ top: r.top - voluto, left: 0, behavior: "instant" });
      riuscito.classList.add("riuscito--arrivato");
      try {
        riuscito.focus({ preventScroll: true });
      } catch (e) {
        riuscito.focus();
      }
    }

    // Se la persona torna indietro dal browser, il pulsante torna utilizzabile.
    window.addEventListener("pageshow", function () {
      if (pulsante) {
        pulsante.disabled = false;
        pulsante.textContent = testoPulsante;
      }
    });
  }

  /* ---------- Pulsante fisso «Voglio esserci» (telefono) ---------- */

  function preparaPulsanteFisso() {
    var pulsante = document.querySelector("[data-cta-fissa]");
    var arrivo = document.getElementById("inizio");
    // Nella pagina del percorso il pulsante porta al riquadro visibile: iscrizione o prezzo
    var iscrizione = ["iscrizione", "scegli"].map(function (id) { return document.getElementById(id); })
      .filter(function (el) { return el && window.getComputedStyle(el).display !== "none"; })[0];
    var barra = document.querySelector(".barra");
    if (!pulsante || !arrivo || !iscrizione) return;

    var inAttesa = false;

    // Compare quando la sezione Arrivo esce dallo schermo, sparisce quando l'iscrizione è visibile.
    function aggiorna() {
      inAttesa = false;
      var altezza = window.innerHeight || document.documentElement.clientHeight;
      var sopra = barra ? barra.getBoundingClientRect().bottom : 0;
      var a = arrivo.getBoundingClientRect();
      var i = iscrizione.getBoundingClientRect();
      // Si fa da parte un po' prima che arrivi l'iscrizione, per non coprire la fine della sezione sopra
      var iscrizioneVisibile = i.top < altezza + 96 && i.bottom > sopra;
      // Dall'iscrizione in fondo (o dalla pausa finale) in giù c'è già il suo pulsante: quello fisso si fa da parte
      var pausa = document.querySelector("#iscrizione-fine:not([hidden])") || document.querySelector(".pausa");
      var finePagina = pausa ? pausa.getBoundingClientRect().top < altezza : false;
      var mostra = a.bottom <= sopra && !iscrizioneVisibile && !finePagina;
      if (mostra === pulsante.classList.contains("visibile")) return;
      pulsante.classList.toggle("visibile", mostra);
      pulsante.setAttribute("aria-hidden", mostra ? "false" : "true");
      pulsante.tabIndex = mostra ? 0 : -1;
    }

    function richiedi() {
      if (inAttesa) return;
      inAttesa = true;
      window.requestAnimationFrame(aggiorna);
    }

    // Al tocco: scorre all'iscrizione e mette il cursore nel campo Nome.
    pulsante.addEventListener("click", function (evento) {
      evento.preventDefault();
      var nome = document.getElementById("nome");
      scorriA(iscrizione);
      if (!nome) return;
      var fatto = false;
      function metti() {
        if (fatto) return;
        fatto = true;
        try {
          nome.focus({ preventScroll: true });
        } catch (e) {
          nome.focus();
        }
      }
      if (riduciMovimento) {
        metti();
      } else if ("onscrollend" in window) {
        window.addEventListener("scrollend", metti, { once: true });
        window.setTimeout(metti, 1500);
      } else {
        window.setTimeout(metti, 800);
      }
    });

    window.addEventListener("scroll", richiedi, { passive: true });
    window.addEventListener("resize", richiedi);
    aggiorna();
  }

  /* ---------- Foto (quando ci sono) e frasi della community ---------- */

  function creaFoto(percorso, classe, alt) {
    var img = document.createElement("img");
    img.src = percorso;
    img.alt = alt;
    img.loading = "lazy";
    img.decoding = "async";
    if (classe) img.className = classe;
    return img;
  }

  function preparaFoto() {
    var grande = document.querySelector("[data-foto-grande]");
    var scatto01 = String(config.FOTO_SCATTO_01 || "").trim();
    if (grande && scatto01) {
      grande.insertBefore(creaFoto(scatto01, "", "Due mani appoggiate su una spalla, in una luce calda"), grande.firstChild);
      grande.classList.add("foto-grande--con-foto");
    }
    [
      ["FOTO_PER_TE", "[data-foto-per-te]", "Mani che si prendono cura di un piede, in una luce calda"],
      ["FOTO_CON_CHI_AMI", "[data-foto-con-chi-ami]", "Due persone: una si prende cura dell’altra"],
      ["FOTO_MATTINO", "[data-foto-mattino]", "Un gesto di cura al mattino, vicino alla finestra"]
    ].forEach(function (voce) {
      var percorso = String(config[voce[0]] || "").trim();
      var posto = document.querySelector(voce[1]);
      if (!percorso || !posto) return;
      var img = creaFoto(percorso, "modo__foto", voce[2]);
      img.width = 1200;
      img.height = 900;
      posto.closest(".modo").classList.add("modo--con-foto");
      posto.replaceWith(img);
    });

    if (config.CITAZIONI_APPROVATE === true) {
      var citazioni = document.querySelector("[data-citazioni]");
      if (citazioni) citazioni.hidden = false;
    }
  }

  /* ---------- Dissolvenze leggere all'ingresso ---------- */

  function preparaDissolvenze() {
    if (riduciMovimento || !("IntersectionObserver" in window)) return;
    var elementi = [].slice.call(document.querySelectorAll("[data-dissolvenza]"));
    if (!elementi.length) return;

    var altezza = window.innerHeight || document.documentElement.clientHeight;
    elementi.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < altezza && r.bottom > 0) el.classList.add("visibile");
    });
    document.documentElement.classList.add("dissolvenze");

    var osservatore = new IntersectionObserver(
      function (voci) {
        voci.forEach(function (voce) {
          if (voce.isIntersecting) {
            voce.target.classList.add("visibile");
            osservatore.unobserve(voce.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px" }
    );
    elementi.forEach(function (el) {
      if (!el.classList.contains("visibile")) osservatore.observe(el);
    });
  }

  /* ---------- Numero che cresce (es. 140.000+) quando entra nello schermo ---------- */

  function preparaContatori() {
    var elementi = [].slice.call(document.querySelectorAll("[data-contatore]"));
    if (!elementi.length || riduciMovimento || !("IntersectionObserver" in window)) return;
    var DURATA = 2200; // millisecondi: né troppo veloce né troppo lento

    // Il «+» compare solo quando il numero è arrivato in fondo
    function scrivi(el, valore, finito) {
      el.textContent = valore.toLocaleString("it-IT") + (finito ? el.getAttribute("data-contatore-dopo") || "" : "");
    }

    function anima(el) {
      var fine = parseInt(el.getAttribute("data-contatore"), 10) || 0;
      var inizio = null;
      function passo(ora) {
        if (inizio === null) inizio = ora;
        var t = Math.min((ora - inizio) / DURATA, 1);
        var morbido = 1 - Math.pow(1 - t, 3); // rallenta verso la fine
        scrivi(el, Math.round(fine * morbido), t === 1);
        if (t < 1) window.requestAnimationFrame(passo);
      }
      window.requestAnimationFrame(passo);
    }

    var osservatore = new IntersectionObserver(
      function (voci) {
        voci.forEach(function (voce) {
          if (voce.isIntersecting) {
            osservatore.unobserve(voce.target);
            anima(voce.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    elementi.forEach(function (el) {
      scrivi(el, 0, false);
      osservatore.observe(el);
    });
  }

  /* ---------- Carosello dei messaggi ---------- */

  function preparaCarosello() {
    var box = document.querySelector("[data-carosello]");
    if (!box) return;
    var binario = box.querySelector("[data-carosello-binario]");
    var carte = [].slice.call(binario.querySelectorAll(".carosello__card"));
    var puntiBox = box.querySelector("[data-carosello-punti]");
    var prec = box.querySelector("[data-carosello-prec]");
    var succ = box.querySelector("[data-carosello-succ]");
    if (!carte.length) return;

    var punti = carte.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "carosello__punto";
      b.setAttribute("aria-label", "Messaggio " + (i + 1) + " di " + carte.length);
      b.addEventListener("click", function () { vaiA(i); });
      puntiBox.appendChild(b);
      return b;
    });

    function indice() {
      var sinistra = binario.scrollLeft;
      var migliore = 0;
      var distanza = Infinity;
      carte.forEach(function (c, i) {
        var d = Math.abs(c.offsetLeft - binario.offsetLeft - sinistra);
        if (d < distanza) { distanza = d; migliore = i; }
      });
      if (binario.scrollLeft + binario.clientWidth >= binario.scrollWidth - 4) migliore = carte.length - 1;
      return migliore;
    }
    function aggiorna() {
      var i = indice();
      punti.forEach(function (p, k) { p.setAttribute("aria-current", k === i ? "true" : "false"); });
      prec.disabled = i === 0;
      succ.disabled = i === carte.length - 1;
      if (i > 0) box.classList.add("carosello--visto");
      box.classList.toggle("carosello--tutto", binario.scrollWidth <= binario.clientWidth + 4);
    }
    function vaiA(i) {
      var c = carte[Math.max(0, Math.min(carte.length - 1, i))];
      binario.scrollTo({ left: c.offsetLeft - binario.offsetLeft, behavior: riduciMovimento ? "auto" : "smooth" });
    }
    prec.addEventListener("click", function () { vaiA(indice() - 1); });
    succ.addEventListener("click", function () { vaiA(indice() + 1); });
    var attesa = null;
    binario.addEventListener("scroll", function () {
      window.cancelAnimationFrame(attesa);
      attesa = window.requestAnimationFrame(aggiorna);
    }, { passive: true });
    binario.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); vaiA(indice() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); vaiA(indice() - 1); }
    });
    window.addEventListener("resize", aggiorna);
    aggiorna();
  }

  function avvia() {
    preparaVideo();
    preparaModulo();
    preparaFoto();
    preparaPulsanteFisso();
    preparaDissolvenze();
    preparaContatori();
    preparaCarosello();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", avvia);
  } else {
    avvia();
  }
})();
