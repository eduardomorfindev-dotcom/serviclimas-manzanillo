// RESEÑAS
// 1. El cliente pone estrellas y comentario, y te llega por WhatsApp.
// 2. Si dio permiso, copias su reseña aquí abajo y se ve en la página.
//    Pon solo reseñas reales, con las estrellas que te dieron. Ejemplo de renglón:
//    { nombre: "Nombre del cliente", estrellas: 5, comentario: "Lo que escribió", trabajo: "Instalación de minisplit" },

const RESENAS = [
];

// Dibuja las reseñas publicadas (si no hay, no se ve nada)
const listaResenas = document.getElementById("lista-resenas");
RESENAS.forEach(r => {
  const caja = document.createElement("li");
  const estrellas = document.createElement("span");
  estrellas.className = "puntos";
  estrellas.setAttribute("role", "img");
  estrellas.setAttribute("aria-label", r.estrellas + " de 5 estrellas");
  estrellas.textContent = "★".repeat(r.estrellas) + "☆".repeat(5 - r.estrellas);
  const comentario = document.createElement("p");
  comentario.textContent = r.comentario;
  const quien = document.createElement("strong");
  quien.textContent = r.nombre + (r.trabajo ? ", " + r.trabajo : "");
  caja.append(estrellas, comentario, quien);
  listaResenas.append(caja);
});
listaResenas.hidden = !RESENAS.length;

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
  const mensaje = [
    "*PÁGINA WEB - RESEÑA*",
    "Calificación: " + "★".repeat(elegida.value) + " (" + elegida.value + " de 5)",
    "Nombre: " + n,
    "Comentario: " + c,
    "¿La pueden publicar en su página? " + (document.getElementById("resena-permiso").checked ? "Sí" : "No"),
  ].join("\n");
  window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
});
