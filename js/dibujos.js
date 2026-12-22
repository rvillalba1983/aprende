/* dibujos.js — Aprende: el bicho de cada grupo de lecciones (SVG propios, de 64 x 64). Toman el color del grupo de --g. */
window.DibujosGrupo = (function () {
  'use strict';
  const O = '#16201C', T = '#EDE7D6';                 // línea oscura y tiza
  const svg = d => `<svg viewBox="0 0 64 64" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ojo = (x, y, r, px, py) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + px}" cy="${y + py}" r="${r * 0.42}" fill="${O}" stroke="none"/>`;
  const G = 'fill="var(--g)"';
  const linea = (d, a) => `<path d="${d}" stroke="var(--g)" ${a || ''}/>`;
  return {
    // Teoría: búho sabiondo con birrete y gafas
    buho: svg(`<path ${G} d="M12 24C10 14 20 17 32 17S54 14 52 24V42C52 54 43 60 32 60S12 54 12 42Z"/>
      <path fill="${T}" d="M22 46C22 40 42 40 42 46C42 54 37 57 32 57S22 54 22 46Z"/><path d="M28 48l2 2 2-2 2 2 2-2" stroke-width="1.8"/>
      ${ojo(22, 31, 8.5, 2.5, 1)}${ojo(42, 31, 8.5, -2.5, 1)}<path d="M30.5 30h3"/><path fill="#F0865F" d="M29 37h6l-3 5z"/>
      <path fill="${T}" d="M32 4L54 12L32 20L10 12Z"/><path d="M50 13.5V22" stroke="${T}"/><circle cx="50" cy="24" r="2.5" fill="#F0865F" stroke="none"/>`),
    // Pocos dedos: una mano con un solo dedo tieso, muy orgullosa
    dedo: svg(`<path ${G} d="M25 32V11C25 3 37 3 37 11V30C41 27 45 28 46 31C50 30 53 32 53 36V44C53 54 45 60 34 60C22 60 14 54 12 43C11 36 18 33 25 38Z"/>
      <path fill="${T}" d="M28 11C28 7 34 7 34 11V13H28Z" stroke-width="1.8"/><path d="M46 31V37M37 30V36"/>
      ${ojo(25, 44, 5, 1, -1.5)}${ojo(38, 44, 5, 1, -1.5)}<path fill="#fff" d="M25 52C29 57 36 57 39 52Z"/><path d="M19 37l7-1M37 36l7 1"/>
      ${linea('M18 9l-5-4M16 17H9M44 9l5-4M46 17h7')}`),
    // Ritmos raros: pulpo batería, con un ojo en cada compás
    pulpo: svg(`<path ${G} d="M14 28C14 5 50 5 50 28C50 34 47 36 47 40C48 46 54 45 57 41C59 51 49 54 44 48C45 54 43 59 38 60C39 55 36 52 35 48C34 53 33 57 27 60C24 58 26 53 22 48C15 55 5 50 7 41C10 45 16 46 17 40C17 36 14 34 14 28Z"/>
      ${ojo(24, 25, 8, 3, 3)}${ojo(41, 24, 5.5, -2, -2)}<ellipse cx="33" cy="38" rx="4" ry="3.2" fill="${O}"/>
      <path d="M7 40L3 24M57 40L61 24" stroke="${T}" stroke-width="3"/><circle cx="3.5" cy="23" r="2.5" fill="${T}" stroke="none"/><circle cx="60.5" cy="23" r="2.5" fill="${T}" stroke="none"/>`),
    // Trucos: el conejo que sale de la chistera
    conejo: svg(`<path fill="${T}" d="M22 25C14 12 16 2 21 3C27 4 28 14 28 21H36C36 14 40 5 46 7C51 9 47 19 42 26C46 32 45 42 45 44H19C19 40 18 31 22 25Z"/>
      <path d="M22 9C22 13 23 17 25 20M44 12C43 15 41 18 39 20" stroke="#F28FC4"/>${ojo(26, 29, 4.5, 1.5, -1)}${ojo(38, 29, 4.5, 1.5, -1)}
      <path fill="#F28FC4" d="M30 34h4l-2 2.5z"/><path fill="#fff" d="M30 38h4v4.5h-4z" stroke-width="1.6"/><path d="M32 38v4" stroke-width="1.2"/>
      <path ${G} d="M14 44H50L46 61H18Z"/><path fill="#F28FC4" d="M15 49H49L48.3 52.5H15.7Z" stroke-width="1.6"/><path ${G} d="M7 41H57C60 41 60 46 57 46H7C4 46 4 41 7 41Z"/>`),
    // Improvisar: gato con gafas de sol, que va a lo suyo
    gato: svg(`<path ${G} d="M10 8L22 16C28 14 36 14 42 16L54 8L55 32C56 48 45 58 32 58S8 48 9 32Z"/><path d="M28 16v6M32 15v8M36 16v6"/>
      <path fill="${O}" d="M11 27H53L51 36C49 41 38 41 36 34L34 31H30L28 34C26 41 15 41 13 36Z"/><path d="M17 31l5 0M41 31l5 0" stroke="#fff"/>
      <path fill="#F28FC4" d="M29.5 41h5L32 44z"/><path d="M32 44C32 50 24 50 23 46M32 44C32 49 40 51 43 44"/><path d="M16 45L4 43M16 49L5 52M48 45L60 43M48 49L59 52" stroke="${T}" stroke-width="1.8"/>`),
    // Crear canciones: gallina que ha puesto una nota musical
    gallina: svg(`<path fill="#F0565B" d="M24 12C22 4 29 4 30 8C32 2 38 4 36 10C41 8 42 13 38 15Z"/>
      <path ${G} d="M22 22C22 8 42 8 42 22C42 28 46 29 52 24C60 40 48 50 34 50S12 42 14 34C15 29 22 28 22 22Z"/>
      ${ojo(28, 20, 5, -1, 1.5)}${ojo(38, 20, 5, -1, 1.5)}<path fill="#F2C94C" d="M29 26h8l-5 6z"/><path d="M36 38C40 43 47 41 48 35"/>
      <path d="M28 50v9M24 60h8M38 50v9M34 60h8" stroke="#F2C94C"/>
      <path d="M13 57V43L21 41" stroke="${T}" stroke-width="2.8"/><ellipse cx="9.5" cy="57" rx="4.5" ry="3.5" fill="${T}" stroke="none"/>`),
    // Por estilos: guitarra con sombrero y bigote
    guitarra: svg(`<path ${G} d="M32 15C44 15 45 23 43 29C42 33 51 35 51 46C51 56 43 61 32 61S13 56 13 46C13 35 22 33 21 29C19 23 20 15 32 15Z"/>
      ${ojo(26, 28, 5, 1.5, 1)}${ojo(38, 28, 5, -1.5, 1)}<path fill="${O}" d="M32 37C28 33 20 36 15 32C15 42 27 44 32 40C37 44 49 42 49 32C44 36 36 33 32 37Z" stroke="none"/>
      <path fill="${O}" d="M26 48C28 54 36 54 38 48Z"/><path fill="#F28FC4" d="M30 51.5C31 50 34 50 35 51.5" stroke="none"/>
      <path fill="${T}" d="M22 13C22 1 42 1 42 13Z"/><ellipse cx="32" cy="15" rx="27" ry="4.5" fill="${T}"/><path d="M23.5 10.5C28 12 36 12 40.5 10.5" stroke="#F0565B" stroke-width="3"/>`)
  };
})();
