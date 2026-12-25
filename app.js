// BOTÓN DE EMERGENCIA
// Abre una ventana donde el cliente pone su nombre y domicilio (obligatorios).
// Si están bien, lo manda a WhatsApp con el mensaje ya escrito.

const WHATSAPP = "523141193521";

const ventana = document.getElementById("ventana");
const formulario = document.getElementById("form-emergencia");
const nombre = document.getElementById("nombre");
const domicilio = document.getElementById("domicilio");

// Abrir y cerrar la ventana
document.getElementById("abrir-emergencia").addEventListener("click", () => {
  ventana.hidden = false;
  nombre.focus();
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
    "Hola, necesito un servicio de emergencia.",
    "Nombre: " + n,
    "Domicilio: " + d,
    "Te mando mi ubicación en un momento."
  ].join("\n");

  // Abre WhatsApp en la misma pestaña (funciona también dentro de Facebook e Instagram)
  window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
});
