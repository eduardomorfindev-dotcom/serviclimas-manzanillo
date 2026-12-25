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
