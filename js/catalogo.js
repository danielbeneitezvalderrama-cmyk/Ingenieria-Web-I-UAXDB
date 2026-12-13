/* catalogo */
const ORDENES = {
  puntuacion: (a, b) => b.puntuacion - a.puntuacion,
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
  fecha: (a, b) => b.fechaLanzamiento.localeCompare(a.fechaLanzamiento),
  precio: (a, b) => a.precio - b.precio || b.puntuacion - a.puntuacion
};

$(function () {
  cargarJuegos(function (js) {
    
    const params = new URLSearchParams(location.search);
    GENEROS.forEach(g => $("#fg").append(new Option(g, g)));
    [...new Set(js.flatMap(j => j.plataformas))].sort().forEach(p => $("#fp").append(new Option(p, p)));
    $("#q").val(params.get("q") || "");
    if (GENEROS.includes(params.get("genero"))) $("#fg").val(params.get("genero"));
    if (Object.keys(ORDENES).includes(params.get("orden"))) $("#orden").val(params.get("orden"));

    
    function pintar() {
      const texto = $("#q").val().trim().toLowerCase(), genero = $("#fg").val(), plataf = $("#fp").val();
      const minimo = Number($("#nota-min").val()), maxPrecio = Number($("#precio-max").val());   // 70 = sin límite
      $("#nota-min-valor").text(nota(minimo));
      $("#precio-max-valor").text(maxPrecio >= 70 ? "sin límite" : precio(maxPrecio));

      const resultado = js.filter(j =>
        (!texto || j.nombre.toLowerCase().includes(texto) || j.desarrolladora.toLowerCase().includes(texto)) &&
        (!genero || j.generos.includes(genero)) && (!plataf || j.plataformas.includes(plataf)) &&
        j.puntuacion >= minimo && (maxPrecio >= 70 || j.precio <= maxPrecio)
      ).sort(ORDENES[$("#orden").val()]);

      $("#contador").text(resultado.length + (resultado.length === 1 ? " resultado" : " resultados"));
      pintarTarjetas("#resultados", resultado, "Ningún juego coincide con los filtros. Prueba a pulsar «Limpiar filtros».");
      if (!MENOS_MOVIMIENTO) $("#resultados").hide().fadeIn(150);
    }

    $("#q, #nota-min, #precio-max").on("input", pintar);
    $("#fg, #fp, #orden").on("change", pintar);
    $("#limpiar").on("click", function () {
      $("#q").val(""); $("#fg, #fp").val(""); $("#orden").val("puntuacion");
      $("#nota-min").val(0); $("#precio-max").val(70);
      pintar();
    });
    pintar();
  });
});
