/* contacto*/
$(function () {
  const $form = $("#form-contacto");
  const texto = id => $(id).val().trim();
  const marcar = (id, valido) => { $(id).toggleClass("is-invalid", !valido).toggleClass("is-valid", valido); return valido; };

  function validar() {
    return [marcar("#c-nombre", texto("#c-nombre").length >= 2),
            marcar("#c-email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(texto("#c-email"))),
            marcar("#c-asunto", $("#c-asunto").val() !== ""),
            marcar("#c-mensaje", texto("#c-mensaje").length >= 10)].every(Boolean);
  }

  $("#c-mensaje").on("input", function () { $("#c-contador").text($(this).val().length + " / 300"); });
  // Si ya se ha intentado enviar, se revisa en vivo mientras se corrige
  $form.on("input change", "input, select, textarea", () => { if ($form.data("intentado")) validar(); });

  $form.on("submit", function (e) {
    e.preventDefault();
    $form.data("intentado", true);
    if (!validar()) return $form.find(".is-invalid").first().trigger("focus");
    $("#ok-nombre").text(texto("#c-nombre"));
    $form.slideUp(MENOS_MOVIMIENTO ? 0 : 300, () => $("#contacto-ok").prop("hidden", false));
  });
});
