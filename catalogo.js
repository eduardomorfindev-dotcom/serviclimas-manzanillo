// CATÁLOGO DE REFACCIONES
// Para agregar una pieza: copia un renglón y cambia el nombre.
//   medidas: las opciones que puede escoger el cliente (se puede quitar)
//   foto:    el nombre del archivo que está en imagenes/piezas (se puede quitar)

const WHATSAPP = "523141193521";

const CATALOGO = [
  { grupo: "Arranque del compresor", piezas: [
    { nombre: "Relay PTC", medidas: ["1 terminal", "2 terminales", "3 terminales", "4 terminales"] },
    { nombre: "Protector térmico (Klixon)", medidas: ["1/8 HP", "1/6 HP", "1/5 HP", "1/4 HP"] },
    { nombre: "Capacitor de marcha", medidas: ["12 uF", "15 uF"] },
    { nombre: "Kit de arranque 3 en 1", medidas: ["RCO410", "RCO810"] },
  ]},
  { grupo: "Compresores", piezas: [
    { nombre: "Compresor hermético", medidas: ["1/8 HP", "1/6 HP", "1/5 HP", "1/4 HP"], foto: "compresor-hermetico.jpg" },
    { nombre: "Compresor Inverter" },
  ]},
  { grupo: "Tarjetas", piezas: [
    { nombre: "Tarjeta principal Mabe" },
    { nombre: "Tarjeta inversora (Inverter)" },
    { nombre: "Tarjeta display / interfaz de usuario" },
  ]},
  { grupo: "Temperatura y deshielo", piezas: [
    { nombre: "Termostato mecánico de bulbo", foto: "termostato-bulbo.jpg" },
    { nombre: "Termostato para refrigerador 2 puertas" },
    { nombre: "Timer de deshielo", medidas: ["6 horas", "8 horas", "12 horas"], foto: "timer-deshielo.jpg" },
    { nombre: "Bimetálico de deshielo", medidas: ["L50", "L60"] },
    { nombre: "Fusible térmico", medidas: ["72 °C", "77 °C"] },
    { nombre: "Resistencia de deshielo de tubo de cristal" },
    { nombre: "Resistencia de deshielo de aluminio" },
    { nombre: "Sensor de temperatura (termistor NTC)", medidas: ["2k", "5k", "10k"], foto: "sensor-ntc.jpg" },
    { nombre: "Sensor de deshielo" },
  ]},
  { grupo: "Ventilación", piezas: [
    { nombre: "Motor ventilador de evaporador", medidas: ["110V", "12V DC"] },
    { nombre: "Motor ventilador de condensador" },
    { nombre: "Aspa de ventilador de evaporador" },
    { nombre: "Damper mecánico (compuerta termostática)" },
    { nombre: "Damper motorizado (electrónico)" },
  ]},
  { grupo: "Puerta y luz", piezas: [
    { nombre: "Switch de puerta (pulsador)" },
    { nombre: "Foco de refrigerador", medidas: ["E14", "E17", "Tira LED"] },
    { nombre: "Socket / portalámparas" },
    { nombre: "Empaque magnético de puerta (burlete)" },
    { nombre: "Bisagra de puerta", medidas: ["Superior", "Central", "Inferior"] },
  ]},
  { grupo: "Cobre, agua y hielo", piezas: [
    { nombre: "Filtro deshidratador de cobre", medidas: ["10 g", "15 g"] },
    { nombre: "Tubo capilar de cobre", medidas: ['0.031"', '0.036"'] },
    { nombre: "Válvula de servicio (pivote Schrader)" },
    { nombre: "Charola de evaporación de agua" },
    { nombre: "Manguera o ducto de drenaje" },
    { nombre: "Válvula solenoide de agua (despachador / fábrica de hielo)" },
    { nombre: "Fábrica de hielo (Ice Maker)", foto: "fabrica-de-hielo.jpg" },
  ]},
];

const catalogo = document.getElementById("catalogo");
const buscar = document.getElementById("buscar");
const pieza = document.getElementById("pieza");
const aparato = document.getElementById("aparato");

// Crea un elemento con su clase y su texto
function crear(tipo, clase, texto) {
  const e = document.createElement(tipo);
  if (clase) e.className = clase;
  if (texto) e.textContent = texto;
  return e;
}

// Abre WhatsApp con el mensaje ya escrito
function mandar(lineas) {
  const mensaje = ["*PÁGINA WEB - REFACCIÓN*", ...lineas].join("\n");
  window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
}

// Quita acentos y mayúsculas, para que "termico" encuentre "Térmico"
const simple = texto => texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Dibuja una pieza
function dibujarPieza(p) {
  const caja = crear("article", "pieza");
  if (p.foto) {
    const img = crear("img");
    img.src = "imagenes/piezas/" + p.foto;
    img.alt = p.nombre;
    img.loading = "lazy";
    caja.append(img);
  } else {
    caja.append(crear("div", "sin-foto", "Foto pronto"));
  }

  const datos = crear("div", "datos");
  datos.append(crear("h3", "", p.nombre));
  let medida;
  if (p.medidas) {
    medida = crear("select");
    medida.setAttribute("aria-label", "Medida de " + p.nombre);
    ["No sé cuál", ...p.medidas].forEach(m => medida.append(new Option(m)));
    datos.append(medida);
  }
  const boton = crear("button", "pedir", "Pedir esta pieza");
  boton.type = "button";
  boton.addEventListener("click", () => mandar([
    "Hola, busco esta refacción: " + p.nombre,
    ...(medida ? ["Medida: " + (medida.selectedIndex ? medida.value : "no sé cuál es")] : []),
    "¿La tienen y cuánto cuesta?",
  ]));
  datos.append(boton);
  caja.append(datos);
  return caja;
}

// Dibuja todo, o solo lo que buscó el cliente
function dibujar() {
  const palabras = simple(buscar.value).split(/\s+/).filter(Boolean);
  catalogo.replaceChildren();
  CATALOGO.forEach(g => {
    const encontradas = g.piezas.filter(p => {
      const texto = simple([g.grupo, p.nombre, ...(p.medidas || [])].join(" "));
      return palabras.every(w => texto.includes(w));
    });
    if (!encontradas.length) return;
    const lista = crear("div", "piezas");
    lista.append(...encontradas.map(dibujarPieza));
    catalogo.append(crear("h2", "", g.grupo), lista);
  });

  // No hubo resultados: lo mandamos a preguntar
  if (!catalogo.children.length) {
    const aviso = crear("div", "vacio");
    const boton = crear("button", "pedir", "Preguntar si la tienen");
    boton.type = "button";
    boton.addEventListener("click", () => {
      pieza.value = buscar.value.trim();
      document.getElementById("preguntar").scrollIntoView();
      aparato.focus({ preventScroll: true });
    });
    aviso.append(crear("p", "", "No vimos “" + buscar.value.trim() + "” en el catálogo, pero tal vez la tenemos."), boton);
    catalogo.append(aviso);
  }
}
buscar.addEventListener("input", dibujar);
dibujar();

// ¿NO ENCUENTRAS TU PIEZA?
const errorPieza = document.getElementById("error-pieza");
pieza.addEventListener("input", () => {
  errorPieza.textContent = "";
  pieza.classList.remove("con-error");
});
document.getElementById("form-pregunta").addEventListener("submit", e => {
  e.preventDefault();
  const p = pieza.value.trim();
  if (p.length < 3) {
    errorPieza.textContent = "Escribe qué pieza buscas.";
    pieza.classList.add("con-error");
    pieza.focus();
    return;
  }
  const a = aparato.value.trim();
  mandar([
    "Hola, no encontré esta pieza en el catálogo: " + p,
    ...(a ? ["Refrigerador: " + a] : []),
    "¿La tienen y cuánto cuesta?",
  ]);
});
