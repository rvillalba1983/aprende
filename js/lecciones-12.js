/*
 * lecciones-12.js — Aprende: más trucos de acordes (Lito, 22-dic). Abrir el acorde, la ganzúa (disminuido),
 * los acordes de cuartas y las casas del toque libre flamenco. Posturas de la 6ª a la 1ª cuerda, como en lecciones-4.js.
 */
(function () {
  'use strict';
  const G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila, P } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = a => G.nombreAcorde(a[0], a[1], a[3]);
  const nombres = l => l.map(nombre).join(' · ');
  const ac = (pc, q, s, bm) => [pc, q, null, bm, P(s)];
  // acordes seguidos (postura escrita o [pc, calidad…]); ver(i) avisa de cada uno
  const seguidas = (l, paso, arp, ver) => A.escena({
    acordes: l.map((x, i) => [i * paso, x, paso + (i === l.length - 1 ? 1 : 0), 0.32, arp]),
    marcas: ver ? l.map((x, i) => [i * paso, () => ver(i)]) : []
  });
  const activo = (bs, k) => bs.forEach((b, i) => { b.classList.toggle('activo', i === k); b.setAttribute('aria-pressed', i === k); });

  // =====================================================================
  // Abrir el acorde
  // =====================================================================
  // casa en la 5ª cuerda, traste f. Cerrado: 5ª, 4ª y 3ª. Abierto: la tercera se va a la 1ª cuerda, una octava arriba.
  const cerrado = (r, q) => { const f = mod(r - 9) || 12, b = q === 'm' ? 1 : 0; return P(`x ${f} ${f - 1 - b} ${f - 3} x x`); };
  const abierto = (r, q) => { const f = mod(r - 9) || 12, b = q === 'm' ? 1 : 0; return P(`x ${f} x ${f - 3} x ${f - 3 - b}`); };
  const tercera = (r, q) => mod(r + (q === 'm' ? 3 : 4));
  const claseAbre = (r, q) => x => mod(x.midi) === tercera(r, q) ? 'nueva' : mod(x.midi) === r ? 'casa' : 'luz';
  const DEDO = [[0, ''], [2, 'm'], [4, 'm'], [5, ''], [7, ''], [9, 'm']];
  A.leccion({
    id: 'abrir-acorde', titulo: 'Abrir el acorde',
    resumen: 'Coge la nota de en medio y súbela una octava. Con las mismas tres notas, el acorde deja de sonar a bloque y respira.',
    para: {
      escena: 'Tus acordes suenan apretados, como un bloque, y en las grabaciones que te gustan parece que hay aire entre las notas.',
      como: 'Son tres personas en un sofá. La de en medio se levanta y se sienta enfrente: son las mismas, pero ahora caben y se oye a cada una.',
      podras: ['Hacer que tres notas suenen a arreglo.', 'Llevar la misma figura por todo el mástil.', 'Dejar sitio a la voz sin dejar de acompañar.'],
      oir: { texto: '{n1} dos veces, con las mismas tres notas: primero cerrado y después abierto.', fn: () => seguidas([cerrado(0, ''), abierto(0, '')], 2, 0.16) },
      vals: () => ({ n1: AC(0, '') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La nota rosa es la de en medio, la tercera del acorde. Mira adónde se va: de la 4ª cuerda a la 1ª. Las otras dos no se mueven.'));
        A.viaje(cj, { trastes: 7, arp: 0.18, paso: 1.8, paradas: [[0, ''], [2, 'm']].flatMap(([r, q]) => [
          { p: cerrado(r, q), n: () => `${G.nombreAcorde(r, q)}<small>${t('Cerrado')}</small>`, clase: claseAbre(r, q), bemol: false,
            texto: () => p('{n1}, {n2} y {n3}, una pegada a la otra. Suena a bloque.', { n1: N(r), n2: N(tercera(r, q)), n3: N(r + 7) }) },
          { p: abierto(r, q), n: () => `${G.nombreAcorde(r, q)}<small>${t('Abierto')}</small>`, clase: claseAbre(r, q), bemol: false,
            texto: () => p('{n1} ha subido una octava. Son las mismas tres notas, con aire en medio.', { n1: N(tercera(r, q)) }) }
        ]) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La figura es siempre la misma: solo cambia el traste. En los acordes menores, la nota rosa está un traste más abajo. Elige uno y compara.'));
        let k = 0;
        A.elige(cj, DEDO.map((a, i) => [() => nombre(a), i]), i => { k = i; pon(true); });
        const m = G.mastil(cj, { trastes: 12 }), f = fila(cj), texto = div(cj, 'explica');
        let abre = false;
        const pos = () => (abre ? abierto : cerrado)(...DEDO[k]);
        function pintar() {
          const [r, q] = DEDO[k];
          m.postura(pos(), { bemol: false, clase: claseAbre(r, q) });
          activo(bs, abre ? 1 : 0);
          const tr = pos().find(x => x >= 0);
          texto.innerHTML = p(abre ? '{n1} abierto: la casa en la 5ª cuerda, traste {n2}, y {n3} arriba del todo, en la 1ª.' : '{n1} cerrado: la casa en la 5ª cuerda, traste {n2}, y {n3} justo al lado, en la 4ª.', { n1: AC(r, q), n2: tr, n3: N(tercera(r, q)) });
        }
        function pon(suena) { pintar(); if (suena) seguidas([pos()], 2, 0.16); }
        const bs = [boton('▶ <span>Cerrado</span>', () => { abre = false; pon(true); }), boton('▶ <span>Abierto</span>', () => { abre = true; pon(true); })];
        bs.forEach(b => f.appendChild(b));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces dices de oído si el acorde está cerrado o abierto. Otras buscas la nota que se va arriba: la tercera.'));
        let antes = -1;
        A.reto(cj, {
          id: 'abrir-acorde', rondas: 6,
          pregunta(i) {
            let k; do { k = A.azar(DEDO.length); } while (k === antes); antes = k;
            const [r, q] = DEDO[k];
            if (i % 2) return {
              tipo: 'nota', bemol: false, respuesta: tercera(r, q),
              texto: p('Abres {n1}. ¿Qué nota se va arriba?', { n1: AC(r, q) }), respuestaHtml: N(tercera(r, q)),
              explicar: t('{n1} lleva {n2}.', { n1: AC(r, q), n2: [r, tercera(r, q), r + 7].map(x => N(x)).join(' ') }),
              sonar: () => seguidas([abierto(r, q)], 2, 0.16)
            };
            const ab = A.azar(2) === 1;
            return {
              tipo: 'opcion', respuesta: ab, opciones: [{ v: false, texto: 'Cerrado' }, { v: true, texto: 'Abierto' }],
              texto: p('¿Cerrado o abierto?'), respuestaHtml: t(ab ? 'Abierto' : 'Cerrado'), explicar: AC(r, q) + '.',
              sonar: () => seguidas([(ab ? abierto : cerrado)(r, q)], 2, 0.03)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Tócalos nota a nota, con el pulgar en la grave y dos dedos en las otras. Apaga las cuerdas que quedan en medio.'));
        const m = G.mastil(cj, { trastes: 12 }), ver = a => m.postura(a[4], { bemol: false, clase: claseAbre(a[0], a[1]) });
        const deLado = DEDO.map(([r, q]) => [r, q, null, false, abierto(r, q)]);
        const cerca = [ac(0, '', 'x 3 x 0 x 0', false), ac(7, '', '3 x 0 x 0 x', false), ac(9, 'm', 'x 0 2 x 1 x', false), ac(5, '', '1 3 x 2 x x', false)];
        A.ruedas(cj, { tempo: 76, arpegio: true, ruedas: [
          { nombre: () => nombres(cerca), acordes: cerca, nota: () => t('Aquí cada acorde se abre en otras cuerdas, para que la mano casi no viaje.') },
          { nombre: () => nombres(deLado.slice(0, 4)), acordes: deLado.slice(0, 4), nota: () => t('Una sola figura que sube por el mástil.') },
          { nombre: () => nombres([5, 4, 3, 1].map(i => deLado[i])), acordes: [5, 4, 3, 1].map(i => deLado[i]) }
        ], alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // La ganzúa (el acorde disminuido)
  // =====================================================================
  const ganzua = f => P(`x x ${f} ${f + 1} ${f} ${f + 1}`);
  const deGanzua = f => ac(mod(50 + f), '°7', `x x ${f} ${f + 1} ${f} ${f + 1}`, false);
  // las cuatro casas que abre: un traste por encima de cada una de sus notas
  const casasDe = f => G.puntosDe(ganzua(f)).map(x => mod(x.midi + 1)).sort((a, b) => a - b);
  const modo = r => [0, 3, 5, 7, 8, 10].indexOf(r) >= 0 ? '' : 'm';
  const tira1 = r => x => mod(x.midi) === mod(r - 1) ? 'muelle' : 'luz';
  const LAm = ac(9, 'm', 'x x 10 9 10 8', false);
  A.leccion({
    id: 'ganzua', titulo: 'La ganzúa que abre cualquier puerta',
    resumen: 'El acorde disminuido se repite cada tres trastes con las mismas cuatro notas. Aprendes una postura y te sirve para llegar a cualquier casa.',
    para: {
      escena: 'Pasas de un acorde a otro de golpe y te gustaría tener algo que poner en medio, sin aprender veinte acordes raros.',
      como: 'Es la ganzúa de un cerrajero: no está hecha para ninguna puerta, y por eso abre todas. Suena rara sola, pero en cuanto gira, entras.',
      podras: ['Rellenar el hueco entre dos acordes con una sola postura.', 'Subir la tensión moviendo la mano de tres en tres trastes.', 'Reconocer el acorde de las películas de miedo y saber para qué sirve.'],
      oir: { texto: 'La misma postura en tres sitios, y al final la puerta se abre: {n1}.', fn: () => seguidas([ganzua(3), ganzua(6), ganzua(9), LAm[4]], 1.1, 0.09) },
      vals: () => ({ n1: AC(9, 'm') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Aprende la postura en el traste 3 y súbela de tres en tres. Fíjate en las notas: siempre son las mismas cuatro, cambiadas de sitio.'));
        A.viaje(cj, { trastes: 12, arp: 0.09, paso: 1.3, paradas: [3, 6, 9].map(f => ({
          p: ganzua(f), n: () => nombre(deGanzua(f)), bemol: false, clase: tira1(9),
          texto: () => p('Traste {n1}: {n2}. La rosa, {n3}, es la que tira hacia {n4}.', { n1: f, n2: G.puntosDe(ganzua(f)).map(x => N(x.midi, false)).join(' '), n3: N(8, false), n4: N(9) })
        })).concat({ p: LAm[4], n: () => nombre(LAm), bemol: false, clase: x => mod(x.midi) === 9 ? 'casa' : 'luz',
          texto: () => p('{n1} ha subido un traste, a {n2}, y la puerta se abre: {n3}.', { n1: N(8, false), n2: N(9), n3: AC(9, 'm') }) }) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Solo hay tres ganzúas distintas, y cada una abre cuatro casas: la que está un traste por encima de cada nota suya. Entre las tres llegan a las doce. Elige una ganzúa y después una puerta.'));
        let g = 3, casa = 9;
        A.elige(cj, [3, 4, 5].map(f => [() => t('Traste {n1}', { n1: f }), f]), f => { g = f; casa = casasDe(f)[0]; puertas(); pintar(); seguidas([ganzua(g)], 1.4, 0.09); });
        const m = G.mastil(cj, { trastes: 12 }), fichas = div(cj, 'fichas'), texto = div(cj, 'explica');
        fichas.setAttribute('translate', 'no');
        const verG = () => m.postura(ganzua(g), { bemol: false, clase: tira1(casa) });
        function puertas() {
          fichas.innerHTML = '';
          casasDe(g).forEach(r => {
            const b = boton(G.nombreAcorde(r, modo(r)), () => {
              casa = r; pintar();
              const pos = G.postura(r, modo(r));
              seguidas([ganzua(g), pos], 1.2, 0.05, i => i ? m.postura(pos, { bemol: G.bemolAcorde(r, modo(r)), clase: x => mod(x.midi) === r ? 'casa' : 'luz' }) : verG());
            });
            fichas.appendChild(b);
          });
        }
        function pintar() {
          activo([...fichas.children], casasDe(g).indexOf(casa));
          verG();
          texto.innerHTML = p('{n1} sube un traste y es {n2}, la casa de {n3}.', { n1: N(casa - 1, false), n2: N(casa), n3: AC(casa, modo(casa)) });
        }
        const todo = () => { puertas(); pintar(); };
        todo(); A.alCambiarNotacion(todo);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces buscas la nota de la ganzúa que tira: está un traste por debajo de la casa. Otras dices de oído si la puerta se ha abierto.'));
        A.reto(cj, {
          id: 'ganzua', rondas: 6,
          pregunta(i) {
            const r = [9, 2, 4, 7, 0, 5][A.azar(6)], q = modo(r), f = [3, 4, 5].find(x => casasDe(x).indexOf(r) >= 0);
            if (i % 2 === 0) return {
              tipo: 'nota', bemol: false, respuesta: mod(r - 1),
              texto: p('Quieres llegar a {n1}. ¿Qué nota de la ganzúa tira hacia allí?', { n1: AC(r, q) }), respuestaHtml: N(r - 1, false),
              explicar: t('Está un traste por debajo de {n1}.', { n1: N(r) })
            };
            const abre = A.azar(2) === 1;
            return {
              tipo: 'opcion', respuesta: abre, opciones: [{ v: true, texto: 'Se ha abierto' }, { v: false, texto: 'Sigue cerrada' }],
              texto: p('Escucha el último acorde. ¿Se ha abierto la puerta?'), respuestaHtml: t(abre ? 'Se ha abierto' : 'Sigue cerrada'),
              explicar: abre ? AC(r, q) + '.' : t('Era otra vez la ganzúa, tres trastes más arriba.'),
              sonar: () => seguidas([G.postura(r, q), ganzua(f), abre ? G.postura(r, q) : ganzua(f + 3)], 1.2, 0.04)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La ganzúa siempre está de paso: entra, aprieta y suelta. Si te quedas en ella, el oído se impacienta.'));
        const m = G.mastil(cj, { trastes: 12 });
        const ver = a => m.postura(a[4] || G.postura(a[0], a[1]), { bemol: false, clase: x => a[1] === '°7' ? 'muelle' : mod(x.midi) === a[0] ? 'casa' : 'luz' });
        A.ruedas(cj, { tempo: 92, ruedas: [
          { nombre: t('El peldaño de en medio'), acordes: [[0, ''], [1, '°7', null, false, ganzua(2)], [2, 'm'], [7, '7']], nota: () => t('La ganzúa une {n1} con {n2}: {n3} queda justo entre las dos casas.', { n1: AC(0, ''), n2: AC(2, 'm'), n3: N(1, false) }) },
          { nombre: t('De ida y vuelta'), acordes: [[9, 'm'], [2, 'm'], [8, '°7', null, false, ganzua(3)], [9, 'm']] },
          { nombre: t('La escalera de tensión'), acordes: [3, 6, 9].map(deGanzua).concat([LAm]), nota: () => t('Tres veces el mismo acorde, cada vez más arriba, y la puerta se abre.') }
        ], alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // Acordes de cuartas
  // =====================================================================
  const cuartas = f => P(`x 0 ${f} ${f} ${f + 1} x`);
  // sobre un bajo en la 5ª cuerda (traste b): tres notas arriba, mayor, menor o por cuartas
  const SOBRE = {
    mayor: b => P(`x ${b} ${b + 7} ${b + 6} ${b + 5} x`), menor: b => P(`x ${b} ${b + 7} ${b + 5} ${b + 5} x`), cuartas: b => P(`x ${b} ${b + 7} ${b + 7} ${b + 8} x`)
  };
  const claseSuelo = x => x.c === 5 ? 'casa' : 'luz';
  A.leccion({
    id: 'cuartas', titulo: 'Acordes de cuartas: ni tristes ni alegres',
    resumen: 'Apila las notas de cinco en cinco trastes. El acorde no decide si es mayor o menor, y por eso puedes pasearlo por el mástil.',
    para: {
      escena: 'Todo lo que tocas suena o alegre o triste, y buscas algo más moderno, que se quede flotando.',
      como: 'Es una foto en blanco y negro: ves la forma, pero nadie te dice de qué color era. El color lo pone quien mira.',
      podras: ['Montar un acorde moderno con una figura casi plana.', 'Moverlo sobre un bajo fijo sin equivocarte de traste.', 'Reconocer este sonido en el jazz y en la música de cine.'],
      oir: { texto: 'La misma figura de paseo, con {n1} quieto en el bajo.', fn: () => seguidas([2, 5, 7, 9, 7, 2].map(cuartas), 1.1, 0.03) },
      vals: () => ({ n1: N(9) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Dos dedos en el mismo traste y otro un traste más arriba. Entre cada nota y la siguiente hay una cuarta, cinco trastes. Súbela y baja con la 5ª al aire sonando.'));
        A.viaje(cj, { trastes: 12, arp: 0.08, paso: 1.5, paradas: [2, 5, 7, 9].map(f => ({
          p: cuartas(f), n: () => t('Traste {n1}', { n1: f }), bemol: false, clase: claseSuelo,
          texto: () => p(f === 5 ? '{n1}, {n2} y {n3}. Aquí pasa {n4}, la tercera de {n5}: una sombra, y sigue.' : '{n1}, {n2} y {n3}. No hay ninguna tercera de {n4}: ni alegre ni triste.', Object.assign(
            { n1: N(50 + f), n2: N(55 + f), n3: N(60 + f) }, f === 5 ? { n4: N(0), n5: AC(9, 'm') } : { n4: N(9) }))
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Mismo bajo, tres maneras de llenar lo de arriba. Las dos primeras ya te dicen qué sentir. La tercera, no.'));
        const f = fila(cj), m = G.mastil(cj, { trastes: 9 }), texto = div(cj, 'explica');
        const V = [
          ['Alegre', 'mayor', () => p('{n1} es la tercera mayor: suena alegre.', { n1: N(1, false) })],
          ['Triste', 'menor', () => p('{n1} es la tercera menor: suena triste.', { n1: N(0) })],
          ['De cuartas', 'cuartas', () => p('{n1}, {n2} y {n3}, de cuarta en cuarta. Nadie ha dicho si es alegre o triste.', { n1: N(9), n2: N(2), n3: N(7) })]
        ];
        let k = 0;
        const pintar = () => { activo(bs, k); m.postura(SOBRE[V[k][1]](0), { bemol: false, clase: x => x.c === 5 ? 'casa' : k < 2 && mod(x.midi) === 1 - k ? 'interruptor' : 'luz' }); texto.innerHTML = V[k][2](); };
        const bs = V.map(([tx, cual], i) => boton(`▶ <span>${tx}</span>`, () => { k = i; pintar(); seguidas([SOBRE[cual](0)], 1.8, 0.08); }));
        bs.forEach(b => f.appendChild(b));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces dices de oído si el acorde es alegre, triste o de cuartas. Otras cuentas una cuarta: cinco trastes hacia arriba.'));
        A.reto(cj, {
          id: 'cuartas', rondas: 6,
          pregunta(i) {
            if (i % 2) {
              const n = A.MAYOR[A.azar(7)], sig = mod(n + 5);
              return {
                tipo: 'nota', bemol: true, respuesta: sig,
                texto: p('Estás en {n1}. ¿Qué nota apilas encima?', { n1: N(n, false) }), respuestaHtml: N(sig, true),
                explicar: t('Hay cinco trastes de una a otra.'),
                sonar: () => A.escena({ notas: [[0, 50 + mod(n - 2), 1.6, 0.5]] })
              };
            }
            const OPC = [['mayor', 'Alegre'], ['menor', 'Triste'], ['cuartas', 'De cuartas']], k = A.azar(3), b = A.azar(4);
            return {
              tipo: 'opcion', respuesta: OPC[k][0], opciones: OPC.map(([v, texto]) => ({ v, texto })),
              texto: p('¿Alegre, triste o de cuartas?'), respuestaHtml: t(OPC[k][1]),
              sonar: () => seguidas([SOBRE[OPC[k][0]](b)], 1.8, 0.06)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Monta tu paseo: pulsa los trastes en el orden que quieras. El bajo no se mueve. En una partitura verías los nombres raros de abajo, pero para tu mano es siempre la misma figura.'));
        const NOMBRES = { 2: [9, 'sus4'], 5: [5, 'add9/9'], 7: [9, '7sus4'], 9: [9, 'sus2'] };
        A.tuRueda(cj, { trastes: 12, tempo: 84, inicial: [0, 1, 2, 1], opciones: [2, 5, 7, 9].map(f => ({ html: () => t('Traste {n1}', { n1: f }), acorde: NOMBRES[f].concat([null, false, cuartas(f)]) })) });
      } }
    ]
  });

  // =====================================================================
  // Las casas del toque libre
  // =====================================================================
  // [palo, casa, postura con cuerdas al aire, la misma casa limpia, camino: [pc, calidad]×3]. La de taranta es
  // fa♯-do♯-fa♯-sol-si-mi (Revista de Investigación sobre Flamenco La Madrugá, Univ. de Murcia); la de minera, sin confirmar.
  const CASAS = [
    ['Por arriba', 4, '0 2 2 1 0 0', '0 2 2 1 0 0', [[9, 'm'], [7, ''], [5, '']]],
    ['Taranta', 6, '2 4 4 0 0 0', '2 4 4 3 2 2', [[11, 'm'], [9, ''], [7, '']]],
    ['Minera', 8, '4 3 1 1 0 0', '4 6 6 5 4 4', [[1, 'm'], [11, ''], [9, '']]],
    ['Granaína', 11, 'x 2 4 4 4 0', 'x 2 4 4 4 2', [[4, 'm'], [2, ''], [0, '']]]
  ].map(([palo, r, s, limpia, camino]) => ({ palo, r, pos: P(s), limpia: P(limpia), camino: camino.map(([x, q]) => [x, q, null, false]), casa: [r, '', null, false, P(s)] }));
  const enTriada = r => m => [0, 4, 7].indexOf(mod(m - r)) >= 0;
  const claseCasa = r => x => mod(x.midi) === r ? 'casa' : enTriada(r)(x.midi) ? 'luz' : 'muelle';
  const rozan = c => G.puntosDe(c.pos).filter(x => !enTriada(c.r)(x.midi)).map(x => N(x.midi, false));
  const verCasa = (m, c) => a => a[4] ? m.postura(a[4], { bemol: false, clase: claseCasa(c.r) }) : m.postura(G.postura(a[0], a[1]), { bemol: false, clase: x => mod(x.midi) !== a[0] ? 'tenue' : a[0] === mod(c.r + 1) ? 'puerta' : 'luz' });
  A.leccion({
    id: 'casas-libres', titulo: 'Las casas raras del flamenco',
    resumen: 'La casa con la puerta a un traste se puede mudar. Al mudarse, las cuerdas al aire rozan con el acorde, y ese roce es el estilo.',
    para: {
      escena: 'Oyes una taranta o una granaína y no se parecen a nada de lo que tocas, aunque la guitarra esté afinada igual que la tuya.',
      como: 'Es la misma casa llevada a otro barrio. Los muebles son los tuyos, pero por la ventana entran los ruidos de la calle: son las cuerdas al aire.',
      podras: ['Tocar las casas de taranta, minera y granaína.', 'Entender por qué suenan distintas si el camino es el mismo.', 'Improvisar una entrada libre sin perderte.'],
      oir: { texto: 'Cuatro casas: por arriba, taranta, minera y granaína.', fn: () => seguidas(CASAS.map(c => c.pos), 2.1, 0.16) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Toca cada casa despacio, cuerda a cuerda, y deja que todo suene. En rosa, las notas que no son del acorde.'));
        A.viaje(cj, { trastes: 5, arp: 0.18, paso: 2.2, paradas: CASAS.map((c, i) => ({
          p: c.pos, n: () => `${G.nombreAcorde(c.r, '', false)}<small>${t(c.palo)}</small>`, bemol: false, clase: claseCasa(c.r),
          texto: () => i ? p('La casa es {n1}. Rozan: {n2}.', { n1: N(c.r, false), n2: rozan(c).join(' ') }) + (i === 1 ? p('{n1} está a un traste de {n2}: es la puerta, y suena a la vez que la casa.', { n1: N(7), n2: N(6, false) }) : '') : p('La casa es {n1}. Todas las cuerdas al aire son del acorde: no roza nada.', { n1: N(c.r) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El camino hasta la casa es siempre el mismo: tres acordes que bajan y la puerta a un traste. Elige una casa y compara cómo llega con roce y sin él.'));
        let c = CASAS[1];
        A.elige(cj, [1, 2, 3].map(i => [() => t(CASAS[i].palo), i]), i => { c = CASAS[i]; pintar(); bajar(true); });
        const m = G.mastil(cj, { trastes: 7 }), f = fila(cj), texto = div(cj, 'explica');
        function pintar() {
          verCasa(m, c)(c.casa);
          texto.innerHTML = p('{n1}, {n2}, {n3} y la casa, {n4}. {n3} está un traste por encima: es la puerta.', { n1: AC(...c.camino[0].slice(0, 2), false), n2: AC(c.camino[1][0], '', false), n3: AC(c.camino[2][0], '', false), n4: AC(c.r, '', false) });
        }
        function bajar(roce) {
          const l = c.camino.concat([[c.r, '', null, false, roce ? c.pos : c.limpia]]);
          seguidas(l, 1.4, 0.07, i => verCasa(m, c)(l[i]));
        }
        f.appendChild(boton('▶ <span>El camino, con roce</span>', () => bajar(true)));
        f.appendChild(boton('▶ <span>El camino, sin roce</span>', () => bajar(false)));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces suena una casa y dices si la han tocado limpia o con el roce. Otras buscas la puerta.'));
        A.reto(cj, {
          id: 'casas-libres', rondas: 6,
          pregunta(i) {
            const c = CASAS[1 + A.azar(3)];
            if (i % 2) return {
              tipo: 'nota', bemol: false, respuesta: mod(c.r + 1),
              texto: p('{n1}: la casa es {n2}. ¿Cuál es la puerta?', { n1: `<b>${t(c.palo)}</b>`, n2: N(c.r, false) }), respuestaHtml: N(c.r + 1, false),
              explicar: t('Un traste por encima de la casa.'), sonar: () => seguidas([c.pos], 2, 0.12)
            };
            const roce = A.azar(2) === 1;
            return {
              tipo: 'opcion', respuesta: roce, opciones: [{ v: false, texto: 'Limpia' }, { v: true, texto: 'Con roce' }],
              texto: p('¿Limpia o con roce?'), respuestaHtml: t(roce ? 'Con roce' : 'Limpia'), explicar: AC(c.r, '', false) + '.',
              sonar: () => seguidas([roce ? c.pos : c.limpia], 2.2, 0.12)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Estos toques son libres: no llevan compás, respiran. Usa la rueda para aprender el camino y luego párala y tócalo a tu aire, quedándote en la casa todo lo que quieras.'));
        const m = G.mastil(cj, { trastes: 7 });
        const ver = (a, r) => verCasa(m, r.c)(a);
        A.ruedas(cj, { tempo: 72, arpegio: true, ruedas: [1, 3, 2].map(i => { const c = CASAS[i]; return {
          c, nombre: t(c.palo), acordes: c.camino.concat([c.casa]),
          nota: i === 2 ? null : () => t('Con la cejilla en el 5, la taranta suena a la misma altura que la granaína al aire. El color, no: rozan otras cuerdas.')
        }; }), alElegir: r => ver(r.acordes[3], r), alAcorde: (a, i, r) => ver(a, r) });
      } }
    ]
  });
})();
