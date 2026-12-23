/*
 * lecciones-17.js — Aprende: trémolo y picado, y afinaciones abiertas (Lito, 22-dic).
 * Se explica por qué suenan así; no son ejercicios diarios. Posturas de la 6ª a la 1ª cuerda, como en lecciones-4.js.
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende, T = window.TiraRitmo;
  const { t, p, boton, div, fila, P, activo } = A;
  const N = G.nota, AC = G.acorde;
  const nombres = l => l.map(a => G.nombreAcorde(a[0], a[1], a[3])).join(' · ');
  const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // =====================================================================
  // Trémolo y picado
  // =====================================================================
  const LAm = [9, 'm'], SOL = [7, ''], FA = [5, ''], MI = [4, ''], REm = [2, 'm'];
  const posDe = a => a[4] || G.postura(a[0], a[1]);
  const DEDOS = { 0: [], 1: ['a'], 2: ['m', 'i'], 3: ['a', 'm', 'i'], 4: ['i', 'a', 'm', 'i'] };
  // cuatro bajos por vuelta: el bordón, y dos cuerdas de en medio que se turnan
  function bajo(pos, g, tt, d) {
    const x = G.puntosDe(pos);
    G.pulsar(x[[0, 2, 1, 2][g % 4]].midi, { t: tt, vol: 0.5, dur: d });
  }
  const prima = (pos, tt, d) => G.pulsar(G.puntosDe(pos).pop().midi, { t: tt, vol: 0.34, dur: d + 0.25 });
  // un pulgar y nd dedos en cada grupo; o.casillas: sitio que ocupa el grupo aunque falten dedos
  function tremolo(a, nd, o) {
    const c = (o && o.casillas) || nd + 1;
    return (i, tt, v, d) => {
      const k = i % c;
      if (!k) bajo(posDe(a), Math.floor(i / c), tt, d * c + 0.4);
      else if (DEDOS[nd].length === c - 1 || k === 1) prima(posDe(a), tt, DEDOS[nd].length === c - 1 ? d : d * 3);
    };
  }
  const filasTr = (nd, c, n) => {
    const ded = serie(n, i => { const k = i % c; return !k ? '' : DEDOS[nd].length === c - 1 ? DEDOS[nd][k - 1] : k === 1 ? DEDOS[nd][0] || '' : ''; });
    return [{ nombre: 'Dedos', celdas: ded, clases: ded.map(x => x ? 'acento' : '') },
      { nombre: 'Pulgar', celdas: serie(n, i => i % c ? '' : 'p'), clases: serie(n, i => i % c ? '' : 'grave') }];
  };
  const patTr = (nombre, nd, c, paso, texto, vals) => ({ nombre, n: 4 * c, linea: 2 * c, paso, filas: filasTr(nd, c, 4 * c), golpe: nd ? tremolo(LAm, nd, { casillas: c }) : (i, tt, v, d) => { if (i % c === 0) bajo(posDe(LAm), i / c, tt, d * c + 0.4); }, texto: () => p(texto, vals) });

  // picado: índice y medio se turnan subiendo y bajando por la escala
  const ESCALA = [64, 65, 67, 69, 71, 72, 74, 76, 77, 76, 74, 72, 71, 69, 67, 65];
  function patPi(nombre, cas, texto) {
    const llegada = cas.filter((x, k) => k && cas[k - 1] === x - 1 && !cas.includes(x + 1));
    return {
      nombre, n: 16, linea: 8, paso: 0.105, texto: () => p(texto),
      filas: [{ celdas: serie(16, i => cas.includes(i) ? (cas.indexOf(i) % 2 ? 'm' : 'i') : ''), clases: serie(16, i => !cas.includes(i) ? '' : llegada.includes(i) ? 'aviso' : 'acento') }],
      golpe: (i, tt, v, d) => {
        const k = cas.indexOf(i); if (k < 0) return;
        const sig = k < cas.length - 1 ? cas[k + 1] : 16;
        G.pulsar(ESCALA[k % ESCALA.length], { t: tt, vol: llegada.includes(i) ? 0.62 : 0.44, dur: Math.min((sig - i) * d + 0.15, 1.2) });
      }
    };
  }
  A.leccion({
    id: 'tremolo-picado', titulo: 'Trémolo y picado: la prisa es un truco',
    resumen: 'Una nota que no se apaga nunca y una escala que vuela. Ningún dedo va tan deprisa como parece.',
    para: {
      escena: 'Oyes un trémolo o una escala rapidísima y piensas que tus dedos no dan para eso.',
      como: 'Es una fila de gente pasándose cubos de agua. Cada uno mueve su cubo con calma, y al final de la fila el agua no para de caer.',
      podras: ['Entender qué hace cada dedo en un trémolo y en un picado.', 'Oír cuándo un trémolo cojea y saber por qué.', 'Montar una carrera por trozos, en vez de intentarla entera.'],
      oir: { texto: 'El mismo trémolo tres veces: muy despacio, a medias y deprisa.', fn: () => {
        const e = { notas: [] }, pos = G.postura(9, 'm'), x = G.puntosDe(pos);
        let seg = 0;
        [0.25, 0.125, 0.083].forEach((d, k) => { for (let i = 0; i < [8, 16, 32][k]; i++) { e.notas.push(i % 4 ? [seg, 64, d + 0.25, 0.34] : [seg, x[[0, 2, 1, 2][(i / 4) % 4]].midi, d * 4 + 0.4, 0.5]); seg += d; } seg += 0.5; });
        A.escena(e);
      } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Trémolo. El pulgar camina por las cuerdas graves y tres dedos tocan la misma cuerda aguda por turnos: anular (a), medio (m) e índice (i).'));
        A.ritmo(cj, { paso: 0.15, patrones: [
          patTr('Solo el pulgar', 0, 4, 0.15, 'Un bajo tranquilo. Esto ya lo sabes hacer.'),
          patTr('El pulgar y un dedo', 1, 4, 0.15, 'Entre bajo y bajo, una nota aguda. Se oye el hueco.'),
          patTr('Los cuatro', 3, 4, 0.15, 'El hueco se ha llenado. El pulgar va igual que antes, y el anular también: solo han entrado los otros dos.')
        ] });
        cj.insertAdjacentHTML('beforeend', '<h4>Clásico y flamenco</h4>' + p('En la guitarra clásica suelen ser tres notas por cada bajo. En la flamenca, cuatro: el índice toca dos veces.'));
        A.ritmo(cj, { paso: 0.13, patrones: [
          patTr('Clásico', 3, 4, 0.14, 'Pulgar, anular, medio, índice.'),
          patTr('Flamenco', 4, 5, 0.112, 'Pulgar, índice, anular, medio, índice. El bajo va al mismo paso y arriba cabe una nota más.')
        ] });
      } },
      { crear(cj) {
        const VEL = [['Muy despacio', 0.25, 4, 1], ['A medias', 0.125, 8, 2], ['Deprisa', 1 / 12, 12, 3]];
        cj.insertAdjacentHTML('beforeend', p('¿Cuándo deja tu oído de contar notas y empieza a oír una sola que tiembla? Pruébalo.'));
        A.ritmo(cj, { patrones: VEL.map(([tx, d, n, u]) => patTr(tx, 3, 4, d, 'Suenan {n1} notas por segundo. Cada dedo toca solo {n2} por segundo.', { n1: `<b>${n}</b>`, n2: `<b>${u}</b>` })) });
        cj.insertAdjacentHTML('beforeend', '<h4>Picado</h4>' + p('En el picado se turnan dos dedos, índice y medio, y ahora la nota cambia cada vez. El truco es no correr todo el rato: se corre un trozo corto y se descansa en una nota, en rosa.'));
        A.ritmo(cj, { patrones: [
          patPi('Una ráfaga corta', [0, 4, 8, 9, 10, 11, 12], 'Dos notas tranquilas, cuatro seguidas y a descansar. Piensa solo en la nota de llegada.'),
          patPi('Una más larga', [0, 4, 5, 6, 7, 8, 9, 10, 11, 12], 'Es la misma idea con ocho seguidas: dos ráfagas cortas pegadas.'),
          patPi('Toda seguida', serie(16, i => i), 'Cuando las ráfagas salen limpias, la escala entera es unirlas.')
        ] });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: unas veces cuentas las notas agudas que caben entre bajo y bajo, y otras dices si el trémolo va igualado o cojea.'));
        A.reto(cj, {
          id: 'tremolo-picado', rondas: 6, sinMicro: true,
          pregunta(i) {
            const a = [LAm, REm, MI, SOL][A.azar(4)], pos = posDe(a);
            // cada casilla es un grupo entero: el bajo y sus dedos, repartidos o apelotonados
            const suena = (nd, sitio) => () => T.tocar({ n: 4, vueltas: 1, paso: 0.8, golpe: (g, tt) => { bajo(pos, g, tt, 1.1); for (let k = 1; k <= nd; k++) prima(pos, tt + sitio(k, nd), 0.1); } });
            if (i % 2) {
              const cojo = A.azar(2) === 1;
              return {
                tipo: 'opcion', respuesta: cojo, opciones: [{ v: false, texto: 'Igualado' }, { v: true, texto: 'Cojea' }],
                texto: p('¿Va igualado o cojea?'), respuestaHtml: t(cojo ? 'Cojea' : 'Igualado'), explicar: cojo ? t('Los dedos corren y luego esperan al pulgar.') : '',
                sonar: suena(3, k => cojo ? 0.07 + k * 0.09 : k * 0.2)
              };
            }
            const nd = 2 + A.azar(3);
            return {
              tipo: 'opcion', respuesta: nd, opciones: [2, 3, 4].map(v => ({ v, html: String(v) })),
              texto: p('¿Cuántas notas agudas hay entre bajo y bajo?'), respuestaHtml: String(nd),
              sonar: suena(nd, (k, n) => k * 0.8 / (n + 1))
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pisa el acorde y no pienses en correr. Si cojea, baja la velocidad hasta que las cuatro notas pesen lo mismo. Igualado y lento ya suena a trémolo.'));
        const m = G.mastil(cj, { trastes: 5 }), ver = a => m.postura(posDe(a), { clase: x => x.c === 1 ? 'casa' : x.c >= 3 ? 'reposo' : 'tenue' });
        let nd = 3, zona = null, rd = null;
        A.elige(cj, [[() => t('Clásico'), 3], [() => t('Flamenco'), 4]], v => { nd = v; poner(); });
        zona = div(cj);
        function poner() {
          if (rd) rd.parar();
          zona.innerHTML = '';
          const c = nd + 1;
          rd = A.ruedas(zona, { tempo: 76, ruedas: [[LAm, SOL, FA, MI], [LAm, REm, MI, LAm]].map(l => ({ nombre: () => nombres(l), acordes: l })),
            ritmo: { n: 4 * c, paso: 1 / c, linea: 2 * c, filas: () => filasTr(nd, c, 4 * c), golpe: (i, tt, a, sig, pr, d) => tremolo(a, nd)(i, tt, 0, d) }, alElegir: r => ver(r.acordes[0]), alAcorde: ver });
        }
        poner();
        cj.insertAdjacentHTML('beforeend', p('En amarillo, la cuerda del trémolo; en azul, las del pulgar.', null, 'nota'));
      } }
    ]
  });

  // =====================================================================
  // Afinaciones abiertas
  // =====================================================================
  // cuerdas al aire de la 6ª a la 1ª, y posturas que salen en cada afinación
  const aire = l => ({ 6: l[0], 5: l[1], 4: l[2], 3: l[3], 2: l[4], 1: l[5] });
  const NORMAL = { nombre: 'Normal', aire: G.AIRE };
  const barra = f => P(Array(6).fill(f).join(' '));
  const AFIN = [
    { nombre: 'Sol abierto', aire: aire([38, 43, 50, 55, 59, 62]), ac: [[7, '', '0 0 0 0 0 0'], [0, '', '5 5 5 5 5 5'], [2, '', '7 7 7 7 7 7']], texto: 'Las seis cuerdas al aire ya son un acorde mayor. Con un dedo cruzado tienes todos los demás.' },
    { nombre: 'Re abierto', aire: aire([38, 45, 50, 54, 57, 62]), ac: [[2, '', '0 0 0 0 0 0'], [7, '', '5 5 5 5 5 5'], [9, '', '7 7 7 7 7 7']], texto: 'El mismo truco con el acorde de {n1}, y con un bajo muy hondo.' },
    { nombre: 'DADGAD', aire: aire([38, 45, 50, 55, 57, 62]), ac: [[2, 'sus4', '0 0 0 0 0 0'], [2, '5', '0 0 0 2 0 0'], [7, 'add9', '5 x 5 4 0 0']], texto: 'Se llama así por las letras de sus cuerdas. Al aire no suena ni alegre ni triste, porque falta la nota que lo decide. Por eso flota.' },
    { nombre: 'Solo la 6ª a Re', aire: aire([38, 45, 50, 55, 59, 64]), ac: [[2, '', '0 0 0 2 3 2'], [7, '', '5 x 0 0 0 3'], [9, '', 'x 0 2 2 2 0']], texto: 'Solo cambia una cuerda. Casi todo lo que sabes sigue igual, y el acorde de {n1} gana un bajo enorme.' }
  ];
  AFIN.forEach(f => { f.ac = f.ac.map(([r, q, s]) => [r, q, null, false, G.afinada(P(s), f.aire)]); });
  const alAire = f => G.afinada(barra(0), f.aire);
  const verA = m => a => m.postura(a[4], { bemol: false, clase: x => x.t ? 'casa' : 'nueva' });
  const suenaA = a => A.escena({ acordes: [[0, a[4] || a, 3, 0.26, 0.07]] });
  const cambios = f => [6, 5, 4, 3, 2, 1].filter(c => f.aire[c] !== G.AIRE[c]);
  const enSol = f => [G.mod(7 + f), '', null, null, G.afinada(barra(f), AFIN[0].aire)];
  A.leccion({
    id: 'otra-afinacion', titulo: 'Afinaciones abiertas: la guitarra ya es un acorde',
    resumen: 'Afloja unas cuerdas y la guitarra suena a acorde sin pisar nada. Con un dedo tienes una canción.',
    para: {
      escena: 'Oyes una guitarra enorme, con bajos que retumban, y con tus acordes de siempre no te sale.',
      como: 'Es mover los muebles de tu casa. La casa es la misma, pero de pronto cabe una mesa que antes no cabía.',
      podras: ['Tocar una canción entera con un solo dedo.', 'Elegir una afinación por el color que quieres.', 'Volver a la normal sin perderte.'],
      oir: { texto: 'Las seis cuerdas al aire: primero en la afinación normal y después en Sol abierto.', fn: () => A.escena({ acordes: [[0, alAire(NORMAL), 2.4, 0.26, 0.12], [2.9, alAire(AFIN[0]), 3.2, 0.26, 0.12]] }) }
    },
    pasos: [
      { crear(cj) {
        const cab = div(cj), f = fila(cj), m = G.mastil(cj, { trastes: 12 }), texto = div(cj, 'explica');
        const SOL_AB = AFIN[0];
        const V = [
          ['Normal, al aire', alAire(NORMAL), () => p('Afinación normal, sin pisar nada. Suena bonito, pero no es un acorde que puedas usar de casa.')],
          ['Sol abierto, al aire', alAire(SOL_AB), () => p('Tres cuerdas han bajado dos trastes: la 6ª, la 5ª y la 1ª. Ahora, sin pisar nada, suena {n1}.', { n1: AC(7, '') })],
          ['Un dedo en el 5', enSol(5)[4], () => p('Un dedo cruzado en el traste 5: todo sube igual y suena {n1}.', { n1: AC(0, '') })],
          ['Un dedo en el 7', enSol(7)[4], () => p('Dos trastes más y suena {n1}. Ya tienes los tres acordes de miles de canciones.', { n1: AC(2, '') })]
        ];
        let k = 0;
        const pintar = () => { cab.innerHTML = p('Pulsa en orden y escucha. La mano no hace casi nada: el trabajo lo hacen las clavijas.'); activo(bs, k); verA(m)([0, '', null, null, V[k][1]]); texto.innerHTML = V[k][2](); };
        const bs = V.map(([tx], i) => boton(`▶ <span>${tx}</span>`, () => { k = i; pintar(); suenaA(V[i][1]); }));
        bs.forEach(b => f.appendChild(b));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cuatro afinaciones muy usadas. Todas aflojan cuerdas, así que ninguna se tensa de más.'));
        let k = 0;
        A.elige(cj, AFIN.map((x, i) => [() => t(x.nombre), i]), v => { k = v; ir(); suenaA(alAire(AFIN[k])); });
        const texto = div(cj, 'explica'), f = fila(cj), m = G.mastil(cj, { trastes: 7 });
        function ir() {
          const x = AFIN[k];
          texto.innerHTML = p(x.texto, { n1: AC(2, '') }) + '<ul translate="no">' + cambios(x).map(c => `<li>${t('Cuerda {n1}: baja de {n2} a {n3}', { n1: c, n2: N(G.AIRE[c], false), n3: N(x.aire[c], false) })}</li>`).join('') + '</ul>';
          f.innerHTML = '';
          x.ac.forEach(a => f.appendChild(boton(`▶ <span translate="no">${G.nombreAcorde(a[0], a[1], false)}</span>`, () => { verA(m)(a); suenaA(a); })));
          f.appendChild(boton('▶ <span>Cuerda a cuerda</span>', () => {
            verA(m)([0, '', null, null, alAire(x)]);
            A.escena({ notas: [6, 5, 4, 3, 2, 1].map((c, i) => [i * 0.8, x.aire[c], 2, 0.5]), marcas: [6, 5, 4, 3, 2, 1].map((c, i) => [i * 0.8, () => m.destello(c, 0)]) });
          }));
          verA(m)(x.ac[0]);
        }
        ir(); A.alCambiarNotacion(ir);
        const nota = div(cj), pn = () => { nota.innerHTML = p('Para afinar, usa Afina: tiene estas cuatro. En el flamenco, la rondeña usa otra: la 6ª baja a {n1} y la 3ª a {n2}.', { n1: N(2), n2: N(6, false) }, 'nota'); };
        pn(); A.alCambiarNotacion(pn);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces cuentas trastes en Sol abierto y otras dices, de oído, cómo está afinada la guitarra.'));
        A.reto(cj, {
          id: 'otra-afinacion', rondas: 6, sinMicro: true,
          pregunta(i) {
            if (i % 2) {
              const L = [NORMAL, AFIN[0], AFIN[2]], x = L[A.azar(3)];
              return {
                tipo: 'opcion', respuesta: x.nombre, opciones: L.map(v => ({ v: v.nombre, texto: v.nombre })),
                texto: p('Suenan las seis cuerdas al aire. ¿Qué afinación es?'), respuestaHtml: t(x.nombre),
                sonar: () => A.escena({ acordes: [[0, alAire(x), 3.4, 0.28, 0.28], [2.2, alAire(x), 2.6, 0.24, 0.02]] })
              };
            }
            const FS = [2, 3, 5, 7, 9, 10], f = FS[A.azar(FS.length)], ops = A.mezclar([f].concat(A.mezclar(FS.filter(x => x !== f)).slice(0, 2)));
            return {
              tipo: 'opcion', respuesta: f, opciones: ops.map(v => ({ v, html: AC(7 + v, '') })),
              texto: p('Sol abierto: al aire suena {n1}. ¿Qué acorde sale con un dedo cruzado en el traste {n2}?', { n1: AC(7, ''), n2: f }), respuestaHtml: AC(7 + f, ''),
              sonar: () => suenaA(enSol(f))
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Afina tu guitarra como la rueda que elijas y toca encima. Las dos primeras salen con un dedo. Cuando acabes, vuelve a la normal cuerda por cuerda.'));
        const m = G.mastil(cj, { trastes: 7 }), [s, r, d, c] = AFIN.map(x => x.ac);
        const rueda = (x, l) => ({ nombre: () => t(x.nombre) + ': ' + nombres(l), acordes: l });
        A.ruedas(cj, { tempo: 88, ruedas: [rueda(AFIN[0], [s[0], s[1], s[0], s[2]]), rueda(AFIN[1], [r[0], r[1], r[2], r[0]]), rueda(AFIN[2], [d[0], d[1], d[2], d[1]]), rueda(AFIN[3], [c[0], c[1], c[2], c[0]])], alElegir: x => verA(m)(x.acordes[0]), alAcorde: verA(m) });
      } }
    ]
  });
})();
