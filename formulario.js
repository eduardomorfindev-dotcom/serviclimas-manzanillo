// FORMULARIO (lo usan las 3 páginas)
// Todos los botones de WhatsApp abren primero esta ventana. El cliente pone su nombre
// celular y domicilio (obligatorios). Si están bien, el pedido se guarda en tu hoja de Google
// y se abre WhatsApp con el mensaje escrito.

const WHATSAPP = "523141193521";
const URL_GUARDAR = "https://script.google.com/macros/s/AKfycbwkb1MpAia48oc_KKQ0u26g9zreBeKaxSSyh8jxtG-ZXNFgbVHwp5fMrpBlvRqcz-uZ/exec";

// Guarda un pedido o una reseña en tu hoja de Google. Si es igual al anterior, no lo repite.
// keepalive: termina de mandarse aunque se abra WhatsApp.
let ultimoGuardado = "";
function guardar(datos) {
  const texto = JSON.stringify(datos);
  if (texto === ultimoGuardado) return;
  ultimoGuardado = texto;
  fetch(URL_GUARDAR, { method: "POST", mode: "no-cors", credentials: "omit", keepalive: true, body: texto })
    .catch(() => { ultimoGuardado = ""; });
}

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

      <label for="celular">Tu celular (10 números)</label>
      <input id="celular" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" aria-describedby="error-celular">
      <p class="error" id="error-celular" aria-live="polite"></p>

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
      <p class="nota">Lunes a viernes de 9 a 6, sábado de 9 a 2. Domingo solo emergencias. Te confirmamos por WhatsApp.</p>

      <label class="urgente" for="urgente">
        <input id="urgente" type="checkbox">
        Es urgente
      </label>

      <!-- AVISO DE PRIVACIDAD CORTO -->
      <p class="privacidad"><strong>Aviso de privacidad:</strong> Servi Climas Manzanillo usa tu nombre, celular, domicilio y ubicación solo para atender tu pedido o servicio y contactarte. Tu pedido se guarda al presionar Enviar. Puedes limitar su uso por WhatsApp al 314 119 3521. <a href="aviso.html" target="_blank">Ver aviso completo</a></p>

      <button type="submit" class="enviar">Enviar por WhatsApp</button>
      <p class="aviso">Se abrirá WhatsApp con tu mensaje listo. Solo presiona enviar ➤</p>
    </form>
  </div>
`);

const ventana = document.getElementById("ventana");
const formulario = document.getElementById("form-servicio");
const nombre = document.getElementById("nombre");
const celular = document.getElementById("celular");
const domicilio = document.getElementById("domicilio");
const urgente = document.getElementById("urgente");

const TITULOS = {
  "SERVICIO": "Pedir servicio",
  "EQUIPO": "Pedir equipo",
  "REFACCIÓN": "Pedir refacción",
  "EMPRESA": "Pedir cotización",
  "GARANTÍA": "Garantía",
};
let pedidoActual = null;
let botonQueAbrio = null;

// Abre el formulario.
//   tipo:    SERVICIO, EQUIPO, REFACCIÓN, EMPRESA o GARANTÍA
//   lineas:  lo que dirá el mensaje de WhatsApp
//   resumen: lo que escogió el cliente, para que lo vea en el formulario (se puede quitar)
function abrirFormulario(tipo, lineas, resumen) {
  // Si es un pedido distinto, se borra lo urgente y la cita del anterior
  if (pedidoActual && pedidoActual.lineas.join() !== lineas.join()) {
    urgente.checked = false;
    dia.value = "";
    horario.value = "";
    mostrarError(dia, "");
  }
  pedidoActual = { tipo, lineas };
  contar("Abrió: " + tipo[0] + tipo.slice(1).toLowerCase()); // está en visitas.js
  botonQueAbrio = document.activeElement;
  document.getElementById("titulo-formulario").textContent = TITULOS[tipo];
  document.getElementById("pedido").textContent = resumen || "";
  fijarFondo(true);
  ventana.hidden = false;
  ventana.scrollTop = 0;
  // Se agrega un paso al historial, para que "atrás" cierre el formulario y no la página
  history.pushState({ formulario: true }, "");
  nombre.focus();
}

// Mientras el formulario está abierto, lo de atrás no se mueve ni se puede tocar
function fijarFondo(fijo) {
  document.body.style.paddingRight = fijo ? window.innerWidth - document.documentElement.clientWidth + "px" : "";
  document.body.style.overflow = fijo ? "hidden" : "";
  [...document.body.children].forEach(e => { if (e !== ventana) e.inert = fijo; });
}
function ocultarFormulario() {
  if (ventana.hidden) return;
  ventana.hidden = true;
  fijarFondo(false);
  if (botonQueAbrio) botonQueAbrio.focus({ preventScroll: true });
}
function cerrarFormulario() {
  if (ventana.hidden) return;
  ocultarFormulario();
  if (history.state && history.state.formulario) history.back();
}
window.addEventListener("popstate", ocultarFormulario);
// Si recargan la página con el formulario abierto, se quita esa marca
if (history.state && history.state.formulario) history.replaceState(null, "");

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
// Recuerda nombre, celular y domicilio al cambiar de página. Se borran al cerrar la pestaña.
[nombre, celular, domicilio].forEach(campo => {
  try { campo.value = sessionStorage.getItem(campo.id) || ""; } catch (e) {}
  campo.addEventListener("input", () => {
    mostrarError(campo, "");
    try { sessionStorage.setItem(campo.id, campo.value); } catch (e) {}
  });
});

// CITA: solo de hoy en adelante
const dia = document.getElementById("dia");
const horario = document.getElementById("horario");
function fechaDeHoy() {
  const f = new Date();
  return f.getFullYear() + "-" + String(f.getMonth() + 1).padStart(2, "0") + "-" + String(f.getDate()).padStart(2, "0");
}
dia.min = fechaDeHoy();
[dia, horario, urgente].forEach(campo => campo.addEventListener("input", () => mostrarError(dia, "")));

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
  // Celular: solo los números, y sin el 52 o 521 de México
  const tel = celular.value.replace(/\D/g, "").replace(/^(521|52)(?=\d{10}$)/, "");
  let falta = false;

  // Nombre: al menos 2 letras (no solo números o puntos)
  if ((n.match(/\p{L}/gu) || []).length < 2) {
    mostrarError(nombre, "Escribe tu nombre para continuar.");
    falta = true;
  }
  if (tel.length !== 10) {
    mostrarError(celular, "Escribe tu celular de 10 números.");
    falta = true;
  }
  // Domicilio: al menos 2 palabras. El número no es obligatorio, porque hay "s/n", hoteles y referencias
  if (d.length < 8 || d.split(/\s+/).length < 2 || (d.match(/\p{L}/gu) || []).length < 4) {
    mostrarError(domicilio, "Escribe tu calle, número y colonia, o una referencia.");
    falta = true;
  }
  // Día: si lo escoge, que no sea uno que ya pasó
  if (dia.value && dia.value < fechaDeHoy()) {
    mostrarError(dia, "Escoge un día de hoy en adelante.");
    falta = true;
  }
  // Horario: domingo y sábado en la tarde, solo si es urgente
  else if (dia.value && !urgente.checked) {
    const numero = new Date(dia.value + "T12:00").getDay(); // 0 es domingo, 6 es sábado
    const cerrado = numero === 0 ? "El domingo solo atendemos emergencias. Escoge otro día o marca “Es urgente”."
      : numero === 6 && horario.value === "Por la tarde" ? "El sábado atendemos de 9 a 2. Escoge otra hora o marca “Es urgente”." : "";
    if (cerrado) {
      mostrarError(dia, cerrado);
      falta = true;
    }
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
    "Celular: " + tel,
    "Domicilio: " + d
  ];
  if (ubicacion) lineas.push("Ubicación: " + ubicacion);
  else if (tipo === "SERVICIO") lineas.push("Te mando mi ubicación en un momento.");
  // Si escogió día u hora, se agrega al mensaje
  let cita = "";
  if (dia.value || horario.value) {
    const fecha = dia.value
      ? new Date(dia.value + "T12:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })
      : "";
    cita = [fecha, (horario.value || "A cualquier hora").toLowerCase()].filter(Boolean).join(", ");
    lineas.push((tipo === "SERVICIO" ? "Me gustaría la visita: " : "Día y hora que prefiero: ") + cita);
  }
  contar("Envió pedido");
  guardar({
    tipo: "pedido", clase: tipo, urgente: urgente.checked, nombre: n, celular: tel, domicilio: d,
    ubicacion, detalle: pedidoActual.lineas.join("\n"), cita
  });
  const mensaje = lineas.join("\n");

  // Abre WhatsApp en la misma pestaña (funciona también dentro de Facebook e Instagram)
  window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
});
