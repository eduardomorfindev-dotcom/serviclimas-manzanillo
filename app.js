// PEDIR SERVICIO
// Abre una ventana donde el cliente pone su nombre y domicilio (obligatorios).
// Si están bien, lo manda a WhatsApp con el mensaje ya escrito.

const WHATSAPP = "523141193521";

const ventana = document.getElementById("ventana");
const formulario = document.getElementById("form-servicio");
const nombre = document.getElementById("nombre");
const domicilio = document.getElementById("domicilio");
const urgente = document.getElementById("urgente");

// Abrir y cerrar la ventana (la abren todos los botones con la clase "abrir-servicio")
document.querySelectorAll(".abrir-servicio").forEach(boton => {
  boton.addEventListener("click", e => {
    e.preventDefault();
    ventana.hidden = false;
    nombre.focus();
  });
});
document.getElementById("cerrar").addEventListener("click", () => { ventana.hidden = true; });
ventana.addEventListener("click", e => { if (e.target === ventana) ventana.hidden = true; });
document.addEventListener("keydown", e => { if (e.key === "Escape") ventana.hidden = true; });

// Mostrar u ocultar el aviso en rojo
function mostrarError(campo, texto) {
  document.getElementById("error-" + campo.id).textContent = texto;
  campo.classList.toggle("con-error", texto !== "");
}
nombre.addEventListener("input", () => mostrarError(nombre, ""));
domicilio.addEventListener("input", () => mostrarError(domicilio, ""));

// Revisar y mandar a WhatsApp
formulario.addEventListener("submit", e => {
  e.preventDefault();
  const n = nombre.value.trim();
  const d = domicilio.value.trim();
  let falta = false;

  // Nombre: al menos 3 letras
  if (n.length < 3) {
    mostrarError(nombre, "Escribe tu nombre para continuar.");
    falta = true;
  }
  // Domicilio: debe tener calle (letras) y número
  if (d.length < 8 || !/[0-9]/.test(d) || !/[a-záéíóúñ]{3,}/i.test(d)) {
    mostrarError(domicilio, "Escribe tu calle y número para continuar.");
    falta = true;
  }
  if (falta) {
    formulario.querySelector(".con-error").focus();
    return;
  }

  const mensaje = [
    // Etiqueta para saber que el mensaje viene de la página
    urgente.checked ? "*PÁGINA WEB - URGENTE*" : "*PÁGINA WEB - SERVICIO*",
    "Hola, necesito un servicio.",
    "Nombre: " + n,
    "Domicilio: " + d,
    "Te mando mi ubicación en un momento."
  ].join("\n");

  // Abre WhatsApp en la misma pestaña (funciona también dentro de Facebook e Instagram)
  window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
});

// BOTÓN FLOTANTE: se hace chico al bajar y crece al subir (en celular)
const flotante = document.querySelector(".flotante");
let ultimaPosicion = 0;
window.addEventListener("scroll", () => {
  const posicion = Math.max(0, window.scrollY);
  if (Math.abs(posicion - ultimaPosicion) < 8) return;
  flotante.classList.toggle("chico", posicion > ultimaPosicion && posicion > 80);
  ultimaPosicion = posicion;
}, { passive: true });
