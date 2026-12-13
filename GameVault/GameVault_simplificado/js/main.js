
let GENEROS = [];   // se calcula sola a partir del JSON
const SIN_IMG = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><rect width="600" height="900" fill="#252b4a"/><text x="300" y="450" fill="#9aa3c7" font-size="40" text-anchor="middle" font-family="sans-serif">Sin imagen</text></svg>');
const MENOS_MOVIMIENTO = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


const nota = (n, decimales = 1) => n.toFixed(decimales).replace(".", ",");
const precio = n => n === 0 ? "Gratis" : nota(n, 2) + " €";

/* ---- DATOS ---- */
function cargarJuegos(callback) {
  function listo(js) {
    const cuenta = {};   // géneros que existen, de más a menos juegos
    js.forEach(j => j.generos.forEach(g => cuenta[g] = (cuenta[g] || 0) + 1));
    GENEROS = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a] || a.localeCompare(b, "es"));
    callback(js);
  }
  $.getJSON("data/videojuegos.json").done(listo).fail(function () {
    if (window.JUEGOS_RESPALDO) listo(window.JUEGOS_RESPALDO);
    else $("main").prepend('<div class="alert alert-danger" role="alert">No se han podido cargar los datos. Abre la web con Live Server o desde GitHub Pages.</div>');
  });
}

/* ---- TARJETA DE JUEGO ---- */
function tarjeta(j) {
  return `
    <div class="col">
      <article class="juego">
        <img src="${j.imagen}" alt="Portada de ${j.nombre}" width="600" height="900" loading="lazy" onerror="this.onerror=null;this.src=SIN_IMG">
        <div class="info">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <a class="titulo stretched-link" href="detalle.html?id=${j.id}">${j.nombre}</a>
            <span class="nota" title="Puntuación">${nota(j.puntuacion)}</span>
          </div>
          <small class="text-secondary d-block">${j.generos.join(", ")}</small>
          <div class="pie-tarjeta"><span class="precio ${j.precio === 0 ? "gratis" : ""}">${precio(j.precio)}</span></div>
        </div>
      </article>
    </div>`;
}

function pintarTarjetas(selector, lista, vacio) {
  $(selector).html(lista.length ? lista.map(tarjeta).join("") : '<p class="col-12 text-secondary">' + vacio + '</p>');
}

/* ---- INICIO ---- */
function carrusel(destacados) {
  if (!destacados.length) return;
  const botones = destacados.map((j, i) => `<button type="button" data-bs-target="#carrusel" data-bs-slide-to="${i}"
      class="${i ? "" : "active"}" ${i ? "" : 'aria-current="true"'} aria-label="Juego destacado ${i + 1}"></button>`).join("");
  const diapositivas = destacados.map((j, i) => `
    <div class="carousel-item ${i ? "" : "active"}">
      <img class="hero-img" src="${j.banner || j.imagen}" alt="Imagen promocional de ${j.nombre}" ${i ? 'loading="lazy"' : ""}>
      <div class="hero-cont">
        <span class="nota">Destacado</span>
        <h2 class="mt-2">${j.nombre}</h2>
        <p class="d-none d-md-block">${j.descripcion}</p>
        <a href="detalle.html?id=${j.id}" class="btn btn-gv">Ver ficha</a>
      </div>
    </div>`).join("");
  $("#hero").html(`
    <div id="carrusel" class="carousel slide hero" ${MENOS_MOVIMIENTO ? "" : 'data-bs-ride="carousel"'} data-bs-interval="6000">
      <div class="carousel-indicators">${botones}</div>
      <div class="carousel-inner">${diapositivas}</div>
      <button class="carousel-control-prev" type="button" data-bs-target="#carrusel" data-bs-slide="prev">
        <span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Anterior</span>
      </button>
      <button class="carousel-control-next" type="button" data-bs-target="#carrusel" data-bs-slide="next">
        <span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Siguiente</span>
      </button>
    </div>`);
}


function contar($elemento, destino, decimales) {
  $({ n: 0 }).animate({ n: destino }, {
    duration: MENOS_MOVIMIENTO ? 0 : 1200,
    step: valor => $elemento.text(nota(valor, decimales)),
    complete: () => $elemento.text(nota(destino, decimales))
  });
}

// Cifras del catálogo
function cifras(js) {
  const media = js.reduce((suma, j) => suma + j.puntuacion, 0) / js.length;
  const datos = [[js.length, 0, "juegos en el catálogo"], [GENEROS.length, 0, "géneros"],
                 [new Set(js.flatMap(j => j.plataformas)).size, 0, "familias de plataformas"], [media, 1, "nota media"]];
  $("#cifras").html(datos.map(d => `<div class="cifra"><strong class="num">0</strong><span>${d[2]}</span></div>`).join(""));
  $("#cifras .num").each((i, el) => contar($(el), datos[i][0], datos[i][1]));
}

function inicio(js) {
  carrusel(js.filter(j => j.destacado));
  cifras(js);
  const hoy = new Date().toISOString().slice(0, 10);   // "2026-12-13": al ser texto AAAA-MM-DD, se compara y ordena bien
  const populares = [...js].sort((a, b) => b.puntuacion - a.puntuacion).slice(0, 6);
  const ultimos = js.filter(j => j.fechaLanzamiento <= hoy).sort((a, b) => b.fechaLanzamiento.localeCompare(a.fechaLanzamiento)).slice(0, 6);
  const clasicos = js.filter(j => j.fechaLanzamiento < "2017-01-01" && !populares.includes(j)).sort((a, b) => b.puntuacion - a.puntuacion).slice(0, 6);
  pintarTarjetas("#populares", populares, "No hay juegos que mostrar.");
  pintarTarjetas("#ultimos", ultimos, "No hay juegos que mostrar.");
  pintarTarjetas("#clasicos", clasicos, "No hay juegos que mostrar.");
  $("#chips-generos").html(GENEROS.map(g =>
    `<a class="chip" href="catalogo.html?genero=${encodeURIComponent(g)}">${g} <span>${js.filter(j => j.generos.includes(g)).length}</span></a>`).join(""));
}

/* ---- GÉNEROS ---- */
function paginaGeneros(js) {
  const usados = [];
  $("#lista-generos").html(GENEROS.map(function (g) {
    const delGenero = js.filter(j => j.generos.includes(g)).sort((a, b) => b.puntuacion - a.puntuacion);
    const elegido = delGenero.find(j => !usados.includes(j)) || delGenero[0];
    usados.push(elegido);
    const n = delGenero.length;
    return `
      <div class="col">
        <a class="genero" href="catalogo.html?genero=${encodeURIComponent(g)}">
          <img src="${elegido.imagen}" alt="" loading="lazy" onerror="this.onerror=null;this.src=SIN_IMG">
          <div class="genero-txt">
            <h2 class="h4">${g}</h2>
            <span>${n} ${n === 1 ? "juego" : "juegos"}</span>
            <small>Destacado: ${elegido.nombre} (${nota(elegido.puntuacion)})</small>
          </div>
        </a>
      </div>`;
  }).join(""));
}

/* ----ARRANQUE COMÚN ---- */
function aplicarTema(tema) {
  document.documentElement.setAttribute("data-bs-theme", tema);
  $("#tema").text(tema === "dark" ? "Modo claro" : "Modo oscuro");
}

$(function () {
  let tema = document.documentElement.getAttribute("data-bs-theme") || "dark";
  aplicarTema(tema);
  $("#tema").on("click", function () {
    tema = tema === "dark" ? "light" : "dark";
    aplicarTema(tema);
    try { localStorage.setItem("gv-tema", tema); } catch (e) {}
  });

  // Botón "volver arriba": aparece al bajar y sube con animación
  $("body").append('<button id="arriba" type="button" aria-label="Volver arriba">&#8593;</button>');
  $(window).on("scroll", () => $("#arriba").toggleClass("visible", $(window).scrollTop() > 400));
  $("#arriba").on("click", () => $("html, body").animate({ scrollTop: 0 }, MENOS_MOVIMIENTO ? 0 : 400));

  if ($("#hero").length) cargarJuegos(inicio);
  if ($("#lista-generos").length) cargarJuegos(paginaGeneros);
});
