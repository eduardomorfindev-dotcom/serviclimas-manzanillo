// BOTÓN FLOTANTE: se hace chico al bajar y crece al subir
const flotante = document.querySelector(".flotante");
let ultimaPosicion = 0;
window.addEventListener("scroll", () => {
  const posicion = Math.max(0, window.scrollY);
  if (Math.abs(posicion - ultimaPosicion) < 8) return;
  flotante.classList.toggle("chico", posicion > ultimaPosicion && posicion > 80);
  ultimaPosicion = posicion;
}, { passive: true });

// Se esconde mientras se ve un formulario de la página, para no tapar su botón de enviar
const formularios = new Set();
const vigilar = new IntersectionObserver(vistos => {
  vistos.forEach(v => v.isIntersecting ? formularios.add(v.target) : formularios.delete(v.target));
  flotante.classList.toggle("escondido", formularios.size > 0);
});
document.querySelectorAll(".resenas form .enviar, .preguntar form .enviar").forEach(boton => vigilar.observe(boton));
