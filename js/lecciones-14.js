/*
 * lecciones-14.js — Aprende: sonido y tocar con otros (Lito, 22-dic). Campanelas, que cante una sola nota,
 * el bajo que anda, dos guitarras con cejilla y tocar medio acorde. Posturas de la 6ª a la 1ª cuerda, como en lecciones-4.js.
 */
(function () {
  'use strict';
  const G = window.Guitarra, A = window.Aprende, T = window.TiraRitmo;
  const { t, p, boton, div, fila, P } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = a => G.nombreAcorde(a[0], a[1], a[3]);
  const nombres = l => l.map(nombre).join(' · ');
  const activo = (bs, k) => bs.forEach((b, i) => { b.classList.toggle('activo', i === k); b.setAttribute('aria-pressed', i === k); });
  const avisa = (el, pl, v) => { el.innerHTML = p(pl, v, 'tu-turno'); };
  const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const voz = (nombreV, n, l, clase) => ({ nombre: nombreV, celdas: serie(n, i => l.includes(i) ? '●' : ''), clases: serie(n, i => l.includes(i) ? clase || 'acento' : '') });

  // =====================================================================
  // Campanelas
  // =====================================================================
  // La escala de Sol que baja. SECA: por las tres primeras cuerdas, como sale sola. CAMP: cada nota en otra cuerda.
  const SECA = [[1, 3], [1, 2], [1, 0], [2, 3], [2, 1], [2, 0], [3, 2], [3, 0]];
  const CAMP = [[2, 8], [3, 11], [1, 0], [3, 7], [4, 10], [2, 0], [4, 7], [3, 0]];
  const PASO = 0.3;
  // cada nota dura hasta que su cuerda vuelve a sonar, como en una guitarra; las demás siguen hasta el final.
  // o.seca: además se apaga al llegar la siguiente, para que la diferencia se oiga clara (pulsar empieza a bajar 0,35 s antes del final)
  function deja(l, o) {
    o = o || {};
    const paso = o.paso || PASO, t0 = o.t || 0, fin = l.length * paso + 1.8;
    return {
      notas: l.map(([c, tr], i) => { const j = l.findIndex((x, k) => k > i && x[0] === c); return [t0 + i * paso, G.midi(c, tr), o.seca ? paso + 0.2 : j < 0 ? fin - i * paso : (j - i) * paso + 0.2, 0.42]; }),
      marcas: o.m ? l.map(([c, tr], i) => [t0 + i * paso, () => o.m.destello(c, tr)]) : []
    };
  }
  const cortes = l => l.filter((x, i) => i && l[i - 1][0] === x[0]).length;
  const pintaCamino = (m, l, orden) => m.marcar(l.map(([c, tr], i) => ({ c, t: tr, texto: orden ? i + 1 : G.nombreNota(G.midi(c, tr), false), clase: tr ? 'luz' : 'nueva' })));
  // los tres sitios de cada nota de la escala, hasta el traste 12
  const SITIOS = SECA.map(([c, tr]) => { const m = G.midi(c, tr), l = []; for (let x = 1; x <= 6; x++) { const f = m - G.AIRE[x]; if (f >= 0 && f <= 12) l.push([x, f]); } return l; });
  A.leccion({
    id: 'campanelas', titulo: 'Campanelas: que ninguna nota se apague',
    resumen: 'Toca una escala poniendo cada nota en una cuerda distinta. Las notas se quedan sonando unas sobre otras, como campanas.',
    para: {
      escena: 'Tus escalas suenan a escala: una nota, se corta, otra nota, se corta.',
      como: 'Una cuerda es una persona que solo puede decir una palabra cada vez. Si repartes la frase entre varias, ninguna tiene que callarse para que hable la siguiente.',
      podras: ['Convertir una escala corriente en algo que brilla.', 'Elegir la cuerda de cada nota por cómo suena, y no por costumbre.', 'Tener una bajada bonita para el final de una canción.'],
      oir: { texto: 'La misma bajada dos veces: primero seca y después en campanelas.', fn: () => { const a = deja(SECA, { seca: true }), b = deja(CAMP, { t: 4 }); A.escena({ notas: a.notas.concat(b.notas) }); } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Son las mismas ocho notas. Mira por qué cuerdas pasan. En rosa, las que suenan al aire.'));
        const f = fila(cj), m = G.mastil(cj, { trastes: 12 }), texto = div(cj, 'explica');
        const V = [
          ['Seca', SECA, 'Las notas van seguidas en la misma cuerda y cada una apaga a la anterior.'],
          ['En campanelas', CAMP, 'Nunca hay dos seguidas en la misma cuerda. Las cuerdas al aire siguen sonando mientras la mano busca la nota siguiente.']
        ];
        let k = 0;
        const pintar = () => { activo(bs, k); pintaCamino(m, V[k][1]); texto.innerHTML = p(V[k][2]); };
        const bs = V.map(([tx, l], i) => boton(`▶ <span>${tx}</span>`, () => { k = i; pintar(); A.escena(deja(l, { m, seca: !i })); }));
        bs.forEach(b => f.appendChild(b));
        f.appendChild(boton('▶ <span>En campanelas, despacio</span>', () => { k = 1; pintar(); A.escena(deja(CAMP, { m, paso: 0.75 })); }));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cada nota está en tres sitios. Elige uno para cada una: el botón dice la cuerda y el traste. Busca una bajada en la que no se corte ninguna.'));
        const caja = div(cj, 'vestir'), f = fila(cj), texto = div(cj, 'explica'), m = G.mastil(cj, { trastes: 12 });
        caja.setAttribute('translate', 'no');
        let mia = SECA.slice();
        const cols = SITIOS.map((l, i) => {
          const d = div(caja, '', '<b class="nota-v"></b>');
          const bs = l.map(x => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `${x[0]}ª · ${x[1]}`; b.addEventListener('click', () => { mia[i] = x; pintar(); A.escena({ notas: [[0, G.midi(...x), 1.4, 0.42]] }); }); d.appendChild(b); return b; });
          return { d, bs, l };
        });
        function pintar() {
          cols.forEach((x, i) => {
            const nota = G.nombreNota(G.midi(...x.l[0]), false);
            x.d.firstElementChild.textContent = nota;
            x.bs.forEach((b, j) => { const si = x.l[j][0] === mia[i][0]; b.classList.toggle('activo', si); b.setAttribute('aria-pressed', si); b.setAttribute('aria-label', `${nota}: ${x.l[j][0]}ª, ${x.l[j][1]}`); });
          });
          pintaCamino(m, mia);
          const n = cortes(mia), pis = mia.map(x => x[1]).filter(Boolean), a = Math.min(...pis), b = Math.max(...pis);
          texto.innerHTML = (n ? p('Notas que se cortan: {n1}. Pasa cuando la siguiente está en la misma cuerda.', { n1: `<b>${n}</b>` }) : p('No se corta ninguna. Eso es una campanela.')) +
            (!pis.length ? '' : b - a > 5 ? p('Los dedos van del traste {n1} al {n2}: la mano tendrá que saltar.', { n1: a, n2: b }) : p('Los dedos van del traste {n1} al {n2}: la mano no se mueve.', { n1: a, n2: b }));
        }
        f.appendChild(boton('▶ <span>Oír la mía</span>', () => A.escena(deja(mia, { m }))));
        f.appendChild(boton('<span>Enséñame una</span>', () => { mia = CAMP.slice(); pintar(); A.escena(deja(mia, { m })); }));
        f.appendChild(boton('↺ <span>Empezar de cero</span>', () => { mia = SECA.slice(); pintar(); }));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces dices de oído si la escala va seca o en campanelas. Otras buscas el sitio que cortaría la nota que está sonando.'));
        A.reto(cj, {
          id: 'campanelas', rondas: 6, sinMicro: true,
          pregunta(i) {
            if (i % 2) {
              // una nota y la siguiente de la escala, con un sitio de la siguiente en la misma cuerda
              const k = A.azar(7), comunes = SITIOS[k].filter(x => SITIOS[k + 1].some(y => y[0] === x[0])), x = comunes[A.azar(comunes.length)];
              const mal = SITIOS[k + 1].find(y => y[0] === x[0]);
              return {
                tipo: 'opcion', respuesta: mal[0], opciones: SITIOS[k + 1].map(y => ({ v: y[0], html: t('{n1}ª cuerda, traste {n2}', { n1: y[0], n2: y[1] }) })),
                texto: p('Suena {n1} en la {n2}ª cuerda. Ahora toca {n3}: ¿en qué sitio cortas la nota que suena?', { n1: N(G.midi(...x), false), n2: x[0], n3: N(G.midi(...mal), false) }),
                respuestaHtml: t('{n1}ª cuerda, traste {n2}', { n1: mal[0], n2: mal[1] }), explicar: t('Es la misma cuerda.'),
                sonar: () => A.escena({ notas: [[0, G.midi(...x), 1.8, 0.42]] })
              };
            }
            const camp = A.azar(2) === 1, sube = A.azar(2) === 1, l = (camp ? CAMP : SECA).slice();
            if (sube) l.reverse();
            return {
              tipo: 'opcion', respuesta: camp, opciones: [{ v: false, texto: 'Seca' }, { v: true, texto: 'En campanelas' }],
              texto: p('¿Seca o en campanelas?'), respuestaHtml: t(camp ? 'En campanelas' : 'Seca'), sonar: () => A.escena(deja(l, { seca: !camp }))
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Los números dicen el orden. Acompaña tres acordes y en el cuarto suelta la bajada: todas sus notas son de la escala de {n1}. Levanta cada dedo lo más tarde que puedas.', { n1: N(7) }));
        const turno = div(cj, 'explica turno'), m = G.mastil(cj, { trastes: 12 });
        const L = [[7, ''], [4, 'm'], [0, ''], [2, '']], L2 = [[0, ''], [2, ''], [4, 'm'], [7, '']];
        pintaCamino(m, CAMP, true);
        const ver = i => avisa(turno, i === 3 ? 'Tu turno: la bajada.' : 'Acompaña y prepara la mano.');
        A.ruedas(cj, { tempo: 76, arpegio: true, ruedas: [L, L2].map(l => ({ nombre: () => nombres(l), acordes: l })), alElegir: () => ver(0), alAcorde: (a, i) => ver(i) });
      } }
    ]
  });

  // =====================================================================
  // Que cante una sola nota
  // =====================================================================
  const CANTO = [[0, ''], [9, 'm'], [5, ''], [7, '']].map(a => a.concat([null, null, G.postura(a[0], a[1])]));
  const cuerdaDe = (pos, v) => v === 'bajo' ? G.puntosDe(pos)[0].c : v === 'medio' ? 3 : 1;
  const VOCES = [['bajo', 'Abajo'], ['medio', 'En medio'], ['arriba', 'Arriba']];
  // un acorde con la fuerza de cada cuerda: vol(c) entre 0 y 1
  const fuerza = (pos, seg, dura, vol) => G.puntosDe(pos).map((x, i) => [seg + i * 0.012, x.midi, dura, vol(x.c)]);
  const canta = (l, v, paso) => ({ notas: l.flatMap((a, i) => fuerza(a[4], i * paso, paso + (i === l.length - 1 ? 1 : 0.1), c => !v ? 0.24 : c === cuerdaDe(a[4], v) ? 0.62 : 0.09)) });
  const melodia = (l, v) => l.map(a => N(G.midi(cuerdaDe(a[4], v), a[4][6 - cuerdaDe(a[4], v)]))).join(' ');
  const claseVoz = (pos, v) => x => v && x.c === cuerdaDe(pos, v) ? 'casa' : v ? 'tenue' : 'luz';
  A.leccion({
    id: 'voz-canta', titulo: 'Que cante una sola nota',
    resumen: 'Toca un acorde con una cuerda fuerte y las demás flojas. De pronto hay una melodía donde solo había acordes.',
    para: {
      escena: 'Tocas solo, sin nadie que cante, y tus acordes suenan a acompañamiento de una canción que no está.',
      como: 'Es un coro. Si todos gritan, no se entiende nada. Si uno canta y los demás susurran, sigues a ese sin que nadie te lo diga.',
      podras: ['Sacar una melodía de los acordes que ya sabes.', 'Que una guitarra parezca dos.', 'Elegir qué voz manda en cada parte de una canción.'],
      oir: { texto: 'Cuatro acordes dos veces: todas las cuerdas igual y, después, mandando la de arriba.', fn: () => { const a = canta(CANTO, null, 1.1), b = canta(CANTO, 'arriba', 1.1); A.escena({ notas: a.notas.concat(b.notas.map(x => [x[0] + 5.6].concat(x.slice(1)))) }); } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Siempre son los mismos cuatro acordes con las mismas posturas. Solo cambia la cuerda que va fuerte. Intenta tararear lo que oyes.'));
        const f = fila(cj), m = G.mastil(cj, { trastes: 5 }), texto = div(cj, 'explica');
        const V = [[null, 'Todas iguales']].concat(VOCES);
        let k = 0, ahora = 0;
        function ver(i) { ahora = i; const a = CANTO[i]; m.postura(a[4], { clase: claseVoz(a[4], V[k][0]) }); }
        function pintar() {
          activo(bs, k); ver(ahora);
          const v = V[k][0];
          texto.innerHTML = v ? p('Se oye cantar {n1}.', { n1: melodia(CANTO, v) }) : p('{n1}. Un bloque detrás de otro: no hay nada que tararear.', { n1: CANTO.map(a => AC(a[0], a[1])).join(' ') });
        }
        const bs = V.map(([v, tx], i) => boton(`▶ <span>${tx}</span>`, () => { k = i; ahora = 0; pintar(); A.escena(Object.assign(canta(CANTO, v, 1.3), { marcas: CANTO.map((a, j) => [j * 1.3, () => ver(j)]) })); }));
        bs.forEach(b => f.appendChild(b));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Mueve los tres mandos mientras suena. El cambio se oye en el acorde siguiente. Las cuerdas que no tienen mando van siempre flojas.'));
        const mesa = div(cj, 'mandos'), f = fila(cj), texto = div(cj, 'explica'), m = G.mastil(cj, { trastes: 5 });
        const nivel = { bajo: 40, medio: 40, arriba: 40 };
        VOCES.forEach(([v, tx]) => {
          const l = document.createElement('label'), s = document.createElement('span'), r = document.createElement('input');
          s.textContent = tx; r.type = 'range'; r.min = 0; r.max = 100; r.value = nivel[v];
          r.addEventListener('input', () => { nivel[v] = +r.value; pintar(); });
          l.append(s, r); mesa.appendChild(l);
        });
        let i0 = 0, suena = false;
        const manda = () => { const l = VOCES.map(([v]) => v).sort((a, b) => nivel[b] - nivel[a]); return nivel[l[0]] - nivel[l[1]] >= 30 ? l[0] : null; };
        const ver = i => { i0 = i; const a = CANTO[i]; m.postura(a[4], { clase: claseVoz(a[4], manda()) }); };
        function pintar() {
          const v = manda();
          ver(i0);
          texto.innerHTML = v ? p('Manda una voz: {n1}.', { n1: melodia(CANTO, v) }) : p('No manda nadie: las voces están muy parejas. Sube una y baja las otras.');
        }
        const bt = boton('▶ <span>Tocar</span>', () => {
          if (suena) { T.parar(); return; }
          T.tocar({
            n: 4, paso: 1.3,
            golpe: (i, tt) => { const pos = CANTO[i][4]; G.puntosDe(pos).forEach((x, j) => { const v = VOCES.map(y => y[0]).find(y => cuerdaDe(pos, y) === x.c); G.pulsar(x.midi, { t: tt + j * 0.012, dur: 1.4, vol: v ? 0.02 + nivel[v] / 100 * 0.6 : 0.08 }); }); },
            casilla: i => { if (i >= 0) ver(i); },
            fin: () => { suena = false; bt.innerHTML = `▶ <span>${t('Tocar')}</span>`; }
          });
          suena = true; bt.innerHTML = `■ <span>${t('Parar')}</span>`;
        });
        f.appendChild(bt);
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces dices qué voz canta. Otras, qué nota es la que manda en el acorde.'));
        const O = [[0, ''], [9, 'm'], [5, ''], [7, ''], [4, 'm'], [9, ''], [4, '']].map(a => a.concat([null, null, G.postura(a[0], a[1])]));
        A.reto(cj, {
          id: 'voz-canta', rondas: 6,
          pregunta(i) {
            const [v, tx] = VOCES[A.azar(3)];
            if (i % 2) {
              const a = O[A.azar(O.length)], c = cuerdaDe(a[4], v), n = mod(G.midi(c, a[4][6 - c])), bm = G.bemolAcorde(a[0], a[1]);
              return {
                tipo: 'nota', bemol: bm, respuesta: n,
                texto: p('Suena {n1} y manda la {n2}ª cuerda. ¿Qué nota canta?', { n1: AC(a[0], a[1]), n2: c }), respuestaHtml: N(n, bm),
                sonar: () => A.escena(canta([a], v, 2))
              };
            }
            const l = A.mezclar(O).slice(0, 3);
            return {
              tipo: 'opcion', respuesta: v, opciones: VOCES.map(([x, texto]) => ({ v: x, texto })),
              texto: p('¿Qué voz canta?'), respuestaHtml: t(tx), explicar: melodia(l, v) + '.', sonar: () => A.escena(canta(l, v, 1.1))
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La 1ª cuerda canta en el primer golpe y el resto del compás va flojo. Para conseguirlo, el anular empuja la cuerda antes de soltarla y los demás dedos casi la acarician.'));
        const m = G.mastil(cj, { trastes: 5 }), ver = a => m.postura(a[4], { clase: claseVoz(a[4], 'arriba') });
        const DOsol = [0, '', null, null, P('x 3 2 0 1 3')], [DO, LAm, FA, SOL] = CANTO, REm = [2, 'm', null, null, G.postura(2, 'm')];
        A.ruedas(cj, { tempo: 84, ruedas: [[LAm, FA, DOsol, SOL], [DO, REm, SOL, DO]].map(l => ({ nombre: () => nombres(l), acordes: l, nota: () => t('Arriba se canta {n1}.', { n1: melodia(l, 'arriba') }) })),
          ritmo: {
            n: 4, paso: 1, filas: () => [voz('Melodía', 4, [0]), voz('Acorde', 4, [1, 2, 3], 'grave')],
            golpe: (i, tt, a) => {
              const x = G.puntosDe(a[4]);
              if (!i) { G.pulsar(x[x.length - 1].midi, { t: tt, vol: 0.6, dur: 3 }); G.pulsar(x[0].midi, { t: tt, vol: 0.2, dur: 2.6 }); } else x.slice(-4, -1).forEach((y, j) => G.pulsar(y.midi, { t: tt + j * 0.012, vol: 0.1, dur: 0.9 }));
            }
          }, alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // El bajo que anda
  // =====================================================================
  const LA7 = [9, '7', null, null, P('x 0 5 6 x x')], RE7 = [2, '7', null, null, P('x 5 4 5 x x')], MI7 = [4, '7', null, null, P('x 7 6 7 x x')], SOL7 = [7, '7', null, null, P('3 x 3 4 x x')];
  // paseo de cuatro pasos por la 5ª cuerda, de una casa a la siguiente: el cuarto está a un traste de la que viene
  const ANDA = {
    '9>9': [0, 4, 2, 1], '9>2': [0, 2, 3, 4], '9>4': [0, 2, 4, 6],
    '2>9': [5, 3, 2, 1], '2>2': [5, 3, 2, 4], '4>2': [7, 2, 3, 4], '4>9': [7, 5, 2, 1]
  };
  const paseo = (a, b) => ANDA[a[0] + '>' + b[0]].map(tr => [5, tr]);
  const bajo = (c, tr, tt, d) => G.pulsar(G.midi(c, tr), { t: tt, vol: 0.5, dur: d });
  const pellizco = a => G.puntosDe(a[4]).slice(1).map(x => x.midi);
  // nombre del paso: el cuarto se escribe según venga de arriba (bemol) o de abajo (sostenido)
  const nombrePaso = (l, i, meta) => i === 3 ? G.nombreNota(G.midi(...l[3]), G.midi(...l[3]) > G.midi(...meta)) : G.nombreNota(G.midi(...l[i]), false);
  const casaEn = b => b[0] === 4 ? [5, 7] : [5, mod(b[0] - 9)];
  function pintaPaseo(m, l, meta) {
    const pts = new Map();
    l.concat([meta]).forEach(([c, tr], i) => { const k = c + ':' + tr; if (!pts.has(k)) pts.set(k, { c, t: tr, texto: i === 4 ? G.nombreNota(G.midi(c, tr)) : nombrePaso(l, i, meta), clase: i === 0 || i === 4 ? 'casa' : i === 3 ? 'nueva' : 'luz' }); });
    m.marcar([...pts.values()]);
  }
  // varios compases: bajo en cada pulso y el acorde, si se pide, detrás del primero y del tercero
  function anda(l, o) {
    const q = o.q || 0.5, e = { notas: [], marcas: [] };
    l.slice(0, -1).forEach((a, i) => {
      const pasos = paseo(a, l[i + 1]);
      if (o.ver) e.marcas.push([i * 4 * q, () => o.ver(a, l[i + 1])]);
      pasos.forEach(([c, tr], j) => {
        const s = (i * 4 + j) * q;
        if (o.bajo !== false) e.notas.push([s, G.midi(c, tr), q * 1.05, 0.5]);
        if (o.m) e.marcas.push([s, () => o.m.destello(c, tr)]);
        if (o.acorde !== false && j % 2 === 0) pellizco(a).forEach(x => e.notas.push([s + q * 0.67, x, 0.16, 0.28]));
      });
    });
    const u = l[l.length - 1], s = (l.length - 1) * 4 * q;
    if (o.bajo !== false) e.notas.push([s, G.midi(...casaEn(u)), 1.8, 0.5]);
    if (o.acorde !== false) pellizco(u).forEach(x => e.notas.push([s, x, 1.6, 0.28]));
    return e;
  }
  // tres caminos con las dos vecinas posibles: [de, a, los tres primeros pasos, vecina de abajo, vecina de arriba, casa]
  const CAMINOS = [
    { a: LA7, b: RE7, abajo: [[5, 0], [5, 2], [5, 3], [5, 4]], arriba: [[5, 0], [5, 2], [5, 4], [5, 6]], meta: { abajo: [5, 5], arriba: [5, 5] } },
    { a: LA7, b: MI7, abajo: [[5, 0], [5, 2], [5, 4], [5, 6]], arriba: [[5, 0], [6, 3], [6, 2], [6, 1]], meta: { abajo: [5, 7], arriba: [6, 0] } },
    { a: RE7, b: SOL7, abajo: [[5, 5], [5, 3], [5, 0], [6, 2]], arriba: [[5, 5], [5, 3], [5, 2], [6, 4]], meta: { abajo: [6, 3], arriba: [6, 3] } }
  ];
  function llega(x, como, m) {
    const l = como === 'quieto' ? [0, 1, 2, 3].map(() => x.abajo[0]) : x[como], meta = x.meta[como] || x.meta.abajo, e = { notas: [], marcas: [] };
    l.concat([meta]).forEach(([c, tr], i) => { e.notas.push([i * 0.5, G.midi(c, tr), i === 4 ? 1.8 : 0.52, 0.5]); if (m) e.marcas.push([i * 0.5, () => m.destello(c, tr)]); });
    [0, 2].forEach(i => pellizco(x.a).forEach(n => e.notas.push([i * 0.5 + 0.33, n, 0.16, 0.26])));
    pellizco(x.b).forEach(n => e.notas.push([2, n, 1.6, 0.28]));
    return e;
  }
  A.leccion({
    id: 'bajo-anda', titulo: 'El bajo que anda',
    resumen: 'Un paso de bajo en cada pulso, y el último del compás a un traste de la casa siguiente. El acorde se cuela en los huecos.',
    para: {
      escena: 'Acompañas a alguien que canta, los dos solos, y echas de menos un bajo que empuje.',
      como: 'Es ir andando a casa de un amigo. No apareces de golpe en su puerta: el último paso ya está en su portal.',
      podras: ['Hacer de bajista y de guitarrista a la vez.', 'Unir dos acordes sin que se note el salto.', 'Acompañar un blues sin banda.'],
      oir: { texto: 'De {n1} a {n2} y vuelta, andando.', fn: () => A.escena(anda([LA7, RE7, LA7], {})) },
      vals: () => ({ n1: AC(9, '7'), n2: AC(2, '7') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Escucha primero cada parte y después las dos juntas. El bajo va siempre por la 5ª cuerda. En rosa, el último paso: está a un traste de la casa que viene.'));
        const f = fila(cj), m = G.mastil(cj, { trastes: 7 }), texto = div(cj, 'explica');
        let par = [LA7, RE7];
        const ver = (a, b) => {
          par = [a, b];
          const l = paseo(a, b); pintaPaseo(m, l, casaEn(b));
          texto.innerHTML = p('De {n1} a {n2}: {n3}, y llegas.', { n1: AC(a[0], a[1]), n2: AC(b[0], b[1]), n3: l.map((x, i) => `<b class="nn">${nombrePaso(l, i, casaEn(b))}</b>`).join(' ') });
        };
        const L = [LA7, RE7, LA7];
        [['Solo el bajo', { acorde: false }], ['Solo el acorde', { bajo: false }], ['Los dos', {}]].forEach(([tx, o]) => f.appendChild(boton(`▶ <span>${tx}</span>`, () => A.escena(anda(L, Object.assign({ ver, m: o.bajo === false ? null : m }, o))))));
        ver(...par); A.alCambiarNotacion(() => ver(...par));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('A cada casa se llega por dos lados: desde un traste por debajo o desde un traste por encima. Elige un camino y compara.'));
        let x = CAMINOS[0], k = 1;
        A.elige(cj, CAMINOS.map((c, i) => [() => `${nombre(c.a)} → ${nombre(c.b)}`, i]), i => { x = CAMINOS[i]; pon(); });
        const f = fila(cj), m = G.mastil(cj, { trastes: 7 }), texto = div(cj, 'explica');
        const V = [['quieto', 'Sin andar'], ['abajo', 'Vecina de abajo'], ['arriba', 'Vecina de arriba']];
        function pintar() {
          activo(bs, k);
          const como = V[k][0], meta = x.meta[como] || x.meta.abajo;
          if (!k) { pintaPaseo(m, [x.abajo[0], x.abajo[0], x.abajo[0], x.abajo[0]], meta); texto.innerHTML = p('Cuatro veces {n1} y de pronto {n2}. Se llega, pero de un salto.', { n1: N(x.a[0]), n2: N(x.b[0]) }); return; }
          pintaPaseo(m, x[como], meta);
          texto.innerHTML = p(k === 1 ? '{n1} sube un traste y es {n2}.' : '{n1} baja un traste y es {n2}.', { n1: `<b class="nn">${nombrePaso(x[como], 3, meta)}</b>`, n2: N(x.b[0]) });
        }
        function pon() { pintar(); A.escena(llega(x, V[k][0], m)); }
        const bs = V.map(([, tx], i) => boton(`▶ <span>${tx}</span>`, () => { k = i; pon(); }));
        bs.forEach(b => f.appendChild(b));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces el bajo se para antes del último paso y tú pones la vecina. Otras dices de oído cómo ha llegado.'));
        A.reto(cj, {
          id: 'bajo-anda', rondas: 6,
          pregunta(i) {
            const x = CAMINOS[A.azar(3)], como = A.azar(2) ? 'abajo' : 'arriba';
            if (i % 2 === 0) {
              const n = mod(x.b[0] + (como === 'abajo' ? -1 : 1)), bm = como === 'arriba';
              return {
                tipo: 'nota', bemol: bm, respuesta: n,
                texto: p(como === 'abajo' ? 'Vas de {n1} a {n2}. ¿Qué nota te deja un traste por debajo de la casa nueva?' : 'Vas de {n1} a {n2}. ¿Qué nota te deja un traste por encima de la casa nueva?', { n1: AC(x.a[0], x.a[1]), n2: AC(x.b[0], x.b[1]) }),
                respuestaHtml: N(n, bm), sonar: () => A.escena({ notas: x[como].slice(0, 3).map(([c, tr], j) => [j * 0.5, G.midi(c, tr), 0.6, 0.5]) })
              };
            }
            const anduvo = A.azar(2) === 1;
            return {
              tipo: 'opcion', respuesta: anduvo, opciones: [{ v: true, texto: 'Andando' }, { v: false, texto: 'De un salto' }],
              texto: p('¿Cómo ha llegado el bajo a la última nota?'), respuestaHtml: t(anduvo ? 'Andando' : 'De un salto'),
              // de salto: el mismo paseo, pero el cuarto paso vuelve a la casa de salida
              sonar: () => A.escena(llega(anduvo ? x : { a: x.a, b: x.b, [como]: x[como].slice(0, 3).concat([x[como][0]]), meta: x.meta }, como))
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El pulgar anda y dos dedos pellizcan el acorde en los huecos. Aprende primero el bajo solo. El dibujo te enseña los pasos de cada compás.'));
        const m = G.mastil(cj, { trastes: 7 }), corta = [LA7, RE7, LA7, MI7];
        const ver = (a, i, r) => { const b = r.acordes[(i + 1) % r.acordes.length]; pintaPaseo(m, paseo(a, b), casaEn(b)); };
        const doce = [LA7, LA7, LA7, LA7, RE7, RE7, LA7, LA7, MI7, RE7, LA7, MI7];
        A.ruedas(cj, { tempo: 104, ruedas: [{ nombre: () => nombres(corta), acordes: corta }, { nombre: t('Blues en La'), acordes: doce, nota: () => t('Son los doce compases de siempre: cada casilla es un compás.') }],
          ritmo: {
            n: 8, paso: 0.5, filas: () => { const b = voz('Bajo', 8, [0, 2, 4, 6], 'grave'); b.clases[6] = 'aviso'; return [voz('Acorde', 8, [1, 5]), b]; },
            golpe: (i, tt, a, sig, pr, d) => {
              if (i % 2 === 0) { const [c, tr] = paseo(a, sig)[i / 2]; bajo(c, tr, tt, d * 2.1); }
              if (i === 1 || i === 5) pellizco(a).forEach(x => G.pulsar(x, { t: tt + d * 0.33, vol: 0.28, dur: 0.2 }));
            }
          }, alElegir: r => ver(r.acordes[0], 0, r), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // Dos guitarras sin pisarse
  // =====================================================================
  // una postura abierta con la cejilla en el traste f: suena f trastes más arriba
  const conCejilla = (pc, q, f) => G.postura(pc - f, q).map(x => x < 0 ? -1 : x + f);
  const COMODAS = ['0', '2', '2m', '4', '4m', '7', '9', '9m'];                // al aire y sin cejilla de dedo
  const comoda = (a, f) => COMODAS.indexOf(mod(a[0] - f) + a[1]) >= 0;
  const TEMAS = [[[7, ''], [0, ''], [2, ''], [7, '']], [[0, ''], [9, 'm'], [5, ''], [7, '']], [[2, ''], [9, ''], [7, ''], [2, '']]];
  const verDos = (m, a, f) => {
    const pts = new Map();
    G.puntosDe(G.postura(a[0], a[1])).forEach(x => pts.set(x.c + ':' + x.t, { c: x.c, t: x.t, texto: G.nombreNota(x.midi, G.bemolAcorde(a[0], a[1])), clase: 'casa' }));
    if (f) G.puntosDe(conCejilla(a[0], a[1], f)).forEach(x => pts.set(x.c + ':' + x.t, { c: x.c, t: x.t, texto: G.nombreNota(x.midi, G.bemolAcorde(a[0], a[1])), clase: 'nueva' }));
    m.marcar([...pts.values()]);
  };
  // la primera rasguea; la segunda, con cejilla en f, arpegia (f = 0: hace lo mismo que la primera)
  function duo(l, f, o) {
    o = o || {};
    const q = 0.5, e = { acordes: [], notas: [], marcas: [] };
    l.forEach((a, i) => {
      const s = i * 4 * q;
      if (o.ver) e.marcas.push([s, () => o.ver(a, i)]);
      const abajo = G.postura(a[0], a[1]);
      if (o.primera !== false) e.acordes.push([s, abajo, 1, 0.2, 0.015], [s + 2 * q, abajo, 1, 0.15, 0.015]);
      if (o.segunda === false) return;
      if (!f) { e.acordes.push([s + 0.02, abajo, 1, 0.2, 0.015], [s + 2 * q + 0.02, abajo, 1, 0.15, 0.015]); return; }
      const x = G.puntosDe(conCejilla(a[0], a[1], f)).slice(-4).map(y => y.midi);
      [0, 1, 2, 3, 2, 1, 2, 3].forEach((j, k) => e.notas.push([s + k * q / 2, x[j], 0.9, 0.32]));
    });
    return e;
  }
  A.leccion({
    id: 'dos-guitarras', titulo: 'Dos guitarras sin pisarse',
    resumen: 'Una toca abajo y la otra pone la cejilla arriba. Las posturas son distintas, los acordes son los mismos y cada una tiene su sitio.',
    para: {
      escena: 'Os juntáis dos guitarras, las dos tocáis lo mismo y suena a una sola más fuerte.',
      como: 'Son dos vecinos en el mismo edificio. Si viven en el mismo piso se estorban. Uno en el primero y otro en el quinto, y caben los dos.',
      podras: ['Saber qué postura poner con la cejilla para acompañar a otra guitarra.', 'Encontrar la cejilla que te deja las posturas fáciles.', 'Grabar una segunda guitarra que suene a otra cosa.'],
      oir: { texto: 'Los mismos acordes dos veces: las dos guitarras iguales y, después, cada una en su piso.', fn: () => { const a = duo(TEMAS[0], 0), b = duo(TEMAS[0], 5), mas = l => l.map(x => [x[0] + 8.6].concat(x.slice(1))); A.escena({ acordes: a.acordes.concat(mas(b.acordes)), notas: mas(b.notas) }); } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('En amarillo, la primera guitarra. En rosa, la segunda, con la cejilla en el 5. Tocan el mismo acorde en dos zonas distintas.'));
        const f = fila(cj), m = G.mastil(cj, { trastes: 9 }), texto = div(cj, 'explica');
        let a0 = TEMAS[0][0], ce = 5;
        const ver = a => {
          a0 = a; verDos(m, a, ce);
          texto.innerHTML = ce ? p('Suena {n1}. La primera pone la postura de {n1}; la segunda, la de {n2}.', { n1: AC(a[0], a[1]), n2: AC(a[0] - ce, a[1]) }) : p('Suena {n1}. Las dos ponen la misma postura y las notas se tapan.', { n1: AC(a[0], a[1]) });
        };
        [['Las dos iguales', 0, {}], ['Solo la primera', 5, { segunda: false }], ['Solo la segunda', 5, { primera: false }], ['Cada una en su piso', 5, {}]].forEach(([tx, c, o]) => f.appendChild(boton(`▶ <span>${tx}</span>`, () => { ce = c; ver(TEMAS[0][0]); A.escena(duo(TEMAS[0], c, Object.assign({ ver }, o))); })));
        ver(a0); A.alCambiarNotacion(() => ver(a0));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Para saber tu postura, baja desde el acorde tantos trastes como diga la cejilla. Elige una canción y mueve la cejilla hasta que todas tus posturas sean fáciles.'));
        let l = TEMAS[0], f0 = 5;
        A.elige(cj, TEMAS.map((x, i) => [() => nombres(x), i]), i => { l = TEMAS[i]; pintar(); });
        const fc = fila(cj), CEJ = [0, 2, 3, 5, 7], tabla = div(cj, 'parejas'), texto = div(cj, 'explica'), fs = fila(cj);
        tabla.setAttribute('translate', 'no');
        const bs = CEJ.map(c => boton(`<span translate="no">${c ? t('Cejilla en el {n1}', { n1: c }) : t('Sin cejilla')}</span>`, () => { f0 = c; pintar(); A.escena(duo(l, c, { ver: luz })); }));
        bs.forEach(b => fc.appendChild(b));
        const luz = (a, i) => [...tabla.children].forEach((d, k) => d.classList.toggle('ahora', k === i));
        function pintar() {
          activo(bs, CEJ.indexOf(f0));
          tabla.innerHTML = l.map(a => `<div><span>${nombre(a)}</span><b class="${comoda(a, f0) ? '' : 'dura'}">${G.nombreAcorde(a[0] - f0, a[1])}</b></div>`).join('');
          const duras = l.filter(a => !comoda(a, f0));
          texto.innerHTML = p(!f0 ? 'Arriba, la primera guitarra; abajo, tú. Sin cejilla tocáis lo mismo.' : duras.length ? 'Arriba, la primera guitarra; abajo, tú. Con esta cejilla te toca {n1}, que no es una postura al aire fácil.' : 'Arriba, la primera guitarra; abajo, tú. Con esta cejilla todas tus posturas son fáciles.', { n1: duras.length ? AC(duras[0][0] - f0, duras[0][1]) : '' });
        }
        fs.appendChild(boton('▶ <span>Oír las dos guitarras</span>', () => A.escena(duo(l, f0, { ver: luz }))));
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La otra guitarra toca un acorde y tú tienes la cejilla puesta: di qué postura pones. A veces es al revés, y otras solo hay que escuchar.'));
        A.reto(cj, {
          id: 'dos-guitarras', rondas: 6,
          pregunta(i) {
            const f = [2, 3, 5, 7][A.azar(4)];
            if (i % 3 === 2) {
              const l = TEMAS[A.azar(3)], dos = A.azar(2) === 1;
              return {
                tipo: 'opcion', respuesta: dos, opciones: [{ v: false, texto: 'Las dos iguales' }, { v: true, texto: 'Cada una en su piso' }],
                texto: p('¿Cómo tocan las dos guitarras?'), respuestaHtml: t(dos ? 'Cada una en su piso' : 'Las dos iguales'), sonar: () => A.escena(duo(l.slice(0, 2), dos ? 5 : 0))
              };
            }
            const F = [[0, ''], [2, ''], [4, ''], [7, ''], [9, ''], [2, 'm'], [4, 'm'], [9, 'm']], s = F[A.azar(F.length)], suena = [mod(s[0] + f), s[1]];
            if (i % 3 === 1) return {
              tipo: 'nota', respuesta: suena[0],
              texto: p('Cejilla en el {n1} y postura de {n2}. ¿En qué nota está la casa del acorde que suena?', { n1: f, n2: AC(s[0], s[1]) }), respuestaHtml: N(suena[0]),
              explicar: t('Suena {n1}.', { n1: AC(suena[0], suena[1]) }), sonar: () => A.escena({ acordes: [[0, conCejilla(suena[0], suena[1], f), 2, 0.26]] })
            };
            const otras = A.mezclar(F.filter(x => x[1] === s[1] && x[0] !== s[0])).slice(0, 2);
            return {
              tipo: 'opcion', respuesta: s[0], opciones: otras.concat([s]).sort((a, b) => a[0] - b[0]).map(x => ({ v: x[0], html: G.nombreAcorde(x[0], x[1]) })),
              texto: p('La otra guitarra toca {n1}. Tú tienes la cejilla en el {n2}. ¿Qué postura pones?', { n1: AC(suena[0], suena[1]), n2: f }), respuestaHtml: AC(s[0], s[1]),
              explicar: t('Son {n1} trastes más abajo.', { n1: f }), sonar: () => A.escena({ acordes: [[0, suena, 2, 0.26]] })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La app es la primera guitarra. Pon la cejilla, sigue tus posturas y no rasguees como ella: si ella rasguea, tú arpegia.'));
        const turno = div(cj, 'explica turno'), m = G.mastil(cj, { trastes: 10 });
        const ver = (a, r) => {
          m.postura(conCejilla(a[0], a[1], r.cej), { bemol: G.bemolAcorde(a[0], a[1]), clase: () => 'nueva' });
          avisa(turno, 'La app toca {n1}. Tú, cejilla en el {n2} y postura de {n3}.', { n1: AC(a[0], a[1]), n2: r.cej, n3: AC(a[0] - r.cej, a[1]) });
        };
        A.ruedas(cj, { tempo: 88, ruedas: [[TEMAS[0], 5], [TEMAS[1], 5], [TEMAS[2], 7]].map(([l, cej]) => ({ nombre: () => nombres(l), acordes: l, cej })), alElegir: r => ver(r.acordes[0], r), alAcorde: (a, i, r) => ver(a, r) });
      } }
    ]
  });

  // =====================================================================
  // Tocar medio acorde
  // =====================================================================
  const FUNK = { la: [9, 'm7', null, null, P('x 0 5 5 5 5')], re: [2, '9', null, null, P('x 5 4 5 5 5')], rem: [2, 'm7', null, null, P('10 x 10 10 10 10')], sol: [7, '9', null, null, P('x 10 9 10 10 10')] };
  const TROZO = { graves: [4, 3], agudas: [2, 1], entero: [4, 3, 2, 1] };
  const midisDe = (a, trozo) => TROZO[trozo].map(c => G.midi(c, a[4][6 - c]));
  // un golpe de la mano que no para: suena un trozo del acorde o, si no hay trozo, va apagado
  function golpe(a, trozo, tt, arriba) {
    if (!trozo) { T.seco(tt, { frec: 1500, vol: 0.18, dur: 0.05 }); return; }
    const l = midisDe(a, trozo);
    (arriba ? l.slice().reverse() : l).forEach((x, i) => G.pulsar(x, { t: tt + i * 0.007, vol: trozo === 'entero' ? 0.28 : 0.38, dur: 0.17 }));
  }
  const MEDIO = { 0: 'graves', 3: 'agudas', 6: 'agudas', 10: 'graves', 13: 'agudas' };
  const ENTERO = { 0: 'entero', 3: 'entero', 6: 'entero', 10: 'entero', 13: 'entero' };
  const SIEMPRE = Object.assign({}, ...serie(16, i => ({ [i]: 'entero' })));
  const enTira = d => [{ celdas: serie(16, i => d[i] ? '●' : '×'), clases: serie(16, i => !d[i] ? '' : d[i] === 'graves' ? 'grave' : 'acento') }];
  const raiz = (a, tt, d) => G.pulsar(G.puntosDe(a[4])[0].midi, { t: tt, vol: 0.4, dur: d });
  const tocaD = (d, a) => (i, tt, v, paso) => { if (!i) raiz(a, tt, paso * 3); golpe(a, d[i], tt, i % 2 === 1); };
  A.leccion({
    id: 'medio-acorde', titulo: 'Tocar medio acorde',
    resumen: 'Pisa el acorde entero y haz sonar solo un trozo cada vez. Lo demás son golpes apagados: la mano no para nunca.',
    para: {
      escena: 'Tocas en un grupo, rasgueas con ganas y te dicen que no se oye a los demás.',
      como: 'Es hablar en una cena con mucha gente. No sueltas un discurso: dices media frase, callas y vuelves a entrar. Y todo el mundo te oye.',
      podras: ['Acompañar dejando sitio a la voz y al bajo.', 'Hacer bailar con dos acordes.', 'Mantener la mano en marcha aunque casi nada suene.'],
      oir: { texto: 'Los mismos golpes: primero el acorde entero sin parar y después medio acorde.', fn: () => T.tocar({ n: 16, vueltas: 4, paso: 0.145, golpe: (i, tt, v, d) => tocaD(v < 2 ? SIEMPRE : MEDIO, FUNK.la)(i, tt, v, d) }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Dieciséis golpes por compás, abajo y arriba. En amarillo suenan las cuerdas agudas o el acorde entero; en azul, las graves; la cruz es un golpe apagado, con la mano izquierda floja sobre las cuerdas.'));
        const m = G.mastil(cj, { trastes: 7 }), ver = () => m.postura(FUNK.la[4], { clase: x => x.c <= 2 ? 'casa' : x.c <= 4 ? 'reposo' : 'tenue' });
        ver(); A.alCambiarNotacion(ver);
        A.ritmo(cj, { paso: 0.145, patrones: [
          ['Todo suena', SIEMPRE, 'No queda ni un hueco: ahí no cabe nadie más.'], ['Cinco golpes', ENTERO, 'Suenan cinco golpes y los otros once van apagados. Ya hay ritmo.'],
          ['Medio acorde', MEDIO, 'Los mismos cinco golpes, y en cada uno solo dos cuerdas. Graves y agudas se contestan.']
        ].map(([nombreP, d, tx]) => ({ nombre: nombreP, n: 16, linea: 8, filas: enTira(d), golpe: tocaD(d, FUNK.la), texto: () => p(tx) })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Monta el tuyo, también mientras suena. Cada pulsación en una casilla cambia el golpe: apagado, agudas, graves y otra vez apagado.'));
        const texto = div(cj, 'explica'), d = { 0: 'graves', 6: 'agudas' };
        let r = null;
        const x = { nombre: 'Tocar', n: 16, linea: 8, golpe: (i, tt, v, q) => tocaD(d, FUNK.la)(i, tt, v, q), alPulsar(i) {
          if (!d[i]) d[i] = 'agudas'; else if (d[i] === 'agudas') d[i] = 'graves'; else delete d[i];
          poner(); const c = r.tira.el.querySelectorAll('.tira-r-c')[i]; if (c) c.focus();
        } };
        function poner() {
          x.filas = enTira(d);
          if (r) r.tira.poner(x);
          const n = Object.keys(d).length;
          texto.innerHTML = p(!n ? 'Todo apagado también es un ritmo, pero le falta el acorde.' : n > 8 ? 'Suenan {n1} de 16. Prueba a quitar: lo que callas es lo que hace bailar.' : 'Suenan {n1} de 16. Queda sitio para los demás.', { n1: `<b>${n}</b>` });
        }
        poner();
        r = A.ritmo(cj, { paso: 0.145, patrones: [x] });
        cj.appendChild(texto);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('De oído: unas veces dices qué trozo ha sonado y otras cuentas los golpes que no iban apagados.'));
        A.reto(cj, {
          id: 'medio-acorde', rondas: 6, sinMicro: true,
          pregunta(i) {
            const a = [FUNK.la, FUNK.re, FUNK.rem, FUNK.sol][A.azar(4)];
            if (i % 2) {
              const n = 2 + A.azar(3), l = A.mezclar(serie(8, k => k)).slice(0, n);
              return {
                tipo: 'opcion', respuesta: n, opciones: [2, 3, 4].map(v => ({ v, html: String(v) })),
                texto: p('Ocho golpes. ¿En cuántos ha sonado el acorde?'), respuestaHtml: String(n),
                sonar: () => T.tocar({ n: 8, vueltas: 1, paso: 0.22, golpe: (k, tt) => golpe(a, l.includes(k) ? 'agudas' : null, tt, k % 2 === 1) })
              };
            }
            const k = ['graves', 'agudas', 'entero'][A.azar(3)], TX = { graves: 'Las graves', agudas: 'Las agudas', entero: 'El acorde entero' };
            return {
              tipo: 'opcion', respuesta: k, opciones: ['graves', 'agudas', 'entero'].map(v => ({ v, texto: TX[v] })),
              texto: p('¿Qué trozo ha sonado?'), respuestaHtml: t(TX[k]), explicar: AC(a[0], a[1]) + '.',
              sonar: () => T.tocar({ n: 8, vueltas: 1, paso: 0.18, golpe: (j, tt) => golpe(a, j === 0 || j === 3 || j === 6 ? k : null, tt, j % 2 === 1) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Entre los dos primeros acordes solo se mueve un dedo de las cuatro cuerdas que tocas. El bajo lo pone la app. Empieza con la mano derecha sola, todo apagado, y ve encendiendo golpes.'));
        const m = G.mastil(cj, { trastes: 12 }), ver = a => m.postura(a[4], { bemol: false, clase: x => x.c <= 2 ? 'casa' : x.c <= 4 ? 'reposo' : 'tenue' });
        const { la, re, rem, sol } = FUNK;
        A.ruedas(cj, { tempo: 96, ruedas: [[la, re], [la, re, rem, sol]].map(l => ({ nombre: () => nombres(l), acordes: l })),
          ritmo: { n: 16, paso: 0.25, linea: 8, filas: () => enTira(MEDIO), golpe: (i, tt, a, sig, pr, d) => tocaD(MEDIO, a)(i, tt, 0, d) }, alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });
})();
