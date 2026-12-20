/*
 * lecciones-1.js — Aprende: lecciones 1 a 4 (círculo de quintas, cómo se forma un acorde,
 * relativo menor, los armónicos construyen el acorde).
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const MAYOR = [0, 2, 4, 5, 7, 9, 11];
  const bemolTon = pc => [5, 10, 3, 8, 1].indexOf(mod(pc)) >= 0;

  // posiciones de unas clases de nota en el mástil, entre dos trastes
  function posiciones(pcs, desde, hasta, op) {
    op = op || {};
    const out = [];
    for (let c = 1; c <= 6; c++) for (let tr = desde; tr <= hasta; tr++) {
      const m = G.midi(c, tr), pc = mod(m);
      if (pcs.indexOf(pc) >= 0) out.push({ c, t: tr, texto: G.nombreNota(pc, op.bemol), clase: op.clase ? op.clase(pc) : '' });
    }
    return out;
  }
  const div = (caja, clase, html) => { const d = M.el(`<div class="${clase || ''}">${html || ''}</div>`); caja.appendChild(d); return d; };
  const fila = caja => div(caja, 'fila-botones');
  const espera = ms => new Promise(r => setTimeout(r, ms));
  A.posiciones = posiciones; A.div = div; A.fila = fila; A.espera = espera; A.MAYOR = MAYOR; A.bemolTon = bemolTon;

  // =====================================================================
  // 1. El círculo de quintas
  // =====================================================================
  A.leccion({
    id: 'quintas', num: 1, titulo: 'El círculo de quintas',
    resumen: 'No es un dibujo para memorizar: ya lo tienes en las cuerdas y en una postura de dos dedos.',
    para: {
      escena: 'Estás acompañando y alguien dice que la canción va en {n1}. Sin el círculo pruebas acordes a ciegas; con él sabes al momento los seis acordes que casi seguro van a sonar.',
      como: 'Piénsalo como el mapa de un barrio: las tonalidades vecinas comparten casi todas las calles. Mudarte a la de al lado solo cambia una nota.',
      podras: ['Adivinar los acordes de una canción antes de oírlos todos.', 'Saber a qué tono saltar a mitad de canción sin que chirríe.', 'Encontrar la quinta de cualquier nota sin pensar: una cuerda más y dos trastes.'],
      oir: { texto: 'Cuatro acordes vecinos en el círculo ({n2}, {n3}, {n4}, {n5}) y, al final, uno que vive en la otra punta ({n6}). Notarás cuál sobra.', fn: () => A.acordes([[2, ''], [7, ''], [11, 'm'], [9, ''], [8, '']], 0.95) },
      vals: () => ({ n1: N(2), n2: AC(2, ''), n3: AC(7, ''), n4: AC(11, 'm'), n5: AC(9, ''), n6: AC(8, '') })
    },
    pasos: [
      { titulo: 'Descubre', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Las cuerdas de tu guitarra ya son un trozo del círculo. Toca al aire las cuatro más graves, de la 6ª a la 3ª: {n1}, {n2}, {n3} y {n4}.', { n1: N(4), n2: N(9), n3: N(2), n4: N(7) }));
        const doble = div(caja, 'doble');
        const izq = div(doble, ''), der = div(doble, 'estrecha');
        const m1 = G.mastil(izq, { trastes: 5 });
        const r1 = G.rueda(der);
        const aire = [6, 5, 4, 3].map(c => ({ c, t: 0, texto: G.nombreNota(G.AIRE[c]), relleno: true }));
        m1.marcar(aire);
        const f = fila(izq);
        f.appendChild(boton('▶ <span>Tocarlas una a una</span>', async () => {
          r1.limpiar();
          for (const c of [6, 5, 4, 3]) {
            G.pulsar(G.AIRE[c]); m1.destello(c, 0);
            r1.iluminar([[mod(G.AIRE[c]), false, 'luz']], { conservar: true });
            await espera(650);
          }
        }));
        caja.insertAdjacentHTML('beforeend', p('Cada cuerda está una cuarta más aguda que la anterior. Subir una cuarta es dar un paso a la izquierda en el círculo. Acabas de recorrer cuatro casillas seguidas sin pisar un solo traste.'));

        caja.insertAdjacentHTML('beforeend', `<h3>${t('Una quinta es una postura')}</h3>`);
        caja.insertAdjacentHTML('beforeend', p('Ahora al revés. Desde cualquier nota, la quinta está siempre en el mismo sitio: <b>una cuerda más aguda y dos trastes más arriba</b>. Es la postura del power chord. Repítela y sube una escalera:'));
        const m2 = G.mastil(caja, { trastes: 12 });
        const escalera = [[6, 1], [5, 3], [4, 5], [3, 7], [2, 10], [1, 12]];
        const pts = escalera.map(([c, tr]) => ({ c, t: tr, texto: G.nombreNota(G.midi(c, tr)) }));
        m2.marcar(pts); m2.linea(pts, 'escalera');
        const f2 = fila(caja);
        f2.appendChild(boton('▶ <span>Subir la escalera</span>', async () => {
          r1.limpiar();
          for (const [c, tr] of escalera) {
            G.pulsar(G.midi(c, tr)); m2.destello(c, tr);
            r1.iluminar([[mod(G.midi(c, tr)), false, 'luz']], { conservar: true });
            await espera(700);
          }
        }));
        caja.insertAdjacentHTML('beforeend', p('{n1}, {n2}, {n3}, {n4}, {n5}, {n6}: seis casillas seguidas del círculo, hacia la derecha, en una diagonal por el mástil.', { n1: N(5), n2: N(0), n3: N(7), n4: N(2), n5: N(9), n6: N(4) }));
        caja.insertAdjacentHTML('beforeend', p('Ojo con la 2ª cuerda: al pasar de la 3ª a la 2ª se suben <b>tres</b> trastes, no dos, porque esas dos cuerdas están afinadas a una tercera y no a una cuarta. Es la única excepción del mástil.', null, 'aviso-l'));
      } },
      { titulo: 'Mira y escucha', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Gira el círculo. La ventana marca una tonalidad: el acorde de casa en el centro, sus dos vecinos mayores a los lados y, por dentro, los tres menores. Son los seis acordes que más se usan en ese tono.'));
        const doble = div(caja, 'doble rueda-izq');
        const izq = div(doble, 'estrecha'), der = div(doble, '');
        let ton = 0;
        const r = G.rueda(izq, { alPulsar: (pc, menor) => { if (!menor) poner(pc, null); } });
        const giro = fila(izq);
        const texto = div(der, 'explica');
        const m = G.mastil(der, { trastes: 7 });
        const f = fila(der);
        giro.appendChild(boton('◀ <span>Un paso a la izquierda</span>', () => poner(mod(ton + 5), 'izq')));
        giro.appendChild(boton('<span>Un paso a la derecha</span> ▶', () => poner(mod(ton + 7), 'der')));
        f.appendChild(boton('▶ <span>Oír la escala</span>', () => {
          const base = 48 + mod(ton - 0);
          G.notas(MAYOR.concat(12).map(i => base + i), { paso: 0.28 });
        }));
        function poner(nueva, dir) {
          const antes = ton; ton = nueva;
          const bm = bemolTon(ton);
          const pcs = MAYOR.map(i => mod(ton + i));
          let cambia = null, quita = null;
          if (dir === 'der') { cambia = mod(antes + 6); quita = mod(antes + 5); }
          if (dir === 'izq') { cambia = mod(antes + 10); quita = mod(antes + 11); }
          const lista = posiciones(pcs, 0, 7, { bemol: bm, clase: pc => pc === ton ? 'casa' : pc === cambia ? 'nueva' : '' });
          if (quita != null) posiciones([quita], 0, 7, { bemol: bemolTon(antes), clase: () => 'vieja' }).forEach(x => lista.push(x));
          m.marcar(lista);
          r.ventana(ton); r.iluminar([[ton, false, 'luz']]);
          r.texto(G.nombreNota(ton, bm));
          let h = p('Tonalidad de {n1} mayor: {n2}.', { n1: N(ton, bm), n2: pcs.map(pc => N(pc, bm)).join(' ') });
          if (dir === 'der') h += p('Un paso a la derecha: {n1} sube un traste y pasa a {n2}. Las otras seis notas se quedan donde estaban.', { n1: N(quita, bemolTon(antes)), n2: N(cambia, bm) });
          if (dir === 'izq') h += p('Un paso a la izquierda: {n1} baja un traste y pasa a {n2}. Las otras seis notas se quedan donde estaban.', { n1: N(quita, bemolTon(antes)), n2: N(cambia, bm) });
          if (!dir) h += p('Pulsa los pasos y mira el mástil: en cada paso solo se mueve una nota, un traste. Por eso las tonalidades vecinas se llevan tan bien.');
          texto.innerHTML = h;
          if (dir) G.notas(MAYOR.concat(12).map(i => 48 + ton + i), { paso: 0.2, vol: 0.3 });
        }
        poner(0, null);
        A.alCambiarNotacion(() => poner(ton, null));
      } },
      { titulo: 'Reto', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Cinco preguntas. Responde tocando la nota en la guitarra (con el micrófono) o pulsándola. Truco: una quinta es una cuerda más y dos trastes; un paso a la izquierda es la cuerda de al lado al mismo traste.'));
        A.reto(caja, {
          id: 'quintas', rondas: 5,
          pregunta(i) {
            const pc = A.azar(12);
            const quinta = i % 2 === 0;
            const resp = mod(pc + (quinta ? 7 : 5));
            return {
              tipo: 'nota', respuesta: resp, bemol: bemolTon(pc),
              texto: quinta ? p('¿Cuál es la quinta de {n1}? (un paso a la derecha en el círculo)', { n1: N(pc) }) : p('¿Qué hay un paso a la izquierda de {n1} en el círculo? (una cuarta más aguda)', { n1: N(pc) }),
              respuestaHtml: N(resp, bemolTon(pc)),
              sonar: () => G.pulsar(48 + pc)
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Los acordes de una canción casi siempre son vecinos en el círculo. Elige una rueda, tócala con la app y mira cómo se encienden casillas pegadas.'));
        const doble = div(caja, 'doble');
        const izq = div(doble, ''), der = div(doble, 'estrecha');
        const r = G.rueda(der);
        A.ruedas(izq, {
          ruedas: [
            { nombre: t('Pop (I – V – vi – IV)'), acordes: [[7, ''], [2, ''], [4, 'm'], [0, '']], nota: () => t('{n1}, {n2}, {n3} y {n4}: cuatro casillas pegadas.', { n1: AC(7, ''), n2: AC(2, ''), n3: AC(4, 'm'), n4: AC(0, '') }) },
            { nombre: t('Cadencia andaluza'), acordes: [[9, 'm'], [7, ''], [5, ''], [4, '']], nota: () => t('Todos pegados alrededor de {n1}, menos {n2}: ese es el que pide volver a casa. Lo verás en la lección del muelle de la dominante.', { n1: AC(0, ''), n2: AC(4, '') }) },
            { nombre: t('Blues en La'), acordes: [[9, '7'], [2, '7'], [9, '7'], [4, '7']], nota: () => t('{n1}, {n2} y {n3}: tres casillas seguidas.', { n1: AC(2, ''), n2: AC(9, ''), n3: AC(4, '') }) },
            { nombre: t('Vuelta por el círculo'), acordes: [[4, '7'], [9, '7'], [2, '7'], [7, '7'], [0, '']], nota: () => t('Cada acorde está un paso a la izquierda del anterior: la canción rueda por el círculo hasta llegar a casa, {n1}.', { n1: AC(0, '') }) }
          ],
          alElegir: rd => r.iluminar(rd.acordes.map(a => [a[0], a[1] === 'm', 'vecina'])),
          alAcorde: (a, i, rd) => { r.iluminar(rd.acordes.map(x => [x[0], x[1] === 'm', 'vecina'])); r.iluminar([[a[0], a[1] === 'm', 'luz']], { conservar: true }); }
        });
      } }
    ]
  });

  // =====================================================================
  // 2. Cómo se forma un acorde
  // =====================================================================
  const TONOS_FACILES = [0, 7, 2, 9, 4];
  function triada(ton, g) { const pcs = MAYOR.map(i => mod(ton + i)); return [pcs[g], pcs[(g + 2) % 7], pcs[(g + 4) % 7]]; }
  function calidad(tr) { const a = mod(tr[1] - tr[0]), b = mod(tr[2] - tr[1]); return a === 4 && b === 3 ? '' : a === 3 && b === 4 ? 'm' : 'dim'; }
  const ROM = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  A.triada = triada; A.calidad = calidad; A.ROM = ROM;

  A.leccion({
    id: 'acorde', num: 2, titulo: 'Cómo se forma un acorde',
    resumen: 'Un acorde es una escala tocada saltando una nota. Con eso salen los siete acordes de cualquier tono.',
    para: {
      escena: 'Te sabes la postura de {n1} de memoria, pero te piden un acorde que no conoces, o se te olvida una postura, y te quedas en blanco.',
      como: 'La escala es una escalera y el acorde es subirla de dos en dos. No hace falta memorizar cada acorde: basta con saber saltar.',
      podras: ['Construir cualquier acorde aunque nunca hayas visto su postura.', 'Saber qué siete acordes caben en una tonalidad y cuáles no.', 'Entender por qué en una postura se repiten notas y se puede quitar alguna.'],
      oir: { texto: 'La escala de {n1} entera y luego solo sus notas 1, 3 y 5: el acorde sale solo.', fn: () => { const tt = A.frase([[48, .26], [50, .26], [52, .26], [53, .26], [55, .26], [57, .26], [59, .26], [60, .5]]); A.frase([[48, .45], [52, .45], [55, .6]], { t: tt + 0.3 }); } },
      vals: () => ({ n1: N(0) })
    },
    pasos: [
      { titulo: 'Descubre', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Esta es la escala de {n1} en la primera posición. Escúchala y luego pulsa <b>Salta una</b>: toma una nota, salta la siguiente, toma la otra, salta, toma.', { n1: N(0) }));
        const m = G.mastil(caja, { trastes: 5 });
        const ESC = [[5, 3], [4, 0], [4, 2], [4, 3], [3, 0], [3, 2], [2, 0], [2, 1]];
        const lista = () => posiciones(MAYOR, 0, 3, { clase: pc => pc === 0 ? 'casa' : '' });
        m.marcar(lista());
        const f = fila(caja);
        const texto = div(caja, 'explica');
        f.appendChild(boton('▶ <span>La escala</span>', async () => {
          m.marcar(lista());
          for (const [c, tr] of ESC) { G.pulsar(G.midi(c, tr)); m.destello(c, tr); await espera(330); }
        }));
        f.appendChild(boton('<span>Salta una</span>', async () => {
          m.marcar(ESC.map(([c, tr]) => ({ c, t: tr, texto: G.nombreNota(G.midi(c, tr)), clase: 'tenue' })));
          for (let k = 0; k < 5; k++) {
            const [c, tr] = ESC[k];
            const tomar = k % 2 === 0;
            const g = m.punto(c, tr);
            if (g) g.setAttribute('class', 'punto ' + (tomar ? 'luz' : 'saltada'));
            if (tomar) G.pulsar(G.midi(c, tr));
            await espera(520);
          }
          G.notas([48, 52, 55], { vol: 0.3 });
          texto.innerHTML = p('{n1}, {n2} y {n3}: el acorde de {n4} mayor.', { n1: N(0), n2: N(4), n3: N(7), n4: N(0) });
        }));
        f.appendChild(boton(`<span translate="no">${t('Y ahora tu postura de {n1}', { n1: G.nombreAcorde(0, '') })}</span>`, () => {
          const pos = G.postura(0, '');
          m.postura(pos, { clase: q => mod(q.midi) === 0 ? 'casa' : 'luz' });
          G.rasguear(pos);
          texto.innerHTML = p('Seis cuerdas, pero solo tres notas distintas: {n1}, {n2} y {n3}, repetidas en otras octavas. Tu postura de siempre es la escala saltando una.', { n1: N(0), n2: N(4), n3: N(7) });
        }));
      } },
      { titulo: 'Mira y escucha', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Empieza el salto desde cada nota de la escala y salen siete acordes. Si del primer salto al segundo hay 4 trastes, el acorde es mayor; si hay 3, es menor; con 3 y 3, disminuido.'));
        let ton = 0;
        const sel = div(caja, 'fila-botones tonos');
        TONOS_FACILES.forEach(pc => sel.appendChild(boton(`<span translate="no">${G.nombreNota(pc)}</span>`, () => { ton = pc; pintar(0); sel.querySelectorAll('.boton').forEach((b, k) => b.classList.toggle('activo', TONOS_FACILES[k] === pc)); })));
        sel.firstChild.classList.add('activo');
        const tira = div(caja, 'tira-escala');
        const grados = div(caja, 'grados');
        const texto = div(caja, 'explica');
        const m = G.mastil(caja, { trastes: 12 });
        function pintar(g) {
          const bm = bemolTon(ton);
          const pcs = MAYOR.map(i => mod(ton + i));
          const tr = triada(ton, g);
          tira.innerHTML = pcs.concat(pcs).map((pc, k) => `<span class="ch ${k === g || k === g + 2 || k === g + 4 ? 'luz' : (k === g + 1 || k === g + 3 ? 'saltada' : '')}" translate="no">${G.nombreNota(pc, bm)}</span>`).join('');
          grados.innerHTML = '';
          for (let k = 0; k < 7; k++) {
            const tk = triada(ton, k), q = calidad(tk);
            const b = M.el(`<button type="button" class="grado ${k === g ? 'activo' : ''}" translate="no"><small>${ROM[k]}</small>${G.nombreAcorde(tk[0], q, bm)}</button>`);
            b.addEventListener('click', () => { pintar(k); sonar(k); });
            grados.appendChild(b);
          }
          const q = calidad(tr);
          const d1 = mod(tr[1] - tr[0]), d2 = mod(tr[2] - tr[1]);
          const tipo = q === '' ? t('mayor') : q === 'm' ? t('menor') : t('disminuido');
          texto.innerHTML = p('{n1} + {n2} + {n3}. Del primero al segundo, {n4} trastes; del segundo al tercero, {n5}. Por eso es {n6}.', { n1: N(tr[0], bm), n2: N(tr[1], bm), n3: N(tr[2], bm), n4: `<b>${d1}</b>`, n5: `<b>${d2}</b>`, n6: `<b>${tipo}</b>` }) +
            p('En cualquier tono mayor sale lo mismo: mayor, menor, menor, mayor, mayor, menor y disminuido.', null, 'tenue');
          const pos = G.postura(tr[0], q === 'dim' ? 'dim' : q);
          m.postura(pos, { clase: x => mod(x.midi) === tr[0] ? 'casa' : 'luz', texto: x => G.nombreNota(x.midi, bm) });
        }
        function sonar(k) { const tr = triada(ton, k), q = calidad(tr); G.rasguear(G.postura(tr[0], q)); }
        pintar(0);
        A.alCambiarNotacion(() => pintar(0));
      } },
      { titulo: 'Reto', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Te doy dos notas de un acorde y tú encuentras la que falta. Piensa en la escala y salta una.'));
        A.reto(caja, {
          id: 'acorde', rondas: 5,
          pregunta() {
            const ton = TONOS_FACILES[A.azar(5)], g = A.azar(6);
            const tr = triada(ton, g), q = calidad(tr), bm = bemolTon(ton);
            const falta = 1 + A.azar(2);
            const quedan = tr.filter((x, k) => k !== falta);
            return {
              tipo: 'nota', respuesta: tr[falta], bemol: bm,
              texto: p('A {n1} le falta una nota. Tiene {n2} y {n3}. ¿Cuál falta?', { n1: AC(tr[0], q, bm), n2: N(quedan[0], bm), n3: N(quedan[1], bm) }),
              respuestaHtml: N(tr[falta], bm),
              explicar: t('{n1} = {n2} + {n3} + {n4}.', { n1: AC(tr[0], q, bm), n2: N(tr[0], bm), n3: N(tr[1], bm), n4: N(tr[2], bm) }),
              sonar: () => G.notas(quedan.map(pc => 48 + mod(pc - 0)), { paso: 0.35 })
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Casi todas las canciones usan solo los acordes de su escala. Cada ficha lleva su grado: el número dice desde qué nota de la escala empieza el salto.'));
        const m = G.mastil(caja, { trastes: 7 });
        const rueda = (ton, gs) => gs.map(g => { const tr = triada(ton, g); return [tr[0], calidad(tr), ROM[g]]; });
        A.ruedas(caja, {
          ruedas: [
            { nombre: t('I – vi – IV – V en Do'), acordes: rueda(0, [0, 5, 3, 4]) },
            { nombre: t('I – IV – V en Re'), acordes: rueda(2, [0, 3, 4, 3]) },
            { nombre: t('vi – IV – I – V en Sol'), acordes: rueda(7, [5, 3, 0, 4]) },
            { nombre: t('ii – V – I en Do'), acordes: rueda(0, [1, 4, 0, 0]) }
          ],
          alAcorde: a => m.postura(G.postura(a[0], a[1]), { clase: x => mod(x.midi) === a[0] ? 'casa' : 'luz' })
        });
      } }
    ]
  });

  // =====================================================================
  // 3. El relativo menor
  // =====================================================================
  A.leccion({
    id: 'relativo', num: 3, titulo: 'El relativo menor',
    resumen: 'Las mismas siete notas con otra casa. Y en el mástil está a tres trastes.',
    para: {
      escena: 'Dos canciones usan los mismos acordes y una suena alegre y la otra triste. O te piden tocar algo en menor y no sabes por dónde empezar.',
      como: 'Es la misma casa con la entrada por otra fachada: los mismos muebles (las siete notas), pero entras por otro sitio y todo se ve distinto.',
      podras: ['Pasar una idea de mayor a menor sin aprender otra escala.', 'Saber qué escala usar en un solo en menor si te sabes la mayor, y al revés.', 'Encontrar el relativo en el mástil al momento: tres trastes más abajo.'],
      oir: { texto: 'Primero con la casa en {n1}, luego con la casa en {n2}. Son las mismas notas y cambia el ánimo.', fn: () => A.acordes([[0, ''], [5, ''], [7, ''], [0, ''], [9, 'm'], [2, 'm'], [4, 'm'], [9, 'm']], 0.8) },
      vals: () => ({ n1: AC(0, ''), n2: AC(9, 'm') })
    },
    pasos: [
      { titulo: 'Descubre', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Vas a oír las mismas siete notas dos veces. Primero con un bordón de {n1} sonando debajo, luego con un bordón de {n2}. Escucha cómo cambia el ánimo.', { n1: N(0), n2: N(9) }));
        const m = G.mastil(caja, { trastes: 5 });
        const texto = div(caja, 'explica');
        const f = fila(caja);
        let bordon = null;
        const marcar = casa => m.marcar(posiciones(MAYOR, 0, 5, { clase: pc => pc === casa ? 'casa' : '' }));
        marcar(0);
        async function escala(casa) {
          if (bordon) bordon.parar();
          marcar(casa);
          const base = casa === 0 ? 48 : 45;
          bordon = G.bordon([base - 12, base - 5, base], { vol: 0.3, ciclo: 2.4 });
          await espera(900);
          const pcs = MAYOR.map(i => i);
          const desde = pcs.indexOf(casa);
          const sec = [];
          for (let k = 0; k <= 7; k++) { const pc = pcs[(desde + k) % 7]; let mm = base + mod(pc - casa); if (k === 7) mm = base + 12; sec.push(mm); }
          G.notas(sec, { paso: 0.42, vol: 0.38 });
          setTimeout(() => { if (bordon) { bordon.parar(); bordon = null; } }, 4600);
          texto.innerHTML = casa === 0 ?
            p('Con {n1} de fondo, la escala suena abierta y alegre: es {n1} mayor.', { n1: N(0) }) :
            p('Con {n1} de fondo suena recogida, triste: es {n1} menor. Y no has cambiado ni una nota. Solo ha cambiado la casa.', { n1: N(9) });
        }
        f.appendChild(boton('▶ <span>Con fondo de Do</span>', () => escala(0)));
        f.appendChild(boton('▶ <span>Con fondo de La</span>', () => escala(9)));
        f.querySelectorAll('.boton span').forEach((s, k) => { s.setAttribute('translate', 'no'); s.textContent = t(k ? 'Con fondo de {n1}' : 'Con fondo de {n1}', { n1: G.nombreNota(k ? 9 : 0) }); });
      } },
      { titulo: 'Mira y escucha', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Cada mayor tiene un menor con sus mismas notas. En el círculo está justo debajo, por dentro. En el mástil, en la misma cuerda, <b>tres trastes más abajo</b>. Pulsa un mayor del círculo.'));
        const doble = div(caja, 'doble rueda-izq');
        const izq = div(doble, 'estrecha'), der = div(doble, '');
        const texto = div(der, 'explica');
        const m = G.mastil(der, { trastes: 12 });
        const r = G.rueda(izq, { alPulsar: (pc, menor) => poner(menor ? mod(pc + 3) : pc) });
        let ton = 0;
        function poner(pc) {
          ton = pc;
          const rel = mod(pc + 9), bm = bemolTon(pc);
          r.iluminar([[pc, false, 'luz'], [rel, true, 'luz']]);
          // en la 6ª y en la 5ª: el mayor en el traste f, el relativo en f - 3
          const lista = [];
          [6, 5].forEach(c => {
            let f = mod(pc - G.AIRE[c]); if (f < 3) f += 12;
            lista.push({ c, t: f, texto: G.nombreNota(pc, bm), clase: 'casa' });
            lista.push({ c, t: f - 3, texto: G.nombreNota(rel, bm), clase: 'menor-l' });
          });
          m.marcar(lista);
          lista.forEach((x, k) => { if (k % 2 === 0) m.linea([x, lista[k + 1]], 'flecha-l'); });
          texto.innerHTML = p('{n1} mayor y {n2} menor comparten todas sus notas. En la misma cuerda, {n2} está tres trastes por debajo de {n1}.', { n1: N(pc, bm), n2: N(rel, bm) });
          G.rasguear(G.postura(pc, ''), { vol: 0.25 });
          setTimeout(() => G.rasguear(G.postura(rel, 'm'), { vol: 0.25 }), 900);
        }
        poner(0);
        A.alCambiarNotacion(() => poner(ton));
      } },
      { titulo: 'Reto', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Tres trastes abajo para ir al menor, tres trastes arriba para volver al mayor.'));
        A.reto(caja, {
          id: 'relativo', rondas: 5,
          pregunta(i) {
            const pc = A.azar(12);
            if (i % 2 === 0) {
              const r = mod(pc + 9);
              return { tipo: 'nota', respuesta: r, bemol: bemolTon(pc), texto: p('¿Cuál es el relativo menor de {n1} mayor?', { n1: N(pc, bemolTon(pc)) }), respuestaHtml: N(r, bemolTon(pc)), sonar: () => G.rasguear(G.postura(pc, ''), { vol: 0.28 }) };
            }
            const may = mod(pc + 3);
            return { tipo: 'nota', respuesta: may, bemol: bemolTon(may), texto: p('{n1} menor es el relativo de un mayor. ¿De cuál?', { n1: N(pc, bemolTon(may)) }), respuestaHtml: N(may, bemolTon(may)), sonar: () => G.rasguear(G.postura(pc, 'm'), { vol: 0.28 }) };
          }
        });
      } },
      { titulo: 'Úsalo', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Dos ruedas con los mismos cuatro acordes. Lo único que cambia es por cuál empiezas, y con eso cambia la casa.'));
        const m = G.mastil(caja, { trastes: 5 });
        A.ruedas(caja, {
          ruedas: [
            { nombre: '', acordes: [[0, ''], [9, 'm'], [5, ''], [7, '']], nota: () => t('Empiezas y acabas cerca de {n1}: la casa es mayor.', { n1: AC(0, '') }) },
            { nombre: '', acordes: [[9, 'm'], [5, ''], [0, ''], [7, '']], nota: () => t('Los mismos acordes, pero empezando por {n1}: la casa es menor.', { n1: AC(9, 'm') }) },
            { nombre: '', acordes: [[7, ''], [4, 'm'], [0, ''], [2, '']] },
            { nombre: '', acordes: [[4, 'm'], [0, ''], [7, ''], [2, '']] }
          ],
          alAcorde: a => m.postura(G.postura(a[0], a[1]), { clase: x => mod(x.midi) === a[0] ? 'casa' : 'luz' })
        });
        caja.querySelectorAll('.rueda-b b').forEach((b, k) => {
          const [pc, q] = [[0, ''], [9, 'm'], [7, ''], [4, 'm']][k];
          const modo = q ? t('triste') : t('alegre');
          b.setAttribute('translate', 'no');
          b.textContent = t('Empieza en {n1}: {n2}', { n1: G.nombreAcorde(pc, q), n2: modo });
        });
      } }
    ]
  });

  // =====================================================================
  // 4. Los armónicos construyen el acorde
  // =====================================================================
  const ARM = [[12, 2, 'la octava'], [7, 3, 'octava y quinta'], [5, 4, 'dos octavas'], [4, 5, 'dos octavas y una tercera mayor']];
  const SALTO = { 2: 12, 3: 19, 4: 24, 5: 28, 6: 31 };
  A.leccion({
    id: 'armonicos', num: 4, titulo: 'Los armónicos construyen el acorde',
    resumen: 'Dentro de cada cuerda que tocas ya suena un acorde mayor. La guitarra lo enseña sola.',
    para: {
      escena: 'Afinas tocando armónicos sin saber por qué funciona, o te preguntas por qué un acorde mayor suena tan natural.',
      como: 'Cada cuerda es como una muñeca rusa: dentro de su nota caben otras más pequeñas, y juntas forman un acorde mayor.',
      podras: ['Sacar armónicos en los trastes 12, 7, 5 y 4 sabiendo qué nota da cada uno.', 'Afinar por armónicos entendiendo lo que haces.', 'Usar armónicos como adorno al final de una falseta o de una canción.'],
      oir: { texto: 'Los armónicos de la 6ª cuerda en los trastes 12, 7, 5 y 4: {n1}, {n2}, {n3} y {n4}. Un acorde escondido en una sola cuerda.', fn: () => { const t0 = M.ctx().currentTime + 0.05; [52, 59, 64, 68].forEach((m, i) => G.armonico(m, { t: t0 + i * 0.6 })); } },
      vals: () => ({ n1: N(4), n2: N(11), n3: N(4), n4: N(8, false) })
    },
    pasos: [
      { titulo: 'Descubre', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Apoya un dedo muy suave sobre la cuerda, justo encima del traste (sin apretar), pulsa y suelta. No suena la nota del traste: suena un armónico. Prueba en la 6ª cuerda en los trastes 12, 7, 5 y 4.'));
        let c = 6;
        const selC = div(caja, 'fila-botones');
        [6, 5, 4].forEach(k => selC.appendChild(boton(`<span>${t('{n1}ª cuerda', { n1: k })}</span>`, () => { c = k; selC.querySelectorAll('.boton').forEach((b, i) => b.classList.toggle('activo', [6, 5, 4][i] === k)); pintar(); })));
        selC.firstChild.classList.add('activo');
        const m = G.mastil(caja, { trastes: 12, sonar: false, alPulsar: (cc, tr) => { const a = ARM.find(x => x[0] === tr); if (a && cc === c) tocar(a); } });
        const f = fila(caja);
        const texto = div(caja, 'explica');
        function pintar() {
          m.marcar(ARM.map(([tr, n]) => ({ c, t: tr, texto: G.nombreNota(G.AIRE[c] + SALTO[n], false), clase: 'arm' })));
          f.innerHTML = '';
          ARM.forEach(a => f.appendChild(boton(`<span>${t('Traste {n1}', { n1: a[0] })}</span>`, () => tocar(a))));
          texto.innerHTML = '';
        }
        function tocar([tr, n, que]) {
          const mm = G.AIRE[c] + SALTO[n];
          G.armonico(mm); m.destello(c, tr);
          texto.innerHTML = p('Traste {n1}: suena {n2}, {n3} por encima de la cuerda al aire ({n4}).', { n1: tr, n2: N(mm, false), n3: `<b>${t(que)}</b>`, n4: N(G.AIRE[c], false) });
        }
        pintar();
      } },
      { titulo: 'Mira y escucha', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Junta los armónicos de una cuerda, del más grave al más agudo. Fíjate en los nombres.'));
        let c = 6;
        const selC = div(caja, 'fila-botones');
        [6, 5, 4].forEach(k => selC.appendChild(boton(`<span>${t('{n1}ª cuerda', { n1: k })}</span>`, () => { c = k; selC.querySelectorAll('.boton').forEach((b, i) => b.classList.toggle('activo', [6, 5, 4][i] === k)); pintar(); })));
        selC.firstChild.classList.add('activo');
        const serie = div(caja, 'serie');
        const f = fila(caja);
        const texto = div(caja, 'explica');
        const m = G.mastil(caja, { trastes: 5 });
        const NS = [1, 2, 3, 4, 5, 6];
        function pintar() {
          const base = G.AIRE[c];
          serie.innerHTML = NS.map(n => `<button type="button" class="barra" style="--h:${18 + n * 12}%" data-n="${n}" translate="no"><i></i><b>${G.nombreNota(base + (SALTO[n] || 0), false)}</b><small>×${n}</small></button>`).join('');
          serie.querySelectorAll('.barra').forEach(b => b.addEventListener('click', () => { const n = +b.dataset.n; if (n === 1) G.pulsar(base); else G.armonico(base + SALTO[n]); }));
          f.innerHTML = '';
          f.appendChild(boton('▶ <span>Uno detrás de otro</span>', () => {
            const ctx = M.ctx(); const t0 = ctx.currentTime + 0.05;
            NS.forEach((n, k) => n === 1 ? G.pulsar(base, { t: t0 }) : G.armonico(base + SALTO[n], { t: t0 + k * 0.45 }));
          }));
          f.appendChild(boton('▶ <span>Todos a la vez</span>', () => {
            const ctx = M.ctx(); const t0 = ctx.currentTime + 0.05;
            NS.forEach(n => n === 1 ? G.pulsar(base, { t: t0, vol: 0.3 }) : G.armonico(base + SALTO[n], { t: t0, vol: 0.16 }));
          }));
          f.appendChild(boton('<span>Compáralo con tu postura</span>', () => {
            const pos = G.postura(mod(base), '');
            m.postura(pos, { clase: x => mod(x.midi) === mod(base) ? 'casa' : 'luz' });
            G.rasguear(pos);
          }));
          const pc = mod(base);
          texto.innerHTML = p('Solo salen tres nombres: {n1}, {n2} y {n3}. Es el acorde de {n4} mayor. La naturaleza ya trae el acorde mayor dentro de cada nota: por eso suena tan redondo.', { n1: N(pc, false), n2: N(pc + 7, false), n3: N(pc + 4, false), n4: N(pc, false) });
          m.limpiar();
        }
        pintar();
        A.alCambiarNotacion(pintar);
      } },
      { titulo: 'Reto', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Unas veces te toca adivinar de oído en qué traste se hizo el armónico, otras decir qué nota suena (puedes tocarlo tú: el micrófono lo reconoce).'));
        A.reto(caja, {
          id: 'armonicos', rondas: 6,
          pregunta(i) {
            const c = [6, 5, 4][A.azar(3)];
            const a = ARM[A.azar(4)];
            const mm = G.AIRE[c] + SALTO[a[1]];
            if (i % 2 === 0) {
              const otras = A.mezclar(ARM.filter(x => x !== a)).slice(0, 2).concat([a]);
              const ops = A.mezclar(otras).map(x => ({ v: x[0], html: t('Traste {n1}', { n1: x[0] }) }));
              return {
                tipo: 'opcion', respuesta: a[0], opciones: ops,
                texto: p('Escucha la {n1}ª cuerda al aire y después su armónico. ¿En qué traste estaba?', { n1: c }),
                respuestaHtml: `<b>${t('Traste {n1}', { n1: a[0] })}</b>`,
                explicar: t('({n1})', { n1: t(a[2]) }),
                sonar: () => { G.pulsar(G.AIRE[c]); setTimeout(() => G.armonico(mm), 900); }
              };
            }
            return {
              tipo: 'nota', respuesta: mod(mm), bemol: false,
              texto: p('¿Qué nota suena en el armónico del traste {n1} de la {n2}ª cuerda?', { n1: a[0], n2: c }),
              respuestaHtml: N(mm, false)
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Toca armónicos en tres cuerdas a la vez, la 4ª, la 3ª y la 2ª, con un solo dedo plano. Salen acordes enteros, y son vecinos en el círculo.'));
        const m = G.mastil(caja, { trastes: 12, sonar: false });
        const texto = div(caja, 'explica');
        const f = fila(caja);
        const ACS = [[12, 2, 7], [7, 3, 2], [5, 4, 7]];
        function tocar([tr, n, pc], t0) {
          const ms = [4, 3, 2].map(c => G.AIRE[c] + SALTO[n]);
          ms.forEach((mm, k) => G.armonico(mm, { t: t0 ? t0 + k * 0.03 : undefined, vol: 0.2 }));
          m.marcar([4, 3, 2].map((c, k) => ({ c, t: tr, texto: G.nombreNota(ms[k], false), clase: 'arm' })));
          texto.innerHTML = p('Traste {n1}, cuerdas 4ª, 3ª y 2ª: {n2}, {n3} y {n4}. Es un acorde de {n5}.', { n1: tr, n2: N(ms[0], false), n3: N(ms[1], false), n4: N(ms[2], false), n5: AC(pc, '') });
        }
        ACS.forEach(a => f.appendChild(boton(`<span>${t('Traste {n1}', { n1: a[0] })}</span>`, () => tocar(a))));
        f.appendChild(boton('▶ <span>12 – 7 – 12 – 7</span>', async () => {
          for (const a of [ACS[0], ACS[1], ACS[0], ACS[1]]) { tocar(a); await espera(1500); }
          texto.innerHTML = p('{n1} y {n2}: vecinos en el círculo de quintas (lección 1). La guitarra los trae de serie, sin pisar nada.', { n1: AC(7, ''), n2: AC(2, '') });
        }));
      } }
    ]
  });
})();
