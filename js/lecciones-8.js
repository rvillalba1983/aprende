/*
 * lecciones-8.js — Aprende: trucos de guitarrista (Lito, 22-dic). Una postura fácil que suena a mucho más.
 * Posturas escritas de la 6ª a la 1ª cuerda, como en lecciones-4.js.
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila, P } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = (pc, q, bm) => G.nombreAcorde(pc, q, bm);
  const nombres = l => l.map(a => nombre(a[0], a[1], a[3])).join(' · ');
  const bemolDe = a => a[3] != null ? a[3] : G.bemolAcorde(a[0], a[1]);
  const mira = (m, clase) => a => m.postura(a[4] || G.postura(a[0], a[1]), { bemol: bemolDe(a), clase });
  const SEIS = 'Seis preguntas. Responde tocando en la guitarra o pulsando la nota.';
  const seguidas = (l, paso, arp) => A.escena({ acordes: l.map((x, i) => [i * paso, x, paso + (i === l.length - 1 ? 1 : 0), 0.32, arp]) });
  // un botón por opción y debajo, el recorrido de la elegida: [[() => texto, () => paradas]…]
  function recorridos(cj, l, o) {
    const f = fila(cj), zona = div(cj);
    const bs = l.map((x, k) => boton('<span translate="no"></span>', () => elegir(k)));
    const rotular = () => bs.forEach((b, k) => { b.firstElementChild.textContent = l[k][0](); });
    function elegir(k) {
      bs.forEach((b, i) => { b.classList.toggle('activo', i === k); b.setAttribute('aria-pressed', i === k); });
      zona.innerHTML = '';
      A.viaje(zona, Object.assign({ paradas: paradas(k) }, o));
    }
    const paradas = k => l[k][1]();
    rotular(); A.alCambiarNotacion(rotular);
    bs.forEach(b => f.appendChild(b));
    elegir(0);
  }

  // =====================================================================
  // Cambia el bajo, cambia el acorde
  // =====================================================================
  // [nota del bajo, acorde (pc, calidad), postura, papel de las tres quietas: de la 3ª a la 1ª cuerda]
  const EN_DO = [
    [0, 0, '', 'x 3 x 0 1 0', '5 1 3'], [9, 9, 'm7', 'x 0 x 0 1 0', '7 3 5'], [5, 5, 'maj9', '1 x x 0 1 0', '9 5 7'],
    [2, 2, '9sus4', 'x x 0 0 1 0', '4 7 9'], [4, 0, '/4', '0 x x 0 1 0', '5 1 3']];
  const EN_RE = [
    [2, 2, '', 'x x 0 2 3 2', '5 1 3'], [11, 11, 'm7', 'x 2 x 2 3 2', '7 3 5'], [7, 7, 'maj9', '3 x x 2 3 2', '9 5 7'],
    [4, 4, '9sus4', '0 x x 2 3 2', '4 7 9']];
  const conBajo = b => [b[1], b[2], null, false, P(b[3])];
  const esBajo = x => x.c > 3 ? 'casa' : 'tenue';
  A.leccion({
    id: 'cambia-bajo', titulo: 'Cambia el bajo, cambia el acorde',
    resumen: 'Tres cuerdas agudas que no se mueven y un bajo que sí. Una sola postura se convierte en cinco acordes.',
    para: {
      escena: 'Tu acompañamiento suena siempre igual, y los acordes de nombre largo te dan respeto.',
      como: 'Es una foto con el fondo cambiado: la persona no se ha movido, pero ahora está en la playa y antes en la nieve.',
      podras: ['Sacar cinco acordes de la postura de {n1}.', 'Pedirle al bajista que cambie una nota y que toda la banda suene distinta.'],
      oir: { texto: 'Las tres cuerdas agudas de {n1} no cambian. Solo se mueve el bajo.', fn: () => seguidas(EN_DO.map(b => P(b[3])), 1.7, 0.13) },
      vals: () => ({ n1: AC(0, '') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pon {n1} y toca solo las tres cuerdas agudas: {n2}, {n3} y {n4}. Déjalas quietas y cambia el bajo.', { n1: AC(0, ''), n2: N(7), n3: N(0), n4: N(4) }));
        A.viaje(cj, { trastes: 5, arp: 0.13, paso: 1.7, paradas: EN_DO.map(b => ({
          p: P(b[3]), n: () => nombre(b[1], b[2], false), clase: esBajo, bemol: false,
          texto: () => b[2] === '/4' ? p('Con {n1} en el bajo sigue siendo {n2}, pero apoyado en otro pie. Se escribe {n3}.', { n1: N(4), n2: AC(0, ''), n3: AC(0, '/4') }) :
            p('Con {n1} en el bajo, el acorde se llama {n2}.', { n1: N(b[0]), n2: AC(b[1], b[2], false) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El bajo es quien reparte los papeles. En el mástil, cada nota lleva el número que le toca contando desde el bajo. Mira cómo cambian los números de las tres quietas.'));
        const papeles = (l, b) => () => l.filter(x => x[2] !== '/4').map(x => {
          const q = x[4].split(' ');
          return {
            p: P(x[3]), n: () => nombre(x[1], x[2], false), clase: esBajo, nota: y => y.c > 3 ? '1' : q[3 - y.c],
            texto: () => p('Contando desde {n1}, las tres quietas son {n2}.', { n1: N(x[0]), n2: `<b>${q.join(' · ')}</b>` }) + (x[4] === '4 7 9' ? p('No hay tercera: ni alegre ni triste, se queda flotando.') : '')
          };
        });
        recorridos(cj, [[() => t('Con la postura de {n1}', { n1: G.nombreNota(0) }), papeles(EN_DO)], [() => t('Con la postura de {n1}', { n1: G.nombreNota(2) }), papeles(EN_RE)]], { trastes: 5, arp: 0.13, paso: 1.7 });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: suena {n1} y luego las mismas tres cuerdas con otro bajo. Pulsa el bajo nuevo o tócalo en tu guitarra.', { n1: AC(0, '') }));
        let antes = -1;
        A.reto(cj, {
          id: 'cambia-bajo', rondas: 6,
          pregunta() {
            let k; do { k = 1 + A.azar(4); } while (k === antes); antes = k;
            const b = EN_DO[k];
            return {
              tipo: 'opcion', respuesta: b[0], porNota: pc => EN_DO.slice(1).some(x => x[0] === pc) ? pc : null,
              opciones: EN_DO.slice(1).map(x => ({ v: x[0], html: G.nombreNota(x[0]) })),
              texto: p('¿Qué bajo ha sonado?'), respuestaHtml: N(b[0]), explicar: AC(b[1], b[2], false) + '.',
              sonar: () => seguidas([P(EN_DO[0][3]), P(b[3])], 1.6, 0.2)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Monta tu rueda sin mover la mano de arriba: pulsa los bajos en el orden que quieras y toca con la app.'));
        A.tuRueda(cj, { trastes: 5, tempo: 80, inicial: [0, 1, 2, 3], opciones: EN_DO.map(b => ({ html: () => t('Bajo {n1}', { n1: G.nombreNota(b[0]) }), acorde: conBajo(b) })) });
      } }
    ]
  });

  // =====================================================================
  // La línea que baja por dentro
  // =====================================================================
  const MENOR = [['m', 'x 0 7 5 5 x'], ['m(maj7)', 'x 0 6 5 5 x'], ['m7', 'x 0 5 5 5 x'], ['m6', 'x 0 4 5 5 x']].map(([q, s]) => [9, q, null, false, P(s)]);
  const MAYOR = [['', '8 x 10 9 8 x'], ['maj7', '8 x 9 9 8 x'], ['7', '8 x 8 9 8 x'], ['6', '8 x 7 9 8 x']].map(([q, s]) => [0, q, null, true, P(s)]);
  const POR_BAJO = [[9, 'm', null, false, P('x 0 2 2 1 0')], [9, 'm/8', null, false, P('4 x 2 2 1 0')], [9, 'm/7', null, false, P('3 x 2 2 1 0')], [2, '/6', null, false, P('2 x 0 2 3 2')], [5, '', null, false, P('1 3 3 2 1 1')], [4, '', null, false, P('0 2 2 1 0 0')]];
  const enCuarta = x => x.c === 4 ? 'nueva' : 'tenue';
  const enBajo = l => { const graves = l.map(a => G.puntosDe(a[4])[0].midi); return x => graves.indexOf(x.midi) >= 0 && x.c >= 5 ? 'nueva' : 'tenue'; };
  const claseLinea = a => a[0] === 9 && /^m(\(|7|6|$)/.test(a[1]) && a[4][2] >= 4 ? enCuarta : a[0] === 0 ? enCuarta : enBajo(POR_BAJO);
  const linea = l => l.map((a, i) => {
    const cl = claseLinea(a), nota = G.puntosDe(a[4]).find(x => cl(x) === 'nueva').midi;
    return { p: a[4], bemol: a[3], n: () => nombre(a[0], a[1], a[3]), clase: cl, i, nota };
  }).map((x, i, todo) => ({
    p: x.p, bemol: x.bemol, n: x.n, clase: x.clase,
    texto: () => i ? p('{n1} baja un traste, a {n2}. Lo demás casi no se ha movido.', { n1: N(todo[i - 1].nota, x.bemol), n2: N(x.nota, x.bemol) }) : p('La línea sale de {n1}.', { n1: N(x.nota, x.bemol) })
  }));
  A.leccion({
    id: 'linea-baja', titulo: 'La línea que baja por dentro',
    resumen: 'El acorde se queda y una sola voz baja traste a traste. Un acorde parado se convierte en una historia.',
    para: {
      escena: 'La canción se queda cuatro compases en el mismo acorde y no sabes qué hacer para que no aburra.',
      como: 'Es una persona que baja una escalera dentro de una casa quieta. No miras la casa, miras a quien baja.',
      podras: ['Dar movimiento a un acorde sin cambiar de acorde.', 'Hacer una introducción moviendo un solo dedo.', 'Reconocer este truco en las canciones que ya te gustan.'],
      oir: { texto: 'Todo es {n1}. Solo se mueve una nota: {n2}, {n3}, {n4} y {n5}.', fn: () => seguidas(MENOR.concat([MENOR[0]]).map(a => a[4]), 1.6, 0.14) },
      vals: () => ({ n1: AC(9, 'm'), n2: N(9), n3: N(8, false), n4: N(7), n5: N(6, false) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Un dedo en la 3ª cuerda y otro en la 2ª, los dos en el traste 5, y la 5ª al aire. No los muevas. La nota rosa va por la 4ª cuerda y baja sola.'));
        A.viaje(cj, { trastes: 9, arp: 0.14, paso: 1.6, paradas: linea(MENOR) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La misma escalera sirve en otros sitios: dentro de un acorde mayor, que suena más dulce, o en el bajo, donde la oye todo el mundo.'));
        recorridos(cj, [[() => t('Dentro de un mayor'), () => linea(MAYOR)], [() => t('En el bajo'), () => linea(POR_BAJO)]], { trastes: 12, arp: 0.12, paso: 1.5 });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La línea baja y la app se para a medias. Toca la nota que viene: está un traste más abajo.'));
        let antes = -1;
        A.reto(cj, {
          id: 'linea-baja', rondas: 6,
          pregunta() {
            let r; do { r = [9, 2, 4, 7, 11][A.azar(5)]; } while (r === antes); antes = r;
            const hasta = 1 + A.azar(3), alta = 52 + mod(r - 4), voces = [alta + 3, alta + 7], sig = alta - hasta;
            return {
              tipo: 'nota', bemol: false, respuesta: mod(sig),
              texto: p('{n1} por dentro: {n2}… ¿y ahora?', { n1: AC(r, 'm', false), n2: Array.from({ length: hasta }, (_, i) => N(alta - i, false)).join(', ') }),
              respuestaHtml: N(sig, false),
              sonar: () => A.escena({ notas: Array.from({ length: hasta }, (_, i) => [[i * 1.2, alta - 12, 1.2, 0.3], [i * 1.2 + 0.05, alta - i, 1.2, 0.55]].concat(voces.map((v, k) => [i * 1.2 + 0.1 + k * 0.05, v, 1.1, 0.2]))).flat() })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Toca despacio y haz que la nota rosa suene un poco más que las otras: es la que cuenta la historia.'));
        const m = G.mastil(cj, { trastes: 12 }), ver = a => mira(m, claseLinea(a))(a);
        A.ruedas(cj, { tempo: 80, arpegio: true, ruedas: [MENOR, MAYOR, POR_BAJO].map(r => ({ nombre: () => nombres(r), acordes: r })), alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // El muelle tiene dos salidas
  // =====================================================================
  // todo sale del traste de la casa en la 5ª cuerda (Do = 3)
  const salida = casa => {
    const f = mod(casa - 9);
    const ac = (iv, q, s) => [mod(casa + iv), q, null, casa === 5 || casa === 10 || iv === 1 || casa === 0, P(s)];
    return {
      ii: ac(2, 'm7', `x ${f + 2} ${f} ${f + 2} x x`), V: ac(7, '7', `${f} x ${f} ${f + 1} x x`),
      otra: ac(1, '7', `x ${f + 1} ${f} ${f + 1} x x`), I: ac(0, 'maj7', `x ${f} ${f - 1} ${f + 1} x x`)
    };
  };
  const CASAS = [0, 2, 4, 5, 7, 10];
  const claseHueso = x => x.c >= 5 ? 'casa' : 'muelle';
  A.leccion({
    id: 'dos-salidas', titulo: 'El muelle tiene dos salidas',
    resumen: 'Dos acordes comparten las notas que tiran hacia casa. Cambia uno por otro y el bajo baja traste a traste.',
    para: {
      escena: 'Tus finales funcionan, pero siempre suenan igual. En el jazz y en la bossa llegan a casa de otra manera, más suave.',
      como: 'La casa tiene puerta principal y puerta de atrás. Las dos dan al mismo salón, pero por la de atrás entras sin hacer ruido.',
      podras: ['Cambiar un final corriente por uno elegante.', 'Hacer que el bajo resbale hasta la casa en vez de saltar.'],
      oir: { texto: 'Dos veces la misma llegada a {n1}: primero el bajo salta, después baja traste a traste.', fn: () => { const s = salida(0); seguidas([s.ii, s.V, s.I, s.ii, s.otra, s.I].map(a => a[4]), 1.2); } },
      vals: () => ({ n1: N(0) })
    },
    pasos: [
      { crear(cj) {
        const s = salida(0);
        cj.insertAdjacentHTML('beforeend', p('Las dos notas rosas son el muelle: {n1} y {n2}. No las muevas y cambia solo el bajo. Los dos acordes quieren ir al mismo sitio.', { n1: N(5), n2: N(11) }));
        A.viaje(cj, { trastes: 7, paso: 1.6, paradas: [
          [s.V, () => p('{n1}, la puerta de siempre. El bajo está lejos de casa.', { n1: AC(7, '7') })],
          [s.otra, () => p('{n1}: el mismo muelle con otro bajo, a un traste de {n2}.', { n1: AC(1, '7'), n2: N(0) })],
          [s.I, () => p('{n1}: en casa. {n2} ha bajado un traste, a {n3}, y {n4} se ha quedado donde estaba.', { n1: AC(0, 'maj7'), n2: N(5), n3: N(4), n4: N(11) })]
        ].map(([a, texto], i) => ({ p: a[4], bemol: true, n: () => nombre(a[0], a[1], a[3]), clase: i < 2 ? claseHueso : x => x.c >= 5 ? 'casa' : 'reposo', texto })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige una casa y entra por las dos puertas. La figura de la mano es la misma en todos los tonos.'));
        const sel = fila(cj), m = G.mastil(cj, { trastes: 14 }), f = fila(cj), texto = div(cj, 'explica');
        let casa = 0, por = 'V';
        const camino = () => { const s = salida(casa); return [s.ii, s[por], s.I]; };
        const ver = a => mira(m, claseHueso)(a);
        const bs = CASAS.map(c => boton('<span translate="no"></span>', () => { casa = c; entrar(por); }));
        bs.forEach(b => sel.appendChild(b));
        function decir() {
          bs.forEach((b, i) => { b.firstElementChild.textContent = G.nombreNota(CASAS[i]); b.classList.toggle('activo', CASAS[i] === casa); });
          const l = camino();
          texto.innerHTML = p(por === 'V' ? '{n1}, {n2}, {n3}. El bajo salta.' : '{n1}, {n2}, {n3}. El bajo baja traste a traste.', { n1: AC(l[0][0], l[0][1], l[0][3]), n2: AC(l[1][0], l[1][1], l[1][3]), n3: AC(l[2][0], l[2][1], l[2][3]) });
        }
        function entrar(q) {
          por = q; decir();
          const l = camino();
          A.escena({ acordes: l.map((a, i) => [i * 1.2, a, i === 2 ? 2.4 : 1.2, 0.34]), marcas: l.map((a, i) => [i * 1.2, () => ver(a)]) });
        }
        f.appendChild(boton('▶ <span>Puerta principal</span>', () => entrar('V')));
        f.appendChild(boton('▶ <span>Puerta de atrás</span>', () => entrar('otra')));
        decir(); ver(camino()[1]);
        A.alCambiarNotacion(() => { decir(); ver(camino()[1]); });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces dices de oído cómo ha llegado el bajo a casa. Otras buscas la puerta de atrás: su bajo está un traste por encima de la casa.'));
        A.reto(cj, {
          id: 'dos-salidas', rondas: 6,
          pregunta(i) {
            const casa = CASAS[A.azar(CASAS.length)], s = salida(casa);
            if (i % 2) {
              return {
                tipo: 'nota', bemol: true, respuesta: mod(casa + 1),
                texto: p('Vas a {n1}. Toca el bajo de la puerta de atrás.', { n1: AC(casa, 'maj7', s.I[3]) }),
                respuestaHtml: N(casa + 1, true), explicar: t('Se llama {n1}.', { n1: AC(casa + 1, '7', true) })
              };
            }
            const baja = A.azar(2) === 1, l = [s.ii, baja ? s.otra : s.V, s.I];
            return {
              tipo: 'opcion', respuesta: baja,
              opciones: [{ v: false, texto: 'Ha saltado' }, { v: true, texto: 'Ha bajado traste a traste' }],
              texto: p('¿Cómo ha llegado el bajo a casa?'), respuestaHtml: t(baja ? 'Ha bajado traste a traste' : 'Ha saltado'),
              explicar: l.map(a => AC(a[0], a[1], a[3])).join(' ') + '.',
              sonar: () => seguidas(l.map(a => a[4]), 1.2)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La misma rueda por las dos puertas. En la última, un blues que siempre llega por la de atrás. Tócalas cortas, con dos dedos y el pulgar.'));
        const m = G.mastil(cj, { trastes: 9 }), s = salida(0), ver = a => mira(m, claseHueso)(a);
        const blues = [[9, '7', null, false, P('5 x 5 6 x x')], [3, '7', null, true, P('x 6 5 6 x x')], [2, '7', null, false, P('x 5 4 5 x x')], [10, '7', null, true, P('6 x 6 7 x x')]];
        A.ruedas(cj, { tempo: 92, ruedas: [
          { nombre: t('Puerta principal'), acordes: [s.ii, s.V, s.I, s.I] },
          { nombre: t('Puerta de atrás'), acordes: [s.ii, s.otra, s.I, s.I] },
          { nombre: t('Blues por la puerta de atrás'), acordes: blues, nota: () => t('{n1} cae en {n2}, y {n3} cae en {n4}: siempre un traste.', { n1: AC(3, '7', true), n2: AC(2, '7'), n3: AC(10, '7', true), n4: AC(9, '7') }) }
        ], alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // El arpa de armónicos
  // =====================================================================
  // orden en que se tocan las cuerdas: las tres graves en armónico (una octava arriba), las tres agudas normales
  const ORDEN = [6, 3, 5, 2, 4, 1], esArm = c => c > 3;
  const suenaArpa = (c, tr) => G.midi(c, tr) + (esArm(c) ? 12 : 0);
  const puntoArpa = (c, tr, o) => ({ c, t: tr + (esArm(c) ? 12 : 0), texto: G.nombreNota(G.midi(c, tr), o && o.bemol), clase: esArm(c) ? 'arm' : 'casa' });
  // sube (y baja) por las seis cuerdas con una cejilla en `cej`; ver(i) enciende la cuerda i del orden
  function arpa(cej, o) {
    const { t0 = 0, paso = 0.27, vuelta = false } = o || {};
    const pasos = vuelta ? [0, 1, 2, 3, 4, 5, 4, 3, 2, 1] : [0, 1, 2, 3, 4, 5];
    const notas = [], armonicos = [], marcas = [];
    pasos.forEach((i, k) => {
      const c = ORDEN[i], seg = t0 + k * paso;
      (esArm(c) ? armonicos : notas).push([seg, suenaArpa(c, cej), 2.8, esArm(c) ? 0.27 : 0.36]);
      if (o && o.ver) marcas.push([seg, () => o.ver(i)]);
    });
    return { notas, armonicos, marcas, dura: pasos.length * paso };
  }
  A.leccion({
    id: 'arpa', titulo: 'El arpa de armónicos',
    resumen: 'Un armónico, una nota normal, un armónico… Seis cuerdas al aire que suenan a arpa.',
    para: {
      escena: 'Has oído a alguien sacar de una guitarra una cascada de notas que parece un arpa, y no ves cómo.',
      como: 'Es una cremallera: a un lado los dientes de las cuerdas graves, al otro los de las agudas. El armónico sube los graves hasta que encajan.',
      podras: ['Tocar una cascada con las cuerdas al aire.', 'Terminar una canción con un final que sorprende.'],
      oir: { texto: 'Seis cuerdas al aire. La mano izquierda no pisa nada.', fn: () => A.escena(arpa(0, { vuelta: true })) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Todo lo hace la mano derecha. El índice roza la cuerda justo encima del traste 12, sin apretar, y el pulgar la pulsa por detrás: sale un armónico. El anular toca la otra cuerda, normal.'));
        const m = G.mastil(cj, { trastes: 12, sonar: false }), f = fila(cj), texto = div(cj, 'explica');
        const ver = () => m.marcar(ORDEN.map(c => puntoArpa(c, 0)));
        const luz = i => m.destello(ORDEN[i], esArm(ORDEN[i]) ? 12 : 0);
        [0, 2, 4].forEach(k => f.appendChild(boton(`▶ <span translate="no">${t('Cuerdas {n1} y {n2}', { n1: ORDEN[k], n2: ORDEN[k + 1] })}</span>`, () => {
          const [a, b] = [ORDEN[k], ORDEN[k + 1]];
          A.escena({ armonicos: [[0, suenaArpa(a, 0)]], notas: [[0.5, suenaArpa(b, 0), 2.6, 0.36]], marcas: [[0, () => luz(k)], [0.5, () => luz(k + 1)]] });
          texto.innerHTML = p('Primero {n1}, en armónico. Después {n2}, normal.', { n1: N(suenaArpa(a, 0)), n2: N(suenaArpa(b, 0)) });
        })));
        f.appendChild(boton('▶ <span>Las tres parejas seguidas</span>', () => { A.escena(arpa(0, { ver: luz })); texto.innerHTML = p('Deja que todo siga sonando. Si una nota se corta, es que un dedo se ha quedado apoyado.'); }));
        ver();
        A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('¿Por qué salen ordenadas si las cuerdas no lo están? Míralo: cada barra es una cuerda, en el orden en que la tocas. Cuanto más alta, más aguda.'));
        const f = fila(cj), serie = div(cj, 'serie'), texto = div(cj, 'explica');
        let con = false;
        const alto = c => con ? suenaArpa(c, 0) : G.midi(c, 0);
        function pintar() {
          bs.forEach((b, i) => { b.classList.toggle('activo', (i === 1) === con); });
          serie.innerHTML = ORDEN.map(c => `<button type="button" class="barra" style="--h:${15 + (alto(c) - 40) * 2.2}%" translate="no"><i></i><b>${G.nombreNota(G.midi(c, 0))}</b><small>${c}ª</small></button>`).join('');
          serie.querySelectorAll('.barra').forEach((b, i) => b.addEventListener('click', () => { const c = ORDEN[i]; if (con && esArm(c)) G.armonico(alto(c)); else G.pulsar(alto(c)); }));
          texto.innerHTML = p(con ? 'El armónico sube las tres graves una octava y caen justo entre las agudas. Ahora es una escalera: {n1}. Son las cinco notas de la pentatónica de {n2}.' : 'Al aire, una grave y una aguda: la melodía da saltos.', { n1: ORDEN.map(c => N(G.midi(c, 0))).join(' '), n2: AC(4, 'm') });
        }
        const pon = v => { con = v; pintar(); A.escena(con ? arpa(0) : { notas: ORDEN.map((c, k) => [k * 0.27, G.midi(c, 0), 2.6, 0.38]) }); };
        const bs = [boton('▶ <span>Todas normales</span>', () => pon(false)), boton('▶ <span>Las graves en armónico</span>', () => pon(true))];
        bs.forEach(b => f.appendChild(b));
        pintar();
        A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces la cascada se para y tocas la nota que sigue. Otras pisas un traste y dices dónde se roza: siempre doce trastes más arriba.'));
        A.reto(cj, {
          id: 'arpa', rondas: 6,
          pregunta(i) {
            if (i % 2) {
              const fr = 1 + A.azar(7), ok = fr + 12;
              return {
                tipo: 'opcion', respuesta: ok, opciones: [fr + 7, ok, ok + (A.azar(2) ? 1 : -1)].sort((x, y) => x - y).map(v => ({ v, html: t('Traste {n1}', { n1: v }) })),
                texto: p('Pisas el traste {n1}. ¿Dónde rozas para que suene una octava más arriba?', { n1: fr }),
                respuestaHtml: t('Traste {n1}', { n1: ok })
              };
            }
            const k = 1 + A.azar(5), a = arpa(0);
            const hasta = l => l.filter(x => x[0] < k * 0.27 - 0.01);
            return {
              tipo: 'nota', bemol: false, respuesta: mod(suenaArpa(ORDEN[k], 0)),
              texto: p('La cascada va por la {n1}ª cuerda, {n2}. ¿Qué nota sigue?', { n1: ORDEN[k - 1], n2: N(G.midi(ORDEN[k - 1], 0)) }),
              respuestaHtml: N(G.midi(ORDEN[k], 0)), explicar: t('Es la {n1}ª cuerda.', { n1: ORDEN[k] }),
              sonar: () => A.escena({ notas: hasta(a.notas), armonicos: hasta(a.armonicos) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Tumba el índice de la mano izquierda sobre las seis cuerdas y el arpa entera sube con él. El punto donde rozas sube los mismos trastes.'));
        const m = G.mastil(cj, { trastes: 19, sonar: false }), f = fila(cj), texto = div(cj, 'explica');
        let cej = 0;
        const bm = c => c === 3 || c === 5;
        const CEJ = [0, 5, 7, 3];
        function ver(c) { cej = c; m.marcar(ORDEN.map(x => puntoArpa(x, c, { bemol: false }))); texto.innerHTML = p(c ? 'Cejilla en el {n1}: rozas en el {n2}. Es la pentatónica de {n3}.' : 'Sin cejilla: rozas en el {n2}. Es la pentatónica de {n3}.', { n1: c, n2: c + 12, n3: AC(4 + c, 'm', bm(c)) }); }
        const luz = c => i => m.destello(ORDEN[i], esArm(ORDEN[i]) ? c + 12 : c);
        CEJ.slice(0, 3).forEach(c => f.appendChild(boton(`▶ <span translate="no">${c ? t('Cejilla {n1}', { n1: c }) : t('Al aire')}</span>`, () => { ver(c); A.escena(arpa(c, { vuelta: true, ver: luz(c) })); })));
        f.appendChild(boton('▶ <span>Una cascada larga</span>', () => {
          const e = { notas: [], armonicos: [], marcas: [] };
          let t0 = 0;
          [0, 5, 7, 0].forEach(c => { const a = arpa(c, { t0, vuelta: true, ver: luz(c) }); e.marcas.push([t0, () => ver(c)]); ['notas', 'armonicos', 'marcas'].forEach(k => e[k].push(...a[k])); t0 += a.dura; });
          A.escena(e);
        }));
        ver(0);
        A.alCambiarNotacion(() => ver(cej));
      } }
    ]
  });
})();
