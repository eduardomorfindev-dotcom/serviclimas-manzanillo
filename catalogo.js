// CATÁLOGO DE REFACCIONES
// Para agregar una pieza: copia un renglón y cambia el nombre.
//   medidas: las opciones que puede escoger el cliente (se puede quitar)
//   tambien: otras palabras con las que la buscan (el cliente no las ve; se puede quitar)
//   foto:    el nombre del archivo que está en imagenes/piezas (se puede quitar)

const CATALOGO = [
  { grupo: "Arranque del compresor", piezas: [
    { nombre: "Relay PTC", tambien: "relevador relé relevo arrancador", medidas: ["1 terminal", "2 terminales", "3 terminales", "4 terminales"] },
    { nombre: "Protector térmico (Klixon)", tambien: "relevador térmico clixon", medidas: ["1/8 HP", "1/6 HP", "1/5 HP", "1/4 HP"] },
    { nombre: "Capacitor de marcha", tambien: "condensador eléctrico arranque", medidas: ["12 uF", "15 uF"] },
    { nombre: "Kit de arranque 3 en 1", tambien: "relevador capacitor", medidas: ["RCO410", "RCO810"] },
  ]},
  { grupo: "Compresores", piezas: [
    { nombre: "Compresor hermético", tambien: "motor bomba", medidas: ["1/8 HP", "1/6 HP", "1/5 HP", "1/4 HP"], foto: "compresor-hermetico.jpg" },
    { nombre: "Compresor Inverter", tambien: "motor bomba" },
  ]},
  { grupo: "Tarjetas", piezas: [
    { nombre: "Tarjeta principal Mabe", tambien: "placa módulo electrónica" },
    { nombre: "Tarjeta inversora (Inverter)", tambien: "placa módulo electrónica" },
    { nombre: "Tarjeta display / interfaz de usuario", tambien: "placa pantalla botones" },
  ]},
  { grupo: "Temperatura y deshielo", piezas: [
    { nombre: "Termostato mecánico de bulbo", tambien: "control de temperatura perilla", foto: "termostato-bulbo.jpg" },
    { nombre: "Termostato para refrigerador 2 puertas", tambien: "control de temperatura perilla" },
    { nombre: "Timer de deshielo", tambien: "reloj temporizador", medidas: ["6 horas", "8 horas", "12 horas"], foto: "timer-deshielo.jpg" },
    { nombre: "Bimetálico de deshielo", tambien: "termo", medidas: ["L50", "L60"] },
    { nombre: "Fusible térmico", tambien: "termofusible", medidas: ["72 °C", "77 °C"] },
    { nombre: "Resistencia de deshielo de tubo de cristal" },
    { nombre: "Resistencia de deshielo de aluminio" },
    { nombre: "Sensor de temperatura (termistor NTC)", medidas: ["2k", "5k", "10k"], foto: "sensor-ntc.jpg" },
    { nombre: "Sensor de deshielo" },
  ]},
  { grupo: "Ventilación", piezas: [
    { nombre: "Motor ventilador de evaporador", tambien: "abanico", medidas: ["110V", "12V DC"] },
    { nombre: "Motor ventilador de condensador", tambien: "abanico" },
    { nombre: "Aspa de ventilador de evaporador", tambien: "hélice abanico" },
    { nombre: "Damper mecánico (compuerta termostática)" },
    { nombre: "Damper motorizado (electrónico)" },
  ]},
  { grupo: "Puerta y luz", piezas: [
    { nombre: "Switch de puerta (pulsador)", tambien: "interruptor botón apagador" },
    { nombre: "Foco de refrigerador", tambien: "bombilla lámpara luz", medidas: ["E14", "E17", "Tira LED"] },
    { nombre: "Socket / portalámparas", tambien: "foco" },
    { nombre: "Empaque magnético de puerta (burlete)", tambien: "goma hule liga sello" },
    { nombre: "Bisagra de puerta", medidas: ["Superior", "Central", "Inferior"] },
  ]},
  { grupo: "Cobre, agua y hielo", piezas: [
    { nombre: "Filtro deshidratador de cobre", tambien: "secador", medidas: ["10 g", "15 g"] },
    { nombre: "Tubo capilar de cobre", tambien: "tubería", medidas: ['0.031"', '0.036"'] },
    { nombre: "Válvula de servicio (pivote Schrader)", tambien: "gusanillo carga" },
    { nombre: "Charola de evaporación de agua", tambien: "bandeja" },
    { nombre: "Manguera o ducto de drenaje", tambien: "desagüe" },
    { nombre: "Válvula solenoide de agua (despachador / fábrica de hielo)", tambien: "electroválvula" },
    { nombre: "Fábrica de hielo (Ice Maker)", tambien: "hielera", foto: "fabrica-de-hielo.jpg" },
  ]},
];

const catalogo = document.getElementById("catalogo");
const grupos = document.getElementById("grupos");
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

// Abre el formulario (formulario.js). El cliente ve lo que escogió y pone sus datos.
function mandar(resumen, lineas) {
  abrirFormulario("REFACCIÓN", lineas, resumen);
}

// Quita acentos y mayúsculas, para que "termico" encuentre "Térmico"
const simple = texto => texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Dibuja una pieza
function dibujarPieza(p) {
  const caja = crear("article", p.foto ? "pieza con-foto" : "pieza");
  if (p.foto) {
    const img = crear("img");
    img.src = "imagenes/piezas/" + p.foto;
    img.alt = p.nombre;
    img.loading = "lazy";
    caja.append(img);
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
  boton.addEventListener("click", () => mandar(p.nombre + (medida && medida.selectedIndex ? ", " + medida.value : ""), [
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
  // "empaques" también encuentra "empaque"
  const palabras = simple(buscar.value).split(/\s+/).filter(Boolean).map(w => w.length > 4 ? w.replace(/e?s$/, "") : w);
  catalogo.replaceChildren();
  grupos.replaceChildren();
  CATALOGO.forEach(g => {
    const encontradas = g.piezas.filter(p => {
      const texto = simple([g.grupo, p.nombre, p.tambien || "", ...(p.medidas || [])].join(" "));
      return palabras.every(w => texto.includes(w));
    });
    if (!encontradas.length) return;
    const lista = crear("div", "piezas");
    lista.append(...encontradas.map(dibujarPieza));
    const titulo = crear("h2", "", g.grupo);
    catalogo.append(titulo, lista);

    // Botón para brincar a este grupo
    const brinco = crear("button", "", g.grupo);
    brinco.type = "button";
    brinco.addEventListener("click", () => titulo.scrollIntoView());
    grupos.append(brinco);
  });

  grupos.hidden = grupos.children.length < 2;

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
  mandar(p + (a ? ", para " + a : ""), [
    "Hola, no encontré esta pieza en el catálogo: " + p,
    ...(a ? ["Refrigerador: " + a] : []),
    "¿La tienen y cuánto cuesta?",
  ]);
});
