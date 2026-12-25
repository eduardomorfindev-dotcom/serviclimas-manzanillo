// VENTA DE EQUIPOS
// Para agregar una capacidad: copia un renglón y cambia el número.
//   voltaje: se puede quitar si no lo quieres mostrar

const WHATSAPP = "523141193521";
const MARCAS = ["Mabe", "Daikin", "Mirage"];
const TIPOS = ["Inverter", "Convencional"];

const EQUIPOS = {
  chicos: [
    { toneladas: "1", voltaje: "110 V" },
    { toneladas: "1.5" },
    { toneladas: "2" },
  ],
  grandes: [
    { toneladas: "3" },
    { toneladas: "5" },
    { toneladas: "10" },
  ],
};

// Crea un elemento con su clase y su texto
function crear(tipo, clase, texto) {
  const e = document.createElement(tipo);
  if (clase) e.className = clase;
  if (texto) e.textContent = texto;
  return e;
}

// Crea una lista para escoger, con su título
function crearLista(titulo, primera, opciones) {
  const etiqueta = crear("label", "", titulo);
  const lista = crear("select");
  [primera, ...opciones].forEach(o => lista.append(new Option(o)));
  etiqueta.append(lista);
  return [etiqueta, lista];
}

// Abre WhatsApp con el mensaje ya escrito
function mandar(lineas) {
  const mensaje = ["*PÁGINA WEB - EQUIPO*", ...lineas].join("\n");
  window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
}

// Dibuja una capacidad
function dibujarEquipo(equipo) {
  const unidad = equipo.toneladas === "1" ? "tonelada" : "toneladas";
  const caja = crear("article", "equipo");
  const nombre = crear("h3");
  nombre.append(crear("strong", "", equipo.toneladas), " " + unidad);
  const [etiquetaTipo, tipo] = crearLista("Tipo", "No sé cuál", TIPOS);
  const [etiquetaMarca, marca] = crearLista("Marca", "Cualquiera", MARCAS);
  const boton = crear("button", "pedir", "Me interesa");
  boton.type = "button";
  boton.setAttribute("aria-label", "Me interesa el de " + equipo.toneladas + " " + unidad);
  boton.addEventListener("click", () => mandar([
    "Hola, me interesa un aire acondicionado.",
    "Capacidad: " + equipo.toneladas + " " + unidad,
    ...(equipo.voltaje ? ["Voltaje: " + equipo.voltaje] : []),
    "Tipo: " + (tipo.selectedIndex ? tipo.value : "no sé cuál me conviene"),
    "Marca: " + marca.value.replace("Cualquiera", "cualquiera"),
    "¿Lo tienen y cuánto cuesta?",
  ]));
  caja.append(nombre, crear("p", "voltaje", equipo.voltaje || ""), etiquetaTipo, etiquetaMarca, boton);
  return caja;
}

for (const grupo in EQUIPOS) {
  document.getElementById(grupo).append(...EQUIPOS[grupo].map(dibujarEquipo));
}

// CALCULADORA DE TONELADAS (para espacios totalmente cerrados)
// Tabla de Profeco para la zona 1, donde está Colima: [hasta tantos m2, BTU]
const TABLA = [[4, 6000], [8, 8000], [12, 10000], [16, 12000], [20, 14000], [25, 18000], [30, 24000]];
const BTU_POR_TONELADA = 12000;
// La tabla llega a 30 m2. De ahí en adelante se usa lo mismo por metro que su último renglón.
const BTU_POR_METRO = 24000 / 30;

// Lo que se agrega según el lugar. Si quieres ajustar la calculadora, cambia estos números.
const EXTRA_SOL = 0.10;           // Energy Star: 10 % más si le pega mucho el sol
const EXTRA_LAMINA = 0.30;        // POR CONFIRMAR: estimado, sin tabla oficial. Ajústalo con tu experiencia
const PERSONAS_INCLUIDAS = 2;     // Energy Star: las primeras 2 personas ya van en la tabla
const BTU_POR_PERSONA = 600;      // Energy Star: por cada persona de más
const BTU_COCINA = 4000;          // Energy Star: si es cocina
const BTU_POR_COMPUTADORA = 640;  // Computadora con pantalla: 187 W x 3.412

const $ = id => document.getElementById(id);
const medidas = [$("largo"), $("ancho")];
const cantidades = [$("personas"), $("computadoras")];
let calculo = null;

// Convierte lo que escribió el cliente en número (acepta 3.5 y 3,5)
function leerMetros(campo) {
  const n = Number(campo.value.trim().replace(",", ".").replace(/\s*(m|mts|metros)\.?$/i, ""));
  return n >= 1 && n <= 100 ? n : null;
}

// Personas y computadoras: número entero de 0 a 500 (vacío cuenta como 0)
function leerCantidad(campo) {
  const texto = campo.value.trim();
  return /^\d{0,3}$/.test(texto) && Number(texto) <= 500 ? Number(texto) : null;
}

const enToneladas = t => t + (t === 1 ? " tonelada" : " toneladas");

// Suma todo el calor del lugar y escoge la capacidad que alcanza
function calcular({ largo, ancho, personas = 2, computadoras = 0, sol = false, lamina = false, cocina = false }) {
  const m2 = Math.round(largo * ancho * 10) / 10;
  const renglon = TABLA.find(([hasta]) => m2 <= hasta);
  const base = renglon ? renglon[1] : m2 * BTU_POR_METRO;
  const partes = [["Por el tamaño", base]];
  if (sol) partes.push(["Por el sol", base * EXTRA_SOL]);
  if (lamina) partes.push(["Por el techo de lámina", base * EXTRA_LAMINA]);
  if (personas > PERSONAS_INCLUIDAS) partes.push(["Por las personas", (personas - PERSONAS_INCLUIDAS) * BTU_POR_PERSONA]);
  if (computadoras) partes.push(["Por las computadoras", computadoras * BTU_POR_COMPUTADORA]);
  if (cocina) partes.push(["Por ser cocina", BTU_COCINA]);
  const btu = Math.round(partes.reduce((suma, [, n]) => suma + n, 0));
  const toneladas = [...EQUIPOS.chicos, ...EQUIPOS.grandes].map(e => Number(e.toneladas)).find(t => t * BTU_POR_TONELADA >= btu);
  return { m2, partes, btu, toneladas, lamina, grande: m2 > 30 };
}

// Lee el formulario. Si algo está mal, lo marca y regresa null.
function leerFormulario() {
  const [largo, ancho] = medidas.map(leerMetros);
  const [personas, computadoras] = cantidades.map(leerCantidad);
  const valores = [largo, ancho, personas, computadoras];
  const campos = [...medidas, ...cantidades];
  campos.forEach((c, i) => c.classList.toggle("con-error", valores[i] === null));
  $("error-medidas").textContent = largo === null || ancho === null
    ? "Escribe el largo y el ancho en metros, de 1 a 100."
    : valores.includes(null) ? "Escribe personas y computadoras solo con números." : "";
  if (valores.includes(null)) {
    campos[valores.indexOf(null)].focus();
    return null;
  }
  return { largo, ancho, personas, computadoras, sol: $("sol").checked, lamina: $("techo").value === "lamina", cocina: $("lugar").value === "Cocina" };
}

function mostrar(datos) {
  calculo = { ...datos, ...calcular(datos) };
  const numero = n => Math.round(n).toLocaleString("es-MX") + " BTU";
  $("metros").textContent = "Tu espacio mide " + calculo.m2 + " m² y ocupa " + numero(calculo.btu);
  $("respuesta").textContent = calculo.toneladas ? "Ocupas un aire de " + enToneladas(calculo.toneladas) : "Ocupas más de 10 toneladas";
  $("desglose").replaceChildren(...(calculo.partes.length > 1
    ? calculo.partes.map(([texto, n], i) => crear("li", "", texto + ": " + (i ? "+ " : "") + numero(n)))
    : []));
  $("nota").textContent = !calculo.toneladas
    ? "Necesitas un proyecto a tu medida. Escríbenos y lo revisamos."
    : calculo.lamina || calculo.grande
      ? "Es aproximado. Con techo de lámina o espacios grandes conviene revisarlo en persona."
      : "Es una guía. Lo confirmamos contigo antes de que compres.";
  $("resultado").hidden = false;
  $("calcular").textContent = "Preguntar por WhatsApp";
}

// Si cambia algo que se escribe, se borra el resultado anterior
[...medidas, ...cantidades].forEach(c => c.addEventListener("input", () => {
  calculo = null;
  $("resultado").hidden = true;
  $("calcular").textContent = "Calcular";
  $("error-medidas").textContent = "";
  c.classList.remove("con-error");
}));
// Si cambia el lugar, el techo o el sol, se vuelve a calcular
["lugar", "techo", "sol"].forEach(id => $(id).addEventListener("change", () => {
  if (calculo) mostrar(leerFormulario());
}));

// Primera vez: calcula. Segunda vez: manda el resultado por WhatsApp.
$("form-calculadora").addEventListener("submit", e => {
  e.preventDefault();
  if (!calculo) {
    const datos = leerFormulario();
    if (datos) mostrar(datos);
    return;
  }
  mandar([
    "Hola, usé la calculadora de la página.",
    "Lugar: " + $("lugar").value,
    "Medidas: " + calculo.largo + " x " + calculo.ancho + " metros (" + calculo.m2 + " m²)",
    "Personas: " + calculo.personas + ", computadoras: " + calculo.computadoras,
    "Techo: " + (calculo.lamina ? "lámina" : "losa") + (calculo.sol ? ", le pega mucho el sol" : ""),
    "Me recomendó: " + (calculo.toneladas ? enToneladas(calculo.toneladas) : "más de 10 toneladas"),
    "¿Lo tienen y cuánto cuesta?",
  ]);
});
