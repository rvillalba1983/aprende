/* app.js — Aprende: botón Do Re Mi / C D E de la cabecera. */
(function () {
  'use strict';
  const M = window.Musica;
  const b = document.getElementById('notacion');
  if (!b) return;
  const pintar = () => { b.textContent = M.notas.latina ? 'Do Re Mi → C D E' : 'C D E → Do Re Mi'; b.title = M.notas.latina ? 'Ver las notas como C D E' : 'Ver las notas como Do Re Mi'; };
  b.addEventListener('click', () => { M.notas.latina = !M.notas.latina; pintar(); });
  pintar();
  // dentro de una lección la cabecera se recoge: el botón baja a la barra de la lección
  const sitio = b.parentNode;
  M.on('seccion', d => { const barra = document.querySelector('.una-barra'); (d.id && barra ? barra : sitio).appendChild(b); });
})();
