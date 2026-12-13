/* Ficha de un videojuego */
$(function () {
  cargarJuegos(function (js) {
    const j = js.find(x => x.id === Number(new URLSearchParams(location.search).get("id")));
    if (!j) { $("#detalle").html('<div class="alert alert-warning">Juego no encontrado. <a href="catalogo.html">Volver al catálogo</a></div>'); return; }
    document.title = j.nombre + " | GameVault";
    const fecha = new Date(j.fechaLanzamiento + "T00:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
    const galeria = j.galeria.map(i => `<div class="col"><img class="img-fluid rounded" src="${i}" alt="Imagen de ${j.nombre}" loading="lazy"></div>`).join("");
    $("#detalle").html(`<a href="catalogo.html" class="d-inline-block mb-3">← Volver al catálogo</a>
      <div class="row g-4">
        <div class="col-12 col-md-4 col-lg-3"><img class="img-fluid rounded portada-det" src="${j.imagen}" alt="Portada de ${j.nombre}" onerror="this.onerror=null;this.src=SIN_IMG"></div>
        <div class="col-12 col-md-8 col-lg-9">
          <h1>${j.nombre}</h1>
          <p>${j.generos.map(g => `<span class="badge bg-primary me-1">${g}</span>`).join("")}</p>
          <p class="lead">${j.descripcion}</p>
          <dl class="row">
            <dt class="col-sm-4">Desarrolladora</dt><dd class="col-sm-8">${j.desarrolladora}</dd>
            <dt class="col-sm-4">Lanzamiento</dt><dd class="col-sm-8">${fecha}</dd>
            <dt class="col-sm-4">Plataformas</dt><dd class="col-sm-8">${j.plataformas.join(", ")}</dd>
            <dt class="col-sm-4">Puntuación</dt><dd class="col-sm-8"><span class="nota">${nota(j.puntuacion)} / 10</span></dd>
            <dt class="col-sm-4">Modo de juego</dt><dd class="col-sm-8">${j.modo.join(", ")}</dd>
          </dl>
        </div>
      </div>
      ${galeria ? `<h2 class="h4 mt-5">Galería</h2><div class="row row-cols-1 row-cols-md-3 g-3">${galeria}</div>` : ""}`);
  });
});
