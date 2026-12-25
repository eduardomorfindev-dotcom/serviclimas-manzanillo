// RESEÑAS
// 1. El cliente pone estrellas y comentario. Se guarda en tu hoja de Google y te llega por WhatsApp.
// 2. Tú la apruebas en tu página privada.
// 3. Esta página pide las aprobadas y las muestra. Las demás nunca llegan aquí.
const URL_RESENAS = "https://script.google.com/macros/s/AKfycbwkb1MpAia48oc_KKQ0u26g9zreBeKaxSSyh8jxtG-ZXNFgbVHwp5fMrpBlvRqcz-uZ/exec";

// Dibuja las reseñas aprobadas (si no hay, no se ve nada)
const listaResenas = document.getElementById("lista-resenas");
function dibujarResena(r) {
  const caja = document.createElement("li");
  const estrellas = document.createElement("span");
  estrellas.className = "puntos";
  estrellas.setAttribute("role", "img");
  estrellas.setAttribute("aria-label", r.estrellas + " de 5 estrellas");
  estrellas.textContent = "★".repeat(r.estrellas) + "☆".repeat(5 - r.estrellas);
  const comentario = document.createElement("p");
  comentario.textContent = r.comentario;
  const quien = document.createElement("strong");
  quien.textContent = r.nombre;
  caja.append(estrellas, comentario, quien);
  listaResenas.append(caja);
}
fetch(URL_RESENAS + "?lista=1", { credentials: "omit" })
  .then(respuesta => respuesta.json())
  .then(resenas => {
    resenas.forEach(dibujarResena);
    listaResenas.hidden = !resenas.length;
  })
  .catch(() => {}); // Si falla, la página sigue igual, sin reseñas

// Formulario para calificar
const formResena = document.getElementById("form-resena");
const nombreResena = document.getElementById("resena-nombre");
const comentarioResena = document.getElementById("resena-comentario");
const PALABRAS = ["", "Malo", "Regular", "Bueno", "Muy bueno", "Excelente"];

formResena.addEventListener("input", () => {
  const elegida = formResena.querySelector("input[name=estrellas]:checked");
  document.getElementById("palabra-estrellas").textContent = elegida ? PALABRAS[elegida.value] : "";
  document.getElementById("error-resena").textContent = "";
});

formResena.addEventListener("submit", e => {
  e.preventDefault();
  const elegida = formResena.querySelector("input[name=estrellas]:checked");
  const n = nombreResena.value.trim();
  const c = comentarioResena.value.trim();
  const [falta, campo] = !elegida ? ["Escoge cuántas estrellas nos das.", formResena.querySelector("input[name=estrellas]")]
    : (n.match(/\p{L}/gu) || []).length < 2 ? ["Escribe tu nombre.", nombreResena]
    : c.length < 5 ? ["Escribe tu comentario.", comentarioResena] : [];
  if (falta) {
    document.getElementById("error-resena").textContent = falta;
    campo.focus();
    return;
  }
  const permiso = document.getElementById("resena-permiso").checked;

  // La guarda en tu hoja como "Pendiente". keepalive: termina de mandarse aunque se abra WhatsApp
  fetch(URL_RESENAS, {
    method: "POST", mode: "no-cors", credentials: "omit", keepalive: true,
    body: JSON.stringify({ nombre: n, comentario: c, estrellas: Number(elegida.value), permiso })
  }).catch(() => {});

  const mensaje = [
    "*PÁGINA WEB - RESEÑA*",
    "Calificación: " + "★".repeat(elegida.value) + " (" + elegida.value + " de 5)",
    "Nombre: " + n,
    "Comentario: " + c,
    "¿La pueden publicar en su página? " + (permiso ? "Sí" : "No"),
  ].join("\n");
  window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
});
