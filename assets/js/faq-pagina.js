/* Pagina FAQ: chi si iscrive da qui arriva in Kit con la fonte che finisce in «-faq». */
(function () {
  "use strict";
  var fonte = document.querySelector("[data-modulo] [data-fonte]");
  if (fonte && !/-faq$/.test(fonte.value)) fonte.value = (fonte.value || "diretto") + "-faq";
})();
