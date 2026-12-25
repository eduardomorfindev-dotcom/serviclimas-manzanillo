// FORMULARIO (lo usan las 3 páginas)
// Todos los botones de WhatsApp abren primero esta ventana. El cliente pone su nombre
// y domicilio (obligatorios) y, si están bien, se abre WhatsApp con el mensaje escrito.

const WHATSAPP = "523141193521";

document.body.insertAdjacentHTML("beforeend", `
  <div class="ventana" id="ventana" role="dialog" aria-modal="true" aria-labelledby="titulo-formulario" hidden>
    <form class="caja" id="form-servicio" novalidate>
      <button type="button" class="cerrar" id="cerrar" aria-label="Cerrar">✕</button>
      <h2 id="titulo-formulario"></h2>
      <p class="sub">Escribe tus datos y te atendemos por WhatsApp.</p>
      <p class="pedido" id="pedido"></p>

      <label for="nombre">Tu nombre</label>
      <input id="nombre" type="text" autocomplete="name" aria-describedby="error-nombre">
      <p class="error" id="error-nombre" aria-live="polite"></p>

      <label for="domicilio">Domicilio (calle, número y colonia)</label>
      <input id="domicilio" type="text" autocomplete="street-address" placeholder="Ej. Av. Audiencia 123, Valle de las Garzas" aria-describedby="error-domicilio">
      <p class="error" id="error-domicilio" aria-live="polite"></p>

      <!-- UBICACIÓN (opcional, el cliente da permiso) -->
      <button type="button" class="ubicacion" id="usar-ubicacion">Agregar mi ubicación (opcional)</button>
      <p class="nota" id="nota-ubicacion" aria-live="polite"></p>

      <!-- CITA (opcional) -->
      <div class="cita">
        <div>
          <label for="dia">¿Qué día? (opcional)</label>
          <input id="dia" type="date" aria-describedby="error-dia">
        </div>
        <div>
          <label for="horario">¿A qué hora?</label>
          <select id="horario">
            <option value="">A cualquier hora</option>
            <option>Por la mañana</option>
            <option>Al mediodía</option>
            <option>Por la tarde</option>
          </select>
        </div>
      </div>
      <p class="error" id="error-dia" aria-live="polite"></p>
      <p class="nota">Te confirmamos el día y la hora por WhatsApp.</p>

      <label class="urgente" for="urgente">
        <input id="urgente" type="checkbox">
        Es urgente
      </label>

      <!-- AVISO DE PRIVACIDAD CORTO -->
      <p class="privacidad"><strong>Aviso de privacidad:</strong> ServiClimas Manzanillo usa tu nombre, domicilio y ubicación solo para atender tu pedido o servicio y contactarte. Puedes limitar su uso por WhatsApp al 314 119 3521. <a href="aviso.html" target="_blank">Ver aviso completo</a></p>

      <button type="submit" class="enviar">Enviar por WhatsApp</button>
      <p class="aviso">Se abrirá WhatsApp con tu mensaje listo. Solo presiona enviar ➤</p>
    </form>
  </div>
`);

const ventana = document.getElementById("ventana");
const formulario = document.getElementById("form-servicio");
const nombre = document.getElementById("nombre");
const domicilio = document.getElementById("domicilio");
const urgente = document.getElementById("urgente");

const TITULOS = {
  "SERVICIO": "Pedir servicio",
  "EQUIPO": "Pedir equipo",
  "REFACCIÓN": "Pedir refacción",
  "EMPRESA": "Pedir cotización",
};
let pedidoActual = null;
let botonQueAbrio = null;

// Abre el formulario.
//   tipo:    SERVICIO, EQUIPO, REFACCIÓN o EMPRESA
//   lineas:  lo que dirá el mensaje de WhatsApp
//   resumen: lo que escogió el cliente, para que lo vea en el formulario (se puede quitar)
function abrirFormulario(tipo, lineas, resumen) {
  pedidoActual = { tipo, lineas };
  botonQueAbrio = document.activeElement;
  document.getElementById("titulo-formulario").textContent = TITULOS[tipo];
  document.getElementById("pedido").textContent = resumen || "";
  ventana.hidden = false;
  ventana.scrollTop = 0;
  nombre.focus();
}
function cerrarFormulario() {
  if (ventana.hidden) return;
  ventana.hidden = true;
  if (botonQueAbrio) botonQueAbrio.focus();
}

// Botones que abren el formulario: llevan data-tipo y data-mensaje en el HTML
document.querySelectorAll("[data-tipo]").forEach(boton => {
  boton.addEventListener("click", () => abrirFormulario(boton.dataset.tipo, [boton.dataset.mensaje]));
});
document.getElementById("cerrar").addEventListener("click", cerrarFormulario);
ventana.addEventListener("click", e => { if (e.target === ventana) cerrarFormulario(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") cerrarFormulario(); });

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

  const { tipo } = pedidoActual;
  const lineas = [
    // Etiqueta para saber que el mensaje viene de la página
    "*PÁGINA WEB - " + (urgente.checked ? "URGENTE - " : "") + tipo + "*",
    ...pedidoActual.lineas,
    "Nombre: " + n,
    "Domicilio: " + d
  ];
  if (ubicacion) lineas.push("Ubicación: " + ubicacion);
  else if (tipo === "SERVICIO") lineas.push("Te mando mi ubicación en un momento.");
  // Si escogió día u hora, se agrega al mensaje
  if (dia.value || horario.value) {
    const fecha = dia.value
      ? new Date(dia.value + "T12:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })
      : "";
    lineas.push((tipo === "SERVICIO" ? "Me gustaría la visita: " : "Día y hora que prefiero: ") + [fecha, (horario.value || "A cualquier hora").toLowerCase()].filter(Boolean).join(", "));
  }
  const mensaje = lineas.join("\n");

  // Abre WhatsApp en la misma pestaña (funciona también dentro de Facebook e Instagram)
  window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
});
