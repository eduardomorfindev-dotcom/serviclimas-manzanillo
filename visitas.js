// CONTADOR DE VISITAS
// Solo suma números: cuántos entran, de dónde llegan y qué botones tocan.
// No usa cookies y no guarda quién es. Lo ves en tu aplicación, en "Visitas".
// Para que no cuente tus propias visitas en este navegador, abre una vez: index.html?no-contar
// (contar y guardar los datos lo hace tu programa de Google; URL_GUARDAR está en formulario.js)

let noContar = navigator.webdriver || location.hostname === "localhost";
try {
  if (new URLSearchParams(location.search).has("no-contar")) localStorage.setItem("no-contar", "1");
  noContar = noContar || localStorage.getItem("no-contar") === "1";
} catch (e) {}

function contar(...eventos) {
  if (noContar) return;
  fetch(URL_GUARDAR, {
    method: "POST", mode: "no-cors", credentials: "omit", keepalive: true,
    body: JSON.stringify({ tipo: "visita", eventos })
  }).catch(() => {});
}

// ¿De dónde llegó?
function origen() {
  const enlace = location.search, antes = document.referrer.toLowerCase();
  if (/fbclid/.test(enlace) || /facebook\.|fb\.com/.test(antes)) return /instagram/.test(antes) ? "Instagram" : "Facebook";
  if (/igshid|igsh/.test(enlace) || /instagram\./.test(antes)) return "Instagram";
  if (/google\./.test(antes)) return "Google";
  return antes && !antes.includes(location.hostname) ? "Otra página" : "Enlace directo o WhatsApp";
}

const PAGINAS = { "equipos.html": "Equipos", "catalogo.html": "Refacciones", "experiencia.html": "Experiencia", "garantia.html": "Garantía" };
const eventosDeEntrada = [PAGINAS[location.pathname.split("/").pop()] || "Portada"];
try {
  // La visita se cuenta una vez, aunque vea varias páginas
  if (!sessionStorage.getItem("contada")) {
    sessionStorage.setItem("contada", "1");
    eventosDeEntrada.push("Visitas", origen(), matchMedia("(pointer: coarse)").matches ? "Celular" : "Computadora");
  }
} catch (e) {}
// Se manda cuando la página ya cargó, para no hacerla lenta
if (document.readyState === "complete") contar(...eventosDeEntrada);
else window.addEventListener("load", () => contar(...eventosDeEntrada));
