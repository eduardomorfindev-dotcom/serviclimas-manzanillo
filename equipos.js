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

// ¿NO SABES CUÁL NECESITAS?
const necesita = document.getElementById("necesita");
const errorNecesita = document.getElementById("error-necesita");
necesita.addEventListener("input", () => {
  errorNecesita.textContent = "";
  necesita.classList.remove("con-error");
});
document.getElementById("form-pregunta").addEventListener("submit", e => {
  e.preventDefault();
  const n = necesita.value.trim();
  if (n.length < 3) {
    errorNecesita.textContent = "Escribe qué necesitas.";
    necesita.classList.add("con-error");
    necesita.focus();
    return;
  }
  const t = document.getElementById("tamano").value.trim();
  mandar([
    "Hola, quiero que me recomienden un equipo.",
    "Necesito: " + n,
    ...(t ? ["Tamaño del lugar: " + t] : []),
  ]);
});
