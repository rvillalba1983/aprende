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

  // =====================================================================
  // No hay nota mala, hay nota que no se mueve
  // =====================================================================
  const salidas = (pc, tri) => [mod(pc - 1), mod(pc + 1)].filter(x => tri.indexOf(x) >= 0);
  A.leccion({
    id: 'nota-mala', titulo: 'No hay nota mala, hay nota quieta',
    resumen: 'La nota buena está casi siempre a un traste de la que falla. Muévete y parecerá hecho aposta.',
    para: {
      escena: 'Improvisando pisas una nota horrible, te asustas y paras. Todos se dan cuenta.',
      como: 'Es un tropiezo: si te quedas en el suelo, te has caído; si das otro paso, estabas bailando.',
      podras: ['Arreglar un fallo antes de que nadie lo note.', 'Usar a propósito notas de fuera para dar tensión.'],
      oir: { texto: 'Sobre {n1}, la misma nota rara dos veces: primero se queda, luego se mueve un traste.', fn: () => {
        const t0 = M.ctx().currentTime + 0.05, a = [[57, .25], [60, .25]];
        G.rasguear(G.postura(9, 'm'), { t: t0, vol: 0.2 });
        A.frase(a.concat([[63, 1.6]]), { t: t0 + 0.3 });
        G.rasguear(G.postura(9, 'm'), { t: t0 + 2.9, vol: 0.2 });
        A.frase(a.concat([[63, .25], [64, 1.6]]), { t: t0 + 3.2 });
      } },
      vals: () => ({ n1: AC(9, 'm') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena {n1} y la frase pisa {n2}, que no es de aquí. Compara.', { n1: AC(9, 'm'), n2: N(3, false) }));
        const m = G.mastil(cj, { trastes: 12 }), f = fila(cj), texto = div(cj, 'explica');
        m.marcar(A.caja(9).pts);
        const probar = mueve => {
          m.marcar(A.caja(9).pts.concat([{ c: 3, t: 8, texto: G.nombreNota(3, false), clase: 'nueva' }]));
          const t0 = M.ctx().currentTime + 0.05;
          G.rasguear(G.postura(9, 'm'), { t: t0, vol: 0.2 });
          A.tocarFrase(m, 9, [[57, .25], [60, .25]].concat(mueve ? [[63, .25], [64, 1.6]] : [[63, 1.8]]), t0 + 0.3);
          texto.innerHTML = p(mueve ? '{n1} resuelve en {n2}, a un traste. Ahora parece aposta.' : '{n1} se queda quieta: chirría.', { n1: N(3, false), n2: N(4) });
        };
        f.appendChild(boton('▶ <span>Se queda</span>', () => probar(false)));
        f.appendChild(boton('▶ <span>Se mueve</span>', () => probar(true)));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige un acorde y pulsa cualquier nota del mástil: la app te enseña la salida.'));
        const sel = div(cj, 'fila-botones'), ACS = [[9, 'm'], [0, ''], [7, ''], [4, '']];
        let a = ACS[0];
        const m = G.mastil(cj, { trastes: 12, alPulsar: (c, tr, midi) => {
          const pc = mod(midi), tri = A.TRIADA(a[0], a[1]), s = salidas(pc, tri);
          const pts = [{ c, t: tr, texto: G.nombreNota(pc, false), clase: tri.indexOf(pc) >= 0 ? 'casa' : 'nueva' }];
          s.forEach(x => { const d = mod(x - pc) === 1 ? 1 : -1; if (tr + d >= 0 && tr + d <= 12) pts.push({ c, t: tr + d, texto: G.nombreNota(x, false), clase: 'casa' }); });
          m.marcar(pts);
          G.rasguear(G.postura(a[0], a[1]), { vol: 0.14 });
          texto.innerHTML = tri.indexOf(pc) >= 0 ? p('{n1} es del acorde: puedes quedarte.', { n1: N(pc, false) }) :
            s.length ? p('{n1} roza. Salida: {n2}, a un traste.', { n1: N(pc, false), n2: s.map(x => N(x, false)).join(' / ') }) :
              p('{n1} está de paso: no roza, pero tampoco descansa.', { n1: N(pc, false) });
        } });
        const texto = div(cj, 'explica');
        ACS.forEach(x => sel.appendChild(boton(`<span translate="no">${G.nombreAcorde(x[0], x[1])}</span>`, () => { a = x; ver(); G.rasguear(G.postura(x[0], x[1]), { vol: 0.26 }); })));
        const ver = () => { sel.querySelectorAll('.boton').forEach((b, k) => { b.classList.toggle('activo', ACS[k] === a); b.firstElementChild.textContent = G.nombreAcorde(ACS[k][0], ACS[k][1]); }); m.limpiar(); texto.innerHTML = ''; };
        ver();
        A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La app se para en una nota que roza. Sácala de ahí: toca la nota del acorde que está a un traste.'));
        const ACS = [[9, 'm'], [0, ''], [7, ''], [4, 'm'], [2, '']];
        A.reto(cj, {
          id: 'nota-mala', rondas: 6,
          pregunta() {
            const a = ACS[A.azar(ACS.length)], tri = A.TRIADA(a[0], a[1]);
            const malas = [...Array(12).keys()].filter(x => tri.indexOf(x) < 0 && salidas(x, tri).length), n = malas[A.azar(malas.length)], s = salidas(n, tri);
            return {
              tipo: 'nota', bemol: false, respuesta: s[0], comprobar: pc => s.indexOf(pc) >= 0,
              texto: p('Suena {n1} y te has parado en {n2}. ¿Adónde vas?', { n1: AC(a[0], a[1]), n2: N(n, false) }),
              respuestaHtml: s.map(x => N(x, false)).join(' / '),
              sonar: () => { const t0 = M.ctx().currentTime + 0.05; G.rasguear(G.postura(a[0], a[1]), { t: t0, vol: 0.2 }); G.pulsar(60 + n, { t: t0 + 0.4, vol: 0.5 }); }
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Llega a cada nota encendida desde el traste de al lado. Falla aposta y arréglalo: es la mejor forma de perder el miedo.'));
        const m = G.mastil(cj, { trastes: 12 });
        A.ruedas(cj, { tempo: 72, ruedas: [
          { nombre: t('Menor que gira'), acordes: [[9, 'm'], [2, 'm'], [0, ''], [7, '']] },
          { nombre: t('Pop (I – V – vi – IV)'), acordes: [[0, ''], [7, ''], [9, 'm'], [5, '']] }
        ], alElegir: rd => m.marcar(A.conAcorde(9, rd.acordes[0])), alAcorde: a => m.marcar(A.conAcorde(9, a)) });
      } }
    ]
  });

  // =====================================================================
  // Una nota para toda la canción
  // =====================================================================
  const PAPEL = { 0: 'la casa', 2: 'la novena', 3: 'la tercera', 4: 'la tercera', 5: 'la cuarta', 7: 'la quinta', 9: 'la sexta', 10: 'la séptima', 11: 'la séptima' };
  const papel = (n, a) => t(PAPEL[mod(n - a[0])]);
  const POP = [[0, ''], [7, ''], [9, 'm'], [5, '']];
  const alta = n => 64 + mod(n - 4);                                       // en la 1ª cuerda
  const conNota = (a, n, t0) => { t0 = t0 || M.ctx().currentTime + 0.03; G.rasguear(G.postura(a[0], a[1]), { t: t0, vol: 0.2 }); G.pulsar(alta(n), { t: t0 + 0.3, vol: 0.55, dur: 1.5 }); };
  const todas = (n, hasta) => A.posiciones([n], 0, hasta, { bemol: false, clase: () => 'casa' });
  A.leccion({
    id: 'nota-fija', titulo: 'Una nota para toda la canción',
    resumen: 'Tú no te mueves y la nota cambia de color con cada acorde. Tu refugio cuando te pierdas.',
    para: {
      escena: 'Los acordes pasan deprisa y no te da tiempo a pensar qué toca en cada uno.',
      como: 'Eres un árbol y los acordes son las estaciones: el árbol es el mismo, pero cambia de color.',
      podras: ['Tocar sobre cuatro acordes con una sola nota.', 'Volver a un sitio seguro cuando te pierdas.'],
      oir: { texto: '{n1} se mantiene mientras pasan {n2}, {n3}, {n4} y {n5}.', fn: () => { const t0 = M.ctx().currentTime + 0.05; POP.forEach((a, i) => conNota(a, 7, t0 + i * 1.7)); } },
      vals: () => ({ n1: N(7), n2: AC(0, ''), n3: AC(7, ''), n4: AC(9, 'm'), n5: AC(5, '') })
    },
    pasos: [0, 1].map(paso => ({ crear(cj) {
      cj.insertAdjacentHTML('beforeend', paso ? p('Ahora elige tú la nota. Algunas se quedan tranquilas en casi todos los acordes; otras piden moverse.') : p('Pulsa cada acorde y escucha {n1} encima. La nota es la misma; lo que cambia es su papel.', { n1: N(7) }));
      const NS = [7, 0, 4, 9, 2];
      const sel = paso ? div(cj, 'fila-botones') : null;
      const m = G.mastil(cj, { trastes: 12 }), fichas = div(cj, 'fichas'), texto = div(cj, 'explica');
      fichas.setAttribute('translate', 'no');
      let n = 7, ids = [];
      const f = fila(cj);
      const parar = () => { ids.forEach(clearTimeout); ids = []; };
      const tocar = i => { conNota(POP[i], n); fichas.querySelectorAll('.ficha').forEach((b, k) => b.classList.toggle('ahora', k === i)); texto.innerHTML = p('Sobre {n1}, {n2} es {n3}.', { n1: AC(POP[i][0], POP[i][1]), n2: N(n), n3: papel(n, POP[i]) }); };
      const seguir = () => { parar(); POP.forEach((a, i) => ids.push(setTimeout(() => tocar(i), i * 1700))); };
      function pintar() {
        m.marcar(todas(n, 12));
        fichas.innerHTML = POP.map(a => `<button type="button" class="ficha"><small>${papel(n, a)}</small>${G.nombreAcorde(a[0], a[1])}</button>`).join('');
        fichas.querySelectorAll('.ficha').forEach((b, i) => b.addEventListener('click', () => { parar(); tocar(i); }));
        if (sel) sel.querySelectorAll('.boton').forEach((b, k) => { b.classList.toggle('activo', NS[k] === n); b.firstElementChild.textContent = G.nombreNota(NS[k]); });
      }
      if (sel) NS.forEach(x => sel.appendChild(boton('<span translate="no"></span>', () => { n = x; pintar(); seguir(); })));
      f.appendChild(boton('▶ <span>Uno detrás de otro</span>', seguir));
      pintar();
      A.alCambiarNotacion(pintar);
      M.on('oculta', parar);
    } })).concat([
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suenan dos acordes. Toca una nota que esté en los dos.'));
        const PARES = [[[0, ''], [9, 'm']], [[0, ''], [7, '']], [[5, ''], [9, 'm']], [[5, ''], [0, '']], [[7, ''], [4, 'm']], [[2, ''], [7, '']], [[9, ''], [4, '']], [[2, 'm'], [5, '']]];
        let antes = -1;
        A.reto(cj, {
          id: 'nota-fija', rondas: 6,
          pregunta() {
            let k; do { k = A.azar(PARES.length); } while (k === antes); antes = k;
            const [a, b] = PARES[k], tb = A.TRIADA(b[0], b[1]), com = A.TRIADA(a[0], a[1]).filter(x => tb.indexOf(x) >= 0);
            return {
              tipo: 'nota', bemol: false, respuesta: com[0], comprobar: pc => com.indexOf(pc) >= 0,
              texto: p('¿Qué nota comparten {n1} y {n2}?', { n1: AC(a[0], a[1]), n2: AC(b[0], b[1]) }),
              respuestaHtml: com.map(x => N(x, false)).join(' / '), sonar: () => A.acordes([a, b], 1)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Toca solo la nota encendida, en el sitio que quieras, cambiando el ritmo. Cuando te canses, da un paseo corto y vuelve.'));
        const m = G.mastil(cj, { trastes: 12 });
        const R = [['Pop (I – V – vi – IV)', POP, 7], ['Menor que gira', [[9, 'm'], [2, 'm'], [0, ''], [7, '']], 9], ['I – vi – IV – V en Do', [[0, ''], [9, 'm'], [5, ''], [7, '']], 0]];
        A.ruedas(cj, { tempo: 80, ruedas: R.map(([nom, l, n]) => ({ nombre: t(nom), n, acordes: l.map(a => [a[0], a[1], papel(n, a)]), nota: () => t('Quédate en {n1}.', { n1: N(n) }) })),
          alElegir: rd => m.marcar(todas(rd.n, 12)) });
      } }
    ])
  });

  // =====================================================================
  // Tres notas, y que cambie el ritmo
  // =====================================================================
  const TRES = [57, 60, 62, 60, 57];
  const RITMOS = [[.4, .4, .4, .4, .8], [.6, .2, .6, .2, .8], [.2, .2, .8, .2, 1], [.2, .6, .2, .6, .8], [.3, .3, .3, .9, .6]];
  const IGUAL = RITMOS[0], LARGO = RITMOS[1];
  const motivo = (ds, ns) => (ns || TRES).map((m, i) => [m, ds[i]]);
  A.leccion({
    id: 'tres-notas', titulo: 'Tres notas, y que cambie el ritmo',
    resumen: 'Repetir cambiando una cosa es lo que suena a idea. Y casi siempre lo que hay que cambiar es el ritmo.',
    para: {
      escena: 'Te sabes la caja entera, tocas muchas notas y aun así tu solo se parece siempre al de ayer.',
      como: 'Es como decir tu nombre: con las mismas letras puedes llamar, preguntar o reñir. Cambia el ritmo, no la palabra.',
      podras: ['Hacer un solo con tres notas que se recuerde.', 'Sacar muchas ideas de una sola.'],
      oir: { texto: '{n1}, {n2} y {n3}, tres veces: iguales, con largas y cortas, y con un silencio.', fn: () => {
        let tt = A.frase(motivo(IGUAL), {}) + 0.4;
        tt = A.frase(motivo(LARGO), { t: tt }) + 0.4;
        A.frase([[57, .2], [60, .2], [62, .8], [null, .5], [60, .2], [57, 1]], { t: tt });
      } },
      vals: () => ({ n1: N(9), n2: N(0), n3: N(2) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Tres notas y ninguna más: {n1}, {n2} y {n3}. Escucha tres maneras de tocarlas.', { n1: N(9), n2: N(0), n3: N(2) }));
        const m = tresEnMastil(cj), f = fila(cj), texto = div(cj, 'explica');
        [['Todas iguales', motivo(IGUAL), 'Correcto y soso: nadie habla con todas las sílabas iguales.'],
          ['Largas y cortas', motivo(LARGO), 'Las mismas notas en el mismo orden. Ya tiene gracia.'],
          ['Con un silencio', [[57, .2], [60, .2], [62, .8], [null, .5], [60, .2], [57, 1]], 'El silencio hace esperar la última nota. Parece que cuenta algo.']
        ].forEach(([b, fr, tx]) => f.appendChild(boton(`▶ <span>${b}</span>`, () => { tocarTres(m, fr); texto.innerHTML = p(tx); })));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cada barra es una nota: cuanto más ancha, más dura. Pide otro ritmo y repítelo con tu guitarra.'));
        const m = tresEnMastil(cj), tira = div(cj, 'duraciones'), f = fila(cj);
        tira.setAttribute('translate', 'no');
        let k = 1;
        const ver = () => { tira.innerHTML = motivo(RITMOS[k]).map(([n, d]) => `<i style="flex-grow:${d * 10}">${G.nombreNota(n)}</i>`).join(''); };
        f.appendChild(boton('🎲 <span>Otro ritmo</span>', () => { let n; do { n = A.azar(RITMOS.length); } while (n === k); k = n; ver(); tocarTres(m, motivo(RITMOS[k])); }));
        f.appendChild(boton('🔊 <span>Oír otra vez</span>', () => tocarTres(m, motivo(RITMOS[k]))));
        ver();
        A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena una idea y luego otra. ¿Qué ha cambiado, el ritmo o las notas?'));
        A.reto(cj, {
          id: 'tres-notas', rondas: 6,
          pregunta() {
            const rit = A.azar(2) === 1, a = A.azar(RITMOS.length), b = (a + 1 + A.azar(RITMOS.length - 1)) % RITMOS.length;
            const otras = [[57, 62, 60, 62, 57], [62, 60, 57, 60, 62], [60, 57, 60, 62, 60]][A.azar(3)];
            return {
              tipo: 'opcion', respuesta: rit ? 'r' : 'n', opciones: [{ v: 'r', texto: 'El ritmo' }, { v: 'n', texto: 'Las notas' }],
              texto: p('¿Qué ha cambiado?'), respuestaHtml: t(rit ? 'El ritmo' : 'Las notas'),
              sonar: () => { const tt = A.frase(motivo(RITMOS[a])); A.frase(rit ? motivo(RITMOS[b]) : motivo(RITMOS[a], otras), { t: tt + 0.5 }); }
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cuatro vueltas con tres notas. Toca una idea, repítela, cámbiale el ritmo y vuelve a la primera. Prohibido usar una cuarta nota.'));
        tresEnMastil(cj);
        A.ruedas(cj, { tempo: 80, ruedas: [
          { nombre: t('Menor que gira'), acordes: [[9, 'm'], [2, 'm'], [0, ''], [7, '']] },
          { nombre: t('Pop (I – V – vi – IV)'), acordes: POP }
        ] });
      } }
    ]
  });
  function tresEnMastil(cj) {
    const m = G.mastil(cj, { trastes: 12 });
    const ver = () => m.marcar([[4, 7, 9], [3, 5, 0], [3, 7, 2]].map(([c, tr, pc]) => ({ c, t: tr, texto: G.nombreNota(pc), clase: pc === 9 ? 'casa' : 'luz' })));
    ver(); A.alCambiarNotacion(ver);
    return m;
  }
  function tocarTres(m, fr) {
    const ctx = M.ctx(), t0 = ctx.currentTime + 0.05, sitio = { 57: [4, 7], 60: [3, 5], 62: [3, 7] };
    let tt = t0;
    fr.forEach(([n, d]) => { if (n) setTimeout(() => m.destello(...sitio[n]), (tt - ctx.currentTime) * 1000); tt += d; });
    A.frase(fr, { t: t0, vol: 0.5 });
  }
})();
