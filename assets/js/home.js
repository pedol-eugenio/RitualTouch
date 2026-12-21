/* Home: apertura con il nome (solo alla prima visita) e menu a tendina */
(function () {
  var apertura = document.querySelector("[data-apertura]");
  var ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vista = document.documentElement.classList.contains("apertura-vista");
  if (apertura && vista) apertura.remove();
  else if (apertura) {
    try { localStorage.setItem("ritualtouch_apertura_vista", "1"); } catch (e) {}
    window.setTimeout(function () {
      apertura.classList.add("via");
      window.setTimeout(function () { apertura.remove(); }, ridotto ? 0 : 950);
    }, ridotto ? 0 : 2000);
  }
  var menu = document.querySelector("[data-menu]");
  var apri = document.querySelector("[data-menu-apri]");
  var chiudi = document.querySelector("[data-menu-chiudi]");
  if (!menu || !apri) return;
  function imposta(aperto) {
    menu.hidden = !aperto;
    apri.setAttribute("aria-expanded", aperto ? "true" : "false");
    document.documentElement.style.overflow = aperto ? "hidden" : "";
    if (aperto) { var primo = menu.querySelector(".menu__voci a"); if (primo) primo.focus(); }
    else apri.focus({ preventScroll: true });
  }
  apri.addEventListener("click", function () { imposta(true); });
  if (chiudi) chiudi.addEventListener("click", function () { imposta(false); });
  [].forEach.call(menu.querySelectorAll("a"), function (a) {
    a.addEventListener("click", function () { menu.hidden = true; apri.setAttribute("aria-expanded", "false"); document.documentElement.style.overflow = ""; });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) imposta(false); });
})();
