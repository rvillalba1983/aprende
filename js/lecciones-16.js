/*
 * lecciones-16.js — Aprende: más trucos para crear canciones (Lito, 22-dic). Subir de tono, una melodía nueva sobre
 * una rueda conocida, frases que no llegan a cuatro compases y el taller de los ocho compases.
 * Usa A.tiraAcordes, A.pasada y A.enTono (lecciones-9.js), A.elige (lecciones-10.js) y A.activo, A.avisa, A.luces
 * y A.sitio (lecciones-15.js).
 */
(function () {
  'use strict';
  const G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila, activo, avisa } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = a => G.nombreAcorde(a[0], a[1], a[3]);
  const nombres = l => l.map(nombre).join(' · ');
  const negrita = l => `<b>${nombres(l)}</b>`;
  const LAm = [9, 'm'], DO = [0, ''], FA = [5, ''], SOL = [7, ''];
  const suenan = fr => fr.filter(x => x[0] != null).length;

  // =====================================================================
  // Subir de tono sin que chirríe
  // =====================================================================
  const RUEDA = [[0, ''], [9, 'm'], [5, ''], [0, '']];
  const nota = pc => G.nombreNota(pc, A.bemolTon(pc));
  // cuánto se sube y el acorde que vive en las dos casas (null: no hay ninguno)
  const SUBIDAS = [['Medio tono', 1, null], ['Un tono', 2, [7, '']], ['Una cuarta', 5, [2, 'm']], ['Una quinta', 7, [9, 'm']]];
  const CAMINOS = ['De golpe', 'Con muelle', 'Por la puerta'];
  // la rueda en la casa vieja, el camino y la rueda en la casa nueva
  function subida(ton, s, c) {
    const [, n, puerta] = SUBIDAS[s], nueva = mod(ton + n);
    const paso = c === 1 ? A.enTono(nueva, [[7, '7']]) : c === 2 && puerta ? A.enTono(ton, [puerta]) : [];
    return { nueva, paso, lista: A.enTono(ton, RUEDA).concat(paso, A.enTono(nueva, RUEDA)) };
  }
  A.leccion({
    id: 'subir-tono', titulo: 'Subir de tono sin que chirríe',
    resumen: 'La misma canción, más arriba. Se puede saltar de golpe, tensar el muelle de la casa nueva o pasar por una puerta común.',
    para: {
      escena: 'Quieres que el último estribillo levante al público, pero al subir de tono suena a que te has equivocado.',
      como: 'Es mudarse al piso de arriba. Puedes saltar por el balcón, subir en un muelle o usar la escalera que comparten los dos pisos.',
      podras: ['Subir de tono una canción de tres maneras.', 'Encontrar un acorde que sirva en las dos casas.', 'Enlazar dos canciones en un concierto sin parar.'],
      oir: { texto: 'De {n1} a {n2}, con el muelle {n3} en medio.', fn: () => A.pasada(subida(0, 1, 1).lista, { fuerte: 5, paso: 0.95 }) },
      vals: () => ({ n1: AC(0, ''), n2: AC(2, ''), n3: AC(9, '7') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La rueda empieza en la casa de {n1} y acaba, igual, en la de {n2}: todo sube dos trastes. Lo que cambia es el camino.', { n1: AC(0, ''), n2: AC(2, '') }));
        const f = fila(cj), tira = A.tiraAcordes(cj), texto = div(cj, 'explica');
        const EXPL = [() => p('Sin avisar. Sorprende y a veces es lo que quieres, pero se nota el escalón.'),
          () => p('{n1} es el muelle de {n2}: tira hacia la casa nueva antes de llegar.', { n1: AC(9, '7'), n2: AC(2, '') }),
          () => p('{n1} vive en las dos casas. Entras en ella por un lado y sales por el otro, casi sin que nadie se entere.', { n1: AC(7, '') })];
        const bs = CAMINOS.map((tx, c) => boton(`▶ <span>${tx}</span>`, () => { const x = subida(0, 1, c); activo(bs, c); tira.poner(x.lista, x.nueva); texto.innerHTML = EXPL[c](); A.pasada(x.lista, { ver: tira.ahora, fuerte: 4 + x.paso.length }); }));
        bs.forEach(b => f.appendChild(b));
        tira.poner(subida(0, 1, 0).lista, 2);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige de qué casa sales, cuánto subes y por dónde.'));
        let ton = 0, s = 1, c = 2;
        A.elige(cj, [0, 7, 2, 9].map(x => [() => G.nombreNota(x), x]), x => { ton = x; oir(); });
        const f = fila(cj), f2 = fila(cj), tira = A.tiraAcordes(cj), texto = div(cj, 'explica');
        const bs = SUBIDAS.map(([tx], i) => boton(`<span>${tx}</span>`, () => { s = i; oir(); }));
        const bc = CAMINOS.map((tx, i) => boton(`<span>${tx}</span>`, () => { c = i; oir(); }));
        bs.forEach(b => f.appendChild(b)); bc.forEach(b => f2.appendChild(b));
        function pintar() {
          activo(bs, s); activo(bc, c);
          const x = subida(ton, s, c), v = { n1: AC(ton, '', A.bemolTon(ton)), n2: AC(x.nueva, '', A.bemolTon(x.nueva)), n3: x.paso.length ? `<b>${nombre(x.paso[0])}</b>` : '' };
          tira.poner(x.lista, x.nueva);
          texto.innerHTML = p(c === 0 ? 'De {n1} a {n2} de un salto.' : c === 1 ? '{n3} es el muelle que lleva a {n2}. Vale para subir a cualquier sitio.' : x.paso.length ? '{n3} está en el tono de {n1} y también en el de {n2}: esa es la puerta.' : 'Entre {n1} y {n2} no hay ningún acorde común, así que no hay puerta. Salta o usa el muelle.', v);
          return x;
        }
        function oir() { const x = pintar(); A.pasada(x.lista, { ver: tira.ahora, fuerte: 4 + x.paso.length }); }
        pintar();
        A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces escuchas y dices si la canción ha subido. Otras eliges el muelle que lleva a la casa nueva.'));
        A.reto(cj, {
          id: 'subir-tono', rondas: 6, sinMicro: true,
          pregunta(i) {
            const ton = [0, 7, 2, 9, 4][A.azar(5)];
            if (i % 2) {
              const x = subida(ton, A.azar(4), 1), bueno = x.paso[0], malos = A.mezclar([...new Set([mod(ton + 7), x.nueva, mod(x.nueva + 2)])]).filter(y => y !== bueno[0]).slice(0, 2).map(y => [y, '7', null, A.bemolTon(y)]);
              return {
                tipo: 'opcion', respuesta: bueno[0], opciones: A.mezclar([bueno, ...malos]).map(a => ({ v: a[0], html: nombre(a) })),
                texto: p('Vas de {n1} a {n2}. ¿Qué muelle pones justo antes?', { n1: AC(ton, '', A.bemolTon(ton)), n2: AC(x.nueva, '', A.bemolTon(x.nueva)) }),
                respuestaHtml: `<b>${nombre(bueno)}</b>`, sonar: () => A.pasada([A.enTono(ton, [[0, '']])[0], A.enTono(x.nueva, [[0, '']])[0]])
              };
            }
            const sube = A.azar(2) === 1, x = subida(ton, 1, A.azar(2)), l = sube ? x.lista : A.enTono(ton, RUEDA.concat([[7, '7']], RUEDA).filter((_, k) => k !== 4 || A.azar(2)));
            return {
              tipo: 'opcion', respuesta: sube, opciones: [{ v: true, texto: 'Ha subido' }, { v: false, texto: 'Sigue en la misma casa' }],
              texto: p('La rueda suena dos veces. ¿La segunda está más arriba?'), respuestaHtml: t(sube ? 'Ha subido' : 'Sigue en la misma casa'),
              explicar: nombres(l) + '.', sonar: () => A.pasada(l, { paso: 0.85 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Un final de concierto: el estribillo, el camino y el mismo estribillo un tono más arriba. Canta la misma melodía en las dos casas.'));
        const turno = div(cj, 'explica turno');
        const EST = [[0, ''], [7, ''], [9, 'm'], [5, '']];
        A.ruedas(cj, { tempo: 100, ruedas: CAMINOS.map((tx, c) => {
          const paso = subida(0, 1, c).paso;
          return { nombre: () => t(tx), camino: paso.length, acordes: A.enTono(0, EST).concat(paso, A.enTono(2, EST)) };
        }), alElegir: () => { turno.innerHTML = ''; },
          alAcorde: (a, i, r) => avisa(turno, i < 3 ? 'Estribillo en {n1}.' : i === 3 ? 'Prepárate: ahora sube.' : i < 4 + r.camino ? 'El camino: respira.' : 'La casa nueva es {n2}: la misma melodía, dos trastes más arriba.', { n1: AC(0, ''), n2: AC(2, '') }) });
      } }
    ]
  });

  // =====================================================================
  // Una rueda prestada, una melodía tuya
  // =====================================================================
  const POP = [DO, SOL, LAm, FA], TRAMO = 1.6;
  const ESCALA = [59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
  const MELODIAS = [
    [[[67, 0.8], [64, 0.8]], [[62, 1.6]], [[64, 0.8], [60, 0.8]], [[60, 1.6]]],
    [[[null, 0.4], [72, 0.4], [71, 0.4], [72, 0.4]], [[74, 0.8], [71, 0.8]], [[null, 0.4], [72, 0.4], [71, 0.4], [69, 0.4]], [[69, 1.6]]],
    [[[60, 0.2], [62, 0.2], [64, 0.4], [64, 0.8]], [[59, 0.2], [60, 0.2], [62, 0.4], [62, 0.8]], [[60, 0.2], [62, 0.2], [64, 0.4], [69, 0.8]], [[67, 0.4], [65, 1.2]]]
  ];
  // melodías ([acorde][nota]) sobre una rueda; varias capas suenan a la vez
  function conMelodia(capas, l, o) {
    o = o || {};
    const e = { acordes: l.map((a, i) => [(o.t || 0) + i * TRAMO, a, TRAMO + (i === l.length - 1 && !o.sigue ? 0.6 : 0), o.volA || 0.2]), notas: [], marcas: [], alFin: () => { if (o.dib) o.dib.ahora(-1); if (o.ver) o.ver(-1); } };
    capas.forEach((frs, c) => { let desde = 0; frs.forEach((fr, i) => {
      const seg = (o.t || 0) + i * TRAMO;
      e.notas.push(...A.notasDe(fr, { t: seg, vol: 0.52 }));
      if (!c && (o.dib || o.m)) e.marcas.push(...A.luces(fr, { t: seg, dib: o.dib, m: o.m, desde }));
      desde += suenan(fr);
    }); });
    if (o.ver) l.forEach((a, i) => e.marcas.push([i * TRAMO, () => o.ver(i)]));
    return e;
  }
  const dibuja = (dib, frs) => dib.poner(frs.map(notas => ({ notas })));
  // inventa una melodía: un ritmo que se repite y, en cada acorde, empieza en una de sus notas
  const RITMOS = [[0.8, 0.4, 0.4], [0.4, 0.4, 0.8], [0.6, 0.6, 0.4], [1.2, 0.4], [0.4, 1.2], [0.4, 0.4, 0.4, 0.4]];
  function inventa(l) {
    const [r1, r2] = A.mezclar(RITMOS);
    let i = 3 + A.azar(4);
    return l.map((a, k) => {
      const tri = A.TRIADA(a[0], a[1]).map(mod), cerca = ESCALA.map((m, j) => [j, m]).filter(([, m]) => tri.indexOf(mod(m)) >= 0).sort((x, y) => Math.abs(x[0] - i) - Math.abs(y[0] - i));
      i = cerca[A.azar(2)][0];
      return (k === l.length - 1 ? [1.6] : k % 2 ? r2 : r1).map((d, j) => { if (j) i = Math.max(0, Math.min(ESCALA.length - 1, i + [-2, -1, -1, 1, 1, 2][A.azar(6)])); return [ESCALA[i], d]; });
    });
  }
  const PRESTADAS = [POP, [LAm, FA, DO, SOL], [DO, LAm, FA, SOL], [[2, 'm'], SOL, DO, LAm]];
  A.leccion({
    id: 'rueda-prestada', titulo: 'Una rueda prestada, una melodía tuya',
    resumen: 'Coge los acordes de una canción que te guste, olvida su melodía y canta otra encima. Es la mejor cura para la página en blanco.',
    para: {
      escena: 'Quieres escribir una canción y te quedas mirando la guitarra sin saber por qué acorde empezar.',
      como: 'Es alquilar un piso con los muebles puestos. La estructura ya está, y tú decides cómo se vive dentro.',
      podras: ['Empezar una canción en cinco minutos.', 'Separar en tu cabeza los acordes y la melodía.', 'Sacar varias melodías de la misma rueda y quedarte con la mejor.'],
      oir: { texto: 'Dos melodías distintas sobre {n1}.', fn: () => { const a = conMelodia([MELODIAS[0]], POP, { sigue: true }), b = conMelodia([MELODIAS[1]], POP, { t: 4 * TRAMO }); A.escena({ acordes: a.acordes.concat(b.acordes), notas: a.notas.concat(b.notas) }); } },
      vals: () => ({ n1: negrita(POP) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La rueda es siempre {n1}, una de las más usadas del mundo. Escucha tres melodías que no se parecen en nada.', { n1: negrita(POP) }));
        const f = fila(cj), tira = A.tiraAcordes(cj), dib = A.contorno(cj, { alto: 130 }), texto = div(cj, 'explica');
        const EXPL = ['Tranquila: pocas notas y largas, que van bajando.', 'Alta y con huecos: calla un momento y luego contesta.', 'Una idea corta que se repite y al final se escapa hacia arriba.'];
        const bs = MELODIAS.map((x, i) => boton(`▶ <span translate="no">${t('Melodía {n1}', { n1: i + 1 })}</span>`, () => { activo(bs, i); dibuja(dib, x); texto.innerHTML = p(EXPL[i]); A.escena(conMelodia([x], POP, { dib, ver: tira.ahora })); }));
        bs.forEach(b => f.appendChild(b));
        f.appendChild(boton('▶ <span>La 1 y la 2 a la vez</span>', () => { activo(bs, -1); dibuja(dib, MELODIAS[0]); texto.innerHTML = p('Como comparten los acordes, encajan entre ellas. Así nacen muchas segundas voces.'); A.escena(conMelodia([MELODIAS[0], MELODIAS[1]], POP, { dib, ver: tira.ahora })); }));
        tira.poner(POP, 0); dibuja(dib, MELODIAS[0]);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige una rueda y pide melodías. La app empieza cada acorde en una de sus notas y repite el ritmo: con esas dos reglas casi todo encaja.'));
        let l = PRESTADAS[0], mel = inventa(l);
        A.elige(cj, PRESTADAS.map(x => [() => nombres(x), x]), x => { l = x; mel = inventa(l); oir(); });
        const f = fila(cj), tira = A.tiraAcordes(cj), dib = A.contorno(cj, { alto: 130 }), m = G.mastil(cj, { trastes: 12 });
        const pintar = () => { tira.poner(l, 0); dibuja(dib, mel); };
        const oir = () => { pintar(); A.escena(conMelodia([mel], l, { dib, m, ver: tira.ahora })); };
        f.appendChild(boton('🎲 <span>Inventa otra</span>', () => { mel = inventa(l); oir(); }));
        f.appendChild(boton('🔊 <span>Oír otra vez</span>', oir));
        cj.insertAdjacentHTML('beforeend', p('Las ruedas de acordes se repiten en miles de canciones. La melodía y la letra, en cambio, tienen autor: esas ponlas tú.', null, 'nota'));
        pintar();
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suenan dos melodías distintas. No te dejes engañar por ellas: escucha lo de debajo. ¿Van sobre la misma rueda?'));
        let antes = -1;
        A.reto(cj, {
          id: 'rueda-prestada', rondas: 6, sinMicro: true,
          // las dos primeras ruedas son la misma empezada en otro sitio: nunca se enfrentan
          pregunta() {
            let k; do { k = A.azar(PRESTADAS.length); } while (k === antes); antes = k;
            const si = A.azar(2) === 1, uno = PRESTADAS[k], otras = [[2, 3], [2, 3], [0, 1, 3], [0, 1, 2]][k], dos = si ? uno : PRESTADAS[otras[A.azar(otras.length)]], ma = inventa(uno), mb = inventa(dos);
            return {
              tipo: 'opcion', respuesta: si, opciones: [{ v: true, texto: 'La misma rueda' }, { v: false, texto: 'Ruedas distintas' }],
              texto: p('¿Qué hay debajo de las dos melodías?'), respuestaHtml: t(si ? 'La misma rueda' : 'Ruedas distintas'),
              explicar: si ? nombres(uno) + '.' : nombres(uno) + ' / ' + nombres(dos) + '.',
              sonar: () => { const a = conMelodia([ma], uno, { volA: 0.32 }), b = conMelodia([mb], dos, { t: 4 * TRAMO + 1, volA: 0.32 }); A.escena({ acordes: a.acordes.concat(b.acordes), notas: a.notas.concat(b.notas) }); }
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Ahora la tuya. La app pone la rueda y te da la nota de salida. Canta dos versiones, grábate y quédate con una.'));
        const f = fila(cj), turno = div(cj, 'explica turno');
        const SALIDAS = [0, 2, 4, 7, 9];
        let sale = 4;
        const di = () => avisa(turno, 'Tu melodía empieza en {n1}. Lo demás es cosa tuya.', { n1: N(sale, false) });
        f.appendChild(boton('🎲 <span>Otra nota de salida</span>', () => { let x; do { x = SALIDAS[A.azar(5)]; } while (x === sale); sale = x; di(); A.escena({ notas: [[0, 60 + sale, 1.6, 0.55]] }); }));
        A.ruedas(cj, { tempo: 84, ruedas: PRESTADAS.map(l => ({ nombre: () => nombres(l), acordes: l })), alElegir: di });
        A.alCambiarNotacion(di);
      } }
    ]
  });

  // =====================================================================
  // La frase que no llega a cuatro
  // =====================================================================
  const VUELTA = { 2: [LAm, SOL], 3: [LAm, FA, SOL], 4: [LAm, FA, DO, SOL], 5: [LAm, FA, DO, SOL, SOL], 6: [LAm, FA, DO, DO, SOL, SOL] };
  const COMPAS = 1.4;
  // frases de tantos compases; al empezar cada una, golpe y acorde más fuerte. Acaba en casa.
  function frases(ns, o) {
    o = o || {};
    const e = { acordes: [], golpes: [], marcas: [], alFin: () => { if (o.ver) o.ver(-1, -1); } };
    let k = 0;
    const pon = (a, ini, fin) => {
      const s = k * COMPAS;
      e.acordes.push([s, a, fin ? 2 : COMPAS, ini ? 0.38 : 0.2]);
      e.golpes.push([s, ini ? 1.4 : 0.7, ini ? 1500 : 2400]);
      if (!fin) e.acordes.push([s + COMPAS / 2, a, COMPAS / 2, 0.13]);
      k++;
    };
    ns.forEach((n, f) => VUELTA[n].forEach((a, i) => { const s = k * COMPAS; if (o.ver) e.marcas.push([s, () => o.ver(f, i)]); pon(a, !i, false); }));
    pon(LAm, true, true);
    A.escena(e);
  }
  A.leccion({
    id: 'tres-compases', titulo: 'La frase que no llega a cuatro',
    resumen: 'Cuatro compases es lo que todos esperan. Quita uno y la canción se adelanta; añade uno y se queda en el aire.',
    para: {
      escena: 'Tu letra tiene una línea más corta y la rellenas con un compás de guitarra que no pinta nada.',
      como: 'Es bajar una escalera a la que le falta un peldaño. No te caes, pero te despierta.',
      podras: ['Ajustar la música a la letra y no al revés.', 'Dar un empujón a una canción quitando un compás.', 'Contar compases mientras escuchas.'],
      oir: { texto: 'Una vuelta de cuatro compases y otra de tres. La segunda llega antes de lo que esperas.', fn: () => frases([4, 3]) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cada acorde dura un compás. El golpe grave marca el principio de la vuelta. Escucha cuándo vuelve a caer.'));
        const f = fila(cj), tira = A.tiraAcordes(cj), texto = div(cj, 'explica');
        const EXPL = { 4: 'Lo que todos esperan. Es cómodo, y se olvida que está ahí.', 3: 'Falta uno: la vuelta siguiente entra antes de tiempo y tira de ti.', 5: 'Sobra uno: la canción se queda un momento en el aire antes de seguir.' };
        const TX = { 4: 'Cuatro compases', 3: 'Tres compases', 5: 'Cinco compases' }, orden = [4, 3, 5];
        const bs = orden.map((n, i) => boton(`▶ <span>${TX[n]}</span>`, () => { activo(bs, i); tira.poner(VUELTA[n], -1); texto.innerHTML = p(EXPL[n]); frases([n, n], { ver: (_, k) => tira.ahora(k) }); }));
        bs.forEach(b => f.appendChild(b));
        tira.poner(VUELTA[4], -1);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Una estrofa son casi siempre dos frases. Decide cuántos compases tiene cada una.'));
        const ns = [4, 3], tiras = [];
        const LARGOS = [4, 2, 3, 5, 6];
        ['Primera frase', 'Segunda frase'].forEach((tx, f) => {
          cj.insertAdjacentHTML('beforeend', `<h4>${tx}</h4>`);
          const fl = fila(cj), bs = LARGOS.slice().sort().map(n => { const b = boton(`<span translate="no">${n}</span>`, () => { ns[f] = n; ver(); oir(); }); b.dataset.n = n; fl.appendChild(b); return b; });
          tiras.push(A.tiraAcordes(cj));
          tiras[f].botones = bs;
        });
        const f2 = fila(cj), texto = div(cj, 'explica');
        f2.appendChild(boton('▶ <span>Escuchar la estrofa</span>', () => oir()));
        const oir = () => frases(ns, { ver: (f, k) => tiras.forEach((x, i) => x.ahora(i === f ? k : -1)) });
        function ver() {
          tiras.forEach((x, f) => { x.poner(VUELTA[ns[f]], -1); activo(x.botones, x.botones.findIndex(b => +b.dataset.n === ns[f])); });
          const [a, b] = ns;
          texto.innerHTML = p(a === 4 && b === 4 ? 'Cuadrada: cuatro y cuatro. Nadie se sorprende.' : a === b ? 'Dos frases iguales de {n1} compases: a la segunda, el oído ya se ha acostumbrado.' : b < a ? 'La segunda es más corta: la estrofa acaba con prisa por llegar a lo siguiente.' : 'La segunda es más larga: deja sitio para una palabra importante o un silencio.', { n1: a });
        }
        ver();
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La vuelta suena dos veces. Cuenta los compases desde un golpe grave hasta el siguiente.'));
        let antes = -1;
        A.reto(cj, {
          id: 'tres-compases', rondas: 6, sinMicro: true,
          pregunta() {
            let n; do { n = 3 + A.azar(3); } while (n === antes); antes = n;
            return {
              tipo: 'opcion', respuesta: n, opciones: [3, 4, 5].map(v => ({ v, html: String(v) })),
              texto: p('¿Cuántos compases tiene la vuelta?'), respuestaHtml: String(n), explicar: nombres(VUELTA[n]) + '.', sonar: () => frases([n, n])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Toca encima de una vuelta rara hasta que deje de parecerlo. No cuentes todo el rato: quédate con el sitio donde vuelve {n1}.', { n1: AC(9, 'm') }));
        const turno = div(cj, 'explica turno');
        A.ruedas(cj, { tempo: 96, ruedas: [[3], [5], [4, 3]].map(ns => ({ nombre: ns.join(' + '), ns, acordes: ns.flatMap(n => VUELTA[n]) })), alElegir: () => { turno.innerHTML = ''; },
          alAcorde: (a, i, r) => { let k = i, f = 0; while (k >= r.ns[f]) { k -= r.ns[f]; f++; } avisa(turno, 'Compás {n1} de {n2}', { n1: k + 1, n2: r.ns[f] }); } });
      } }
    ]
  });

  // =====================================================================
  // Tu canción en ocho compases
  // =====================================================================
  const PENTA = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79], CASILLA = 2 * TRAMO;
  const PARTES = [['Idea', ''], ['Repetida', 'crece'], ['Más arriba', 'cima'], ['Cierre', 'vuelve']];
  const LIMITES = [
    ['Sin límite', () => A.mezclar([[0.4, 0.4, 0.8, 1.6], [0.8, 0.4, 0.4, 1.6], [0.4, 0.8, 0.4, 1.6]])[0].map(d => [1, d])],
    ['Solo dos notas', () => [[1, 0.4], [1, 0.4], [1, 0.8], [1, 1.6]]],
    ['Con un silencio', () => [[1, 0.4], [1, 0.4], [0, 0.8], [1, 0.4], [1, 1.2]]],
    ['Entrar tarde', () => [[0, 0.8], [1, 0.4], [1, 0.4], [1, 0.4], [1, 1.2]]]
  ];
  // una idea: pasos por la escala y su ritmo; [índice | null, segundos]
  function idea(lim) {
    let i = 1 + A.azar(4);
    const base = i, otra = base + (A.azar(2) ? 1 : 2);
    let primera = true;
    const fr = LIMITES[lim][1]().map(([suena, d]) => {
      if (!suena) return [null, d];
      if (!primera) i = lim === 1 ? (A.azar(2) ? base : otra) : Math.max(1, Math.min(6, i + [-1, 1, 1, 2, -2][A.azar(5)]));
      primera = false;
      return [i, d];
    });
    return new Set(fr.filter(x => x[0] != null).map(x => x[0])).size < 2 ? idea(lim) : fr;
  }
  // las cuatro casillas: idea, repetida, más arriba y cierre, que acaba en casa
  const melodia = id => [0, 0, 2, 0].map((sube, k) => id.map(([i, d], j) => [i == null ? null : k === 3 && j === id.length - 1 ? 60 : PENTA[i + sube], d]));
  const ochoAcordes = l => [l[0], l[1], l[2], l[3], l[0], l[1], SOL, DO];
  function tocarOcho(mel, acs, o) {
    o = o || {};
    const e = { acordes: acs.map((a, i) => [i * TRAMO, a, TRAMO + (i === 7 ? 1 : 0), i === 4 || i === 5 ? 0.24 : 0.17]), notas: [], marcas: [], alFin: () => { if (o.dib) o.dib.ahora(-1); if (o.casilla) o.casilla(-1); } };
    let desde = 0;
    mel.forEach((fr, k) => {
      e.notas.push(...A.notasDe(fr, { t: k * CASILLA, vol: k === 2 ? 0.58 : 0.5 }));
      if (o.casilla) e.marcas.push([k * CASILLA, () => o.casilla(k)]);
      if (o.dib) e.marcas.push(...A.luces(fr, { t: k * CASILLA, dib: o.dib, desde }));
      desde += suenan(fr);
    });
    A.escena(e);
  }
  const pintaOcho = (dib, mel) => dib.poner(mel.map((notas, k) => ({ notas, clase: PARTES[k][1] })));
  const EJEMPLO = [[3, 0.4], [4, 0.4], [3, 0.8], [2, 1.6]];
  // la canción que se monta en el paso 2 y se usa en el 4
  const mia = { rueda: PRESTADAS[0], limite: 0, idea: EJEMPLO, cambia: null };
  A.leccion({
    id: 'taller', titulo: 'Tu canción en ocho compases',
    resumen: 'El taller que lo junta todo: una idea de pocas notas, repetida, más arriba y a casa. En diez minutos acabas algo tuyo.',
    para: {
      escena: 'Tienes veinte ideas grabadas en el móvil y ninguna canción terminada.',
      como: 'Es hacer una tortilla con lo que hay en la nevera. Si solo tienes tres cosas, decides rápido y cenas.',
      podras: ['Acabar una melodía de ocho compases.', 'Usar un límite para decidir más deprisa.', 'Llevarte la rueda a Directo para seguir con la letra.'],
      oir: { texto: 'Idea, repetida, más arriba y cierre.', fn: () => tocarOcho(melodia(EJEMPLO), ochoAcordes(POP)) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cuatro casillas de dos compases. Solo hay una idea: la segunda la repite, la tercera la sube y la cuarta la lleva a casa.'));
        const f = fila(cj), f2 = fila(cj), dib = A.contorno(cj, { alto: 150 }), texto = div(cj, 'explica');
        const EXPL = ['Cuatro notas. No hace falta más.', 'Igual que antes. Repetir no es pereza: así se queda en la cabeza.', 'La misma forma, más alta. Aquí está la emoción.', 'Empieza como la primera y acaba en {n1}. Se cierra el círculo.'];
        const fichas = PARTES.map(([tx]) => { const b = document.createElement('span'); b.className = 'ficha'; b.textContent = tx; f2.appendChild(b); return b; });
        const mel = melodia(EJEMPLO);
        f.appendChild(boton('▶ <span>Los ocho compases</span>', () => tocarOcho(mel, ochoAcordes(POP), { dib, casilla: k => { fichas.forEach((b, i) => b.classList.toggle('ahora', i === k)); if (k >= 0) texto.innerHTML = p(EXPL[k], { n1: N(0) }); } })));
        pintaOcho(dib, mel);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige una rueda y un límite, y pide ideas hasta que una te guste. La app la coloca en las cuatro casillas.'));
        cj.insertAdjacentHTML('beforeend', '<h4>Rueda</h4>');
        A.elige(cj, PRESTADAS.map(x => [() => nombres(x), x]), x => { mia.rueda = x; pintar(); oir(); });
        cj.insertAdjacentHTML('beforeend', '<h4>Límite</h4>');
        A.elige(cj, LIMITES.map(([tx], i) => [() => t(tx), i]), i => { mia.limite = i; nueva(); });
        const f = fila(cj), dib = A.contorno(cj, { alto: 150 }), tira = A.tiraAcordes(cj);
        const pintar = () => { pintaOcho(dib, melodia(mia.idea)); tira.poner(ochoAcordes(mia.rueda), 0); if (mia.cambia) mia.cambia(); };
        const oir = () => tocarOcho(melodia(mia.idea), ochoAcordes(mia.rueda), { dib });
        function nueva() { mia.idea = idea(mia.limite); pintar(); oir(); }
        f.appendChild(boton('🎲 <span>Otra idea</span>', nueva));
        f.appendChild(boton('🔊 <span>Oír otra vez</span>', oir));
        cj.insertAdjacentHTML('beforeend', p('Un límite no quita libertad: quita dudas. Prueba el que menos te apetezca.', null, 'nota'));
        pintar();
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena una idea y luego una de las otras casillas. ¿Cuál es?'));
        let antes = -1;
        A.reto(cj, {
          id: 'taller', rondas: 5, sinMicro: true,
          pregunta() {
            let k; do { k = 1 + A.azar(3); } while (k === antes); antes = k;
            let id; do { id = idea(0); } while (PENTA[id[id.length - 1][0]] <= 62);     // que el cierre se distinga
            const mel = melodia(id), acs = ochoAcordes(POP);
            return {
              tipo: 'opcion', respuesta: k, opciones: [1, 2, 3].map(v => ({ v, texto: PARTES[v][0] })),
              texto: p('¿Qué casilla ha sonado detrás de la idea?'), respuestaHtml: t(PARTES[k][0]),
              sonar: () => A.escena({
                acordes: [0, 1, 2 * k, 2 * k + 1].map((c, j) => [j * TRAMO + (j > 1 ? 0.5 : 0), acs[c], TRAMO + (j === 3 ? 0.8 : 0), 0.15]),
                notas: A.notasDe(mel[0], { vol: 0.52 }).concat(A.notasDe(mel[k], { t: CASILLA + 0.5, vol: 0.52 }))
              })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Esta es tu canción del paso 2. Tócala con la rueda y ponle letra: una frase corta por casilla, y la segunda puede ser la misma. Luego grábate y llévate los acordes a Directo.'));
        const f = fila(cj), dib = A.contorno(cj, { alto: 120 }), turno = div(cj, 'explica turno'), zona = div(cj);
        f.appendChild(boton('▶ <span>Con la melodía</span>', () => tocarOcho(melodia(mia.idea), ochoAcordes(mia.rueda), { dib })));
        const QUE = ['Idea: di de qué va.', 'Repetida: dilo otra vez.', 'Más arriba: lo que de verdad importa.', 'Cierre: vuelve a casa.'];
        let rd = null;
        mia.cambia = () => {
          if (rd) rd.parar();
          zona.innerHTML = ''; turno.innerHTML = '';
          pintaOcho(dib, melodia(mia.idea));
          rd = A.ruedas(zona, { tempo: 92, ruedas: [{ nombre: t('Tu canción'), acordes: ochoAcordes(mia.rueda) }], alElegir: () => { turno.innerHTML = ''; }, alAcorde: (a, i) => avisa(turno, QUE[i >> 1]) });
        };
        mia.cambia();
      } }
    ]
  });
})();
