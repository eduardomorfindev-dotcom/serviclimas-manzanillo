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

// CITA: solo de hoy en adelante
const dia = document.getElementById("dia");
const horario = document.getElementById("horario");
function fechaDeHoy() {
  const f = new Date();
  return f.getFullYear() + "-" + String(f.getMonth() + 1).padStart(2, "0") + "-" + String(f.getDate()).padStart(2, "0");
}
dia.min = fechaDeHoy();
dia.addEventListener("input", () => mostrarError(dia, ""));

// UBICACIÓN: el navegador le pide permiso al cliente
const botonUbicacion = document.getElementById("usar-ubicacion");
const notaUbicacion = document.getElementById("nota-ubicacion");
let ubicacion = "";
botonUbicacion.addEventListener("click", () => {
  const fallo = () => {
    ubicacion = "";
    botonUbicacion.disabled = false;
    botonUbicacion.classList.remove("lista");
    botonUbicacion.textContent = "Agregar mi ubicación (opcional)";
    notaUbicacion.textContent = "No se pudo obtener. No pasa nada: puedes mandarla después por WhatsApp.";
  };
  if (!navigator.geolocation) return fallo();
  botonUbicacion.disabled = true;
  botonUbicacion.textContent = "Buscando tu ubicación...";
  notaUbicacion.textContent = "";
  navigator.geolocation.getCurrentPosition(posicion => {
    const { latitude, longitude, accuracy } = posicion.coords;
    const aproximada = accuracy > 200;
    ubicacion = "https://www.google.com/maps?q=" + latitude.toFixed(6) + "," + longitude.toFixed(6) + (aproximada ? " (aproximada)" : "");
    botonUbicacion.disabled = false;
    botonUbicacion.classList.add("lista");
    botonUbicacion.textContent = "✓ Ubicación agregada";
    notaUbicacion.textContent = aproximada ? "Es aproximada. Revisa que tu domicilio esté completo." : "";
  }, fallo, { enableHighAccuracy: true, timeout: 15000 });
});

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
  // Día: si lo escoge, que no sea uno que ya pasó
  if (dia.value && dia.value < fechaDeHoy()) {
    mostrarError(dia, "Escoge un día de hoy en adelante.");
    falta = true;
  }
  if (falta) {
    formulario.querySelector(".con-error").focus();
    return;
  }

  const lineas = [
    // Etiqueta para saber que el mensaje viene de la página
    urgente.checked ? "*PÁGINA WEB - URGENTE*" : "*PÁGINA WEB - SERVICIO*",
    "Hola, necesito un servicio.",
    "Nombre: " + n,
    "Domicilio: " + d,
    ubicacion ? "Ubicación: " + ubicacion : "Te mando mi ubicación en un momento."
  ];
  // Si escogió día u hora, se agrega al mensaje
  if (dia.value || horario.value) {
    const fecha = dia.value
      ? new Date(dia.value + "T12:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })
      : "";
    lineas.push("Me gustaría la visita: " + [fecha, (horario.value || "A cualquier hora").toLowerCase()].filter(Boolean).join(", "));
  }
  const mensaje = lineas.join("\n");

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

// CLIMA DE MANZANILLO
// Pide la temperatura a MET Norway (gratis y sin clave) y la pone arriba a la derecha.
const URL_CLIMA = "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=19.0522&lon=-104.3158";

const NUBE = '<path fill="#9db4cc" d="M14 36a8 8 0 0 1-.6-16A12 12 0 0 1 36 18.6a8.8 8.8 0 0 1-1 17.4z"/>';
const SOL = '<g stroke="#f5a300" stroke-width="3.5" stroke-linecap="round"><circle cx="24" cy="24" r="8" fill="#ffb61e"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.6 10.6l3.5 3.5M33.900 33.900l3.5 3.5M10.6 37.4l3.5-3.5M33.900 14.100l3.5-3.5"/></g>';
const LUNA = '<path fill="#5b76b8" d="M38 29A16 16 0 1 1 20 9a13 13 0 0 0 18 20z"/>';
const chico = dibujo => '<g transform="translate(18 ' + (dibujo === LUNA ? -6 : 0) + ') scale(.62)">' + dibujo + "</g>";
const GOTAS = '<path stroke="#2f7de1" stroke-width="3" stroke-linecap="round" d="M16 39l-2 5M24 39l-2 5M32 39l-2 5"/>';
const RAYO = '<path fill="#f5a300" d="M26 32l-8 9h5l-2 7 9-10h-5l3-6z"/>';

// Cambia el código del servicio (por ejemplo "clearsky_day") a palabras y dibujo
function leerClima(codigo) {
  const astro = codigo.endsWith("_night") ? LUNA : SOL;
  if (codigo.includes("thunder")) return ["Tormenta", NUBE + RAYO];
  if (codigo.includes("rain") || codigo.includes("sleet")) return ["Lluvia", NUBE + GOTAS];
  if (codigo.startsWith("fog")) return ["Neblina", NUBE];
  if (codigo.startsWith("cloudy")) return ["Nublado", NUBE];
  if (codigo.startsWith("partlycloudy")) return ["Medio nublado", chico(astro) + NUBE];
  if (codigo.startsWith("fair")) return ["Poco nublado", chico(astro) + NUBE];
  return ["Despejado", astro];
}

// Usa lo guardado si todavía sirve, para no pedirlo a cada rato
async function pedirClima() {
  try {
    const guardado = JSON.parse(localStorage.getItem("clima"));
    if (guardado && guardado.vence > Date.now()) return guardado.horas;
  } catch (e) {}
  const respuesta = await fetch(URL_CLIMA);
  if (!respuesta.ok) throw new Error("El clima no respondió");
  const datos = await respuesta.json();
  const horas = datos.properties.timeseries.slice(0, 6);
  const vence = Date.parse(respuesta.headers.get("expires")) || Date.now() + 30 * 60000;
  try { localStorage.setItem("clima", JSON.stringify({ vence, horas })); } catch (e) {}
  return horas;
}

pedirClima().then(horas => {
  // La hora más reciente que ya empezó
  const hora = horas.filter(h => Date.parse(h.time) <= Date.now()).pop() || horas[0];
  const [texto, dibujo] = leerClima(hora.data.next_1_hours.summary.symbol_code);
  document.getElementById("clima-grados").textContent = Math.round(hora.data.instant.details.air_temperature) + "°";
  document.getElementById("clima-texto").textContent = texto;
  document.getElementById("clima-icono").innerHTML = dibujo;
  document.getElementById("clima").hidden = false;
  document.getElementById("clima-credito").hidden = false;
}).catch(() => {}); // Si falla, la página sigue igual, sin el clima
