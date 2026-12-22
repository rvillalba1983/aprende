/*
 * lecciones-7.js — Aprende: ritmos de mano derecha que parecen raros y tienen lógica (Lito, 21 y 22-dic).
 * Se explica por qué suenan así, con la tira de ritmo común (tira-ritmo.js); no son ejercicios diarios.
 * Las casillas se cuentan desde 0 en el código y desde 1 en los textos.
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende, T = window.TiraRitmo;
  const { t, p, P } = A;
  const N = G.nota, AC = G.acorde;
  const nombres = l => l.map(a => G.nombreAcorde(a[0], a[1])).join(' · ');
  const mira = m => a => m.postura(a[4] || G.postura(a[0], a[1]), { bemol: G.bemolAcorde(a[0], a[1]) });
  const LAm = G.postura(9, 'm'), MI = G.postura(4, ''), FA = P('0 3 3 2 0 0');     // el Fa flamenco, sin cejilla

  // ---------- filas de la tira ----------
  const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const marcas = (n, l, clase) => serie(n, i => l.includes(i) ? clase || 'acento' : '');
  const flechas = n => serie(n, i => i % 2 ? '↑' : '↓');
  const mano = (n, ac, celdas) => [{ celdas: celdas || flechas(n), clases: marcas(n, ac) }];
  const voz = (nombre, n, l, clase) => ({ nombre, celdas: serie(n, i => l.includes(i) ? '●' : ''), clases: marcas(n, l, clase) });
  const grupos = l => l.join(' + ');
  const desde = l => l.reduce((r, x) => { r.push(r[r.length - 1] + x); return r; }, [0]).slice(0, -1);   // grupos -> casillas con acento

  // ---------- golpes ----------
  const agudas = pos => pos.map((x, i) => i < 3 ? -1 : x);
  // la mano que no para: fuerte en los acentos, rozando las cuerdas agudas en lo demás
  function roce(pos, tt, fuerte, arriba, d) {
    G.rasguear(fuerte ? pos : agudas(pos), { t: tt, vol: fuerte ? 0.34 : 0.09, arriba, dur: fuerte ? d * 2.2 : 0.15, paso: fuerte ? 0.012 : 0.006 });
  }
  const uno = tt => T.seco(tt, { frec: 1000, vol: 0.9 });
  const compas = (pos, ac, o) => (i, tt, v, d) => {
    roce(pos, tt, ac.includes(i), o && o.manos ? o.manos[i] === '↑' : i % 2 === 1, d);
    if (!i && !(o && o.sinUno)) uno(tt);
  };
  const chasquido = tt => { G.rasguear(agudas(LAm), { t: tt, vol: 0.16, dur: 0.1, paso: 0.004 }); T.seco(tt, { frec: 2600, vol: 0.7 }); };
  const bajoDe = pos => G.puntosDe(pos)[0].midi;
  const cuerda = (pos, c) => G.midi(c, Math.max(0, pos[6 - c]));

  // rueda de acordes con el mástil encima; l: listas de [pc, calidad…]
  function rueda(cj, l, o) {
    const m = G.mastil(cj, { trastes: 5 });
    A.ruedas(cj, { tempo: o.tempo, ritmo: o.ritmo, ruedas: l.map(r => ({ nombre: o.nombre ? o.nombre(r) : () => nombres(r), acordes: r })), alElegir: r => mira(m)(r.acordes[0]), alAcorde: mira(m) });
  }
  const posDe = a => a[4] || G.postura(a[0], a[1]);
  const fa = [5, '', null, null, FA];
  const opciones = l => l.map(([v, texto]) => ({ v, texto }));
  const numeros = l => l.map(v => ({ v, html: String(v) }));

  // =====================================================================
  // Tres, tres y dos
  // =====================================================================
  const RECTO = [0, 2, 4, 6], TRESILLO = [0, 3, 6];
  A.leccion({
    id: 'tres-tres-dos', titulo: 'Tres, tres y dos',
    resumen: 'Ocho golpes iguales y tres acentos mal repartidos. Con eso un rasgueo ya baila.',
    para: {
      escena: 'Rasgueas abajo y arriba, todo en su sitio, y la canción suena a desfile.',
      como: 'Son ocho escalones y los subes de tres en tres. Como no caben justos, el último salto es de dos, y ahí está la gracia.',
      podras: ['Convertir un rasgueo recto en uno que baila, sin cambiar el movimiento de la mano.', 'Reconocer este ritmo en un son, en un reguetón o en un rock antiguo.'],
      oir: { texto: 'Primero los acentos rectos y después tres, tres y dos. La mano se mueve igual las dos veces.', fn: () => T.tocar({ n: 8, vueltas: 4, paso: 0.22, golpe: (i, tt, v, d) => compas(LAm, v < 2 ? RECTO : TRESILLO)(i, tt, v, d) }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Ocho golpes por compás: la mano baja y sube sin parar. Lo amarillo se toca fuerte y lo demás, apenas rozando.'));
        A.ritmo(cj, { paso: 0.23, patrones: [
          { nombre: 'Recto', n: 8, filas: mano(8, RECTO), golpe: compas(LAm, RECTO), texto: () => p('Acentos en 1, 3, 5 y 7, siempre bajando. Firme, pero no empuja.') },
          { nombre: 'Tres, tres y dos', n: 8, filas: mano(8, TRESILLO), golpe: compas(LAm, TRESILLO), texto: () => p('Acentos en 1, 4 y 7. El segundo cae subiendo, y eso es lo que lo hace bailar.') }
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pulsa las casillas para poner o quitar acentos, también mientras suena. La mano hace siempre lo mismo: solo cambia dónde aprieta.'));
        const ac = new Set(RECTO), texto = M.el('<div class="explica" aria-live="polite"></div>');
        const x = { nombre: 'Tocar', n: 8, golpe: (i, tt, v, d) => compas(LAm, [...ac])(i, tt, v, d), alPulsar(i) { if (!ac.delete(i)) ac.add(i); poner(); const c = r.tira.el.querySelectorAll('.tira-r-c')[i]; if (c) c.focus(); } };
        function poner() {
          x.filas = mano(8, [...ac]);
          if (r) r.tira.poner(x);
          const l = [...ac].sort((a, b) => a - b), g = grupos(l.map((a, k) => (l[k + 1] == null ? l[0] + 8 : l[k + 1]) - a));
          texto.innerHTML = !l.length ? p('Sin acentos no hay ritmo: solo una mano que sube y baja.')
            : l.join() === TRESILLO.join() ? p('Grupos: {n1}. Este reparto se llama tresillo y es la base del son y del reguetón.', { n1: `<b>${g}</b>` })
              : p('Grupos: {n1}. Prueba ahora con 1, 4 y 7.', { n1: `<b>${g}</b>` });
        }
        let r = null;
        poner();
        r = A.ritmo(cj, { paso: 0.23, patrones: [x] });
        cj.appendChild(texto);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: el golpe seco marca el uno. ¿Cómo están repartidos los acentos?'));
        const R = [[2, 2, 2, 2], [3, 3, 2], [2, 3, 3]];
        let antes = -1;
        A.reto(cj, {
          id: 'tres-tres-dos', rondas: 5, sinMicro: true,
          pregunta() {
            let k; do { k = A.azar(3); } while (k === antes); antes = k;
            const pos = [LAm, MI, G.postura(2, 'm')][A.azar(3)];
            return {
              tipo: 'opcion', respuesta: k, opciones: R.map((g, v) => ({ v, html: grupos(g) })),
              texto: p('¿Qué reparto suena?'), respuestaHtml: grupos(R[k]),
              sonar: () => T.tocar({ n: 8, vueltas: 3, paso: 0.22, golpe: compas(pos, desde(R[k])) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Toca a la vez que la app y no pares la mano. Si te pierdes, da solo los tres acentos y deja el resto en silencio.'));
        rueda(cj, [[[9, 'm'], [7, ''], [0, ''], [7, '']], [[0, ''], [5, ''], [7, ''], [5, '']]], { tempo: 120, ritmo: {
          n: 8, paso: 0.5, filas: () => mano(8, TRESILLO), golpe: (i, tt, a, sig, pr, d) => compas(posDe(a), TRESILLO)(i, tt, 0, d)
        } });
      } }
    ]
  });

  // =====================================================================
  // Tres dedos contra cuatro pulsos
  // =====================================================================
  const DEDOS = 'Pim', PIE24 = serie(12, i => i * 2);
  const dedo = (k, tt) => G.pulsar([55, 60, 64][k], { t: tt, vol: k ? 0.26 : 0.5, dur: 0.9 });
  const pie = (i, tt) => { if (i % 2 === 0) T.seco(tt, { frec: i % 8 ? 2000 : 1000, vol: i % 8 ? 0.35 : 0.9 }); };
  const filasDedos = (orden, n) => [{ nombre: 'Dedos', celdas: serie(n, i => DEDOS[orden(i)]), clases: serie(n, i => orden(i) ? '' : 'acento') }, voz('Pie', n, PIE24.filter(i => i < n), 'grave')];
  const seguido = i => i % 3, cortado = i => i % 8 % 3;
  const arpegio = orden => (i, tt) => { dedo(orden(i), tt); pie(i, tt); };
  A.leccion({
    id: 'tres-contra-cuatro', titulo: 'Tres dedos contra cuatro pulsos',
    resumen: 'Pulgar, índice y medio, siempre en el mismo orden. El acento se mueve solo.',
    para: {
      escena: 'Acompañas canciones enteras con el mismo arpegio y a la segunda estrofa ya aburre.',
      como: 'Dos personas pasean juntas y una da los pasos más largos. Salen a la vez, se descolocan y al rato vuelven a pisar a la vez.',
      podras: ['Hacer que un arpegio de tres notas parezca mucho más difícil de lo que es.', 'Saber en qué momento el pulgar vuelve a caer en el uno.'],
      oir: { texto: 'Tres dedos que no cambian de orden, y el pie marcando cuatro por compás.', fn: () => T.tocar({ n: 24, vueltas: 1, paso: 0.19, golpe: arpegio(seguido) }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('P es el pulgar, i el índice y m el medio, cada uno en su cuerda. Cada renglón es un compás.'));
        A.ritmo(cj, { paso: 0.2, patrones: [
          { nombre: 'Los tres compases', n: 24, linea: 8, filas: filasDedos(seguido, 24), golpe: arpegio(seguido), texto: () => p('El primer pulgar cae en el uno. En el segundo compás llega una casilla tarde y en el tercero, dos. En el cuarto vuelve a casa.') }
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('En las canciones se suele cortar: al empezar cada compás se vuelve al pulgar. Compara.'));
        A.ritmo(cj, { paso: 0.2, patrones: [
          { nombre: 'Sin cortar', n: 24, linea: 8, filas: filasDedos(seguido, 24), golpe: arpegio(seguido), texto: () => p('Hipnótico: el dibujo cruza de un compás a otro.') },
          { nombre: 'Cortado', n: 8, filas: filasDedos(cortado, 8), golpe: arpegio(cortado), texto: () => p('Fíjate en los pulgares: caen en 1, 4 y 7. Es otra vez tres, tres y dos.') }
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Sin cortar el dibujo. Cuenta de tres en tres desde el primer pulgar: cada compás tiene ocho notas.'));
        const NOM = ['Pulgar', 'Índice', 'Medio'];
        let antes = 0;
        A.reto(cj, {
          id: 'tres-contra-cuatro', rondas: 5, sinMicro: true,
          pregunta(ronda) {
            let i; do { i = ronda < 2 ? 3 + A.azar(5) : 8 + A.azar(16); } while (i === antes); antes = i;
            return {
              tipo: 'opcion', respuesta: i % 3, opciones: opciones(NOM.map((x, k) => [k, x])),
              texto: p('¿Qué dedo toca la nota {n1} del compás {n2}?', { n1: `<b>${i % 8 + 1}</b>`, n2: `<b>${Math.floor(i / 8) + 1}</b>` }),
              respuestaHtml: t(NOM[i % 3]),
              sonar: () => T.tocar({ n: i + 1, vueltas: 1, paso: 0.2, golpe: arpegio(seguido) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El primer pulgar va al bajo del acorde y los otros dos, a la 3ª cuerda. Índice y medio se quedan en la 2ª y la 1ª.'));
        rueda(cj, [[[0, ''], [9, 'm'], [5, ''], [7, '']], [[7, ''], [4, 'm'], [0, ''], [2, '']]], { tempo: 112, ritmo: {
          n: 8, paso: 0.5, filas: () => filasDedos(cortado, 8).slice(0, 1),
          golpe: (i, tt, a) => { const pos = posDe(a), k = cortado(i); G.pulsar(i ? cuerda(pos, 3 - k) : bajoDe(pos), { t: tt, vol: k ? 0.26 : 0.46, dur: i ? 0.9 : 1.8 }); }
        } });
      } }
    ]
  });

  // =====================================================================
  // El doce
  // =====================================================================
  const RELOJ = [0, 3, 6, 8, 10];                                            // acentos contando desde el 12
  const hora = h => ({ celdas: serie(12, i => String((h + i - 1) % 12 + 1)), clases: serie(12, i => RELOJ.includes((h + i) % 12) ? 'acento' : '') });
  // golpe de guitarra solo en los acentos y palma floja en lo demás; h = hora por la que se empieza
  const doce = (h, ac) => (i, tt, v, d) => {
    const x = (h + i) % 12;
    if ((ac || RELOJ).includes(x)) { G.rasguear(x === 3 || x === 6 ? FA : MI, { t: tt, vol: 0.32, dur: d * 1.8, paso: 0.012 }); T.seco(tt, { frec: 1500, vol: 0.6 }); }
    else T.seco(tt, { frec: 2200, vol: 0.16 });
  };
  const TRES = [0, 3, 6, 9], DOS = [0, 2, 4, 6, 8, 10];
  const filas12 = ac => [{ celdas: hora(12).celdas, clases: marcas(12, ac) }];
  A.leccion({
    id: 'el-doce', titulo: 'El doce: grupos de tres y de dos',
    resumen: 'Doce pulsos iguales en cinco grupos: dos largos y tres cortos. Es el reloj de medio flamenco.',
    para: {
      escena: 'Oyes una bulería, intentas seguirla con el pie y a los cuatro segundos ya no sabes dónde estás.',
      como: 'Es un reloj con las marcas a distinta distancia. La aguja va siempre igual; lo que cambia es el hueco entre marca y marca.',
      podras: ['Contar un compás de doce sin acelerar en los grupos cortos.', 'Ver que la bulería, la soleá y la seguiriya comparten reloj.'],
      oir: { texto: 'Dos vueltas al reloj desde el 12. La aguja no acelera nunca.', fn: () => T.tocar({ n: 12, vueltas: 2, paso: 0.24, golpe: doce(0) }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La aguja avanza siempre a la misma velocidad. Escucha los grupos por separado y después mezclados.'));
        A.ritmo(cj, { paso: 0.25, patrones: [
          { nombre: 'De tres en tres', n: 12, filas: filas12(TRES), golpe: doce(0, TRES), texto: () => p('Cuatro grupos de tres: suena a vals.') },
          { nombre: 'De dos en dos', n: 12, filas: filas12(DOS), golpe: doce(0, DOS), texto: () => p('Seis grupos de dos: suena a marcha.') },
          { nombre: 'Mezclados', n: 12, filas: filas12(RELOJ), golpe: doce(0), texto: () => p('Dos de tres y tres de dos. Los acentos caen en 12, 3, 6, 8 y 10.') }
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cambia el número por el que empiezas y cambia el palo. Los acentos no se mueven del reloj. Es una manera muy usada de contarlos; hay otras.'));
        A.ritmo(cj, { patrones: [
          { nombre: 'Bulería', n: 12, paso: 0.24, filas: [hora(12)], golpe: doce(0), texto: () => p('Empieza en el 12, con acento: {n1}.', { n1: '3 + 3 + 2 + 2 + 2' }) },
          { nombre: 'Soleá', n: 12, paso: 0.5, filas: [hora(1)], golpe: doce(1), texto: () => p('Empieza en el 1, sin acento: el primero llega en el 3. Va mucho más despacio.') },
          { nombre: 'Seguiriya', n: 12, paso: 0.34, filas: [hora(8)], golpe: doce(8), texto: () => p('Empieza en el 8: {n1}. Se siente como cinco golpes, unos cortos y otros largos.', { n1: '2 + 2 + 3 + 3 + 2' }) }
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Tres preguntas de oído y tres de reloj.'));
        const L = [[TRES, 'De tres en tres'], [DOS, 'De dos en dos'], [RELOJ, 'Mezclados']], H = [12, 3, 6, 8, 10];
        const oidos = A.mezclar([0, 1, 2]), horas = A.mezclar([0, 1, 2, 3, 4]);
        A.reto(cj, {
          id: 'el-doce', rondas: 6, sinMicro: true,
          pregunta(i) {
            const j = Math.floor(i / 2);
            if (i % 2 === 0) {
              const k = oidos[j];
              return {
                tipo: 'opcion', respuesta: k, opciones: opciones(L.map((x, v) => [v, x[1]])), texto: p('¿Cómo van los grupos?'), respuestaHtml: t(L[k][1]),
                sonar: () => T.tocar({ n: 12, vueltas: 2, paso: 0.22, golpe: doce(0, L[k][0]) })
              };
            }
            const k = horas[j], ok = H[(k + 1) % 5];
            return {
              tipo: 'opcion', respuesta: ok, opciones: numeros([3, 6, 8, 10, 12]),
              texto: p('Acabas de marcar el {n1}. ¿En qué número cae el acento siguiente?', { n1: `<b>${H[k]}</b>` }), respuestaHtml: String(ok)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Dos acordes por vuelta: uno para los grupos de tres y otro para los de dos. Empieza dando solo los cinco acentos.'));
        rueda(cj, [[[9, 'm'], [7, ''], [5, ''], [4, '']], [[4, ''], fa]], { tempo: 220, ritmo: {                // aquí la negra es cada uno de los doce, como en el metrónomo flamenco
          n: 12, cada: 6, paso: 1, filas: () => [hora(12)], golpe: (i, tt, a, sig, pr, d) => compas(posDe(a), RELOJ, { sinUno: true })(i, tt, 0, d)
        } });
      } }
    ]
  });

  // =====================================================================
  // Dos compases a la vez
  // =====================================================================
  const grave = tt => G.pulsar(45, { t: tt, vol: 0.62, dur: 0.5 });
  const dosVoces = (ag, gr, o) => (i, tt) => {
    if (ag.includes(i)) chasquido(tt);
    if (gr.includes(i)) grave(tt);
    if (o && o.guia) T.seco(tt, { frec: 3200, vol: 0.13, dur: 0.03 });
  };
  const filas2 = (ag, gr) => [voz('Agudos', 6, ag), voz('Graves', 6, gr, 'grave')];
  const seis = (nombre, ag, gr, texto) => ({ nombre, n: 6, filas: filas2(ag, gr), golpe: dosVoces(ag, gr, { guia: true }), texto: () => p(texto) });
  A.leccion({
    id: 'dos-a-la-vez', titulo: 'Dos compases a la vez',
    resumen: 'Los agudos cuentan en dos y los graves en tres, al mismo tiempo. Es el secreto de la chacarera.',
    para: {
      escena: 'Intentas acompañar una chacarera y no sabes si marcar dos o marcar tres.',
      como: 'Es la misma tarta cortada en dos mitades y en tres trozos. Los cortes solo coinciden en un sitio.',
      podras: ['Separar en tu mano derecha lo que hace el pulgar y lo que hacen los demás dedos.', 'Tocar una base sencilla de chacarera.'],
      oir: { texto: 'Primero los agudos, luego los graves y al final los dos juntos.', fn: () => T.tocar({ n: 6, vueltas: 8, paso: 0.22, golpe: (i, tt, v) => dosVoces(v < 2 || v > 3 ? [0, 3] : [], v > 1 ? [2, 4] : [])(i, tt) }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Seis casillas. Puedes partirlas por la mitad o en tres trozos iguales. El golpe flojo las marca todas.'));
        A.ritmo(cj, { paso: 0.25, patrones: [
          seis('En dos', [0, 3], [], 'Dos golpes por vuelta: 1 y 4.'),
          seis('En tres', [], [0, 2, 4], 'Tres golpes por vuelta: 1, 3 y 5.'),
          seis('A la vez', [0, 3], [0, 2, 4], 'Solo coinciden en el 1. Sigue primero a uno y luego al otro.')
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La chacarera le quita al pulgar el primer golpe. Queda un hueco justo donde esperabas el bajo.'));
        A.ritmo(cj, { paso: 0.23, patrones: [
          seis('Solo los agudos', [0, 3], [], 'Chasquido en 1 y 4: los dedos caen sobre las cuerdas y las apagan.'),
          seis('Solo los graves', [], [2, 4], 'El pulgar toca en 3 y 5. El 1 se lo salta.'),
          seis('Los dos', [0, 3], [2, 4], 'Es un bombo: el aro arriba, el parche abajo, contestándose.')
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: el golpe flojo marca las seis casillas. Escucha cómo las parten los golpes fuertes.'));
        const L = ['En dos', 'En tres', 'A la vez'];
        let antes = -1;
        A.reto(cj, {
          id: 'dos-a-la-vez', rondas: 5, sinMicro: true,
          pregunta() {
            let k; do { k = A.azar(3); } while (k === antes); antes = k;
            // en las de una sola voz, el timbre va al azar: que no se acierte por ser grave o agudo
            const l = [[0, 3], [0, 2, 4]][k], alto = A.azar(2) === 1;
            return {
              tipo: 'opcion', respuesta: k, opciones: opciones(L.map((x, v) => [v, x])), texto: p('¿En dos, en tres o a la vez?'), respuestaHtml: t(L[k]),
              sonar: () => T.tocar({ n: 6, vueltas: 4, paso: 0.21, golpe: k === 2 ? dosVoces([0, 3], [0, 2, 4], { guia: true }) : dosVoces(alto ? l : [], alto ? [] : l, { guia: true }) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Empieza solo con el pulgar en 3 y 5. Cuando salga sin pensar, añade el chasquido en 1 y 4.'));
        rueda(cj, [[[9, 'm'], [4, '']], [[9, 'm'], [2, 'm'], [4, ''], [9, 'm']]], { tempo: 124, ritmo: {
          n: 6, cada: 12, paso: 0.5, filas: () => filas2([0, 3], [2, 4]),
          golpe: (i, tt, a) => {
            const pos = posDe(a);
            if (i === 0 || i === 3) { G.rasguear(agudas(pos), { t: tt, vol: 0.26, dur: 0.16, paso: 0.006 }); T.seco(tt, { frec: 2600, vol: 0.5 }); }
            if (i === 2 || i === 4) G.pulsar(bajoDe(pos), { t: tt, vol: 0.58, dur: 0.6 });
          }
        } });
      } }
    ]
  });

  // =====================================================================
  // El compás cojo
  // =====================================================================
  const SIETE = [0, 2, 4], DOSABAJO = ['↓', '↑', '↓', '↑', '↓', '↓', '↑'];
  const MIm = G.postura(4, 'm');
  // un compás de grupos: la mano baja en cada acento y vuelve a empezar bajando
  const deGrupos = g => { const ac = desde(g), celdas = g.flatMap(x => x === 3 ? ['↓', '↓', '↑'] : ['↓', '↑']); return { n: celdas.length, filas: mano(celdas.length, ac, celdas), golpe: compas(MIm, ac, { manos: celdas }) }; };
  A.leccion({
    id: 'compas-cojo', titulo: 'El compás cojo',
    resumen: 'Siete corcheas en vez de ocho. Le falta un trozo, y por eso engancha.',
    para: {
      escena: 'Una canción te atrapa, intentas acompañarla y en cada compás entras un poco tarde.',
      como: 'Es una escalera a la que le quitaron un peldaño. El tropiezo llega siempre en el mismo sitio, así que acabas bailando con él.',
      podras: ['Tocar en siete contando solo hasta tres.', 'Decidir qué hace la mano con la corchea que falta.'],
      oir: { texto: 'Dos compases de ocho y dos de siete. A los últimos les falta una corchea.', fn: () => T.tocar({ n: 30, vueltas: 1, paso: 0.22, golpe: (i, tt, v, d) => i < 16 ? compas(MIm, RECTO)(i % 8, tt, v, d) : compas(MIm, SIETE, { manos: DOSABAJO })((i - 16) % 7, tt, v, d) }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('No cuentes corcheas, cuenta grupos: corto, corto, largo. El problema es la mano, porque siete es impar.'));
        A.ritmo(cj, { paso: 0.23, patrones: [
          { nombre: 'De ocho', n: 8, filas: mano(8, RECTO), golpe: compas(MIm, RECTO), texto: () => p('Cuatro grupos de dos. Todos los compases empiezan bajando.') },
          { nombre: 'De siete, sin parar la mano', n: 14, linea: 7, filas: mano(14, SIETE.concat(SIETE.map(x => x + 7))), golpe: (i, tt, v, d) => { roce(MIm, tt, SIETE.includes(i % 7), i % 2 === 1, d); if (i % 7 === 0) uno(tt); }, texto: () => p('El segundo compás empieza subiendo. Por eso se atraviesa.') },
          { nombre: 'De siete, con dos abajo', n: 7, filas: mano(7, SIETE, DOSABAJO), golpe: compas(MIm, SIETE, { manos: DOSABAJO }), texto: () => p('Dos golpes abajo seguidos en el grupo largo, y todos los compases vuelven a empezar bajando.') }
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El grupo largo puede ir en cualquier sitio. Son las mismas siete corcheas y parece otra música.'));
        A.ritmo(cj, { paso: 0.23, patrones: [[[2, 2, 3], 'El largo, al final.'], [[2, 3, 2], 'El largo, en medio.'], [[3, 2, 2], 'El largo, al principio.']]
          .map(([g, tx]) => Object.assign(deGrupos(g), { nombre: grupos(g), texto: () => p(tx) })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: el golpe seco marca el uno. Unas veces cuentas corcheas y otras buscas el grupo largo.'));
        const CUANTAS = { 5: [2, 3], 6: [2, 2, 2], 7: [2, 2, 3] }, DONDE = [[[3, 2, 2], 'Al principio'], [[2, 3, 2], 'En medio'], [[2, 2, 3], 'Al final']];
        const c = A.mezclar([5, 6, 7]), dd = A.mezclar([0, 1, 2]);
        const suena = g => { const x = deGrupos(g); return () => T.tocar({ n: x.n, vueltas: 4, paso: 0.22, golpe: x.golpe }); };
        A.reto(cj, {
          id: 'compas-cojo', rondas: 6, sinMicro: true,
          pregunta(i) {
            const j = Math.floor(i / 2);
            if (i % 2 === 0) return { tipo: 'opcion', respuesta: c[j], opciones: numeros([5, 6, 7]), texto: p('¿Cuántas corcheas tiene cada compás?'), respuestaHtml: String(c[j]), sonar: suena(CUANTAS[c[j]]) };
            return { tipo: 'opcion', respuesta: dd[j], opciones: opciones(DONDE.map((x, v) => [v, x[1]])), texto: p('Son siete. ¿Dónde está el grupo largo?'), respuestaHtml: t(DONDE[dd[j]][1]), sonar: suena(DONDE[dd[j]][0]) };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Marca primero solo los tres acentos y pisa con el pie lo mismo: corto, corto, largo. Luego rellena.'));
        rueda(cj, [[[4, 'm'], [2, ''], [0, ''], [2, '']], [[9, 'm'], [7, ''], [5, ''], [7, '']]], { tempo: 120, ritmo: {
          n: 7, paso: 0.5, filas: () => mano(7, SIETE, DOSABAJO), golpe: (i, tt, a, sig, pr, d) => compas(posDe(a), SIETE, { manos: DOSABAJO })(i, tt, 0, d)
        } });
      } }
    ]
  });

  // =====================================================================
  // Cinco golpes donde caben tres
  // =====================================================================
  const R3 = ['a↓', 'i↓', 'i↑'], R5 = ['e↓', 'a↓', 'm↓', 'i↓', 'i↑'];
  const redoble = (pos, k) => (i, tt, v, d) => {
    G.rasguear(i ? agudas(pos) : pos, { t: tt, vol: i ? 0.17 : 0.34, arriba: i === k - 1, dur: Math.max(0.12, d), paso: 0.005 });
    if (!i) T.seco(tt, { frec: 1000, vol: 0.6 });
  };
  const tiempo = (nombre, k, paso, texto) => ({ nombre, n: k, paso, filas: mano(k, [0], k === 3 ? R3 : R5), golpe: redoble(MI, k), texto: () => p(texto) });
  A.leccion({
    id: 'cinco-golpes', titulo: 'Cinco golpes donde caben tres',
    resumen: 'Con tres golpes por tiempo oyes un galope. Con cinco dejas de contarlos y oyes un redoble.',
    para: {
      escena: 'Quieres que tu rasgueo suene flamenco y mueves la mano más deprisa, pero solo suena a prisa.',
      como: 'Son los radios de una rueda de bicicleta: despacio ves cada uno y, a partir de cierta velocidad, ves un disco.',
      podras: ['Distinguir de oído un rasgueo de tres y uno de cinco.', 'Saber en qué orden caen los dedos y dónde va el acento.'],
      oir: { texto: 'Cuatro tiempos de tres, cuatro de cinco y un golpe para cerrar.', fn: () => T.tocar({
        n: 121, vueltas: 1, paso: 0.62 / 15,                                 // 15 partes por tiempo: caben justos los tres y los cinco
        golpe(i, tt) {
          const k = i < 60 ? 3 : 5, x = i % 15 / (15 / k);
          if (i === 120) G.rasguear(MI, { t: tt, vol: 0.36 });
          else if (x % 1 === 0) redoble(MI, k)(x, tt, 0, 0.62 / k);
        } }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El mismo tiempo, partido en tres y partido en cinco. El acento va solo en el primer golpe.'));
        A.ritmo(cj, { patrones: [
          tiempo('Tres por tiempo', 3, 0.62 / 3, 'Anular, índice y el índice que vuelve. Se oye un galope.'),
          tiempo('Cinco por tiempo', 5, 0.62 / 5, 'Meñique (e), anular (a), medio, índice y el índice que vuelve. Se oye un redoble.')
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Los mismos cinco golpes a tres velocidades. Busca el momento en que dejas de contarlos.'));
        A.ritmo(cj, { patrones: [
          tiempo('Muy despacio', 5, 0.42, 'Son cinco golpes sueltos. Así se estudia, con todos los dedos igual de claros.'),
          tiempo('A medio camino', 5, 0.2, 'Ya corre, pero todavía puedes contarlos.'),
          tiempo('A su velocidad', 5, 0.11, 'Ya no hay cinco golpes: hay un solo sonido largo.')
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído, unas veces más rápido y otras más lento. El golpe seco marca cada tiempo.'));
        A.reto(cj, {
          id: 'cinco-golpes', rondas: 6, sinMicro: true,
          pregunta() {
            const k = A.azar(2) ? 5 : 3, dur = [0.6, 0.72, 0.84][A.azar(3)], pos = [MI, LAm, FA][A.azar(3)];
            return { tipo: 'opcion', respuesta: k, opciones: numeros([3, 5]), texto: p('¿Cuántos golpes hay en cada tiempo?'), respuestaHtml: String(k),
              sonar: () => T.tocar({ n: k, vueltas: 4, paso: dur / k, golpe: redoble(pos, k) }) };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Un redoble y un golpe por acorde. Toca primero solo el golpe y añade el redoble cuando los dedos se suelten.'));
        rueda(cj, [[[9, 'm'], [7, ''], [5, ''], [4, '']], [[4, ''], fa]], { tempo: 92, ritmo: {
          n: 10, linea: 5, paso: 0.2, filas: () => [{ celdas: R5.concat(['↓', '', '', '', '']), clases: marcas(10, [0, 5]) }],
          golpe: (i, tt, a, sig, pr, d) => { if (i < 5) redoble(posDe(a), 5)(i, tt, 0, d); else if (i === 5) G.rasguear(posDe(a), { t: tt, vol: 0.36, dur: d * 5, paso: 0.01 }); }
        } });
      } }
    ]
  });

  // =====================================================================
  // El pulgar es otro músico
  // =====================================================================
  // esqueletos en las cuerdas 4ª y 3ª: [pc, calidad, _, _, postura, bajo]
  const hueso = (pc, q, a, b, bajo) => [pc, q, null, null, P(`x x ${a} ${b} x x`), bajo];
  const EN_DO = [hueso(2, 'm7', 3, 5, 50), hueso(7, '7', 3, 4, 43), hueso(0, 'maj7', 2, 4, 48)];
  const EN_SOL = [hueso(9, 'm7', 5, 5, 45), hueso(2, '7', 4, 5, 50), hueso(7, 'maj7', 4, 4, 43)];
  const pinza = (a, tt, fuerte, tono) => G.notas(G.puntosDe(a[4]).map(x => x.midi + (tono || 0)), { t: tt, vol: fuerte ? 0.46 : 0.36, dur: 0.42 });
  const paseo = (a, tt, tono) => G.pulsar(a[5] + (tono || 0), { t: tt, vol: 0.46, dur: 1.05 });
  // dos compases: Rem7 y Sol7. El acorde nuevo entra en la casilla `cambio` (7 = adelantado, 8 = a tiempo)
  const bossa = (cambio, o) => (i, tt) => {
    if (i % 4 === 0 && !(o && o.sinBajo)) paseo(EN_DO[i < 8 ? 0 : 1], tt, o && o.tono);
    if ([0, 2, 5, cambio, 10, 13].includes(i) && !(o && o.sinDedos)) pinza(EN_DO[i < cambio ? 0 : 1], tt, i === cambio, o && o.tono);
  };
  const filasB = (cambio, o) => {
    const d = voz('Dedos', 16, o && o.sinDedos ? [] : [0, 2, 5, cambio, 10, 13]);
    if (o && o.rosa) d.clases[cambio] = 'aviso';
    return [d, voz('Pulgar', 16, o && o.sinBajo ? [] : [0, 4, 8, 12], 'grave')];
  };
  const dosCompases = (nombre, cambio, texto, o) => ({ nombre, n: 16, linea: 8, filas: filasB(cambio, o), golpe: bossa(cambio, o), texto: () => p(texto) });
  A.leccion({
    id: 'pulgar-solo', titulo: 'El pulgar es otro músico',
    resumen: 'En la bossa el pulgar camina tranquilo y el acorde nuevo llega antes que su bajo.',
    para: {
      escena: 'Tocas bien los acordes de una bossa y aun así suena a ejercicio.',
      como: 'El pulgar pasea y los dedos son su perro: van juntos, pero el perro llega siempre antes a la esquina.',
      podras: ['Llevar un bajo constante mientras los dedos hacen otra cosa.', 'Adelantar un acorde sin perder el pulso.'],
      oir: { texto: 'El mismo cambio de acorde dos veces: primero a tiempo y luego adelantado.', fn: () => T.tocar({ n: 16, vueltas: 2, paso: 0.22, golpe: (i, tt, v) => bossa(v ? 7 : 8)(i, tt) }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('En tu mano derecha hay dos músicos. Escúchalos por separado y después juntos. Cada renglón es un compás.'));
        A.ritmo(cj, { paso: 0.23, patrones: [
          dosCompases('Solo el pulgar', 7, 'Dos pasos por compás, siempre iguales.', { sinDedos: true }),
          dosCompases('Solo los dedos', 7, 'Casi todos caen entre paso y paso.', { sinBajo: true }),
          dosCompases('Los dos', 7, 'Ninguno espera al otro y, sin embargo, encajan.')
        ] });
      } },
      { crear(cj) {
        const cab = A.div(cj);
        const pintar = () => { cab.innerHTML = p('En rosa, el momento en que cambia el acorde. De {n1} a {n2}, en las cuerdas 4ª y 3ª, solo se mueve un dedo.', { n1: AC(2, 'm7'), n2: AC(7, '7') }); };
        pintar(); A.alCambiarNotacion(pintar);
        A.ritmo(cj, { paso: 0.23, patrones: [
          dosCompases('A tiempo', 8, 'El acorde nuevo y su bajo llegan juntos. Correcto y un poco tieso.', { rosa: true }),
          dosCompases('Adelantado', 7, 'El acorde nuevo suena una casilla antes que su bajo. Por un instante se mezcla con el bajo anterior, y eso empuja.', { rosa: true })
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: ¿el acorde nuevo llega con su bajo o se le adelanta?'));
        A.reto(cj, {
          id: 'pulgar-solo', rondas: 6, sinMicro: true,
          pregunta() {
            const antes = A.azar(2) === 1, tono = [0, 1, 2, 3, 5][A.azar(5)];
            return { tipo: 'opcion', respuesta: antes, opciones: opciones([[false, 'A tiempo'], [true, 'Adelantado']]), texto: p('¿A tiempo o adelantado?'), respuestaHtml: t(antes ? 'Adelantado' : 'A tiempo'),
              sonar: () => T.tocar({ n: 16, vueltas: 1, paso: 0.23, golpe: bossa(antes ? 7 : 8, { tono }) }) };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Empieza solo con los dedos: dos golpes y un adelanto en cada compás. Después pon tú también el bajo.'));
        const l = [EN_DO, EN_SOL].map(x => x.concat([x[2]]));
        rueda(cj, l, { tempo: 128, nombre: r => t(r === l[0] ? 'ii – V – I en Do' : 'ii – V – I en Sol'), ritmo: {
          n: 8, paso: 0.5, filas: () => { const d = voz('Dedos', 8, [2, 5, 7]); d.clases[7] = 'aviso'; return [d, voz('Pulgar', 8, [0, 4], 'grave')]; },
          golpe: (i, tt, a, sig, pr) => { if (i % 4 === 0) paseo(a, tt); if (i === 2 || i === 5 || (i === 0 && pr)) pinza(a, tt); if (i === 7) pinza(sig, tt, true); }
        } });
      } }
    ]
  });
})();
