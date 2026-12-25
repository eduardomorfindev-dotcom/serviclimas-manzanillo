// FORMULARIO PARA PEDIR SERVICIO
// Nombre y domicilio son obligatorios. Lo demás es opcional.
// Al enviar, abre WhatsApp con un mensaje ordenado.

const WHATSAPP = "523141193521";

const formulario = document.getElementById("formulario");
const tipoTexto = document.getElementById("tipo-texto");
const opcionesServicio = document.getElementById("servicios-opciones");
const elige = document.querySelector(".elige");
let tipo = "";

// Qué servicios se muestran según el tipo y el equipo
function serviciosPara(tipo, equipo) {
  if (tipo === "casa" && equipo === "Refrigeración") return ["Reparación"];
  if (tipo === "casa") return ["Instalación", "Mantenimiento", "No enfría / falla"];
  return ["Instalación", "Mantenimiento", "Reparación"];
}

function pintarServicios() {
  const equipo = formulario.querySelector('input[name="equipo"]:checked');
  const lista = serviciosPara(tipo, equipo ? equipo.value : "");
  opcionesServicio.innerHTML = lista.map(s =>
    `<label><input type="radio" name="servicio" value="${s}"><span>${s}</span></label>`
  ).join("");
}

// Paso 1: elegir casa o empresa
function elegirTipo(nuevo) {
  tipo = nuevo;
  formulario.classList.toggle("es-empresa", tipo === "empresa");
  tipoTexto.textContent = tipo === "empresa" ? "Servicio para empresa" : "Servicio para casa";
  document.getElementById("cambiar").textContent = tipo === "empresa" ? "← Cambiar a casa" : "← Cambiar a empresa";
  elige.hidden = true;
  formulario.hidden = false;
  pintarServicios();
  document.getElementById("nombre").focus();
}

document.querySelectorAll(".opcion").forEach(boton =>
  boton.addEventListener("click", () => elegirTipo(boton.dataset.tipo))
);

// Botón "Pedir cotización" de empresas: ya llega con empresa elegida
document.querySelectorAll('a[href="#pedir"][data-tipo]').forEach(enlace =>
  enlace.addEventListener("click", () => elegirTipo(enlace.dataset.tipo))
);

document.getElementById("cambiar").addEventListener("click", () => {
  formulario.hidden = true;
  elige.hidden = false;
});

formulario.addEventListener("change", e => {
  if (e.target.name === "equipo") pintarServicios();
});

// Quitar el error en cuanto la persona escribe
["nombre", "domicilio"].forEach(id =>
  document.getElementById(id).addEventListener("input", () => mostrarError(id, ""))
);

function mostrarError(id, texto) {
  document.getElementById("error-" + id).textContent = texto;
  document.getElementById(id).classList.toggle("con-error", texto !== "");
}

// Paso 2: revisar y enviar
formulario.addEventListener("submit", e => {
  e.preventDefault();
  const valor = id => document.getElementById(id).value.trim();
  const elegido = nombre => {
    const marcado = formulario.querySelector(`input[name="${nombre}"]:checked`);
    return marcado ? marcado.value : "";
  };

  let falta = false;
  if (valor("nombre").length < 3) { mostrarError("nombre", "Escribe tu nombre para continuar."); falta = true; }
  if (valor("domicilio").length < 8) { mostrarError("domicilio", "Escribe tu domicilio completo para continuar."); falta = true; }
  if (falta) {
    formulario.querySelector(".con-error").focus();
    return;
  }

  const lineas = ["Hola, quiero un servicio.", "Para: " + (tipo === "empresa" ? "Empresa" : "Casa")];
  if (tipo === "empresa" && valor("empresa")) lineas.push("Empresa: " + valor("empresa"));
  lineas.push("Nombre: " + valor("nombre"));
  if (tipo === "empresa" && valor("puesto")) lineas.push("Puesto: " + valor("puesto"));
  lineas.push("Domicilio: " + valor("domicilio"));
  if (elegido("equipo")) lineas.push("Equipo: " + elegido("equipo"));
  if (elegido("servicio")) lineas.push("Servicio: " + elegido("servicio"));
  lineas.push("Te mando mi ubicación en un momento.");

  // Abre WhatsApp en la misma pestaña (funciona también dentro de Facebook e Instagram)
  window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lineas.join("\n"));
});
