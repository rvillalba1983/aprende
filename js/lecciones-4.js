/*
 * lecciones-4.js — Aprende: mano izquierda, pocos dedos y mucho acorde (Lito, 21-dic).
 * Posturas escritas de la 6ª a la 1ª cuerda: A.P('x x 0 0 0 1').
 * Las cuerdas al aire trabajan, o se tocan solo las notas que dicen algo.
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila, P } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = (pc, q) => G.nombreAcorde(pc, q);
  const SEIS = 'Seis preguntas. Responde tocando en la guitarra o pulsando la nota.';
  const mira = m => a => m.postura(a[4] || G.postura(a[0], a[1]), { bemol: G.bemolAcorde(a[0], a[1]) });   // enseña el acorde de una rueda
  const nombres = l => l.map(a => nombre(a[0], a[1])).join(' · ');        // nombre de una rueda: sus acordes

  // =====================================================================
  // Un dedo, cuatro acordes
  // =====================================================================
  const DEDO = [['6', 'x x 0 0 0 0'], ['7', 'x x 0 0 0 1'], ['maj7', 'x x 0 0 0 2'], ['', 'x x 0 0 0 3']];
  const sol = k => [7, DEDO[k][0], null, null, P(DEDO[k][1])];
  A.leccion({
    id: 'un-dedo', titulo: 'Un dedo, cuatro acordes',
    resumen: 'Tres cuerdas al aire ya son un acorde. Un solo dedo le cambia el nombre y el ánimo.',
    para: {
      escena: 'Quieres que tu acompañamiento suene más rico y crees que hacen falta posturas difíciles.',
      como: 'Las cuerdas al aire son la casa y tu dedo es la lámpara: no mueves los muebles, solo cambias la luz.',
      podras: ['Sacar cuatro acordes distintos con un solo dedo.', 'Adornar un acorde de {n1} para que no suene quieto.'],
      oir: { texto: 'Cuatro acordes seguidos. La mano izquierda solo mueve un dedo.', fn: () => A.posturas([3, 2, 1, 0].map(k => P(DEDO[k][1])), { arp: 0.12, paso: 1.3 }) },
      vals: () => ({ n1: N(7) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Las cuerdas 4ª, 3ª y 2ª al aire son {n1}, {n2} y {n3}: un acorde de {n2}. Pon un dedo en la 1ª cuerda y súbelo traste a traste.', { n1: N(2), n2: N(7), n3: N(11) }));
        A.viaje(cj, { trastes: 5, arp: 0.11, paso: 1.4, paradas: DEDO.map(([q, s], k) => ({
          p: P(s), n: () => nombre(7, q), clase: x => x.c === 1 ? 'nueva' : '',
          texto: () => p('En la 1ª cuerda suena {n1}, y el acorde se llama {n2}.', { n1: N(4 + k), n2: AC(7, q) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Con la cejilla puesta, el mismo dedo hace lo mismo en otro tono. Muévela y mira los cuatro nombres.'));
        const m = G.mastil(cj, { trastes: 12 });
        const f = fila(cj), texto = div(cj, 'explica');
        let cej = 0, k = 0;
        const post = i => P(DEDO[i][1]).map(x => x < 0 ? x : x + cej);
        const fichas = M.el('<div class="fichas" translate="no"></div>');
        function pintar(sonar) {
          m.postura(post(k), { clase: x => x.c === 1 ? 'nueva' : '', bemol: G.bemolAcorde(7 + cej, '') });
          fichas.innerHTML = DEDO.map(d => `<button type="button" class="ficha">${nombre(7 + cej, d[0])}</button>`).join('');
          fichas.querySelectorAll('.ficha').forEach((b, i) => { b.classList.toggle('ahora', i === k); b.addEventListener('click', () => { k = i; pintar(true); }); });
          texto.innerHTML = p(cej ? 'Cejilla en el traste {n1}: la casa es ahora {n2}.' : 'Sin cejilla: la casa es {n2}.', { n1: `<b>${cej}</b>`, n2: N(7 + cej) });
          if (sonar) A.posturas([post(k)], { arp: 0.1 });
        }
        const mover = d => { cej = Math.max(0, Math.min(8, cej + d)); pintar(true); };
        f.appendChild(boton('<span>Bajar un traste</span>', () => mover(-1)));
        f.appendChild(boton('<span>Subir un traste</span>', () => mover(1)));
        f.appendChild(fichas);
        pintar();
        A.alCambiarNotacion(() => pintar());
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: suena uno de los cuatro acordes. Escucha la nota más aguda.'));
        let antes = -1;
        A.reto(cj, {
          id: 'un-dedo', rondas: 6,
          pregunta() {
            let k; do { k = A.azar(4); } while (k === antes); antes = k;
            return {
              tipo: 'opcion', respuesta: k, porNota: pc => pc >= 4 && pc <= 7 ? pc - 4 : null,
              opciones: [0, 1, 2, 3].map(i => ({ v: i, html: i ? t('Traste {n1}', { n1: i }) : t('Al aire') })),
              texto: p('¿Dónde está el dedo de la 1ª cuerda?'),
              respuestaHtml: k ? t('Traste {n1}', { n1: k }) : t('Al aire'),
              explicar: AC(7, DEDO[k][0]) + '.',
              sonar: () => A.posturas([P(DEDO[k][1])], { arp: 0.2 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('En la primera rueda el dedo baja traste a traste y te empuja hasta {n1}. En la segunda va y vuelve sin salir de {n2}. Tócalas a la vez que la app.', { n1: AC(0, ''), n2: AC(7, '') }));
        const m = G.mastil(cj, { trastes: 5 });
        const r1 = [sol(3), sol(2), sol(1), [0, '']], r2 = [sol(3), sol(0), sol(1), sol(0)];
        A.ruedas(cj, { tempo: 84, arpegio: true, ruedas: [r1, r2].map(r => ({ nombre: () => nombres(r), acordes: r })),
          alElegir: r => mira(m)(r.acordes[0]), alAcorde: mira(m) });
      } }
    ]
  });

  // =====================================================================
  // La cejilla de un dedo
  // =====================================================================
  const barra = (f, bajo) => P(`${bajo === 6 ? 0 : 'x'} ${bajo === 5 ? 0 : 'x'} ${f} ${f} ${f} x`);
  const deBarra = pc => mod(pc - 7) || 12;                                   // traste donde la 3ª cuerda da esa nota
  const tumbado = (pc, bajo) => [pc, '', null, null, barra(deBarra(pc), bajo)];
  A.leccion({
    id: 'cejilla-un-dedo', titulo: 'La cejilla de un dedo',
    resumen: 'Tumba un dedo sobre tres cuerdas y sale siempre un acorde mayor, en cualquier traste.',
    para: {
      escena: 'Las cejillas completas te cansan la mano y dejas canciones a medias por culpa de un acorde.',
      como: 'Es un sello: la misma huella en cada traste. Solo cambia dónde lo pones.',
      podras: ['Tocar cualquier acorde mayor con un dedo.', 'Acompañar una canción entera en {n1} con tres trastes.'],
      oir: { texto: '{n1}, {n2}, {n3} y vuelta a casa con un dedo, y el bajo al aire debajo.', fn: () => A.posturas([9, 2, 4, 2, 9].map(x => barra(deBarra(x), 5)), { paso: 1.2 }) },
      vals: () => ({ n1: AC(9, ''), n2: AC(2, ''), n3: AC(4, '') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Tumba el dedo sobre las cuerdas 4ª, 3ª y 2ª. La 5ª al aire queda de fondo.'));
        A.viaje(cj, { paso: 1.3, paradas: [9, 2, 4, 2].map(pc => ({
          p: barra(deBarra(pc), 5), n: () => nombre(pc, ''), bemol: false, clase: x => x.c === 3 ? 'casa' : '',
          texto: () => p('Traste {n1}: {n2}. El nombre lo da la 3ª cuerda.', { n1: deBarra(pc), n2: AC(pc, '') })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Funciona porque esas tres cuerdas al aire ya son un acorde mayor. El dedo hace de cejuela y lo sube entero. Pasea por el mástil.'));
        const m = G.mastil(cj, { trastes: 12 });
        const f = fila(cj), texto = div(cj, 'explica');
        let fr = 1;
        function pintar(sonar) {
          m.postura(barra(fr), { clase: x => x.c === 3 ? 'casa' : '', bemol: G.bemolAcorde(7 + fr, '') });
          texto.innerHTML = p('Traste {n1}: {n2}. El nombre lo da la 3ª cuerda.', { n1: fr, n2: AC(7 + fr, '') });
          if (sonar) A.posturas([barra(fr)]);
        }
        f.appendChild(boton('<span>Bajar un traste</span>', () => { fr = Math.max(1, fr - 1); pintar(true); }));
        f.appendChild(boton('<span>Subir un traste</span>', () => { fr = Math.min(12, fr + 1); pintar(true); }));
        pintar();
        A.alCambiarNotacion(() => pintar());
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La app pide un acorde y tú buscas el traste. Cuenta por la 3ª cuerda, que al aire es {n1}.', { n1: N(7) }));
        const TODOS = [8, 9, 10, 11, 0, 2, 3, 4, 5];
        A.reto(cj, {
          id: 'cejilla-un-dedo', rondas: 6,
          pregunta() {
            const pc = TODOS[A.azar(TODOS.length)], ok = deBarra(pc);
            const otros = A.mezclar([-3, -2, -1, 1, 2, 3].map(d => ok + d).filter(x => x > 0 && x < 13)).slice(0, 3);
            return {
              tipo: 'opcion', respuesta: ok,
              opciones: otros.concat(ok).sort((a, b) => a - b).map(v => ({ v, html: t('Traste {n1}', { n1: v }) })),
              texto: p('¿En qué traste tumbas el dedo para tocar {n1}?', { n1: AC(pc, '') }),
              respuestaHtml: t('Traste {n1}', { n1: ok }),
              sonar: () => A.posturas([barra(ok)])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Tres acordes por canción. En la primera rueda deja sonar la 5ª al aire; en la segunda, la 6ª.'));
        const m = G.mastil(cj, { trastes: 12 });
        const r1 = [tumbado(9, 5), tumbado(2, 5), tumbado(4, 5), tumbado(2, 5)], r2 = [tumbado(4, 6), tumbado(9, 6), tumbado(11, 6), tumbado(9, 6)];
        A.ruedas(cj, { tempo: 92, ruedas: [r1, r2].map(r => ({ nombre: () => nombres(r), acordes: r })),
          alElegir: r => mira(m)(r.acordes[0]), alAcorde: mira(m) });
      } }
    ]
  });

  // =====================================================================
  // Dos notas que valen por un acorde (décimas)
  // =====================================================================
  // fundamental en la 5ª, tercera una octava más arriba en la 2ª y la 3ª al aire en medio
  const decima = (f, menor) => P(`x ${f} x 0 ${f + (menor ? 1 : 2)} x`);
  const DEC = [[3, 0, ''], [5, 2, 'm'], [7, 4, 'm'], [8, 5, ''], [10, 7, '']];
  const dec = (pc, q) => [pc, q, null, null, decima(mod(pc - 9) || 12, q === 'm')];
  A.leccion({
    id: 'decimas', titulo: 'Dos notas que valen por un acorde',
    resumen: 'La casa abajo y la tercera arriba. Mayor o menor se ve en la distancia entre dos dedos.',
    para: {
      escena: 'Quieres tocar algo delicado, tú solo, y los acordes enteros te suenan a rasgueo de fogata.',
      como: 'Un acorde es una foto de grupo. Con la primera cara y la que sonríe o llora ya sabes quiénes son.',
      podras: ['Subir por el mástil tocando acordes con dos dedos.', 'Ver si un acorde es mayor o menor sin pensar en nombres.'],
      oir: { texto: 'Dos dedos que suben y la 3ª cuerda al aire en medio. Parecen dos guitarras.', fn: () => A.posturas(DEC.map(d => decima(d[0], d[2] === 'm')), { arp: 0.2, paso: 1.3 }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Un dedo en la 5ª cuerda y otro en la 2ª. La 3ª al aire lo llena todo.'));
        A.viaje(cj, { paso: 1.5, arp: 0.2, paradas: DEC.map(([f, pc, q]) => ({
          p: decima(f, q === 'm'), n: () => nombre(pc, q), clase: x => x.c === 5 ? 'casa' : x.c === 2 ? 'nueva' : 'tenue',
          texto: () => p(q ? 'Dedos a un traste de distancia: {n1} es menor.' : 'Dedos a dos trastes de distancia: {n1} es mayor.', { n1: AC(pc, q) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige la nota grave y cambia solo el dedo de arriba. Un traste separa la alegría de la pena.'));
        const m = G.mastil(cj, { trastes: 12 });
        const f = fila(cj), texto = div(cj, 'explica');
        let fr = 3, q = '';
        function pintar(sonar) {
          const pc = mod(9 + fr);
          m.postura(decima(fr, q === 'm'), { clase: x => x.c === 5 ? 'casa' : x.c === 2 ? 'nueva' : 'tenue', bemol: G.bemolAcorde(pc, q) });
          bM.classList.toggle('activo', !q); bm.classList.toggle('activo', !!q);
          texto.innerHTML = p(q ? 'Dedos a un traste de distancia: {n1} es menor.' : 'Dedos a dos trastes de distancia: {n1} es mayor.', { n1: AC(pc, q) });
          if (sonar) A.posturas([decima(fr, q === 'm')], { arp: 0.2 });
        }
        const bM = boton('<span>Mayor</span>', () => { q = ''; pintar(true); }), bm = boton('<span>Menor</span>', () => { q = 'm'; pintar(true); });
        f.appendChild(boton('<span>Bajar un traste</span>', () => { fr = Math.max(1, fr - 1); pintar(true); }));
        f.appendChild(boton('<span>Subir un traste</span>', () => { fr = Math.min(10, fr + 1); pintar(true); }));
        f.appendChild(bM); f.appendChild(bm);
        pintar();
        A.alCambiarNotacion(() => pintar());
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p(SEIS));
        A.reto(cj, {
          id: 'decimas', rondas: 6,
          pregunta() {
            const f = [1, 2, 3, 5, 7, 8, 10][A.azar(7)], menor = A.azar(2) === 1, pc = mod(9 + f), q = menor ? 'm' : '';
            const r = mod(pc + (menor ? 3 : 4)), bm = G.bemolAcorde(pc, q);
            return {
              tipo: 'nota', bemol: bm, respuesta: r,
              texto: p('La nota grave es {n1}. Toca la de arriba para que salga {n2}.', { n1: N(pc, bm), n2: AC(pc, q) }),
              respuestaHtml: N(r, bm),
              sonar: () => G.pulsar(G.midi(5, f), { vol: 0.45 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pulgar para la 5ª, índice para la 3ª y medio para la 2ª. Toca despacio y deja que las notas se junten.'));
        const m = G.mastil(cj, { trastes: 14 });
        const r1 = [dec(0, ''), dec(2, 'm'), dec(4, 'm'), dec(5, '')], r2 = [dec(7, ''), dec(5, ''), dec(4, 'm'), dec(2, 'm')];
        A.ruedas(cj, { tempo: 80, arpegio: true, ruedas: [r1, r2].map(r => ({ nombre: () => nombres(r), acordes: r })),
          alElegir: r => mira(m)(r.acordes[0]), alAcorde: mira(m) });
      } }
    ]
  });

  // =====================================================================
  // El esqueleto del acorde (tercera y séptima)
  // =====================================================================
  const hueso = (a, b) => P(`x x ${a} ${b} x x`);
  // [pc, calidad, traste 4ª, traste 3ª, bajo de la app]
  const H = { La7: [9, '7', 5, 6, 45], Re7: [2, '7', 4, 5, 50], Mi7: [4, '7', 6, 7, 40], Rem7: [2, 'm7', 3, 5, 50], Remaj7: [2, 'maj7', 4, 6, 50], Sol7: [7, '7', 3, 4, 43], Domaj7: [0, 'maj7', 2, 4, 48] };
  const ac7 = h => [h[0], h[1], null, null, hueso(h[2], h[3]), h[4]];
  const tercera = h => mod(h[0] + (h[1] === 'm7' ? 3 : 4));
  const claseH = h => x => mod(x.midi) === tercera(h) ? 'casa' : 'nueva';
  A.leccion({
    id: 'esqueleto', titulo: 'El esqueleto del acorde',
    resumen: 'Tercera y séptima, y nada más. Un blues entero con una figura que se mueve un traste.',
    para: {
      escena: 'Tocas con un bajo o con otra guitarra y, entre todos, aquello suena a barro.',
      como: 'Del acorde quitas la carne y dejas los huesos: dos notas que dicen de qué tipo es. El bajo pone el nombre.',
      podras: ['Acompañar a otros sin taparlos.', 'Tocar un blues moviendo dos dedos un traste.'],
      oir: { texto: 'Un blues en {n1}: el bajo lo pone la app y la guitarra toca solo dos notas.', fn: () => { const l = [H.La7, H.Re7, H.La7, H.Mi7, H.Re7, H.La7]; A.posturas(l.map(h => hueso(h[2], h[3])), { bajos: l.map(h => h[4]), paso: 1.1 }); } },
      vals: () => ({ n1: N(9) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Dos dedos, en las cuerdas 4ª y 3ª. En amarillo la tercera, en rosa la séptima.'));
        A.viaje(cj, { trastes: 9, paso: 1.4, paradas: [H.La7, H.Re7, H.La7, H.Mi7].map(h => ({
          p: hueso(h[2], h[3]), bajo: h[4], n: () => nombre(h[0], h[1]), clase: claseH(h), bemol: false,
          texto: () => p('{n1}: la tercera es {n2} y la séptima es {n3}. Con el siguiente acorde se cambian el papel.', { n1: AC(h[0], h[1]), n2: N(tercera(h), false), n3: N(h[0] + 10, false) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cada hueso tiene su trabajo. La tercera dice si es alegre o triste; la séptima, si está en calma o quiere moverse.'));
        A.viaje(cj, { trastes: 9, paso: 1.6, paradas: [
          [H.Remaj7, 'Séptima a un traste de la casa: calma.'],
          [H.Re7, 'La séptima baja un traste: ahora quiere moverse.'],
          [H.Rem7, 'Baja también la tercera: se pone triste y suave.']
        ].map(([h, tx]) => ({ p: hueso(h[2], h[3]), bajo: h[4], n: () => nombre(h[0], h[1]), clase: claseH(h), bemol: h === H.Rem7, texto: () => p(tx) })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p(SEIS));
        const SIETES = [9, 2, 4, 7, 0, 5];
        A.reto(cj, {
          id: 'esqueleto', rondas: 6,
          pregunta(i) {
            if (i % 2) {
              const [a, b] = [[H.La7, H.Re7], [H.La7, H.Mi7], [H.Re7, H.La7], [H.Mi7, H.La7]][A.azar(4)];
              const sube = b[2] > a[2];
              return {
                tipo: 'opcion', respuesta: sube ? 's' : 'b',
                opciones: [{ v: 's', texto: 'Subir un traste' }, { v: 'b', texto: 'Bajar un traste' }],
                texto: p('De {n1} a {n2}: ¿qué hace la figura?', { n1: AC(a[0], a[1]), n2: AC(b[0], b[1]) }),
                respuestaHtml: t(sube ? 'Subir un traste' : 'Bajar un traste'),
                sonar: () => A.posturas([hueso(a[2], a[3]), hueso(b[2], b[3])], { bajos: [a[4], b[4]], paso: 1 })
              };
            }
            const pc = SIETES[A.azar(SIETES.length)], h = [mod(pc + 4), mod(pc + 10)], bm = pc === 0 || pc === 5;
            return {
              tipo: 'nota', bemol: bm, respuesta: h[0], comprobar: x => h.indexOf(x) >= 0,
              texto: p('Toca uno de los dos huesos de {n1}: la tercera o la séptima.', { n1: AC(pc, '7') }),
              respuestaHtml: h.map(x => N(x, bm)).join(' / '),
              sonar: () => G.rasguear(G.postura(pc, '7'))
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La app pone el bajo. Tú, dos notas cortas, y silencio entre golpe y golpe.'));
        const m = G.mastil(cj, { trastes: 9 });
        const ver = a => { const h = Object.values(H).find(x => x[0] === a[0] && x[1] === a[1]); m.postura(a[4], { clase: claseH(h), bemol: h === H.Rem7 }); };
        A.ruedas(cj, { tempo: 96, ruedas: [
          { nombre: t('Blues en La'), acordes: [H.La7, H.Re7, H.La7, H.Mi7].map(ac7) },
          { nombre: t('ii – V – I en Do'), acordes: [H.Rem7, H.Sol7, H.Domaj7, H.Domaj7].map(ac7) }
        ], alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // Cambiar una sola nota
  // =====================================================================
  const CAD = [[0, '', 'x x x 0 1 0'], [9, 'm', 'x x x 2 1 0'], [5, '', 'x x x 2 1 1'], [2, 'm', 'x x x 2 3 1'], [11, 'dim', 'x x x 4 3 1'], [7, '', 'x x x 4 3 3'], [4, 'm', 'x x x 4 5 3'], [0, '', 'x x x 5 5 3']];
  const pcs = k => G.puntosDe(P(CAD[k][2])).map(x => mod(x.midi));
  // de la parada k-1 a la k: [nota que se va, nota que llega]
  const cambio = k => { const a = pcs(k - 1), b = pcs(k), i = a.findIndex((x, j) => x !== b[j]); return [a[i], b[i], i]; };
  const cad = k => [CAD[k][0], CAD[k][1], null, null, P(CAD[k][2])];
  A.leccion({
    id: 'una-nota', titulo: 'Cambiar una sola nota',
    resumen: 'Los siete acordes de un tono en tres cuerdas: de cada uno al siguiente se mueve un solo dedo.',
    para: {
      escena: 'Cambias de acorde y la mano salta de un lado a otro. Se oyen los saltos, no la música.',
      como: 'Es una escalera: un pie se mueve mientras el otro se queda. Nunca los dos a la vez.',
      podras: ['Enlazar acordes sin saltos.', 'Poner acordes agudos y claros encima de otra guitarra.'],
      oir: { texto: 'Los siete acordes de {n1} mayor y vuelta a {n1}, más arriba. En cada paso cambia una nota.', fn: () => A.posturas(CAD.map(c => P(c[2])), { arp: 0.14, paso: 1.1 }) },
      vals: () => ({ n1: N(0) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Solo las tres cuerdas agudas. En rosa, la nota que acaba de llegar. Las otras dos no se mueven.'));
        A.viaje(cj, { trastes: 7, arp: 0.14, paso: 1.2, paradas: CAD.map(([pc, q, s], k) => ({
          p: P(s), n: () => nombre(pc, q), clase: x => k && x.c === 3 - cambio(k)[2] ? 'nueva' : '',
          texto: () => k ? p('{n1} se va y llega {n2}: ya es {n3}.', { n1: N(cambio(k)[0]), n2: N(cambio(k)[1]), n3: AC(pc, q) }) : p('Empieza en {n1}: {n2}', { n1: AC(0, ''), n2: pcs(0).map(x => N(x)).join(' ') })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El secreto: si los nombres de dos acordes están a tres notas de distancia, contando las dos, comparten dos notas de tres. Pulsa un acorde y mira sus vecinos en el mástil.'));
        const m = G.mastil(cj, { trastes: 7 });
        const fichas = div(cj, 'fichas'), texto = div(cj, 'explica');
        fichas.setAttribute('translate', 'no');
        let k = 0;
        function pintar(sonar) {
          fichas.innerHTML = CAD.slice(0, 7).map(c => `<button type="button" class="ficha">${nombre(c[0], c[1])}</button>`).join('');
          fichas.querySelectorAll('.ficha').forEach((b, i) => { b.classList.toggle('ahora', i === k); b.addEventListener('click', () => { k = i; pintar(true); }); });
          m.postura(P(CAD[k][2]));
          const comun = pcs(k).filter(x => pcs(k + 1).indexOf(x) >= 0);
          const [va, viene, i] = cambio(k + 1);
          m.marcar([{ c: 3 - i, t: P(CAD[k + 1][2])[3 + i], texto: G.nombreNota(viene), clase: 'vieja' }], { conservar: true });
          texto.innerHTML = p('{n1} y {n2} comparten {n3} y {n4}. Cambia {n5} por {n6} y ya has cruzado.', { n1: AC(CAD[k][0], CAD[k][1]), n2: AC(CAD[k + 1][0], CAD[k + 1][1]), n3: N(comun[0]), n4: N(comun[1]), n5: N(va), n6: N(viene) });
          if (sonar) A.posturas([P(CAD[k][2]), P(CAD[k + 1][2])], { arp: 0.12, paso: 1 });
        }
        pintar();
        A.alCambiarNotacion(() => pintar());
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p(SEIS));
        let antes = 0;
        A.reto(cj, {
          id: 'una-nota', rondas: 6,
          pregunta() {
            let k; do { k = 1 + A.azar(7); } while (k === antes); antes = k;
            const [, viene] = cambio(k);
            return {
              tipo: 'nota', bemol: false, respuesta: viene,
              texto: p('Estás en {n1} ({n2}) y viene {n3}. ¿Qué nota llega?', { n1: AC(CAD[k - 1][0], CAD[k - 1][1]), n2: pcs(k - 1).map(x => N(x)).join(' '), n3: AC(CAD[k][0], CAD[k][1]) }),
              respuestaHtml: N(viene),
              sonar: () => A.posturas([P(CAD[k - 1][2]), P(CAD[k][2])], { arp: 0.16, paso: 1 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Ruedas en las que solo cambia una nota cada vez. Deja quietos los dedos que no tengan que moverse.'));
        const m = G.mastil(cj, { trastes: 7 });
        const rs = [[0, 1, 2, 3], [1, 2, 3, 2], [3, 4, 5, 6]].map(l => l.map(cad));
        A.ruedas(cj, { tempo: 88, arpegio: true, ruedas: rs.map(r => ({ nombre: () => nombres(r), acordes: r })),
          alElegir: r => mira(m)(r.acordes[0]), alAcorde: mira(m) });
      } }
    ]
  });

  // =====================================================================
  // Dos dedos que viajan, cuerdas que se quedan
  // =====================================================================
  const viajera = f => P(`0 ${f} ${f} 0 0 0`);
  const PARADAS = [[2, 4, 'm'], [5, 4, 'm7'], [7, 4, 'm(add11)'], [9, 4, 'm(add9)'], [10, 0, 'maj7']];
  const parada = f => { const x = PARADAS.find(y => y[0] === f); return [x[1], x[2], null, null, viajera(f)]; };
  const dedos = x => x.t > 0 ? 'nueva' : '';
  A.leccion({
    id: 'dos-dedos', titulo: 'Dos dedos que viajan',
    resumen: 'La forma de Mi menor sube por el mástil y las otras cuatro cuerdas siguen al aire.',
    para: {
      escena: 'Oyes introducciones que suenan enormes y piensas que esa mano hace cosas imposibles.',
      como: 'Es un ascensor con las puertas abiertas: tú subes y el paisaje, que son las cuerdas al aire, no se mueve.',
      podras: ['Hacer una introducción con dos dedos.', 'Sacar acordes de nombre largo sin estudiarlos uno a uno.'],
      oir: { texto: 'Cinco paradas y vuelta a {n1}. Los dos dedos nunca cambian de forma.', fn: () => A.posturas([2, 5, 7, 9, 10, 2].map(viajera), { arp: 0.11, paso: 1.7 }) },
      vals: () => ({ n1: AC(4, 'm') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pon {n1} con dos dedos y súbelos juntos, sin levantar la forma. Para en estos trastes.', { n1: AC(4, 'm') }));
        A.viaje(cj, { arp: 0.11, paso: 1.8, paradas: PARADAS.map(([f, pc, q]) => ({
          p: viajera(f), bemol: false, n: () => nombre(pc, q), clase: dedos,
          texto: () => p('Traste {n1}: los dedos ponen {n2} y {n3}. El resto suena al aire.', { n1: f, n2: N(9 + f, false), n3: N(2 + f, false) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Muda los dedos a las cuerdas 4ª y 3ª y deja la 5ª al aire de bajo. El truco es el mismo y el paisaje es otro.'));
        A.viaje(cj, { arp: 0.12, paso: 1.7, paradas: [[2, 'sus2'], [5, 'm9'], [9, 'sus2']].map(([f, q]) => ({
          p: P(`x 0 ${f} ${f} 0 0`), bemol: false, n: () => nombre(9, q), clase: dedos,
          texto: () => p('Traste {n1}: los dedos ponen {n2} y {n3}. El resto suena al aire.', { n1: f, n2: N(2 + f, false), n3: N(7 + f, false) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: suena {n1} abajo y luego una parada. ¿Hasta dónde han subido los dedos?', { n1: AC(4, 'm') }));
        let antes = 0;
        A.reto(cj, {
          id: 'dos-dedos', rondas: 5,
          pregunta() {
            let f; do { f = [5, 7, 10][A.azar(3)]; } while (f === antes); antes = f;
            return {
              tipo: 'opcion', respuesta: f, opciones: [5, 7, 10].map(v => ({ v, html: t('Traste {n1}', { n1: v }) })),
              texto: p('¿En qué traste están los dedos?'), respuestaHtml: t('Traste {n1}', { n1: f }),
              sonar: () => A.posturas([viajera(2), viajera(f)], { arp: 0.13, paso: 1.3 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Monta tu rueda: pulsa las paradas en el orden que quieras y la app la repite para que toques encima.'));
        const f = fila(cj), m = G.mastil(cj, { trastes: 12 }), zona = div(cj);
        let mia = [2, 10, 7, 5], limpia = false, rd = null;
        const poner = () => {
          if (rd) rd.parar();
          zona.innerHTML = '';
          const ac = mia.map(parada);
          rd = A.ruedas(zona, { tempo: 84, arpegio: true, ruedas: [{ nombre: () => nombres(ac), acordes: ac }], alElegir: r => mira(m)(r.acordes[0]), alAcorde: mira(m) });
        };
        PARADAS.forEach(([tr]) => f.appendChild(boton(`<span translate="no">${t('Traste {n1}', { n1: tr })}</span>`, () => {
          mia = limpia && mia.length < 8 ? mia.concat(tr) : [tr]; limpia = true; poner();
        })));
        f.appendChild(boton('↺ <span>Empezar de cero</span>', () => { mia = [2]; limpia = true; poner(); }));
        poner();
      } }
    ]
  });

  // =====================================================================
  // La forma de Mi sale de paseo
  // =====================================================================
  const formaMi = f => P(`0 ${f} ${f} ${f - 1} 0 0`);
  const MI = { 2: [4, ''], 3: [5, ''], 5: [7, '6'], 7: [9, '(add9)'] };
  // roza: un dedo queda a un traste de una nota que suena al aire (Mi o Si)
  const choque = f => { for (const x of [9 + f, 2 + f, 7 + f - 1].map(mod)) for (const a of [4, 11]) if (mod(x - a) === 1 || mod(a - x) === 1) return [x, a]; return null; };
  const rueMi = l => l.map(f => MI[f].concat([null, null, formaMi(f)]));
  A.leccion({
    id: 'forma-mi', titulo: 'La forma de Mi sale de paseo',
    resumen: 'Tres dedos que suben sin cejilla. Un traste arriba está el sonido flamenco.',
    para: {
      escena: 'Tu {n2} con cejilla está bien puesto, pero no suena como el de los guitarristas flamencos.',
      como: 'Es una vela al lado de una ventana: las cuerdas al aire son la corriente. A veces la llama brilla y a veces tiembla.',
      podras: ['Tocar el {n2} flamenco sin cejilla.', 'Saber por qué unas posturas brillan y otras rozan, y usar las dos.'],
      oir: { texto: 'La bajada flamenca hasta {n1} con una sola forma de la mano.', fn: () => A.posturas([7, 5, 3, 2].map(formaMi), { paso: 1.4 }) },
      vals: () => ({ n1: AC(4, ''), n2: AC(5, '') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pon {n1} y sube los tres dedos juntos, sin cejilla. Las cuerdas 6ª, 2ª y 1ª siguen al aire.', { n1: AC(4, '') }));
        A.viaje(cj, { trastes: 8, paso: 1.5, paradas: [2, 3, 5, 7].map(f => ({
          p: formaMi(f), bemol: false, n: () => nombre(MI[f][0], MI[f][1]), clase: dedos,
          texto: () => f === 3 ? p('Este es el {n1} flamenco: con {n2} y {n3} al aire. Es la puerta de la lección 8.', { n1: AC(5, ''), n2: N(11), n3: N(4) }) : p('Traste {n1}: {n2}.', { n1: f, n2: AC(MI[f][0], MI[f][1]) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('¿Por qué unas rozan? Porque un dedo cae a un traste de una nota que ya suena al aire. Pasea y compruébalo.'));
        const m = G.mastil(cj, { trastes: 12 }), f = fila(cj), texto = div(cj, 'explica');
        let fr = 3;
        function pintar(sonar) {
          const c = choque(fr);
          m.postura(formaMi(fr), { bemol: false, clase: x => c && mod(x.midi) === c[0] ? 'nueva' : c && mod(x.midi) === c[1] && x.t === 0 ? 'casa' : '' });
          texto.innerHTML = c ? p('Traste {n1}: {n2} está pegado a {n3}, que suena al aire. Roza.', { n1: fr, n2: N(c[0], false), n3: N(c[1], false) }) : p('Traste {n1}: ningún dedo choca con las cuerdas al aire. Brilla.', { n1: fr });
          if (sonar) A.posturas([formaMi(fr)], { arp: 0.1 });
        }
        f.appendChild(boton('<span>Bajar un traste</span>', () => { fr = Math.max(2, fr - 1); pintar(true); }));
        f.appendChild(boton('<span>Subir un traste</span>', () => { fr = Math.min(12, fr + 1); pintar(true); }));
        pintar();
        A.alCambiarNotacion(() => pintar());
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: suena una parada. ¿Roza o brilla? Rozar no es malo: es tensión.'));
        A.reto(cj, {
          id: 'forma-mi', rondas: 6,
          pregunta() {
            const roza = A.azar(2) === 1, f = roza ? [3, 4, 6, 8][A.azar(4)] : [2, 5, 7, 12][A.azar(4)];
            return {
              tipo: 'opcion', respuesta: roza, opciones: [{ v: true, texto: 'Roza' }, { v: false, texto: 'Brilla' }],
              texto: p('¿Roza o brilla?'), respuestaHtml: t(roza ? 'Roza' : 'Brilla'), explicar: t('Traste {n1}', { n1: f }) + '.',
              sonar: () => A.posturas([formaMi(f)], { arp: 0.12 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La primera rueda es la cadencia andaluza con una sola forma. La segunda va y viene entre la casa y la puerta.'));
        const m = G.mastil(cj, { trastes: 8 });
        const r2 = rueMi([2, 3, 5, 3]);
        A.ruedas(cj, { tempo: 88, ruedas: [{ nombre: t('Cadencia andaluza'), acordes: rueMi([7, 5, 3, 2]) }, { nombre: () => nombres(r2), acordes: r2 }],
          alElegir: r => mira(m)(r.acordes[0]), alAcorde: mira(m) });
      } }
    ]
  });
})();
