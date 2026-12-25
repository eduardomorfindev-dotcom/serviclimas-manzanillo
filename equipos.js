// VENTA DE EQUIPOS

const MARCAS = ["Mabe", "Daikin", "Mirage"];
const TIPOS = ["Inverter", "Convencional"];
const CAPACIDADES = [1, 1.5, 2, 3, 5, 10]; // todas las que manejas, en toneladas

// MINISPLIT: un cuadro por capacidad (el voltaje se puede quitar)
const MINISPLIT = [
  { toneladas: 1, voltaje: "110 V" },
  { toneladas: 1.5 },
  { toneladas: 2 },
];

// OTROS EQUIPOS: para agregar uno, copia un renglón y cambia el nombre y la explicación
const OTROS = [
  { nombre: "Equipo paquete", explicacion: "Todo en una sola unidad. Va en la azotea y enfría por ductos." },
  { nombre: "Equipo dividido", explicacion: "Una unidad adentro y otra afuera. Enfría por ductos." },
  { nombre: "Manejadora de aire", explicacion: "La unidad de adentro, que mueve el aire por los ductos." },
  { nombre: "Condensadora", explicacion: "La unidad de afuera. La puedes pedir sola." },
  { nombre: "Cassette", explicacion: "Va empotrado en el plafón y reparte el aire desde el techo." },
  { nombre: "Piso techo", explicacion: "Se instala en el techo o en la parte baja de la pared." },
];

const enToneladas = t => t + (t === 1 ? " tonelada" : " toneladas");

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

// Abre el formulario (formulario.js). El cliente ve lo que escogió y pone sus datos.
function mandar(resumen, lineas) {
  abrirFormulario("EQUIPO", lineas, resumen);
}

// Crea el botón "Me interesa"
function crearBoton(descripcion, alPresionar) {
  const boton = crear("button", "pedir", "Me interesa");
  boton.type = "button";
  boton.setAttribute("aria-label", "Me interesa: " + descripcion);
  boton.addEventListener("click", alPresionar);
  return boton;
}
const marcaElegida = lista => "Marca: " + (lista.selectedIndex ? lista.value : "cualquiera");

// Dibuja un minisplit
function dibujarMinisplit(equipo) {
  const caja = crear("article", "equipo");
  const nombre = crear("h3");
  nombre.append(crear("strong", "", String(equipo.toneladas)), enToneladas(equipo.toneladas).replace(equipo.toneladas, ""));
  const [etiquetaTipo, tipo] = crearLista("Tipo", "No sé cuál", TIPOS);
  const [etiquetaMarca, marca] = crearLista("Marca", "Cualquiera", MARCAS);
  const boton = crearBoton("minisplit de " + enToneladas(equipo.toneladas), () => mandar(
    ["Minisplit de " + enToneladas(equipo.toneladas), equipo.voltaje, tipo.selectedIndex && tipo.value, marca.selectedIndex && marca.value].filter(Boolean).join(", "), [
    "Hola, me interesa un minisplit.",
    "Capacidad: " + enToneladas(equipo.toneladas),
    ...(equipo.voltaje ? ["Voltaje: " + equipo.voltaje] : []),
    "Tipo: " + (tipo.selectedIndex ? tipo.value : "no sé cuál me conviene"),
    marcaElegida(marca),
    "¿Lo tienen y cuánto cuesta?",
  ]));
  caja.append(nombre, crear("p", "voltaje", equipo.voltaje || ""), etiquetaTipo, etiquetaMarca, boton);
  return caja;
}

// Dibuja otro equipo: paquete, dividido, manejadora...
function dibujarOtro(equipo) {
  const caja = crear("article", "equipo otro-equipo");
  const [etiquetaCapacidad, capacidad] = crearLista("Capacidad", "No sé cuál", CAPACIDADES.map(enToneladas));
  const [etiquetaMarca, marca] = crearLista("Marca", "Cualquiera", MARCAS);
  const boton = crearBoton(equipo.nombre, () => mandar(
    [equipo.nombre, capacidad.selectedIndex && capacidad.value, marca.selectedIndex && marca.value].filter(Boolean).join(", "), [
    "Hola, me interesa este equipo: " + equipo.nombre,
    "Capacidad: " + (capacidad.selectedIndex ? capacidad.value : "no sé cuál necesito"),
    marcaElegida(marca),
    "¿Lo tienen y cuánto cuesta?",
  ]));
  caja.append(crear("h3", "", equipo.nombre), crear("p", "explicacion", equipo.explicacion), etiquetaCapacidad, etiquetaMarca, boton);
  return caja;
}

document.getElementById("chicos").append(...MINISPLIT.map(dibujarMinisplit));
document.getElementById("otros").append(...OTROS.map(dibujarOtro));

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
  const toneladas = CAPACIDADES.find(t => t * BTU_POR_TONELADA >= btu);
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

// Primera vez: calcula. Segunda vez: abre el formulario con el resultado.
$("form-calculadora").addEventListener("submit", e => {
  e.preventDefault();
  if (!calculo) {
    const datos = leerFormulario();
    if (datos) mostrar(datos);
    return;
  }
  mandar("Aire de " + (calculo.toneladas ? enToneladas(calculo.toneladas) : "más de 10 toneladas"), [
    "Hola, usé la calculadora de la página.",
    "Lugar: " + $("lugar").value,
    "Medidas: " + calculo.largo + " x " + calculo.ancho + " metros (" + calculo.m2 + " m²)",
    "Personas: " + calculo.personas + ", computadoras: " + calculo.computadoras,
    "Techo: " + (calculo.lamina ? "lámina" : "losa") + (calculo.sol ? ", le pega mucho el sol" : ""),
    "Me recomendó: " + (calculo.toneladas ? enToneladas(calculo.toneladas) : "más de 10 toneladas"),
    "¿Lo tienen y cuánto cuesta?",
  ]);
});
