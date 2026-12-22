/*
 * lecciones-11.js — Aprende: teoría de las canciones (Lito, 22-dic). Casa, salón y puerta; un muelle para cada
 * acorde (dominantes secundarias); acordes prestados del tono menor y el termómetro de los modos.
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila, P, bemolTon, elige } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = a => G.nombreAcorde(a[0], a[1], a[3]);
  const nombres = l => l.map(nombre).join(' · ');
  const bemolDe = a => a[3] != null ? a[3] : G.bemolAcorde(a[0], a[1]);
  const mira = (m, clase) => a => m.postura(a[4] || G.postura(a[0], a[1]), { bemol: bemolDe(a), clase: clase && (x => clase(mod(x.midi), a)) });
  const esCasa = (pc, a) => pc === mod(a[0]) ? 'casa' : '';
  // fichas de una rueda corta, con luces: poner(acordes, etiquetas) y tocar()
  function camino(caja, o) {
    o = o || {};
    const el = div(caja, 'fichas'), paso = o.paso || 1.15;
    el.setAttribute('translate', 'no');
    let l = [], et = [];
    const luz = i => { el.querySelectorAll('.ficha').forEach((b, k) => b.classList.toggle('ahora', k === i)); if (l[i] && o.ver) o.ver(l[i], i); };
    const pintar = () => { el.innerHTML = l.map((a, i) => `<span class="ficha">${et[i] ? `<small>${t(et[i])}</small>` : ''}${nombre(a)}</span>`).join(''); };
    A.alCambiarNotacion(pintar);
    return {
      poner(x, e) { l = x; et = e || []; pintar(); if (o.ver) o.ver(l[0], 0); },
      tocar() { A.escena({ acordes: l.map((a, i) => [i * paso, a, paso + (i === l.length - 1 ? 1.4 : 0), 0.3]), marcas: l.map((a, i) => [i * paso, () => luz(i)]), alFin: () => luz(-1) }); }
    };
  }
  const TONOS = [0, 7, 2, 9, 4, 5];

  // =====================================================================
  // La casa, el salón y la puerta
  // =====================================================================
  const CUARTOS = [
    ['Casa', 'Aquí se descansa.', [[0, ''], [9, 'm'], [4, 'm']]],
    ['Salón', 'Has salido de tu cuarto, pero sin prisa.', [[5, ''], [2, 'm']]],
    ['Puerta', 'Con la mano en el pomo: hay que volver a casa.', [[7, '7'], [11, 'dim']]]];
  const enTono = (ton, [iv, q]) => [mod(ton + iv), q, null, bemolTon(ton)];
  A.leccion({
    id: 'casa-salon', titulo: 'La casa, el salón y la puerta',
    resumen: 'Siete acordes, pero solo tres habitaciones. Cambia un acorde por otro de su misma habitación y la canción sigue en pie.',
    para: {
      escena: 'Quieres cambiar un acorde de una canción para que suene a tuya, pruebas al azar y casi todo la rompe.',
      como: 'Una canción es alguien que se mueve por su piso: está en casa, pasa al salón, llega a la puerta y vuelve.',
      podras: ['Saber qué acordes se pueden cambiar entre sí.', 'Inventar ruedas que siempre vuelven a casa.', 'Entender qué hace cada acorde, no solo cómo se llama.'],
      oir: { texto: 'Casa, salón, puerta y casa: {n1}.', fn: () => A.escena({ acordes: [[0, ''], [5, ''], [7, '7'], [0, '']].map((a, i) => [i * 1.2, a, i === 3 ? 2.6 : 1.2, 0.3]) }) },
      vals: () => ({ n1: [[0, ''], [5, ''], [7, '7'], [0, '']].map(a => AC(a[0], a[1])).join(' ') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Escucha cada paseo y fíjate en cómo te quedas al final: ¿descansado, de paso o esperando?'));
        const f = fila(cj), texto = div(cj, 'explica'), c = camino(cj);
        [['Hasta el salón', [0, 1], 'Estás fuera de casa y se está bien. Podrías quedarte un rato.'],
          ['Hasta la puerta', [0, 1, 2], 'Se ha parado en el peor momento. El oído pide que alguien termine la frase.'],
          ['Y vuelta a casa', [0, 1, 2, 0], 'Ahora sí. Ese alivio es lo que sostiene casi todas las canciones.']
        ].forEach(([n, l, x]) => {
          const poner = () => c.poner(l.map(k => enTono(0, CUARTOS[k][2][0])), l.map(k => CUARTOS[k][0]));
          f.appendChild(boton(`▶ <span>${n}</span>`, () => { poner(); c.tocar(); texto.innerHTML = p(x); }));
          if (l.length === 4) poner();
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Los siete acordes repartidos en sus habitaciones. Pulsa los de una misma habitación seguidos: se parecen, porque cada uno comparte al menos dos notas con el primero.'));
        let ton = 0;
        elige(cj, TONOS.map(x => [() => G.nombreNota(x), x]), v => { ton = v; pintar(); });
        const casa = div(cj, 'cuartos'), texto = div(cj, 'explica'), m = G.mastil(cj, { trastes: 13 });
        function pintar() {
          const bm = bemolTon(ton);
          casa.innerHTML = CUARTOS.map(([n]) => `<div><h4 translate="no">${t(n)}</h4></div>`).join('');
          CUARTOS.forEach(([, x, l], k) => l.forEach(g => {
            const a = enTono(ton, g);
            casa.children[k].appendChild(boton(`<span translate="no">${nombre(a)}</span>`, () => { A.escena({ acordes: [[0, a, 2, 0.32]] }); mira(m, esCasa)(a); texto.innerHTML = p(x); }));
          }));
          texto.innerHTML = p('El truco para saberlo: mira si el acorde lleva {n1} y {n2}. Sin {n1}, es casa. Con {n1} pero sin {n2}, salón. Con las dos, puerta.', { n1: N(ton + 5, bm), n2: N(ton + 11, bm) });
          mira(m, esCasa)(enTono(ton, [0, '']));
        }
        pintar(); A.alCambiarNotacion(pintar);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces suena un paseo que sale de casa y dices dónde se ha parado. Otras te doy un acorde y dices en qué habitación vive.'));
        const OPC = CUARTOS.map(([n], k) => ({ v: k, texto: n }));
        let antes = '';
        A.reto(cj, {
          id: 'casa-salon', rondas: 6, sinMicro: true,
          pregunta(i) {
            let ton, k, j; do { ton = TONOS[A.azar(6)]; k = A.azar(3); j = A.azar(CUARTOS[k][2].length); } while ((ton + ':' + k) === antes); antes = ton + ':' + k;
            if (i % 2) {
              const a = enTono(ton, CUARTOS[k][2][j]);
              return { tipo: 'opcion', respuesta: k, opciones: OPC, texto: p('En el tono de {n1} mayor, ¿dónde vive {n2}?', { n1: N(ton, bemolTon(ton)), n2: AC(a[0], a[1], a[3]) }), respuestaHtml: t(CUARTOS[k][0]) };
            }
            const l = [[0, ''], [5, ''], [0, ''], CUARTOS[k][2][0]].map(g => enTono(ton, g));
            return {
              tipo: 'opcion', respuesta: k, opciones: OPC, texto: p('¿Dónde se ha parado el paseo?'), respuestaHtml: t(CUARTOS[k][0]), explicar: nombres(l) + '.',
              sonar: () => A.escena({ acordes: l.map((a, n) => [n * 1.05, a, n === 3 ? 2.6 : 1.05, 0.3]) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Esta rueda es casa, casa, salón y puerta. Pide otros muebles: cada acorde se cambia por uno de su misma habitación y la rueda sigue funcionando.'));
        const f = fila(cj), m = G.mastil(cj, { trastes: 12 }), zona = div(cj), HUECOS = [0, 0, 1, 2];
        let rd = null, idx = [0, 1, 0, 0];
        const ver = mira(m, esCasa);
        function montar() {
          if (rd) rd.parar();
          zona.innerHTML = '';
          rd = A.ruedas(zona, { tempo: 88, ruedas: [0, 7, 2].map(ton => ({
            nombre: () => t('Casa: {n1}', { n1: G.nombreNota(ton) }),
            acordes: HUECOS.map((c, i) => { const a = enTono(ton, CUARTOS[c][2][idx[i]]); return [a[0], a[1], t(CUARTOS[c][0]), a[3]]; })
          })), alElegir: r => ver(r.acordes[0]), alAcorde: ver });
        }
        f.appendChild(boton('🎲 <span>Otros muebles</span>', () => { const antes = idx.join(); do { idx = HUECOS.map(c => A.azar(CUARTOS[c][2].length)); } while (idx.join() === antes || idx[0] === idx[1]); montar(); }));
        montar();
      } }
    ]
  });

  // =====================================================================
  // Un muelle para cada acorde
  // =====================================================================
  const DESTINOS = [[9, 'm'], [2, 'm'], [7, ''], [5, ''], [4, 'm']];
  const muelle = d => [mod(d[0] + 7), '7', null, d[0] === 5];                 // el muelle que cae en d
  // las notas del muelle que no están en Do mayor (en Si7 hay dos)
  const deFuera = mu => [4, 7, 10].map(x => mod(mu[0] + x)).filter(pc => A.MAYOR.indexOf(pc) < 0);
  const claseM = (pc, a) => A.MAYOR.indexOf(pc) < 0 ? 'nueva' : pc === mod(a[0]) ? 'casa' : 'tenue';
  A.leccion({
    id: 'otro-muelle', titulo: 'Un muelle para cada acorde',
    resumen: 'El muelle no es solo para volver a casa. Ponlo justo antes de cualquier acorde y la llegada brilla.',
    para: {
      escena: 'En una canción de las fáciles aparece de pronto un acorde que no es del tono. Suena de maravilla y no sabes de dónde sale.',
      como: 'Es presentar a alguien antes de que entre. Quien entra es el mismo de siempre, pero ahora todos miran a la puerta.',
      podras: ['Entender de dónde salen esos acordes de fuera.', 'Dar empuje a una rueda corriente sin cambiarla.', 'Encontrar el muelle de cualquier acorde en un segundo.'],
      oir: { texto: 'De {n1} a {n2}: primero directo, después con su muelle, {n3}.', fn: () => A.escena({ acordes: [[0, ''], [9, 'm'], null, [0, ''], [4, '7'], [9, 'm']].map((a, i) => a && [i * 1.1, a, i === 1 || i === 5 ? 2 : 1.1, 0.3]).filter(Boolean) }) },
      vals: () => ({ n1: AC(0, ''), n2: AC(9, 'm'), n3: AC(4, '7') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Ve de {n1} a {n2} de las dos maneras. En {n3} hay una nota que no es del tono: la rosa, {n4}. Está a un traste de {n5} y tira de ella.', { n1: AC(0, ''), n2: AC(9, 'm'), n3: AC(4, '7'), n4: N(8, false), n5: N(9) }));
        const f = fila(cj), m = G.mastil(cj, { trastes: 4 }), c = camino(cj, { ver: mira(m, claseM), paso: 1.3 }), texto = div(cj, 'explica');
        const DIRECTO = [[0, ''], [9, 'm']], CON = [[0, ''], [4, '7'], [9, 'm']];
        f.appendChild(boton('▶ <span>Directo</span>', () => { c.poner(DIRECTO); c.tocar(); texto.innerHTML = p('Llega, sin más. Son vecinos y casi ni te enteras.'); }));
        f.appendChild(boton('▶ <span>Con su muelle</span>', () => { c.poner(CON); c.tocar(); texto.innerHTML = p('Ahora {n1} parece importante, como si fuera la casa durante un momento.', { n1: AC(9, 'm') }); }));
        c.poner(CON);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige adónde quieres llegar. Para encontrar el muelle, busca la nota del destino en la 4ª o la 5ª cuerda: está en el mismo traste de la cuerda siguiente, la más grave.'));
        let d = DESTINOS[0];
        elige(cj, DESTINOS.map(x => [() => nombre(x), x]), v => { d = v; ver(); c.tocar(); });
        const m = G.mastil(cj, { trastes: 5 }), c = camino(cj, { ver: mira(m, claseM), paso: 1.2 }), texto = div(cj, 'explica');
        function ver() {
          const mu = muelle(d);
          c.poner([[0, ''], mu, d]);
          texto.innerHTML = p('El muelle de {n1} es {n2}. De fuera del tono trae: {n3}.', { n1: AC(d[0], d[1]), n2: AC(mu[0], '7'), n3: deFuera(mu).map(x => N(x, d[0] === 5)).join(', ') }) + p('Cuéntalo desde {n1}: siete trastes por encima, o cinco por debajo.', { n1: N(d[0]) });
        }
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces buscas la nota del muelle: siete trastes por encima del destino. Otras dices de oído si el acorde ha llegado directo o con muelle.'));
        let antes = -1;
        A.reto(cj, {
          id: 'otro-muelle', rondas: 6,
          pregunta(i) {
            let k; do { k = A.azar(i % 2 ? 5 : 9); } while (k === antes); antes = k;
            if (i % 2 === 0) {
              const d = [[9, 'm'], [2, 'm'], [7, ''], [5, ''], [4, 'm'], [0, ''], [11, 'm'], [2, ''], [9, '']][k], r = mod(d[0] + 7);
              return { tipo: 'nota', respuesta: r, texto: p('Vas a {n1}. ¿Qué acorde es su muelle?', { n1: AC(d[0], d[1]) }), respuestaHtml: AC(r, '7'), sonar: () => A.escena({ acordes: [[0, d, 1.8, 0.28]] }) };
            }
            const d = DESTINOS[k], con = A.azar(2) === 1, l = con ? [[0, ''], [0, ''], muelle(d), d] : [[0, ''], [0, ''], d, d];
            return {
              tipo: 'opcion', respuesta: con, porNota: () => null, opciones: [{ v: false, texto: 'Directo' }, { v: true, texto: 'Con muelle' }],
              texto: p('¿Cómo ha llegado al último acorde?'), respuestaHtml: t(con ? 'Con muelle' : 'Directo'), explicar: nombres(l) + '.',
              sonar: () => A.escena({ acordes: l.map((a, n) => [n * 0.95, a, n === 3 ? 2.2 : 0.95, 0.3]) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La misma canción, cada vez con más muelles. En la última, cada muelle cae en otro muelle: suena a teatro antiguo.'));
        const m = G.mastil(cj, { trastes: 4 }), ver = mira(m, claseM);
        A.ruedas(cj, { tempo: 96, ruedas: [
          { nombre: t('Sin muelles'), acordes: [[0, ''], [9, 'm'], [2, 'm'], [7, '7']] },
          { nombre: t('Con muelles'), acordes: [[0, ''], [4, '7'], [9, 'm'], [9, '7'], [2, 'm'], [7, '7']] },
          { nombre: t('Un muelle tras otro'), acordes: [[0, ''], [4, '7'], [9, '7'], [2, '7'], [7, '7'], [0, '']] }
        ], alElegir: r => ver(r.acordes[0]), alAcorde: ver });
      } }
    ]
  });

  // =====================================================================
  // Acordes prestados
  // =====================================================================
  const PREST = [
    [5, 'm', 'El más usado. Una sola nota baja un traste y la canción se pone nostálgica.'],
    [8, '', 'Cae como un telón: grande, oscuro y muy de cine.'],
    [10, '', 'Rockero y abierto. Llega a casa sin necesidad de muelle.'],
    [3, '', 'Un giro que no esperas: sale el sol, pero en otro sitio.']];
  const prestado = (ton, k) => [mod(ton + PREST[k][0]), PREST[k][1], null, bemolTon(ton) || [0, 7, 2].indexOf(mod(ton)) >= 0];
  const ajena = ton => (pc, a) => A.MAYOR.indexOf(mod(pc - ton)) < 0 ? 'nueva' : pc === mod(a[0]) ? 'casa' : 'tenue';
  A.leccion({
    id: 'prestados', titulo: 'Un acorde prestado del vecino',
    resumen: 'El tono mayor y el menor con la misma casa viven puerta con puerta. Pídele un acorde al vecino y la canción se nubla un momento.',
    para: {
      escena: 'Tu canción es alegre y te gusta, pero hay una frase de la letra que duele y la música no se entera.',
      como: 'Es una nube que pasa. No se hace de noche: baja la luz un momento y vuelve el sol.',
      podras: ['Poner un momento triste en una canción alegre sin salir de ella.', 'Reconocer este truco cuando lo oigas, que es muchas veces.', 'Tener cuatro acordes más para componer en cualquier tono.'],
      oir: { texto: '{n1}, {n2}, {n3} y otra vez {n1}. El tercero es prestado.', fn: () => A.escena({ acordes: [[0, ''], [5, ''], [5, 'm'], [0, '']].map((a, i) => [i * 1.4, a, i === 3 ? 2.6 : 1.4, 0.3]) }) },
      vals: () => ({ n1: AC(0, ''), n2: AC(5, ''), n3: AC(5, 'm') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Toca {n1} y luego baja un solo traste la nota de la 3ª cuerda: ya es {n2}, que es del vecino. Sigue esa nota rosa hasta casa.', { n1: AC(5, ''), n2: AC(5, 'm') }));
        const L = [[5, '', 'x x 3 2 1 1', 9], [5, 'm', 'x x 3 1 1 1', 8], [0, '', 'x 3 2 0 1 0', 7]];
        A.viaje(cj, { trastes: 5, arp: 0.08, paso: 1.7, paradas: L.map(([r, q, s, v], i) => ({
          p: P(s), bemol: true, n: () => G.nombreAcorde(r, q), clase: x => x.c === 3 ? 'nueva' : mod(x.midi) === r ? 'casa' : 'tenue',
          texto: () => i === 0 ? p('En la 3ª cuerda está {n1}, una nota de tu tono.', { n1: N(v) }) : i === 1 ? p('Ha bajado a {n1}. Esa nota no es de tu tono: la pone el vecino.', { n1: N(v, true) }) : p('Y sigue bajando, a {n1}. La nube ha pasado.', { n1: N(v) })
        })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El vecino tiene cuatro acordes que presta a menudo. Elige tu casa y pruébalos: suenan entre dos acordes de casa. Las notas rosas son las que no son tuyas.'));
        let ton = 0, k = 0;
        elige(cj, TONOS.map(x => [() => G.nombreNota(x), x]), v => { ton = v; rotular(); ver(); });
        const f = fila(cj), m = G.mastil(cj, { trastes: 14 }), c = camino(cj, { ver: a => mira(m, ajena(ton))(a), paso: 1.4 }), texto = div(cj, 'explica');
        const bs = PREST.map((x, i) => boton('▶ <span translate="no"></span>', () => { k = i; ver(); c.tocar(); }));
        bs.forEach(b => f.appendChild(b));
        const rotular = () => bs.forEach((b, i) => { b.querySelector('span').textContent = nombre(prestado(ton, i)); });
        function ver() {
          const a = prestado(ton, k), casa = [ton, '', null, bemolTon(ton)];
          bs.forEach((b, i) => b.classList.toggle('activo', i === k));
          c.poner([casa, a, casa]); mira(m, ajena(ton))(a);
          texto.innerHTML = p(PREST[k][2]);
        }
        rotular(); ver(); A.alCambiarNotacion(() => { rotular(); ver(); });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces ves cuatro acordes y buscas el prestado. Otras escuchas una rueda y dices si ha pasado una nube.'));
        const PROPIOS = [[0, ''], [5, ''], [7, ''], [9, 'm'], [2, 'm']];
        let antes = '';
        A.reto(cj, {
          id: 'prestados', rondas: 6, sinMicro: true,
          pregunta(i) {
            let ton, k; do { ton = [0, 7, 2][A.azar(3)]; k = A.azar(4); } while (ton + ':' + k === antes); antes = ton + ':' + k;
            const de = l => l.map(g => [mod(ton + g[0]), g[1], null, bemolTon(ton)]), pr = prestado(ton, k);
            if (i % 2 === 0) {
              const l = A.mezclar(de(A.mezclar(PROPIOS.slice(1)).slice(0, 3)).concat([pr]));
              return {
                tipo: 'opcion', respuesta: pr.join(), opciones: l.map(a => ({ v: a.join(), html: nombre(a) })),
                texto: p('Estás en {n1} mayor. ¿Cuál es el prestado?', { n1: N(ton) }), respuestaHtml: AC(pr[0], pr[1], pr[3]),
                sonar: () => A.escena({ acordes: l.map((a, n) => [n * 1.05, a, 1.1, 0.28]) })
              };
            }
            const nube = A.azar(2) === 1, casa = de([[0, '']])[0], l = [casa, ...de([[[5, ''], [9, 'm']][A.azar(2)]]), nube ? pr : de([[[7, ''], [2, 'm']][A.azar(2)]])[0], casa];
            return {
              tipo: 'opcion', respuesta: nube, opciones: [{ v: true, texto: 'Ha pasado una nube' }, { v: false, texto: 'Todo despejado' }],
              texto: p('¿Había un acorde prestado?'), respuestaHtml: t(nube ? 'Ha pasado una nube' : 'Todo despejado'), explicar: nombres(l) + '.',
              sonar: () => A.escena({ acordes: l.map((a, n) => [n * 1.15, a, n === 3 ? 2.4 : 1.15, 0.3]) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Monta tu rueda: los cuatro primeros son tuyos y los cuatro últimos, del vecino. Con un prestado por vuelta suele bastar.'));
        const ops = [[0, ''], [5, ''], [7, ''], [9, 'm']].map(a => [...a, null, false]).concat([0, 1, 2, 3].map(k => prestado(0, k)));
        A.tuRueda(cj, { trastes: 9, tempo: 80, inicial: [0, 3, 1, 4], opciones: ops.map(a => ({ html: () => nombre(a), acorde: a })) });
      } }
    ]
  });

  // =====================================================================
  // El termómetro de los modos
  // =====================================================================
  // de más luz a más sombra; cada uno baja un traste una nota del anterior. [nombre, cómo suena, segundo acorde]
  const MODOS = [
    ['Lidio', 'Luz de cuento, casi flotando.', [2, '']], ['Jónico', 'La escala mayor de siempre: claro y seguro.', [5, '']],
    ['Mixolidio', 'Mayor, pero relajado. Mucho rock y mucho folk.', [10, '']], ['Dórico', 'Menor con esperanza. Mucho funk y mucho jazz.', [5, '']],
    ['Eólico', 'La escala menor de siempre: triste y serena.', [8, '']], ['Frigio', 'Oscuro, con la puerta a un traste. Primo hermano del flamenco.', [1, '']],
    ['Locrio', 'Ni la casa está firme. Casi nadie vive aquí.', [1, '']]];
  const LIDIO = [0, 2, 4, 6, 7, 9, 11], BAJAN = [3, 6, 2, 5, 1, 4];           // qué nota de la escala baja al pasar al siguiente
  const escala = k => { const e = LIDIO.slice(); for (let i = 0; i < k; i++) e[BAJAN[i]]--; return e; };
  const bemolModo = (r, k) => bemolTon(r - [5, 0, 7, 2, 9, 4, 11][k]);        // como en el tono mayor que tiene esas notas
  const casaM = r => 40 + mod(r - 4);                // la casa, en la 6ª cuerda
  // una octava subiendo, sobre el bajo de la casa
  function suenaModo(r, k, m, t0) {
    const b = casaM(r), e = escala(k).concat(12), q = k === 6 ? 6 : 7, s = t0 || 0;
    return {
      notas: [[s, b, 3.4, 0.34], [s + 0.02, b + q, 3.4, 0.2]].concat(e.map((g, i) => [s + 0.35 + i * 0.27, b + 12 + g, i === 7 ? 1.4 : 0.42, 0.42])),
      marcas: m ? e.map((g, i) => [s + 0.35 + i * 0.27, () => { const x = sitioM(b + 12 + g, r); m.destello(x.c, x.t); }]) : []
    };
  }
  // la octava de la escala dibujada en una zona cómoda (tres cuerdas)
  const sitioM = (midi, r) => { const base = casaM(r) - 40 + 2; for (const c of [4, 3, 2]) { const tr = midi - G.AIRE[c]; if (tr >= Math.max(0, base - 1) && tr <= base + 3) return { c, t: tr }; } const tr = midi - G.AIRE[2]; return { c: 2, t: tr }; };
  function pintaModo(m, r, k) {
    const e = escala(k), b = casaM(r) + 12, bm = bemolModo(r, k);
    const l = e.concat(12).map((g, i) => ({ ...sitioM(b + g, r), texto: G.nombreNota(b + g, bm), clase: i % 7 === 0 ? 'casa' : k && i === BAJAN[k - 1] ? 'nueva' : '' }));
    if (k) { const i = BAJAN[k - 1]; l.unshift({ ...sitioM(b + e[i] + 1, r), texto: '', clase: 'vieja' }); }
    m.marcar(l);
  }
  function termometro(caja, alElegir) {
    const el = div(caja, 'termo');
    const bs = MODOS.map((x, k) => { const b = boton(`<i aria-hidden="true"></i><span>${x[0]}</span>`, () => { poner(k); alElegir(k); }); b.style.setProperty('--k', k); el.appendChild(b); return b; });
    const poner = k => bs.forEach((b, i) => { b.classList.toggle('activo', i === k); b.setAttribute('aria-pressed', i === k); });
    return { poner };
  }
  A.leccion({
    id: 'termometro', titulo: 'El termómetro de los modos',
    resumen: 'Siete colores ordenados de más luz a más sombra. Entre uno y el siguiente solo baja una nota, y solo un traste.',
    para: {
      escena: 'Has oído hablar del dórico o del mixolidio, has buscado qué son y te has encontrado siete escalas para memorizar.',
      como: 'Es un regulador de luz. No son siete lámparas: es la misma, y tú vas bajando la rueda.',
      podras: ['Elegir el color de una melodía en vez de la escala de siempre.', 'Pasar de un modo a otro cambiando una sola nota.', 'Entender por qué dos canciones menores no suenan igual de tristes.'],
      oir: { texto: 'De la más luminosa a la más sombría, pasando por la del medio.', fn: () => { const l = [0, 3, 6].map((k, i) => suenaModo(4, k, null, i * 3.6)); A.escena({ notas: l.flatMap(x => x.notas) }); } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La casa es {n1} y no se mueve. Empiezas arriba del todo, con la máxima luz. Cada vez que pulses, baja una sola nota: la rosa. El hueco de puntos es donde estaba.', { n1: N(4) }));
        const f = fila(cj), m = G.mastil(cj, { trastes: 7 }), texto = div(cj, 'explica');
        let k = 0;
        const ver = () => {
          pintaModo(m, 4, k);
          texto.innerHTML = p(k ? '{n1}: baja la nota {n2}. {n3}' : '{n1}. {n3}', { n1: `<b>${t(MODOS[k][0])}</b>`, n2: BAJAN[k - 1] + 1, n3: t(MODOS[k][1]) });
          bb.disabled = k === 6; bs.disabled = k === 0;
        };
        const ir = d => { k += d; ver(); A.escena(suenaModo(4, k, m)); };
        const bb = boton('▼ <span>Menos luz</span>', () => ir(1)), bs = boton('▲ <span>Más luz</span>', () => ir(-1));
        [bb, bs, boton('▶ <span>Oír</span>', () => ir(0))].forEach(b => f.appendChild(b));
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('El termómetro entero. Salta de un color a otro, prueba con dos vecinos y con dos lejanos. Cambia la casa: el orden no cambia nunca.'));
        let r = 4, k = 1;
        elige(cj, [4, 9, 7, 2].map(x => [() => G.nombreNota(x), x]), v => { r = v; ver(); A.escena(suenaModo(r, k, m)); });
        const zona = div(cj), tm = termometro(zona, v => { k = v; ver(); A.escena(suenaModo(r, k, m)); });
        const texto = div(cj, 'explica'), m = G.mastil(cj, { trastes: 16 });
        const ver = () => { tm.poner(k); pintaModo(m, r, k); texto.innerHTML = p(MODOS[k][1]) + p('Sus notas: {n1}', { n1: escala(k).map(g => N(r + g, bemolModo(r, k))).join(' ') }); };
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces bajas la luz un punto y dices qué nota queda. Otras suenan dos colores con la misma casa: ¿el segundo tiene más luz o más sombra?'));
        let antes = -1;
        A.reto(cj, {
          id: 'termometro', rondas: 6,
          pregunta(i) {
            const r = [4, 9, 7, 2][A.azar(4)];
            let k; do { k = A.azar(5); } while (k === antes); antes = k;
            if (i % 2 === 0) {
              const g = BAJAN[k], bm = bemolModo(r, k + 1), de = escala(k)[g];
              return {
                tipo: 'nota', bemol: bm, respuesta: mod(r + de - 1),
                texto: p('Casa: {n1}. De {n2} a {n3} baja la nota {n4}, que era {n5}. ¿En qué se queda?', { n1: N(r), n2: `<b>${t(MODOS[k][0])}</b>`, n3: `<b>${t(MODOS[k + 1][0])}</b>`, n4: g + 1, n5: N(r + de, bemolModo(r, k)) }),
                respuestaHtml: N(r + de - 1, bm)
              };
            }
            let a, b; do { a = A.azar(6); b = A.azar(6); } while (Math.abs(a - b) < 2);
            return {
              tipo: 'opcion', respuesta: b < a, porNota: () => null, opciones: [{ v: true, texto: 'Más luz' }, { v: false, texto: 'Más sombra' }],
              texto: p('¿Cómo es el segundo?'), respuestaHtml: t(b < a ? 'Más luz' : 'Más sombra'), explicar: `${t(MODOS[a][0])} → ${t(MODOS[b][0])}.`,
              sonar: () => A.escena({ notas: suenaModo(r, a).notas.concat(suenaModo(r, b, null, 3.4).notas) })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Dos acordes en bucle bastan para vivir dentro de un color. Improvisa con las notas del mástil y párate en la rosa: es la que le da el nombre.'));
        const COLOR = [3, null, 6, 5, 5, 1], r = 9;                             // la nota que distingue cada modo
        const m = G.mastil(cj, { trastes: 8 }), texto = div(cj, 'explica');
        const ver = k => {
          const e = escala(k), bm = bemolModo(r, k);
          m.marcar(A.posiciones(e.map(g => mod(r + g)), 4, 8, { bemol: bm, clase: pc => pc === r ? 'casa' : COLOR[k] != null && pc === mod(r + e[COLOR[k]]) ? 'nueva' : '' }));
          texto.innerHTML = p(MODOS[k][1]);
        };
        A.ruedas(cj, { tempo: 88, ruedas: [0, 2, 3, 4, 5].map(k => {
          const bm = bemolModo(r, k), casa = [r, k < 3 ? '' : 'm', null, bm], otro = [mod(r + MODOS[k][2][0]), MODOS[k][2][1], null, bm];
          return { k, nombre: t(MODOS[k][0]), acordes: [casa, casa, otro, otro] };
        }), alElegir: x => ver(x.k) });
      } }
    ]
  });
})();
