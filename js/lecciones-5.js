/*
 * lecciones-5.js — Aprende: improvisar sobre cualquier canción (Lito, 21-dic).
 * Continúa lecciones-3.js y usa su caja pentatónica (A.caja, A.trasteCaja).
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;

  // =====================================================================
  // Encontrar la casa de una canción
  // =====================================================================
  const MAY = r => [[r, ''], [r + 5, ''], [r + 7, ''], [r, '']], MEN = r => [[r, 'm'], [r + 5, 'm'], [r + 7, ''], [r, 'm']];
  const vuelta = (r, menor) => (menor ? MEN(r) : MAY(r)).map(a => [mod(a[0]), a[1]]);
  const relativo = (r, menor) => menor ? r : mod(r + 9);                 // la caja menor que sirve en ese tono
  const enSexta = r => mod(r - 4) || 12;                                 // traste de la 6ª cuerda
  let suena = null;
  const callar = () => { if (suena) { suena.parar(); suena = null; } };
  const poner = (l, o) => { callar(); suena = A.fondo(l, o); };
  M.on('oculta', callar);
  // botón que pone y quita la canción de fondo
  function cancion(f, lista) {
    const b = boton('', () => { const era = b.classList.contains('activo'); callar(); apagar(); if (!era) { poner(lista()); b.classList.add('activo'); b.innerHTML = '■ <span translate="no">' + t('Parar') + '</span>'; } });
    function apagar() { b.classList.remove('activo'); b.innerHTML = '▶ <span translate="no">' + t('Poner la canción') + '</span>'; }
    apagar(); f.appendChild(b);
    M.on('oculta', apagar);
    return { apagar, poner() { if (!b.classList.contains('activo')) b.click(); else poner(lista()); } };
  }
  A.leccion({
    id: 'la-casa', titulo: 'Encontrar la casa de una canción',
    resumen: 'Sin saber los acordes: una cuerda, tres pasos y ya sabes dónde improvisar.',
    para: {
      escena: 'Suena una canción, quieres tocar encima y nadie te dice en qué tono está.',
      como: 'Es buscar el interruptor a oscuras: pasas la mano por la pared hasta que algo encaja. La pared es la 6ª cuerda.',
      podras: ['Encontrar el tono de una canción con un dedo.', 'Saber si es mayor o menor y dónde poner la caja.'],
      oir: { texto: 'Una canción y tres notas encima: dos pasan de largo y la última descansa.', fn: () => {
        const t0 = M.ctx().currentTime;
        poner(vuelta(2, false), { veces: 2 });
        [[48, 0.5], [49, 3.4], [50, 8.7]].forEach(([m, d]) => G.pulsar(m, { t: t0 + d, vol: 0.55, dur: 2.2 }));
      } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pon la canción y sube por la 6ª cuerda, traste a traste. Deja sonar cada nota hasta que una descanse.'));
        const m = G.mastil(cj, { trastes: 12, alPulsar: (c, tr, midi) => probar(c, tr, midi) });
        const f = fila(cj), texto = div(cj, 'explica');
        let r = 2;
        const c = cancion(f, () => vuelta(r, false));
        f.appendChild(boton('🎲 <span>Otra canción</span>', () => { let n; do { n = [0, 2, 4, 5, 7, 9][A.azar(6)]; } while (n === r); r = n; m.limpiar(); texto.innerHTML = ''; c.poner(); }));
        function probar(cu, tr, midi) {
          const pc = mod(midi), d = mod(pc - r);
          const clase = d === 0 ? 'casa' : A.MAYOR.indexOf(d) >= 0 ? 'luz' : 'nueva';
          m.marcar([{ c: cu, t: tr, texto: G.nombreNota(pc, r === 5), clase }], { conservar: d !== 0 });
          texto.innerHTML = p(d === 0 ? '{n1} descansa: es la casa.' : clase === 'luz' ? '{n1} encaja, pero no descansa. Sigue.' : '{n1} roza. Un traste más.', { n1: N(pc, r === 5) });
        }
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Ya tienes la casa. Ahora prueba tres trastes más arriba y luego cuatro: la que no roza te dice si es menor o mayor.'));
        const m = G.mastil(cj, { trastes: 15 });
        const f = fila(cj), texto = div(cj, 'explica');
        let menor = false;
        const casa = () => menor ? 9 : 2;
        const c = cancion(f, () => vuelta(casa(), menor));
        const modo = v => { menor = v; pintar(); c.poner(); };
        const bM = boton('<span>Mayor</span>', () => modo(false)), bm = boton('<span>Menor</span>', () => modo(true));
        f.appendChild(bM); f.appendChild(bm);
        [3, 4].forEach(d => f.appendChild(boton('+' + d, () => {
          const tr = enSexta(casa()) + d, bien = (d === 3) === menor;
          G.pulsar(G.midi(6, tr), { vol: 0.55 });
          m.marcar([{ c: 6, t: tr, texto: G.nombreNota(G.midi(6, tr), false), clase: bien ? 'casa' : 'nueva' }], { conservar: true });
          texto.innerHTML = p(bien ? '{n1} encaja.' : '{n1} roza.', { n1: N(G.midi(6, tr), false) }) + (bien ? conclusion() : '');
        })));
        const conclusion = () => {
          const r = casa(), k = relativo(r, menor);
          A.caja(k, pc => pc === r ? 'casa' : 'luz').pts.forEach(x => m.marcar([x], { conservar: true }));
          return p(menor ? 'Es menor: la caja pentatónica empieza en la casa, traste {n1}.' : 'Es mayor: la caja pentatónica empieza tres trastes por debajo de la casa, traste {n1}.', { n1: A.trasteCaja(k) });
        };
        function pintar() {
          bM.classList.toggle('activo', !menor); bm.classList.toggle('activo', menor);
          m.marcar([{ c: 6, t: enSexta(casa()), texto: G.nombreNota(casa()), clase: 'casa' }]);
          texto.innerHTML = p('La casa es {n1}, en el traste {n2} de la 6ª cuerda.', { n1: N(casa()), n2: enSexta(casa()) });
        }
        pintar();
        A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena una canción en un tono secreto. Busca la casa en tu 6ª cuerda y tócala.'));
        let antes = -1;
        A.reto(cj, {
          id: 'la-casa', rondas: 5,
          pregunta() {
            let r; do { r = [0, 2, 4, 5, 7, 9, 11][A.azar(7)]; } while (r === antes); antes = r;
            const menor = r === 11 || (r !== 0 && r !== 5 && A.azar(2) === 1);
            const l = vuelta(r, menor), bm = G.bemolAcorde(r, menor ? 'm' : '');
            return {
              tipo: 'nota', bemol: bm, respuesta: r,
              comprobar: pc => { callar(); return pc === r; },
              texto: p('¿Cuál es la casa?'),
              respuestaHtml: N(r, bm),
              explicar: l.slice(0, 3).map(a => AC(a[0], a[1])).join(' '),
              sonar: () => poner(l, { veces: 3, tempo: 100 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Tres pasos: la nota que descansa, tres o cuatro trastes arriba, y la caja. Pruébalo con estas ruedas sin mirar los acordes y después con una canción que te guste.'));
        const m = G.mastil(cj, { trastes: 15 });
        A.ruedas(cj, { tempo: 84, ruedas: [
          { nombre: t('Pop (I – V – vi – IV)'), r: 9, acordes: [[0, ''], [7, ''], [9, 'm'], [5, '']], nota: () => t('Casa: {n1}. Caja en el traste {n2}.', { n1: N(0), n2: 5 }) },
          { nombre: t('I – IV – V en Re'), r: 11, acordes: [[2, ''], [7, ''], [9, ''], [2, '']], nota: () => t('Casa: {n1}. Caja en el traste {n2}.', { n1: N(2), n2: 7 }) },
          { nombre: t('Rock en Mi'), r: 4, acordes: [[4, 'm'], [7, ''], [9, ''], [4, 'm']], nota: () => t('Casa: {n1}. Caja en el traste {n2}.', { n1: N(4), n2: 12 }) }
        ], alElegir: rd => { const casa = rd.acordes[0][0]; m.marcar(A.caja(rd.r, pc => pc === casa ? 'casa' : 'luz').pts); } });
      } }
    ]
  });
})();
