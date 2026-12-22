/*
 * lecciones-13.js — Aprende: trucos para solos (Lito, 22-dic). Rodear la nota, la misma caja en otro sitio,
 * un solo en tres pisos, viajar con una cuerda al aire y tocar un pelo tarde o un pelo pronto.
 * Las frases van escritas donde se tocan: [cuerda, traste, segundos]; [0, 0, segundos] es un silencio.
 */
(function () {
  'use strict';
  const G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = a => G.nombreAcorde(a[0], a[1], a[3]);
  const nombres = l => l.map(nombre).join(' · ');
  const LAm = [9, 'm'], REm = [2, 'm'], MIm = [4, 'm'], DO = [0, ''], RE = [2, ''], FA = [5, ''], SOL = [7, ''];
  const dura = fr => fr.reduce((s, x) => s + x[2], 0);
  const activo = (bs, k) => bs.forEach((b, i) => { b.classList.toggle('activo', i === k); b.setAttribute('aria-pressed', i === k); });
  // una frase escrita en el mástil -> notas y luces para A.escena
  function frase(fr, o) {
    o = o || {};
    const notas = [], marcas = [];
    let seg = o.t || 0;
    fr.forEach(([c, tr, d], i) => {
      if (c) {
        notas.push([seg, G.midi(c, tr), Math.max(0.4, d * 1.25) + (i === fr.length - 1 ? 0.8 : 0), o.vol || 0.5]);
        if (o.m) marcas.push([seg, () => o.m.destello(c, tr)]);
      }
      seg += d;
    });
    return { notas, marcas };
  }
  // varias frases y acordes en una sola escena
  const junta = (acordes, frs, mas) => A.escena(Object.assign({ acordes, notas: frs.flatMap(f => f.notas), marcas: frs.flatMap(f => f.marcas) }, mas));
  const avisa = (el, pl, v) => { el.innerHTML = p(pl, v, 'tu-turno'); };

  // =====================================================================
  // Rodear la nota
  // =====================================================================
  // dónde queda a mano una nota: en las tres cuerdas agudas, cerca del traste 5
  function aMano(pc) {
    let mejor = null;
    for (let c = 1; c <= 3; c++) for (let tr = 3; tr <= 9; tr++) if (mod(G.midi(c, tr)) === mod(pc) && (!mejor || Math.abs(tr - 5) < Math.abs(mejor[1] - 5))) mejor = [c, tr];
    return mejor;
  }
  // la de arriba, la de abajo y la buena; al revés empieza por abajo
  const rodeo = (pc, alReves) => { const [c, tr] = aMano(pc), v = [[c, tr + 1, 0.3], [c, tr - 1, 0.3]]; return (alReves ? v.reverse() : v).concat([[c, tr, 1.1]]); };
  const pintaRodeo = (m, pc) => { const [c, tr] = aMano(pc); m.marcar([[tr - 1, 'nueva'], [tr, 'casa'], [tr + 1, 'nueva']].map(([x, clase]) => ({ c, t: x, clase, texto: G.nombreNota(G.midi(c, x), x < tr ? false : x > tr ? true : null) }))); };
  const terceraDe = a => A.TRIADA(a[0], a[1])[1];
  const suenaRodeo = (a, pc, o) => junta([[0, a, 2.6, 0.17]], [frase(rodeo(pc, o && o.alReves), { t: 0.4, m: o && o.m })]);
  A.leccion({
    id: 'rodear', titulo: 'Rodear la nota',
    resumen: 'Antes de caer en la nota buena, toca la de arriba y la de abajo. El oído adivina adónde vas y disfruta la llegada.',
    para: {
      escena: 'Ya sabes en qué nota quieres caer, pero llegas siempre de frente y suena a ejercicio.',
      como: 'Es dar la vuelta a la manzana antes de llamar al timbre. Tardas un poco más, pero todos saben ya que vas a esa casa.',
      podras: ['Convertir una sola nota en una frase.', 'Usar notas de fuera del acorde sin que suenen a error.', 'Dar un aire de jazz a cualquier melodía.'],
      oir: { texto: 'Tres acordes y tres rodeos: cada uno cae en la tercera del acorde.', fn: () => junta([DO, SOL, DO].map((a, i) => [i * 2, a, 2, 0.17]), [DO, SOL, DO].map((a, i) => frase(rodeo(terceraDe(a)), { t: i * 2 + 0.4 }))) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena {n1} y la nota buena es {n2}, su tercera. Las rosas son sus vecinas, un traste arriba y un traste abajo. Compara llegar directo y llegar dando un rodeo.', { n1: AC(0, ''), n2: N(4) }));
        const m = G.mastil(cj, { trastes: 9 }), f = fila(cj), texto = div(cj, 'explica');
        const ver = () => pintaRodeo(m, 4);
        const [c, tr] = aMano(4);
        f.appendChild(boton('▶ <span>De frente</span>', () => { junta([[0, DO, 2.6, 0.17]], [frase([[c, tr, 1.7]], { t: 0.4, m })]); texto.innerHTML = p('Correcto, y ya está.'); }));
        f.appendChild(boton('▶ <span>Con rodeo</span>', () => { suenaRodeo(DO, 4, { m }); texto.innerHTML = p('{n1} y {n2} no son del acorde, pero duran poco y las dos señalan a {n3}. Por eso no suenan mal.', { n1: N(5), n2: N(3, false), n3: N(4) }); }));
        f.appendChild(boton('▶ <span>Quedarse fuera</span>', () => { junta([[0, DO, 2.6, 0.17]], [frase([[c, tr + 1, 0.3], [c, tr - 1, 1.6]], { t: 0.4, m })]); texto.innerHTML = p('El mismo rodeo sin llegar. Ahora sí molesta: lo que lo arregla es la caída.'); }));
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cada acorde tiene tres notas buenas donde caer. Elige el acorde y la nota, y prueba a entrar por arriba o por abajo.'));
        const L = [DO, LAm, FA, SOL], QUE = ['La casa', 'La tercera', 'La quinta'];
        let a = DO, k = 1, alReves = false;
        const pc = () => A.TRIADA(a[0], a[1])[k];
        const suena = () => { pintar(); suenaRodeo(a, pc(), { m, alReves }); };
        A.elige(cj, L.map(x => [() => nombre(x), x]), x => { a = x; suena(); });
        const f = fila(cj), m = G.mastil(cj, { trastes: 10 }), f2 = fila(cj), texto = div(cj, 'explica');
        const bs = QUE.map((tx, i) => boton(`<span>${tx}</span>`, () => { k = i; suena(); }));
        bs.forEach(b => f.appendChild(b));
        f2.appendChild(boton('▶ <span>Primero la de arriba</span>', () => { alReves = false; suena(); }));
        f2.appendChild(boton('▶ <span>Primero la de abajo</span>', () => { alReves = true; suena(); }));
        function pintar() {
          activo(bs, k); pintaRodeo(m, pc());
          texto.innerHTML = p('Sobre {n1}: {n2}, {n3} y caes en {n4}.', { n1: AC(a[0], a[1]), n2: N(pc() + (alReves ? -1 : 1), !alReves), n3: N(pc() + (alReves ? 1 : -1), alReves), n4: N(pc()) });
        }
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces la app toca las dos vecinas y tú pones la nota de en medio. Otras dices si la frase ha llegado directa o con rodeo.'));
        let antes = -1;
        A.reto(cj, {
          id: 'rodear', rondas: 6,
          pregunta(i) {
            const a = [DO, LAm, FA, SOL][A.azar(4)];
            let n; do { n = A.TRIADA(a[0], a[1])[A.azar(3)]; } while (n === antes); antes = n;
            const fr = rodeo(n);
            if (i % 2 === 0) return {
              tipo: 'nota', respuesta: n,
              texto: p('Suenan {n1} y {n2}. ¿Dónde caes?', { n1: N(n + 1, true), n2: N(n - 1, false) }), respuestaHtml: N(n),
              explicar: t('Está justo en medio de las dos.'),
              sonar: () => junta([[0, a, 2, 0.17]], [frase(fr.slice(0, 2), { t: 0.4 })])
            };
            const r = A.azar(2) === 1;
            return {
              tipo: 'opcion', respuesta: r, opciones: [{ v: false, texto: 'De frente' }, { v: true, texto: 'Con rodeo' }],
              texto: p('¿Cómo ha llegado a la nota?'), respuestaHtml: t(r ? 'Con rodeo' : 'De frente'),
              // sin rodeo se llega por el propio acorde, con el mismo número de notas
              sonar: () => junta([[0, a, 2.6, 0.17]], [frase(r ? fr : [[...aMano(n), 0.3], [...aMano(n), 0.3], [...aMano(n), 1.1]], { t: 0.4 })])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('En cada acorde, rodea su tercera: las dos rosas deprisa y la amarilla larga. Con una frase por acorde ya tienes un solo.'));
        const turno = div(cj, 'explica turno'), m = G.mastil(cj, { trastes: 9 });
        const ver = a => { const n = terceraDe(a); pintaRodeo(m, n); avisa(turno, '{n1}, {n2} y cae en {n3}.', { n1: N(n + 1, true), n2: N(n - 1, false), n3: N(n) }); };
        A.ruedas(cj, { tempo: 72, ruedas: [[DO, SOL, LAm, FA], [LAm, REm, SOL, DO]].map(l => ({ nombre: () => nombres(l), acordes: l })), alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // La misma caja en otro sitio
  // =====================================================================
  // sobre un menor caben tres cajas: la suya, la que está siete trastes arriba y la que está dos
  const SITIOS = [
    [0, 'La de siempre', 'Las cinco notas de casa. Segura y conocida.'],
    [7, 'Más abierta', 'Desaparece {n1} y entra {n2}. Todo lo demás es igual, y ya suena más ancho.'],
    [2, 'Flotando', 'Entran {n1} y {n2}, que no estaban. Suena lejos de casa, como colgado del aire.']
  ];
  const PENTA = [0, 3, 5, 7, 10], pentaDe = r => PENTA.map(x => mod(r + x));
  // la misma frase con los mismos dedos: solo cambia el traste donde empieza la caja
  const enCaja = (r, fr) => { const f = A.trasteCaja(r); return fr.map(([c, x, d]) => c ? [c, f + x, d] : [0, 0, d]); };
  const FR = [[2, 3, 0.28], [2, 0, 0.28], [3, 2, 0.28], [2, 0, 0.28], [3, 0, 0.28], [4, 2, 1.1]];
  const nuevas = (casa, k) => pentaDe(casa + SITIOS[k][0]).filter(n => pentaDe(casa).indexOf(n) < 0);
  const pintaCaja = (m, casa, k) => m.marcar(A.caja(casa + SITIOS[k][0], pc => pc === mod(casa) ? 'casa' : nuevas(casa, k).indexOf(pc) >= 0 ? 'nueva' : 'luz').pts);
  function textoCaja(casa, k) {
    const s = SITIOS[k], e = nuevas(casa, k);
    return p(s[2], k === 1 ? { n1: N(casa + 3), n2: N(e[0]) } : k === 2 ? { n1: N(casa + 2), n2: N(casa + 9) } : {});
  }
  const tocaCaja = (casa, k, fr, m) => junta([[0, [casa, 'm'], dura(fr) + 1.6, 0.17]], [frase(enCaja(casa + SITIOS[k][0], fr), { t: 0.4, m })]);
  A.leccion({
    id: 'caja-vecina', titulo: 'La misma caja en otro sitio',
    resumen: 'Mueve la caja pentatónica a otro traste sin cambiar el acorde de fondo. Los dedos hacen lo mismo y el color cambia.',
    para: {
      escena: 'Te sabes una caja y siempre suena igual, pero no te apetece aprender otra escala entera.',
      como: 'Es la misma linterna desde otra ventana. No has cambiado de linterna: has cambiado el sitio desde el que alumbras.',
      podras: ['Sacar dos sonidos nuevos de una caja que ya sabes.', 'Elegir si un solo suena cerca o lejos de casa.', 'Volver a casa cuando quieras, y que se note.'],
      oir: { texto: 'La misma frase con los mismos dedos, tres veces, sobre {n1}.', fn: () => junta([0, 1, 2].map(i => [i * 3.2, LAm, 3.2, 0.17]), [0, 1, 2].map(k => frase(enCaja(9 + SITIOS[k][0], FR), { t: k * 3.2 + 0.4 }))) },
      vals: () => ({ n1: AC(9, 'm') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De fondo suena siempre {n1}. Pulsa cada caja: la frase es la misma, dedo por dedo. En rosa, las notas que antes no tenías.', { n1: AC(9, 'm') }));
        const f = fila(cj), m = G.mastil(cj, { trastes: 15 }), texto = div(cj, 'explica');
        let k = 0;
        const pintar = () => { activo(bs, k); pintaCaja(m, 9, k); texto.innerHTML = p('La caja empieza en {n1}, traste {n2} de la 6ª cuerda.', { n1: N(9 + SITIOS[k][0]), n2: A.trasteCaja(9 + SITIOS[k][0]) }) + textoCaja(9, k); };
        const bs = SITIOS.map(([, tx], i) => boton(`▶ <span>${tx}</span>`, () => { k = i; pintar(); tocaCaja(9, k, FR, m); }));
        bs.forEach(b => f.appendChild(b));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Para encontrarlas, cuenta desde la casa: siete trastes más arriba (o cinco más abajo), la abierta; dos trastes más arriba, la que flota. Cambia de acorde y pide frases nuevas.'));
        let casa = 9, k = 0, fr = FR;
        A.elige(cj, [9, 4, 2].map(r => [() => G.nombreAcorde(r, 'm'), r]), r => { casa = r; toca(); });
        const f = fila(cj), m = G.mastil(cj, { trastes: 17 }), f2 = fila(cj), texto = div(cj, 'explica');
        const bs = SITIOS.map(([, tx], i) => boton(`<span>${tx}</span>`, () => { k = i; toca(); }));
        bs.forEach(b => f.appendChild(b));
        const CAMINO = [[4, 0], [4, 2], [3, 0], [3, 2], [2, 0], [2, 3], [1, 0], [1, 3]];
        f2.appendChild(boton('🎲 <span>Otra frase</span>', () => {
          let i = 2 + A.azar(4);
          fr = [0.28, 0.28, 0.5, 0.28, 0.28, 1.1].map(d => { const x = [...CAMINO[i], d]; const s = [-2, -1, 1, 2][A.azar(4)]; i = i + s < 0 || i + s > 7 ? i - s : i + s; return x; });
          toca();
        }));
        f2.appendChild(boton('🔊 <span>Oír otra vez</span>', () => toca()));
        const pintar = () => { activo(bs, k); pintaCaja(m, casa, k); texto.innerHTML = p('Suena {n1} y la caja es la de {n2}.', { n1: AC(casa, 'm'), n2: AC(casa + SITIOS[k][0], 'm') }); };
        function toca() { pintar(); tocaCaja(casa, k, fr, m); }
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces buscas dónde empieza la caja. Otras escuchas la frase dos veces, primero en la caja de siempre, y dices adónde se ha ido.'));
        A.reto(cj, {
          id: 'caja-vecina', rondas: 6,
          pregunta(i) {
            const casa = [9, 4, 2][A.azar(3)];
            if (i % 2 === 0) {
              const k = 1 + A.azar(2), n = mod(casa + SITIOS[k][0]);
              return {
                tipo: 'nota', respuesta: n,
                texto: p('Suena {n1} y quieres la caja {n2}. ¿En qué nota empieza?', { n1: AC(casa, 'm'), n2: `<b>${t(SITIOS[k][1])}</b>` }), respuestaHtml: N(n),
                explicar: t(k === 1 ? 'Siete trastes por encima de la casa.' : 'Dos trastes por encima de la casa.'), sonar: () => A.escena({ acordes: [[0, [casa, 'm'], 2, 0.24]] })
              };
            }
            const k = A.azar(3), seg = dura(FR) + 1;
            return {
              tipo: 'opcion', respuesta: k, opciones: SITIOS.map(([, texto], v) => ({ v, texto })),
              texto: p('La segunda vez, ¿en qué caja ha sonado?'), respuestaHtml: t(SITIOS[k][1]),
              sonar: () => junta([[0, [casa, 'm'], seg, 0.17], [seg, [casa, 'm'], seg, 0.17]], [frase(enCaja(casa, FR), { t: 0.4 }), frase(enCaja(casa + SITIOS[k][0], FR), { t: seg + 0.4 })])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Repite una frase corta y llévala de paseo. Cada dos vueltas la app te cambia de caja y al final te devuelve a casa.'));
        const turno = div(cj, 'explica turno'), m = G.mastil(cj, { trastes: 15 });
        let v = -1;
        const ORDEN = [0, 1, 2, 0];
        const ver = k => { pintaCaja(m, 9, k); avisa(turno, '{n1}: empieza en el traste {n2}.', { n1: `<b>${t(SITIOS[k][1])}</b>`, n2: A.trasteCaja(9 + SITIOS[k][0]) }); };
        A.ruedas(cj, { tempo: 88, ruedas: [[LAm, MIm], [LAm, RE]].map(l => ({ nombre: () => nombres(l), acordes: l })),
          alElegir: () => { v = -1; ver(0); }, alAcorde: (a, i) => { if (i) return; v++; ver(ORDEN[Math.floor(v / 2) % 4]); } });
      } }
    ]
  });

  // =====================================================================
  // Un solo en tres pisos
  // =====================================================================
  // la melodía va por la 1ª cuerda; debajo, su octava en la 3ª y, en el tercer piso, el acorde entero
  const MEL = [[5, 0.32], [8, 0.32], [10, 0.32], [12, 0.62], [10, 0.32], [8, 0.32], [5, 1]];
  const LLENO = { 5: [7, 5, 5, 5], 8: [10, 9, 10, 8], 10: [12, 10, 10, 10], 12: [14, 14, 13, 12] };        // trastes de la 4ª a la 1ª
  const PISOS = [
    ['Notas', tr => [[1, tr]], 'Un dedo y una cuerda. Fina, cercana, como quien habla.'],
    ['Octavas', tr => [[3, tr - 3], [1, tr]], 'La misma nota dos veces, una octava aparte. La 2ª cuerda se apaga con el dedo de al lado.'],
    ['Acordes', tr => LLENO[tr].map((x, i) => [4 - i, x]), 'La melodía va arriba y la mano entera la acompaña. Más arriba ya no se puede ir.']
  ];
  const LARGO = MEL.reduce((s, x) => s + x[1], 0);
  function piso(k, o) {
    o = o || {};
    const e = { notas: [], marcas: [] };
    let seg = o.t || 0;
    MEL.forEach(([tr, d], i) => {
      const l = PISOS[k][1](tr);
      l.forEach(([c, x]) => e.notas.push([seg, G.midi(c, x), d * 1.05 + (i === MEL.length - 1 ? 0.7 : 0), [0.5, 0.42, 0.3][k] + (c === 1 && k === 2 ? 0.14 : 0)]));
      if (o.m) e.marcas.push([seg, () => l.forEach(([c, x]) => o.m.destello(c, x))]);
      seg += d;
    });
    return e;
  }
  const pintaPiso = (m, k) => {
    const pts = new Map();
    MEL.forEach(([tr]) => PISOS[k][1](tr).forEach(([c, x]) => pts.set(c + ':' + x, { c, t: x, texto: G.nombreNota(G.midi(c, x)), clase: c === 1 ? 'casa' : k === 1 ? 'nueva' : 'luz' })));
    m.marcar([...pts.values()]);
  };
  const saltoOctava = c => c >= 5 ? 2 : 3;                                   // de la cuerda c a la c-2
  A.leccion({
    id: 'tres-pisos', titulo: 'Un solo en tres pisos',
    resumen: 'La misma melodía nota a nota, después en octavas y al final con acordes enteros. Crece sin una sola idea nueva.',
    para: {
      escena: 'Quieres que el solo vaya a más y lo único que se te ocurre es tocar más deprisa.',
      como: 'Es una canción que empieza una persona sola, luego se une otra y al final canta todo el bar. La melodía no ha cambiado.',
      podras: ['Hacer crecer un solo sin correr.', 'Encontrar la octava de cualquier nota con una figura fija.', 'Terminar un solo con acordes y que se siga oyendo la melodía.'],
      oir: { texto: 'Siete notas, tres veces: solas, en octavas y con acordes.', fn: () => junta([], [0, 1, 2].map(k => piso(k, { t: k * (LARGO + 0.3) }))) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La melodía, en amarillo, va siempre por la 1ª cuerda. Sube piso a piso y mira lo que se le añade.'));
        const f = fila(cj), m = G.mastil(cj, { trastes: 14 }), texto = div(cj, 'explica');
        let k = 0;
        const pintar = () => { activo(bs, k); pintaPiso(m, k); texto.innerHTML = p(PISOS[k][2]); };
        const bs = PISOS.map(([tx], i) => boton(`▶ <span>${tx}</span>`, () => { k = i; pintar(); junta([], [piso(k, { m })]); }));
        bs.forEach(b => f.appendChild(b));
        f.appendChild(boton('▶ <span>Los tres seguidos</span>', () => {
          const l = [0, 1, 2].map(i => piso(i, { t: i * (LARGO + 0.3), m }));
          junta([], l, { marcas: l.flatMap((e, i) => [[i * (LARGO + 0.3), () => { k = i; pintar(); }]].concat(e.marcas)) });
        }));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La octava es una figura fija: salta una cuerda y corre dos trastes, o tres si acabas en la 1ª o en la 2ª. Pulsa cualquier nota de la 3ª a la 6ª cuerda y mira dónde cae.'));
        let c = 5, tr = 3;
        const texto = div(cj, 'explica');
        const m = G.mastil(cj, { trastes: 12, sonar: false, alPulsar: (cc, tt) => {
          if (cc < 3 || tt + saltoOctava(cc) > 12) { texto.innerHTML = p('Desde ahí la figura no cabe. Prueba en una cuerda más grave o en un traste más bajo.'); return; }
          c = cc; tr = tt; pintar(); suena();
        } }), f = fila(cj);
        cj.appendChild(texto);
        const suena = () => A.escena({ notas: [[0, G.midi(c, tr), 0.6, 0.45], [0.5, G.midi(c, tr) + 12, 0.6, 0.45], [1, G.midi(c, tr), 1.6, 0.4], [1, G.midi(c, tr) + 12, 1.6, 0.4]] });
        function pintar() {
          const s = saltoOctava(c), n = G.midi(c, tr);
          m.marcar([{ c, t: tr, texto: G.nombreNota(n), clase: 'casa' }, { c: c - 2, t: tr + s, texto: G.nombreNota(n), clase: 'nueva' }]);
          texto.innerHTML = p('{n1} en la {n2}ª cuerda, traste {n3}. Su octava está en la {n4}ª, traste {n5}: {n6} trastes más arriba.', { n1: N(n), n2: c, n3: tr, n4: c - 2, n5: tr + s, n6: s });
        }
        f.appendChild(boton('▶ <span>Oír las dos</span>', suena));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces dices en qué piso suena la melodía. Otras buscas la octava de una nota.'));
        A.reto(cj, {
          id: 'tres-pisos', rondas: 6, sinMicro: true,
          pregunta(i) {
            if (i % 2) {
              const c = 3 + A.azar(4), tr = 1 + A.azar(7), ok = tr + saltoOctava(c), otro = tr + 5 - saltoOctava(c);
              return {
                tipo: 'opcion', respuesta: ok, opciones: [tr, ok, otro].sort((a, b) => a - b).map(v => ({ v, html: t('Traste {n1}', { n1: v }) })),
                texto: p('Pisas la {n1}ª cuerda en el traste {n2}. ¿Dónde está su octava en la {n3}ª?', { n1: c, n2: tr, n3: c - 2 }), respuestaHtml: t('Traste {n1}', { n1: ok }),
                explicar: N(G.midi(c, tr)) + '.', sonar: () => A.escena({ notas: [[0, G.midi(c, tr), 1.4, 0.45]] })
              };
            }
            const k = A.azar(3);
            return {
              tipo: 'opcion', respuesta: k, opciones: PISOS.map(([texto], v) => ({ v, texto })),
              texto: p('¿En qué piso suena?'), respuestaHtml: t(PISOS[k][0]), sonar: () => junta([], [piso(k)])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Tres vueltas, tres pisos. Inventa una frase corta y súbela: primero sola, luego en octavas y al final con acordes.'));
        const turno = div(cj, 'explica turno'), m = G.mastil(cj, { trastes: 14 });
        const QUE = ['Primer piso: notas sueltas.', 'Segundo piso: la misma frase en octavas.', 'Tercer piso: con acordes. Aquí acaba el solo.'];
        let v = -1;
        const ver = k => { pintaPiso(m, k); avisa(turno, QUE[k]); };
        A.ruedas(cj, { tempo: 88, ruedas: [[LAm, REm, LAm, MIm], [LAm, FA, DO, SOL]].map(l => ({ nombre: () => nombres(l), acordes: l })),
          alElegir: () => { v = -1; ver(0); }, alAcorde: (a, i) => { if (i) return; v++; ver(v % 3); } });
      } }
    ]
  });

  // =====================================================================
  // Viajar mientras suena una cuerda al aire
  // =====================================================================
  const VIAJES = [
    ['La bajada', [[1, 10], [1, 7], [1, 0], [2, 3], [2, 1], [2, 0], [3, 2], [3, 0]], 'La mano salta del traste {n1} al {n2} mientras suena {n3}.', [7, 3, 4]],
    ['La subida', [[4, 2], [3, 0], [3, 2], [2, 0], [2, 3], [1, 0], [1, 10], [1, 12]], 'La mano salta del traste {n1} al {n2} mientras suena {n3}.', [3, 10, 4]]
  ];
  const conDura = (l, d) => l.map(([c, tr], i) => [c, tr, i === l.length - 1 ? 1.2 : d]);
  // sin el truco: en vez de la cuerda al aire hay un hueco mientras viaja la mano
  const conHueco = (l, d) => conDura(l, d).map((x, i) => x[1] === 0 && x[0] === 1 ? [0, 0, d * 2] : x);
  const pintaViaje = (m, l) => m.marcar(l.map(([c, tr]) => ({ c, t: tr, texto: G.nombreNota(G.midi(c, tr)), clase: tr ? 'luz' : 'nueva' })));
  const AIRES = [[1, 4], [2, 11], [3, 7], [4, 2], [5, 9]];                      // [cuerda, nota al aire]
  A.leccion({
    id: 'cuerda-aire', titulo: 'Viajar mientras suena una cuerda al aire',
    resumen: 'Toca una cuerda al aire y usa ese instante para mover la mano. Parece velocidad y es una trampa elegante.',
    para: {
      escena: 'Cuando saltas de un sitio a otro del mástil se oye un hueco, o llegas tarde a la nota siguiente.',
      como: 'Es un mago que mira a su mano derecha: mientras todos miran ahí, la izquierda hace el truco. La cuerda al aire es la mano que se enseña.',
      podras: ['Cambiar de zona del mástil sin que se note.', 'Hacer bajadas que parecen rapidísimas.', 'Saber en qué nota conviene mover la mano.'],
      oir: { texto: 'La misma bajada, despacio y deprisa. En medio, la mano salta del traste 7 al 3.', fn: () => junta([], [frase(conDura(VIAJES[0][1], 0.36)), frase(conDura(VIAJES[0][1], 0.17), { t: 4.4 })]) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('En rosa, las cuerdas al aire: son tus momentos libres. Empieza por la 1ª cuerda, traste 10, y baja.'));
        const f = fila(cj), m = G.mastil(cj, { trastes: 12 }), texto = div(cj, 'explica');
        const l = VIAJES[0][1], ver = () => pintaViaje(m, l);
        const lento = boton('▶ <span>Despacio</span>', () => { junta([], [frase(conDura(l, 0.42), { m })]); texto.innerHTML = p('Cuando suena {n1}, al aire, la mano izquierda no tiene nada que pisar. Ahí viaja del traste 7 al 3.', { n1: N(4) }); });
        f.appendChild(lento);
        f.appendChild(boton('▶ <span>Deprisa</span>', () => { junta([], [frase(conDura(l, 0.17), { m })]); texto.innerHTML = p('Nadie oye el salto. Solo oye una bajada larga y seguida.'); }));
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Compara el mismo viaje con la cuerda al aire y sin ella. Sirve igual para bajar que para subir.'));
        let v = VIAJES[0];
        A.elige(cj, VIAJES.map(x => [() => t(x[0]), x]), x => { v = x; pintar(); junta([], [frase(conDura(v[1], 0.26), { m })]); });
        const m = G.mastil(cj, { trastes: 12 }), f = fila(cj), texto = div(cj, 'explica');
        const pintar = () => { pintaViaje(m, v[1]); texto.innerHTML = p(v[2], { n1: v[3][0], n2: v[3][1], n3: N(v[3][2]) }); };
        f.appendChild(boton('▶ <span>Con la cuerda al aire</span>', () => { pintar(); junta([], [frase(conDura(v[1], 0.26), { m })]); }));
        f.appendChild(boton('▶ <span>Con un hueco</span>', () => { junta([], [frase(conHueco(v[1], 0.26), { m })]); texto.innerHTML = p('Sin la cuerda al aire, el salto deja un silencio y la frase se parte en dos.'); }));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces buscas qué cuerda al aire te presta la nota que necesitas. Otras dices si la frase tenía un hueco.'));
        let antes = -1;
        A.reto(cj, {
          id: 'cuerda-aire', rondas: 6, sinMicro: true,
          pregunta(i) {
            if (i % 2 === 0) {
              let k; do { k = A.azar(5); } while (k === antes); antes = k;
              const [c, n] = AIRES[k], malas = A.mezclar(AIRES.filter(x => x[0] !== c)).slice(0, 2);
              return {
                tipo: 'opcion', respuesta: c, opciones: [AIRES[k], ...malas].map(x => x[0]).sort().map(v => ({ v, html: t('Cuerda {n1}', { n1: v }) })),
                texto: p('La frase pasa por {n1} y quieres viajar ahí. ¿Qué cuerda te la da al aire?', { n1: N(n) }), respuestaHtml: t('Cuerda {n1}', { n1: c }),
                sonar: () => A.escena({ notas: [[0, G.midi(c, 0), 1.6, 0.45]] })
              };
            }
            const h = A.azar(2) === 1, l = VIAJES[A.azar(2)][1];
            return {
              tipo: 'opcion', respuesta: h, opciones: [{ v: false, texto: 'Seguida' }, { v: true, texto: 'Con un hueco' }],
              texto: p('¿La frase iba seguida o tenía un hueco?'), respuestaHtml: t(h ? 'Con un hueco' : 'Seguida'), sonar: () => junta([], [frase((h ? conHueco : conDura)(l, 0.24))])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Las cuerdas al aire son notas de {n1}, así que el truco vale en toda la rueda. Suelta la bajada en un acorde, descansa en el siguiente y prueba la subida.', { n1: N(7) }));
        const turno = div(cj, 'explica turno'), m = G.mastil(cj, { trastes: 12 });
        const ver = i => { if (i % 2) { avisa(turno, 'Descansa y prepara la mano.'); return; } const v = VIAJES[i / 2 % 2]; pintaViaje(m, v[1]); avisa(turno, i ? 'Tu turno: la subida.' : 'Tu turno: la bajada.'); };
        A.ruedas(cj, { tempo: 80, ruedas: [[SOL, DO, SOL, RE], [MIm, DO, SOL, RE]].map(l => ({ nombre: () => nombres(l), acordes: l })), alElegir: () => { turno.innerHTML = ''; pintaViaje(m, VIAJES[0][1]); }, alAcorde: (a, i) => ver(i) });
      } }
    ]
  });

  // =====================================================================
  // Un pelo tarde, un pelo pronto
  // =====================================================================
  // Una nota por pulso y sin acorde debajo: así cada nota se compara con su golpe. Lito no oía la diferencia
  // (22-dic) porque el golpe sonaba cuatro veces más flojo que la guitarra y el acorde tapaba la entrada.
  const PULSO = 0.8, RELOJ = [[2, 5], [2, 8], [2, 5], [3, 7]];              // en la caja de La menor
  const MOMENTOS = [[-0.16, 'Pronto', 'Empuja. Suena a ganas, y si te pasas, a prisa.'], [0, 'Clavada', 'Justo en el pulso. Firme y limpia.'], [0.16, 'Tarde', 'Descansa. Suena a quien no tiene ninguna prisa.']];
  // cuatro golpes de aviso y la frase, una vez por cada valor de `qs`, corrida esos segundos respecto al pulso
  function corrida(qs, o) {
    o = o || {};
    const n = 4 + 4 * qs.length, notas = [], marcas = [];
    const golpes = Array.from({ length: n }, (_, i) => [i * PULSO, 1.3, i % 4 ? 2400 : 1700]);
    qs.forEach((q, k) => {
      const t0 = (4 + 4 * k) * PULSO;
      if (o.vuelta) marcas.push([t0 - 0.3, () => o.vuelta(k)]);
      RELOJ.forEach(([c, tr], i) => {
        const s = t0 + i * PULSO;
        notas.push([s + q, G.midi(c, tr), 0.4, 0.42]);
        if (o.m) marcas.push([s + q, () => o.m.destello(c, tr)]);
        if (o.d) marcas.push([s, () => o.d.golpe(i)], [s + q, () => o.d.nota(i)]);
      });
    });
    A.escena({ notas, golpes, marcas, alFin: () => { if (o.d) o.d.apagar(); } });
  }
  // el dibujo: arriba los cuatro golpes, abajo las cuatro notas, corridas lo mismo que suenan
  function dibujaPulso(cj) {
    const el = div(cj, 'desfase'), fl = ['Pulso', 'Frase'].map(x => div(el, '', `<span>${x}</span><div translate="no" aria-hidden="true"></div>`));
    const pon = (caja, clase) => RELOJ.map((_, i) => { const x = document.createElement('i'); x.className = clase; x.style.left = (10 + i * 23) + '%'; caja.lastElementChild.appendChild(x); return x; });
    const gs = pon(fl[0], 'golpe'), ns = pon(fl[1], 'nota'), luz = (l, k) => l.forEach((x, i) => x.classList.toggle('ahora', i === k));
    return {
      poner(q) { ns.forEach((x, i) => { x.style.left = (10 + (i + q / PULSO) * 23) + '%'; }); },
      golpe: i => luz(gs, i), nota: i => luz(ns, i), apagar() { luz(gs, -1); luz(ns, -1); }
    };
  }
  A.leccion({
    id: 'tarde-pronto', titulo: 'Un pelo tarde, un pelo pronto',
    resumen: 'Las mismas notas, corridas un poquito respecto al pulso. Tarde suena a confianza y pronto suena a empuje.',
    para: {
      escena: 'Tocas las notas correctas y a tiempo, y aun así tu frase suena a máquina.',
      como: 'Es alguien que entra en una sala. Quien llega con calma parece el dueño; quien llega corriendo contagia los nervios. El reloj es el mismo para los dos.',
      podras: ['Cambiar el carácter de una frase sin cambiar una nota.', 'Oír si vas por delante o por detrás del pulso.', 'Relajar un solo que suena con prisa.'],
      oir: { texto: 'Cuatro golpes, la frase clavada y la misma frase tarde.', fn: () => corrida([0, 0.16]) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cuatro golpes de aviso y entra la frase. El pulso no se mueve nunca; la que se corre es la frase.') +
          p('Con cada golpe cae una nota. Si va clavada, los oyes a la vez, como uno solo. Si va corrida, oyes dos: primero uno y enseguida el otro.'));
        const f = fila(cj), d = dibujaPulso(cj), texto = div(cj, 'explica'), m = G.mastil(cj, { trastes: 9 });
        const di = i => { d.poner(MOMENTOS[i][0]); texto.innerHTML = p(MOMENTOS[i][2]); };
        const ver = () => m.marcar(A.caja(9).pts);
        const bs = MOMENTOS.map(([q, tx], i) => boton(`▶ <span>${tx}</span>`, () => { activo(bs, i); di(i); corrida([q], { m, d }); }));
        [1, 2, 0].forEach(i => f.appendChild(bs[i]));
        const orden = [1, 2, 0];
        f.appendChild(boton('▶ <span>Las tres seguidas</span>', () => { activo(bs, 1); di(1); corrida(orden.map(i => MOMENTOS[i][0]), { m, d, vuelta: k => { activo(bs, orden[k]); di(orden[k]); } }); }));
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('¿Cuánto es un pelo? Mucho menos de lo que parece. Muévela tú y busca el punto en el que deja de sonar relajada y empieza a sonar mal.'));
        const NIV = [[-0.28, 'Demasiado pronto', 'Ya no empuja: parece que te has equivocado de entrada.'], [-0.12, 'Un pelo pronto', 'Aprieta y el oído lo acepta.'], [0, 'Clavada', 'Encima del golpe.'], [0.08, 'Un pelo tarde', 'Casi no se nota que vas tarde. Se nota que vas con calma.'], [0.16, 'Bastante tarde', 'Muy recostada, de blues lento.'], [0.3, 'Demasiado tarde', 'Ya no suena a calma: suena a que has perdido el sitio.']];
        const f = fila(cj), d = dibujaPulso(cj), texto = div(cj, 'explica');
        const bs = NIV.map(([q, tx, expl], i) => boton(`▶ <span>${tx}</span>`, () => { activo(bs, i); d.poner(q); corrida([q], { d }); texto.innerHTML = p(expl) + (q ? p(q > 0 ? '{n1} milésimas de segundo después del golpe.' : '{n1} milésimas de segundo antes del golpe.', { n1: Math.round(Math.abs(q) * 1000) }) : ''); }));
        bs.forEach(b => f.appendChild(b));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Escucha los golpes y no la melodía. ¿La primera nota cae antes, encima o después?'));
        let antes = -1;
        A.reto(cj, {
          id: 'tarde-pronto', rondas: 6, sinMicro: true,
          pregunta() {
            let k; do { k = A.azar(3); } while (k === antes); antes = k;
            return {
              tipo: 'opcion', respuesta: k, opciones: MOMENTOS.map(([, texto], v) => ({ v, texto })),
              texto: p('¿Va pronto, clavada o tarde?'), respuestaHtml: t(MOMENTOS[k][1]), sonar: () => corrida([MOMENTOS[k][0]])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Repite la misma frase en cada acorde y cambia solo el momento. El truco para tocar tarde es no frenar: espera un poco antes de la primera nota y sigue al mismo paso.'));
        const turno = div(cj, 'explica turno'), m = G.mastil(cj, { trastes: 9 });
        const ver = () => m.marcar(A.caja(9).pts);
        const QUE = ['Clavada: encima del golpe.', 'Un pelo tarde: respira y entra.', 'Un pelo pronto: empuja.', 'Como tú quieras.'];
        A.ruedas(cj, { tempo: 72, ruedas: [[LAm, REm, LAm, MIm], [LAm, FA, DO, SOL]].map(l => ({ nombre: () => nombres(l), acordes: l })), alElegir: () => { turno.innerHTML = ''; ver(); }, alAcorde: (a, i) => avisa(turno, QUE[i]) });
        A.alCambiarNotacion(ver);
      } }
    ]
  });
})();
