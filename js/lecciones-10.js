/*
 * lecciones-10.js — Aprende: teoría sobre el mástil (Lito, 22-dic). La escala en una cuerda, la misma nota en
 * cinco sitios, las cinco formas de un acorde y las séptimas. Posturas de la 6ª a la 1ª cuerda, como en lecciones-4.js.
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila, P, bemolTon } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombres = l => l.map(a => G.nombreAcorde(a[0], a[1], a[3])).join(' · ');
  const esCasa = r => x => mod(x.midi) === mod(r) ? 'casa' : '';
  // Aprende.elige: botones de elegir uno, [[() => rótulo, valor]…]; avisa con el valor
  function elige(caja, l, alElegir) {
    const f = fila(caja), bs = l.map(([, v], k) => boton('<span translate="no"></span>', () => { poner(k); alElegir(v); }));
    const rotular = () => bs.forEach((b, k) => { b.firstElementChild.textContent = l[k][0](); });
    const poner = k => bs.forEach((b, i) => { b.classList.toggle('activo', i === k); b.setAttribute('aria-pressed', i === k); });
    bs.forEach(b => f.appendChild(b));
    rotular(); poner(0); A.alCambiarNotacion(rotular);
  }

  A.elige = elige;

  // =====================================================================
  // La escala en una sola cuerda
  // =====================================================================
  const SALTOS = { mayor: [2, 2, 1, 2, 2, 2, 1], menor: [2, 1, 2, 2, 1, 2, 2] };
  const grados = tipo => SALTOS[tipo].reduce((l, s) => l.concat(l[l.length - 1] + s), [0]);
  // la escala que sale de la casa r en la cuerda c: [{c, t, midi, justo: llega de un salto de un traste}]
  function enCuerda(c, r, tipo) {
    const f = mod(r - G.AIRE[c]);
    return grados(tipo).map((g, i) => ({ c, t: f + g, midi: G.midi(c, f + g), justo: i > 0 && SALTOS[tipo][i - 1] === 1 }));
  }
  const bemolDe = (r, tipo) => tipo === 'menor' ? [0, 2, 5, 7, 10, 3].indexOf(mod(r)) >= 0 : bemolTon(r);
  const pintaCuerda = (m, l, bm) => m.marcar(l.map((x, i) => ({ c: x.c, t: x.t, texto: G.nombreNota(x.midi, bm), clase: i === 0 || i === 7 ? 'casa' : x.justo ? 'nueva' : '' })));
  const suenaCuerda = (m, l, paso) => A.escena({ notas: l.map((x, i) => [i * paso, x.midi, i === l.length - 1 ? 1.8 : paso * 1.3, 0.45]), marcas: l.map((x, i) => [i * paso, () => m.destello(x.c, x.t)]) });
  A.leccion({
    id: 'una-cuerda', titulo: 'La escala en una sola cuerda',
    resumen: 'Olvida las cajas un momento. En una cuerda, la escala es una fila de saltos: unos de dos trastes y otros de uno.',
    para: {
      escena: 'Te sabes el dibujo de una escala, pero si te sacan de él no sabes qué nota viene después.',
      como: 'Es una escalera con dos escalones más bajos que los demás. Si sabes cuáles son, la subes a oscuras.',
      podras: ['Tocar cualquier escala mayor o menor empezando donde quieras.', 'Hacer una melodía que resbale por una cuerda, como quien canta.', 'Entender por qué una escala suena alegre y otra triste.'],
      oir: { texto: 'La escala de {n1} mayor, entera en la 2ª cuerda.', fn: () => A.escena({ notas: enCuerda(2, 0, 'mayor').map((x, i) => [i * 0.34, x.midi, i === 7 ? 1.8 : 0.45, 0.45]) }) },
      vals: () => ({ n1: N(0) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pon un dedo en la 2ª cuerda, traste 1: es {n1}. Sube por esa misma cuerda, sin cambiar a otra, hasta el siguiente {n1}.', { n1: N(0) }));
        const m = G.mastil(cj, { trastes: 13 }), f = fila(cj), texto = div(cj, 'explica');
        const buena = enCuerda(2, 0, 'mayor'), igual = Array.from({ length: 7 }, (_, i) => ({ c: 2, t: 1 + i * 2, midi: G.midi(2, 1 + i * 2) }));
        const ver = () => pintaCuerda(m, buena, false);
        f.appendChild(boton('▶ <span>La escala</span>', () => { ver(); suenaCuerda(m, buena, 0.42); texto.innerHTML = p('Cinco saltos son de dos trastes. Solo hay dos de uno: el que llega a {n1} y el que llega a {n2}, en casa.', { n1: N(5), n2: N(0) }); }));
        f.appendChild(boton('▶ <span>Todos los saltos iguales</span>', () => {
          m.marcar(igual.map((x, i) => ({ c: 2, t: x.t, texto: G.nombreNota(x.midi, false), clase: i ? '' : 'casa' })));
          suenaCuerda(m, igual, 0.42);
          texto.innerHTML = p('Siempre de dos en dos: flota y no llega a ninguna parte. Los dos saltos cortos son los que te dicen dónde está la casa.');
        }));
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Los saltos no cambian nunca, da igual la cuerda o la nota por la que empieces. Cambia la casa, la cuerda y el ánimo, y mira la fila de números.'));
        let r = 7, c = 3, tipo = 'mayor';
        const ir = () => { pintar(); suenaCuerda(m, enCuerda(c, r, tipo), 0.32); };
        // solo las cuerdas donde la escala entera cabe antes del traste 19
        const cuerdas = () => { zc.innerHTML = ''; const l = [3, 1, 2, 4, 5, 6].filter(x => mod(r - G.AIRE[x]) <= 7); c = l[0]; elige(zc, l.map(x => [() => t('Cuerda {n1}', { n1: x }), x]), v => { c = v; ir(); }); };
        elige(cj, [7, 9, 0, 2, 4, 5].map(x => [() => G.nombreNota(x), x]), v => { r = v; cuerdas(); ir(); });
        const zc = div(cj);
        cuerdas();
        elige(cj, [[() => t('Mayor'), 'mayor'], [() => t('Menor'), 'menor']], v => { tipo = v; ir(); });
        const m = G.mastil(cj, { trastes: 19 }), texto = div(cj, 'explica');
        function pintar() {
          pintaCuerda(m, enCuerda(c, r, tipo), bemolDe(r, tipo));
          texto.innerHTML = p('Saltos: {n1}', { n1: `<b dir="ltr">${SALTOS[tipo].join(' · ')}</b>` }) +
            p(tipo === 'mayor' ? 'En la escala mayor, los saltos cortos son el tercero y el último.' : 'En la escala menor, los saltos cortos son el segundo y el quinto. El primero llega antes, y por eso suena más triste.');
        }
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La app sube una escala mayor por una cuerda y se para. Toca la nota que sigue: ¿salto de dos o de uno?'));
        let antes = '';
        A.reto(cj, {
          id: 'una-cuerda', rondas: 6,
          pregunta(i) {
            let r, k; do { r = [0, 7, 2, 9, 5, 4][A.azar(6)]; k = i % 2 ? [3, 7][A.azar(2)] : [2, 4, 5, 6][A.azar(4)]; } while (r + ':' + k === antes); antes = r + ':' + k;
            const l = enCuerda(2, r, 'mayor'), bm = bemolTon(r), s = SALTOS.mayor[k - 1];
            return {
              tipo: 'nota', bemol: bm, respuesta: mod(l[k].midi),
              texto: p('{n1} mayor: {n2}… ¿y ahora?', { n1: N(r, bm), n2: l.slice(0, k).map(x => N(x.midi, bm)).join(', ') }),
              respuestaHtml: N(l[k].midi, bm), explicar: t(s === 1 ? 'Salto de un traste.' : 'Salto de dos trastes.'),
              sonar: () => A.escena({ notas: l.slice(0, k).map((x, j) => [j * 0.38, x.midi, j === k - 1 ? 1.6 : 0.5, 0.45]) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Improvisa sin salir de la 2ª cuerda: resbala de una nota a otra y párate donde te guste. Las amarillas son las del acorde que suena.'));
        const m = G.mastil(cj, { trastes: 13 });
        const l = Array.from({ length: 14 }, (_, tr) => ({ c: 2, t: tr, midi: G.midi(2, tr) })).filter(x => A.MAYOR.indexOf(mod(x.midi)) >= 0);
        const ver = a => { const suyas = A.TRIADA(a[0], a[1]).map(mod); m.marcar(l.map(x => ({ c: 2, t: x.t, texto: G.nombreNota(x.midi, false), clase: suyas.indexOf(mod(x.midi)) >= 0 ? 'casa' : 'tenue' }))); };
        A.ruedas(cj, { tempo: 76, arpegio: true, ruedas: [[[0, ''], [9, 'm'], [5, ''], [7, '']], [[9, 'm'], [5, ''], [0, ''], [7, '']], [[2, 'm'], [7, ''], [0, ''], [0, '']]].map(r => ({ nombre: () => nombres(r), acordes: r })), alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // La misma nota en cinco sitios
  // =====================================================================
  // todos los sitios de una misma altura, de la cuerda más aguda a la más grave
  const sitios = (midi, T) => [1, 2, 3, 4, 5, 6].map(c => ({ c, t: midi - G.AIRE[c] })).filter(x => x.t >= 0 && x.t <= (T || 19));
  // las cuerdas gordas, más arriba, suenan más oscuras: un filtro lo imita (la muestra es la misma)
  const filtros = {};
  function suenaEn(c, midi, o) {
    const ctx = M.ctx();
    if (!filtros[c]) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = [0, 9000, 4200, 2300, 1500, 1050, 800][c]; q.connect(M.salida); filtros[c] = q; }
    return G.pulsar(midi, Object.assign({ destino: filtros[c], vol: 0.45 }, o));
  }
  // notas en su cuerda, seguidas y con luces: [[c, traste, segundos]…]
  let pendientes = [];
  function callarSitios() { pendientes.forEach(x => { clearTimeout(x); if (x && x.parar) x.parar(); }); pendientes = []; }
  M.on('oculta', callarSitios);
  function porSitios(m, l) {
    callarSitios(); A.callar();
    const t0 = M.ctx().currentTime + 0.08;
    let s = 0;
    l.forEach(([c, tr, d]) => {
      pendientes.push(suenaEn(c, G.midi(c, tr), { t: t0 + s, dur: Math.max(0.6, d * 1.3) }));
      if (m) pendientes.push(setTimeout(() => m.destello(c, tr), (s + 0.08) * 1000));
      s += d;
    });
  }
  const MI = 64;
  const FRASE = [[64, 0.4], [65, 0.4], [67, 0.8], [64, 0.4], [62, 0.4], [60, 1.2]];
  const LUGARES = [
    ['Abajo', { 60: [2, 1], 62: [2, 3], 64: [1, 0], 65: [1, 1], 67: [1, 3] }, 'Con cuerdas al aire: clara y brillante.'],
    ['En medio', { 60: [3, 5], 62: [3, 7], 64: [2, 5], 65: [2, 6], 67: [2, 8] }, 'Todas las notas a mano, sin mover el brazo. Es la más cómoda para correr.'],
    ['En la 4ª cuerda', { 60: [4, 10], 62: [4, 12], 64: [4, 14], 65: [4, 15], 67: [4, 17] }, 'Una sola cuerda gorda: redonda, oscura, y puedes resbalar de una nota a otra.']];
  A.leccion({
    id: 'cinco-sitios', titulo: 'La misma nota en cinco sitios',
    resumen: 'En un piano cada nota tiene una tecla. En tu guitarra tiene varias, y cada una suena con otra voz.',
    para: {
      escena: 'Una melodía te sale incómoda, llena de saltos, y crees que el problema son tus dedos.',
      como: 'Es la misma frase dicha por varias personas. Las palabras no cambian; la voz, sí.',
      podras: ['Mover una melodía a un sitio más cómodo.', 'Elegir si una frase suena brillante o cálida sin tocar la guitarra de otra forma.', 'Encontrar cualquier nota en otra cuerda contando trastes.'],
      oir: { texto: 'El mismo {n1} en cinco cuerdas distintas. La app imita el cambio de color; en tu guitarra se nota más.', fn: () => porSitios(null, sitios(MI).map(x => [x.c, x.t, 0.9])) },
      vals: () => ({ n1: N(MI) })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Toca la 1ª cuerda al aire: es {n1}. Ahora busca ese mismo sonido, ni más grave ni más agudo, en las demás cuerdas.', { n1: N(MI) }));
        const m = G.mastil(cj, { trastes: 19 }), f = fila(cj), texto = div(cj, 'explica'), l = sitios(MI);
        let n = 1;
        const ver = () => { m.marcar(l.slice(0, n).map((x, i) => ({ c: x.c, t: x.t, texto: G.nombreNota(MI), clase: i === n - 1 ? 'casa' : '' }))); m.linea(l.slice(0, n)); };
        const decir = () => {
          const x = l[n - 1];
          texto.innerHTML = n === 1 ? p('Aquí, al aire. Pulsa para buscar el siguiente.') :
            p(x.c === 3 ? 'En la {n1}ª cuerda, traste {n2}: solo cuatro trastes más arriba. Es la única pareja de cuerdas distinta.' : 'En la {n1}ª cuerda, traste {n2}: cinco trastes más arriba.', { n1: x.c, n2: x.t });
        };
        f.appendChild(boton('<span>Una cuerda más abajo</span>', () => { n = n % l.length + 1; ver(); decir(); porSitios(m, [[l[n - 1].c, l[n - 1].t, 1.6]]); }));
        f.appendChild(boton('▶ <span>Los cinco seguidos</span>', () => { n = l.length; ver(); porSitios(m, l.map(x => [x.c, x.t, 0.8])); texto.innerHTML = p('La altura es la misma. Lo que cambia es el color: cuanto más gorda la cuerda, más oscuro.'); }));
        ver(); decir(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pulsa cualquier nota del mástil y verás todos los sitios donde vive.'));
        const m = G.mastil(cj, { trastes: 19, sonar: false, alPulsar: (c, tr, midi) => { elegida = midi; ver(); porSitios(m, sitios(midi).map(x => [x.c, x.t, 0.55])); } }), texto = div(cj, 'explica');
        let elegida = 57;
        function ver() {
          const l = sitios(elegida);
          m.marcar(l.map(x => ({ c: x.c, t: x.t, texto: G.nombreNota(elegida), clase: 'casa' }))); m.linea(l);
          texto.innerHTML = l.length === 1 ? p('Este {n1} solo está en un sitio.', { n1: N(elegida) }) :
            p('Este {n1} está en {n2} sitios. Una cuerda más abajo son cinco trastes más arriba; de la 2ª a la 3ª, solo cuatro.', { n1: N(elegida), n2: l.length });
        }
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cuenta trastes: cinco por cada cuerda, menos entre la 2ª y la 3ª, que son cuatro. Compruébalo en tu guitarra antes de contestar.'));
        let antes = '';
        A.reto(cj, {
          id: 'cinco-sitios', rondas: 6, sinMicro: true,
          pregunta(i) {
            let c, tr; do { c = i % 3 === 1 ? 2 : [1, 3, 4, 5][A.azar(4)]; tr = 1 + A.azar(8); } while (c + ':' + tr === antes); antes = c + ':' + tr;
            const midi = G.midi(c, tr), ok = midi - G.AIRE[c + 1], otro = ok - tr === 5 ? tr + 4 : tr + 5;
            return {
              tipo: 'opcion', respuesta: ok, opciones: [otro, ok, tr + 7].sort((a, b) => a - b).map(v => ({ v, html: t('Traste {n1}', { n1: v }) })),
              texto: p('{n1} en la {n2}ª cuerda, traste {n3}. ¿En qué traste de la {n4}ª está el mismo sonido?', { n1: N(midi), n2: c, n3: tr, n4: c + 1 }),
              respuestaHtml: t('Traste {n1}', { n1: ok }),
              sonar: () => porSitios(null, [[c, tr, 1.6]])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La misma frase en tres sitios. Tócala en los tres y quédate con el que mejor diga lo que quieres decir.'));
        const m = G.mastil(cj, { trastes: 19 }), f = fila(cj), texto = div(cj, 'explica');
        let k = 0;
        const ver = () => m.marcar(Object.entries(LUGARES[k][1]).map(([midi, [c, tr]]) => ({ c, t: tr, texto: G.nombreNota(+midi), clase: +midi === 60 ? 'casa' : '' })));
        const bs = LUGARES.map((x, i) => boton(`▶ <span>${x[0]}</span>`, () => {
          k = i; ver(); bs.forEach((b, j) => b.classList.toggle('activo', j === i));
          porSitios(m, FRASE.map(([midi, d]) => [...x[1][midi], d]));
          texto.innerHTML = p(x[2]);
        }));
        bs.forEach(b => f.appendChild(b));
        ver(); A.alCambiarNotacion(ver);
      } }
    ]
  });

  // =====================================================================
  // Un acorde, cinco formas
  // =====================================================================
  // las cinco formas con Do de casa; [nota que da nombre a la forma, traste de la cejilla en Do, postura]
  const FORMAS = [[0, 0, P('x 3 2 0 1 0')], [9, 3, P('x 3 5 5 5 3')], [7, 5, P('8 7 5 5 5 8')], [4, 8, P('8 10 10 9 8 8')], [2, 10, P('x x 10 12 13 12')]];
  // las formas de un acorde mayor r, de abajo arriba en el mástil
  const formasDe = r => FORMAS.map(([f, cej, pos]) => { const s = mod(r), baja = cej + s >= 12 ? 12 : 0; return { forma: f, cej: cej + s - baja, p: pos.map(x => x < 0 ? -1 : x + s - baja) }; }).sort((a, b) => a.cej - b.cej);
  const paradaForma = (x, r) => ({
    p: x.p, bemol: bemolTon(r), clase: esCasa(r), n: () => t('Forma de {n1}', { n1: G.nombreNota(x.forma) }),
    texto: () => x.cej ? p('Es tu postura de {n1}, con el índice haciendo de cejilla en el traste {n2}. Suena {n3}.', { n1: AC(x.forma, ''), n2: x.cej, n3: AC(r, '') }) : p('Es tu postura de {n1} de siempre, con cuerdas al aire.', { n1: AC(x.forma, '') })
  });
  const ZONAS = [
    ['Abajo', 'x 3 2 0 1 0', '1 3 3 2 1 1', '3 2 0 0 0 3'],
    ['En medio', 'x x 5 5 5 8', 'x 8 7 5 6 5', 'x x 5 7 8 7'],
    ['Arriba', '8 10 10 9 8 8', 'x 8 10 10 10 8', 'x 10 9 7 8 7']
  ].map(([n, a, b, c]) => [n, [[0, '', null, false, P(a)], [5, '', null, false, P(b)], [7, '', null, false, P(c)], [0, '', null, false, P(a)]]]);
  A.leccion({
    id: 'cinco-formas', titulo: 'Un acorde, cinco formas',
    resumen: 'Las cinco posturas que ya sabes, subidas por el mástil, son el mismo acorde. Encajan una detrás de otra como un puzle.',
    para: {
      escena: 'Tocas el acorde siempre en el mismo sitio, y del traste 5 para arriba el mástil es territorio desconocido.',
      como: 'Es la misma casa vista desde cinco ventanas. El mueble del borde de una ventana es el primero que ves en la siguiente.',
      podras: ['Encontrar cualquier acorde mayor en cinco zonas del mástil.', 'Tocar con otra guitarra sin repetir lo que ella hace.', 'Cambiar de acorde moviendo la mano muy poco.'],
      oir: { texto: '{n1} cinco veces, cada vez más arriba.', fn: () => A.escena({ acordes: formasDe(0).map((x, i) => [i * 1.2, x.p, i === 4 ? 2.4 : 1.2, 0.3, 0.05]) }) },
      vals: () => ({ n1: AC(0, '') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Todas estas posturas suenan {n1}. Fíjate en la forma de la mano: son las de {n2}, {n3}, {n4}, {n5} y {n6}, que ya conoces.', { n1: AC(0, ''), n2: AC(0, ''), n3: AC(9, ''), n4: AC(7, ''), n5: AC(4, ''), n6: AC(2, '') }));
        A.viaje(cj, { trastes: 15, arp: 0.09, paso: 1.5, paradas: formasDe(0).map(x => paradaForma(x, 0)) });
        cj.insertAdjacentHTML('beforeend', p('La de {n1} con cejilla es muy incómoda entera. Casi nadie la usa así: se toca solo un trozo, tres o cuatro cuerdas.', { n1: AC(7, '') }, 'nota'));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige un acorde. El orden de las formas no cambia nunca, solo por cuál empiezas. Cada forma comparte alguna casa amarilla con la siguiente: por ahí se enganchan.'));
        const TONOS = [7, 2, 9, 4, 0, 5];
        elige(cj, TONOS.map(x => [() => G.nombreAcorde(x, ''), x]), v => ver(v));
        const zona = div(cj);
        function ver(r) {
          zona.innerHTML = '';
          const l = formasDe(r);
          A.viaje(zona, { trastes: 15, arp: 0.07, paso: 1.3, paradas: l.map(x => paradaForma(x, r)) });
          zona.insertAdjacentHTML('beforeend', p('Orden de las formas: {n1}', { n1: l.map(x => N(x.forma)).join(' → ') }));
        }
        ver(7);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces te digo la forma y el traste, y tú dices qué suena. Otras te digo el acorde y la forma, y tú pones la cejilla. Cuenta un traste por cada semitono desde la postura al aire.'));
        let antes = '';
        A.reto(cj, {
          id: 'cinco-formas', rondas: 6,
          pregunta(i) {
            let f, cej; do { f = [4, 9, 0, 2][A.azar(4)]; cej = 1 + A.azar(8); } while (f + ':' + cej === antes); antes = f + ':' + cej;
            const r = mod(f + cej), pos = formasDe(r).find(x => x.forma === f).p, sonar = () => A.escena({ acordes: [[0, pos, 2.2, 0.3, 0.04]] });
            if (i % 2 === 0) return {
              tipo: 'nota', respuesta: r, texto: p('Forma de {n1} con la cejilla en el traste {n2}. ¿Qué acorde mayor suena?', { n1: AC(f, ''), n2: cej }),
              respuestaHtml: AC(r, ''), sonar
            };
            const mal = A.mezclar([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== cej && Math.abs(x - cej) < 4)).slice(0, 2);
            return {
              tipo: 'opcion', respuesta: cej, porNota: () => null, opciones: mal.concat(cej).sort((a, b) => a - b).map(v => ({ v, html: t('Traste {n1}', { n1: v }) })),
              texto: p('Quieres {n1} con la forma de {n2}. ¿Dónde va la cejilla?', { n1: AC(r, ''), n2: AC(f, '') }), respuestaHtml: t('Traste {n1}', { n1: cej }), sonar
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Los mismos tres acordes en tres zonas. En cada zona la mano casi no se mueve, porque cada acorde usa la forma que le pilla más cerca. Si sois dos guitarras, repartíos las zonas.'));
        const m = G.mastil(cj, { trastes: 12 }), ver = a => m.postura(a[4], { bemol: false, clase: esCasa(a[0]) });
        A.ruedas(cj, { tempo: 88, ruedas: ZONAS.map(([n, l]) => ({ nombre: t(n), acordes: l })), alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // Las séptimas
  // =====================================================================
  const BAJA = [['', 'x x 0 2 3 2'], ['maj7', 'x x 0 2 2 2'], ['7', 'x x 0 2 1 2']], BAJAm = [['m', 'x x 0 2 3 1'], ['m(maj7)', 'x x 0 2 2 1'], ['m7', 'x x 0 2 1 1']];
  const enSegunda = x => x.c === 2 ? 'nueva' : x.c === 4 ? 'casa' : 'tenue';
  const SIETE = [
    [0, 'maj7', 'x 3 2 0 0 0', 'I'], [2, 'm7', 'x x 0 2 1 1', 'ii'], [4, 'm7', '0 2 2 0 3 0', 'iii'], [5, 'maj7', 'x x 3 2 1 0', 'IV'],
    [7, '7', '3 2 0 0 0 1', 'V'], [9, 'm7', 'x 0 2 0 1 0', 'vi'], [11, 'm7♭5', 'x 2 3 2 3 x', 'vii']];
  const baja = q => /maj7/.test(q) ? 1 : 2;                                   // trastes por debajo de la casa
  const conS = i => [SIETE[i][0], SIETE[i][1], null, false, P(SIETE[i][2])];
  const claseS = a => x => mod(x.midi) === a[0] ? 'casa' : mod(x.midi) === mod(a[0] - baja(a[1])) && /7/.test(a[1]) ? 'nueva' : 'tenue';
  A.leccion({
    id: 'septimas', titulo: 'Las séptimas: una nota más',
    resumen: 'Baja la casa un traste y el acorde se pone a soñar. Bájala dos y le entran ganas de moverse.',
    para: {
      escena: 'Ves un 7 o un maj7 al lado de un acorde y tocas el acorde pelado, porque no sabes qué te estás perdiendo.',
      como: 'Es sal en la comida. El plato es el mismo, pero según la sal que le pongas pide pan, pide vino o pide otro plato.',
      podras: ['Entender de un vistazo qué quieren decir 7, maj7 y m7.', 'Sacar esos acordes bajando un dedo, sin aprender otra postura.', 'Elegir si un acorde descansa, sueña o empuja.'],
      oir: { texto: '{n1}, {n2} y {n3}: solo se mueve un dedo.', fn: () => A.escena({ acordes: BAJA.map((x, i) => [i * 1.6, P(x[1]), i === 2 ? 2.6 : 1.6, 0.32, 0.1]) }) },
      vals: () => ({ n1: AC(2, ''), n2: AC(2, 'maj7'), n3: AC(2, '7') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pon {n1}. En la 4ª cuerda y en la 2ª tienes la misma nota, la casa, así que te sobra una. Baja la de la 2ª cuerda, traste a traste.', { n1: AC(2, '') }));
        const texto = (q, i, m) => i === 0 ? p('{n1}: dos casas, una abajo y otra arriba.', { n1: AC(2, q) }) :
          i === 1 ? p(m ? 'Un traste por debajo de la casa: {n1}. Tenso y misterioso; suele durar poco.' : 'Un traste por debajo de la casa: {n1}. Suave y soñador. Se escribe maj7.', { n1: N(1, false) }) :
            p(m ? 'Dos trastes por debajo: {n1}. Un menor más blando, sin tanta pena. Se escribe m7.' : 'Dos trastes por debajo: {n1}. Ya no descansa: quiere ir a otro acorde. Se escribe 7, sin más.', { n1: N(0) });
        const zona = div(cj);
        const ver = l => { zona.innerHTML = ''; A.viaje(zona, { trastes: 5, arp: 0.1, paso: 1.7, paradas: l.map(([q, s], i) => ({ p: P(s), bemol: false, clase: enSegunda, n: () => G.nombreAcorde(2, q, false), texto: () => texto(q, i, l === BAJAm) })) }); };
        const antes = fila(cj); cj.insertBefore(antes, zona);
        const bs = [['Desde el mayor', BAJA], ['Desde el menor', BAJAm]].map(([x, l], k) => boton(`<span>${x}</span>`, () => { bs.forEach((b, i) => b.classList.toggle('activo', i === k)); ver(l); }));
        bs.forEach(b => antes.appendChild(b)); bs[0].classList.add('activo');
        ver(BAJA);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Los siete acordes de {n1} con su séptima. La nota rosa es la que se añade. Míralas una a una: a unas les falta un traste para la casa, a otras dos.', { n1: N(0) }));
        A.viaje(cj, { trastes: 5, arp: 0.09, paso: 1.5, paradas: SIETE.map((x, i) => {
          const a = conS(i);
          return {
            p: a[4], bemol: false, clase: claseS(a), n: () => `<small>${x[3]}</small>${G.nombreAcorde(x[0], x[1])}`,
            texto: () => p('La séptima de {n1} es {n2}, a {n3} de la casa.', { n1: AC(x[0], x[1]), n2: N(x[0] - baja(x[1])), n3: `<b>${t(baja(x[1]) === 1 ? 'un traste' : 'dos trastes')}</b>` }) +
              (x[1] === '7' ? p('Es el único acorde mayor de los siete con la séptima a dos trastes. Por eso, cuando suena, ya sabes dónde está la casa.') :
                x[1] === 'maj7' ? p('Mayor y a un traste: el que sueña.') : x[1] === 'm7' ? p('Menor y a dos trastes: el menor tranquilo.') : p('El raro de la familia: casi siempre va camino de otro acorde.'))
          };
        }) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces buscas la séptima de un acorde: maj7, un traste por debajo de la casa; 7 y m7, dos. Otras dices de oído qué acorde ha sonado.'));
        let antes = -1;
        A.reto(cj, {
          id: 'septimas', rondas: 6,
          pregunta(i) {
            if (i % 2 === 0) {
              let r; do { r = [0, 2, 4, 5, 7, 9][A.azar(6)]; } while (r === antes); antes = r;
              const q = ['maj7', '7', 'm7'][A.azar(3)], s = mod(r - baja(q)), bm = q === 'maj7' ? r === 5 : [0, 2, 5, 7].indexOf(r) >= 0;
              return {
                tipo: 'nota', bemol: bm, respuesta: s, texto: p('¿Qué séptima lleva {n1}?', { n1: AC(r, q) }), respuestaHtml: N(s, bm),
                explicar: t(q === 'maj7' ? 'Un traste por debajo de la casa.' : 'Dos trastes por debajo de la casa.')
              };
            }
            const OP = [[2, '', BAJA[0][1]], [2, 'maj7', BAJA[1][1]], [2, '7', BAJA[2][1]], [2, 'm7', BAJAm[2][1]]], x = OP[A.azar(4)];
            return {
              tipo: 'opcion', respuesta: x[1], porNota: () => null, opciones: OP.map(o => ({ v: o[1], html: G.nombreAcorde(2, o[1]) })),
              texto: p('Suena {n1} y luego otro acorde. ¿Cuál es el segundo?', { n1: AC(2, '') }), respuestaHtml: AC(2, x[1]),
              sonar: () => A.escena({ acordes: [[0, P(OP[0][2]), 1.5, 0.3, 0.06], [1.7, P(x[2]), 2.4, 0.3, 0.06]] })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La misma rueda sin séptimas y con ellas. La tercera es un blues: todos llevan un 7, así que ninguno descansa del todo, y de ahí viene su gracia.'));
        const m = G.mastil(cj, { trastes: 5 }), ver = a => m.postura(a[4] || G.postura(a[0], a[1]), { bemol: a[3] == null ? undefined : a[3], clase: claseS(a) });
        const siete = (r, s) => [r, '7', null, false, P(s)];
        A.ruedas(cj, { tempo: 84, ruedas: [
          { nombre: t('Sin séptimas'), acordes: [[0, ''], [9, 'm'], [2, 'm'], [7, '']] },
          { nombre: t('Con séptimas'), acordes: [0, 5, 1, 4].map(conS) },
          { nombre: t('Blues'), acordes: [siete(9, 'x 0 2 0 2 0'), siete(2, 'x x 0 2 1 2'), siete(9, 'x 0 2 0 2 0'), siete(4, '0 2 0 1 0 0')] }
        ], alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });
})();
