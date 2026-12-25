// BOTÓN FLOTANTE: se hace chico al bajar y crece al subir
const flotante = document.querySelector(".flotante");
let ultimaPosicion = 0;
window.addEventListener("scroll", () => {
  const posicion = Math.max(0, window.scrollY);
  if (Math.abs(posicion - ultimaPosicion) < 8) return;
  flotante.classList.toggle("chico", posicion > ultimaPosicion && posicion > 80);
  ultimaPosicion = posicion;
}, { passive: true });
