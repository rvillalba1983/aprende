/*
 * lecciones-2.js — Aprende: lecciones 5 a 8 (la tercera, el muelle de la dominante,
 * la canción como figura y el modo de Mi flamenco).
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, posiciones, div, fila, espera, MAYOR, bemolTon } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const conTercera = (a, q) => x => { const pc = mod(x.midi); const ter = mod(a + (q === 'm' ? 3 : 4)); return pc === mod(a) ? 'casa' : (pc === ter && (q === '' || q === 'm' || q === '7')) ? 'interruptor' : 'luz'; };

  // =====================================================================
  // 5. La tercera es el interruptor del ánimo
  // =====================================================================
  A.leccion({
    id: 'tercera', num: 5, titulo: 'La tercera, interruptor del ánimo',
    resumen: 'Una sola nota, un traste, cambia el acorde de alegre a triste. Y en las ruedas se usa para dar color.',
    para: {
      escena: 'Quieres que un trozo suene más triste o más luminoso y no sabes qué tocar. O ves {n1} y {n2} en la misma canción y no entiendes qué cambia.',
      como: 'Es el interruptor de la luz de una habitación: un solo dedo, un solo traste, y cambia el ánimo de todo.',
      podras: ['Pasar cualquier acorde de mayor a menor moviendo un dedo.', 'Saber qué dedo de tu postura lleva la tercera.', 'Meter un acorde menor donde tocaba mayor para dar emoción a un estribillo.'],
      oir: { texto: '{n3}, {n4}, {n3}, {n4}: solo se mueve una nota, un traste.', fn: () => A.acordes([[4, ''], [4, 'm'], [4, ''], [4, 'm']], 1.1) },
      vals: () => ({ n1: AC(2, 'm'), n2: AC(2, ''), n3: AC(4, ''), n4: AC(4, 'm') })
    },
    pasos: [
      { titulo: 'Descubre', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Toca estas posturas de siempre y cambia de mayor a menor. Mira qué dedo se mueve.'));
        const m = G.mastil(caja, { trastes: 4 });
        const texto = div(caja, 'explica');
        const f = fila(caja);
        let raiz = 4, menor = false;
        function pintar(sonar) {
          const q = menor ? 'm' : '';
          const pos = G.postura(raiz, q), otra = G.postura(raiz, menor ? '' : 'm');
          m.postura(pos, { clase: x => { const i = 6 - x.c; return pos[i] !== otra[i] ? 'interruptor' : mod(x.midi) === raiz ? 'casa' : 'luz'; } });
          const i = pos.findIndex((v, k) => v !== otra[k]);
          const cuerda = 6 - i;
          texto.innerHTML = p('La nota que se mueve es la <b>tercera</b> del acorde. En {n1} está en la {n2}ª cuerda: {n3} en el traste {n4}. Bájala un traste y es {n5}; súbela y vuelve a {n6}.', {
            n1: AC(raiz, q), n2: cuerda, n3: N(G.midi(cuerda, pos[i])), n4: pos[i], n5: AC(raiz, 'm'), n6: AC(raiz, '')
          });
          if (sonar) G.rasguear(pos);
        }
        [4, 9, 2].forEach(pc => {
          f.appendChild(boton(`<span translate="no">${G.nombreAcorde(pc, '')}</span>`, () => { raiz = pc; menor = false; pintar(true); }));
          f.appendChild(boton(`<span translate="no">${G.nombreAcorde(pc, 'm')}</span>`, () => { raiz = pc; menor = true; pintar(true); }));
        });
        pintar(false);
      } },
      { titulo: 'Mira y escucha', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('La tercera tiene cuatro sitios. Un traste abajo, menor. En su sitio, mayor. Y si se aparta a un lado sale un acorde «sus»: con la segunda (sus2) o con la cuarta (sus4). Los sus no son ni alegres ni tristes: se quedan en el aire.'));
        let raiz = 2, q = '';
        const selR = div(caja, 'fila-botones');
        [2, 9, 4].forEach(pc => selR.appendChild(boton(`<span translate="no">${G.nombreNota(pc)}</span>`, () => { raiz = pc; selR.querySelectorAll('.boton').forEach((b, k) => b.classList.toggle('activo', [2, 9, 4][k] === pc)); pintar(true); })));
        selR.firstChild.classList.add('activo');
        const interruptor = div(caja, 'interruptor-4');
        const OPS = [['sus2', 'sus2'], ['m', 'menor'], ['', 'mayor'], ['sus4', 'sus4']];
        OPS.forEach(([qq, nombre]) => {
          const b = M.el(`<button type="button" class="pos4"><b>${t(nombre)}</b><small translate="no"></small></button>`);
          b.addEventListener('click', () => { q = qq; pintar(true); });
          interruptor.appendChild(b);
        });
        const m = G.mastil(caja, { trastes: 5 });
        const texto = div(caja, 'explica');
        function pintar(sonar) {
          interruptor.querySelectorAll('.pos4').forEach((b, k) => { b.classList.toggle('activo', OPS[k][0] === q); b.querySelector('small').textContent = G.nombreAcorde(raiz, OPS[k][0]); });
          const pos = G.postura(raiz, q);
          const sitio = { sus2: 2, m: 3, '': 4, sus4: 5 }[q];
          m.postura(pos, { clase: x => mod(x.midi) === mod(raiz + sitio) ? 'interruptor' : mod(x.midi) === raiz ? 'casa' : 'luz' });
          texto.innerHTML = p('{n1}: la nota que hace de tercera es {n2}.', { n1: AC(raiz, q), n2: N(raiz + sitio) });
          if (sonar) G.rasguear(pos);
        }
        pintar(false);
        A.alCambiarNotacion(() => pintar(false));
      } },
      { titulo: 'Reto', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('De oído. La app toca un acorde y tú dices qué es. Al final entran los sus.'));
        A.reto(caja, {
          id: 'tercera', rondas: 6,
          pregunta(i) {
            const raiz = [4, 9, 2, 7, 0][A.azar(5)];
            const tipos = i < 3 ? ['', 'm'] : ['', 'm', 'sus4'];
            let q = tipos[A.azar(tipos.length)];
            if (q === 'sus4' && raiz === 0) q = 'm';
            const ops = tipos.map(x => ({ v: x, html: t(x === '' ? 'Mayor' : x === 'm' ? 'Menor' : 'Sus4 (en el aire)') }));
            return {
              tipo: 'opcion', respuesta: q, opciones: ops,
              texto: p('¿Mayor, menor{n1}?', { n1: i < 3 ? '' : t(' o sus4') }),
              respuestaHtml: AC(raiz, q),
              sonar: () => G.rasguear(G.postura(raiz, q))
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Así se usa la tercera en canciones de verdad. La nota que hace de interruptor sale marcada en el mástil.'));
        const m = G.mastil(caja, { trastes: 5 });
        A.ruedas(caja, {
          ruedas: [
            { nombre: t('El cuarto se apaga'), acordes: [[0, ''], [5, ''], [5, 'm'], [0, '']], nota: () => t('{n1} → {n2}: la tercera de {n3} baja un traste. Ese momento de nostalgia está en cientos de baladas.', { n1: AC(5, ''), n2: AC(5, 'm'), n3: AC(5, '') }) },
            { nombre: t('Re que respira'), acordes: [[2, ''], [2, 'sus4'], [2, ''], [2, 'sus2']], nota: () => t('Sin cambiar de acorde: la tercera sube a sus4, vuelve, y baja a sus2. Es el adorno típico de la guitarra acústica.') },
            { nombre: t('Encender y apagar'), acordes: [[9, ''], [9, 'm'], [2, ''], [2, 'm']], nota: () => t('{n1} → {n2} y {n3} → {n4}: cada acorde se apaga moviendo una sola nota.', { n1: AC(9, ''), n2: AC(9, 'm'), n3: AC(2, ''), n4: AC(2, 'm') }) },
            { nombre: t('El menor se enciende'), acordes: [[7, ''], [4, ''], [9, 'm'], [2, '']], nota: () => t('En el tono de {n1} tocaría {n2}, pero su tercera sube un traste y suena {n3}: un acorde que empuja hacia {n4}.', { n1: N(7), n2: AC(4, 'm'), n3: AC(4, ''), n4: AC(9, 'm') }) }
          ],
          alAcorde: a => m.postura(G.postura(a[0], a[1]), { clase: conTercera(a[0], a[1]) })
        });
      } }
    ]
  });

  // =====================================================================
  // 6. El muelle de la dominante
  // =====================================================================
  function muelle(ton, menor) {
    // sensible (sube un traste a la tónica) en la 2ª cuerda y séptima (baja a la tercera) en la 1ª
    const sens = mod(ton + 11), sept = mod(ton + 5);
    let fs = mod(sens - G.AIRE[2]); if (fs > 9) fs -= 12; if (fs < 0) fs += 12;
    let f7 = mod(sept - G.AIRE[1]); if (f7 < 2) f7 += 12;
    const baja = menor ? 2 : 1;
    if (Math.abs(f7 - fs) > 4) { if (f7 > fs) fs += 12; else f7 += 12; }
    if (fs > 11 && f7 > 13) { fs -= 12; f7 -= 12; if (f7 < 2) f7 += 12; }
    return { tension: [{ c: 2, t: fs }, { c: 1, t: f7 }], reposo: [{ c: 2, t: fs + 1 }, { c: 1, t: f7 - baja }] };
  }
  A.leccion({
    id: 'dominante', num: 6, titulo: 'El muelle de la dominante',
    resumen: 'Dos notas apretadas que se sueltan moviéndose un traste. Eso es la tensión y el reposo.',
    para: {
      escena: 'Notas que hay acordes que piden volver a casa y otros que descansan. O quieres terminar una canción y tu final no suena a final.',
      como: 'Es un muelle: lo aprietas (la dominante) y al soltarlo todo vuelve a su sitio (la casa). Esa tensión es lo que hace que la música avance.',
      podras: ['Cerrar una canción o una frase con un final que suene a final.', 'Preparar la llegada a cualquier acorde poniendo delante su dominante.', 'Saber qué nota tira hacia casa y adónde quiere caer.'],
      oir: { texto: 'Primero {n1} y se queda colgado. Luego {n1} y {n2}: el muelle se suelta.', fn: () => { A.acordes([[7, '7']]); setTimeout(() => A.acordes([[7, '7'], [0, '']], 1.1), 2300); } },
      vals: () => ({ n1: AC(7, '7'), n2: AC(0, '') })
    },
    pasos: [
      { titulo: 'Descubre', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Toca {n1}. Dentro hay dos notas que se llevan mal: {n2} (2ª cuerda al aire) y {n3} (1ª cuerda, traste 1). Escúchalas solas.', { n1: AC(7, '7'), n2: N(11), n3: N(5) }));
        const m = G.mastil(caja, { trastes: 4 });
        const texto = div(caja, 'explica');
        const f = fila(caja);
        const S7 = G.postura(7, '7'), DO = G.postura(0, '');
        const tension = [{ c: 2, t: 0 }, { c: 1, t: 1 }], reposo = [{ c: 2, t: 1 }, { c: 1, t: 0 }];
        f.appendChild(boton(`▶ <span translate="no">${G.nombreAcorde(7, '7')}</span>`, () => {
          m.postura(S7, { clase: x => (x.c === 2 && x.t === 0) || (x.c === 1 && x.t === 1) ? 'muelle' : 'luz' });
          G.rasguear(S7);
          texto.innerHTML = '';
        }));
        f.appendChild(boton('▶ <span>Solo el muelle</span>', () => {
          m.marcar(tension.map(x => ({ c: x.c, t: x.t, texto: G.nombreNota(G.midi(x.c, x.t)), clase: 'muelle', relleno: true })));
          G.notas(tension.map(x => G.midi(x.c, x.t)), { vol: 0.4 });
          texto.innerHTML = p('Entre {n1} y {n2} hay tres tonos justos (el tritono): el intervalo más inestable que hay. Pide moverse.', { n1: N(11), n2: N(5) });
        }));
        f.appendChild(boton('▶ <span>Suéltalo</span>', async () => {
          m.marcar(tension.map(x => ({ c: x.c, t: x.t, texto: G.nombreNota(G.midi(x.c, x.t)), clase: 'muelle tenue', relleno: true })));
          G.notas(tension.map(x => G.midi(x.c, x.t)), { vol: 0.4 });
          await espera(900);
          m.marcar(reposo.map(x => ({ c: x.c, t: x.t, texto: G.nombreNota(G.midi(x.c, x.t)), clase: 'reposo', relleno: true })), { conservar: true });
          tension.forEach((x, k) => m.linea([x, reposo[k]], 'flecha-l'));
          G.notas(reposo.map(x => G.midi(x.c, x.t)), { vol: 0.4 });
          await espera(900);
          G.rasguear(DO);
          texto.innerHTML = p('{n1} sube un traste a {n2} y {n3} baja un traste a {n4}. Dos dedos se mueven un traste y el muelle se suelta: has llegado a {n5}. Eso es resolver.', { n1: N(11), n2: N(0), n3: N(5), n4: N(4), n5: AC(0, '') });
        }));
      } },
      { titulo: 'Mira y escucha', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Todo acorde de séptima (el «7») lleva un muelle dentro y quiere ir a un sitio concreto: el acorde que está una quinta por debajo, un paso a la izquierda en el círculo. Elige adónde quieres llegar.'));
        const sel = div(caja, 'fila-botones tonos');
        const DEST = [[0, ''], [5, ''], [7, ''], [2, ''], [9, ''], [9, 'm'], [4, 'm'], [2, 'm']];
        const m = G.mastil(caja, { trastes: 14 });
        const texto = div(caja, 'explica');
        let actual = DEST[0];
        DEST.forEach(d => sel.appendChild(boton(`<span translate="no">${G.nombreAcorde(d[0], d[1])}</span>`, () => { actual = d; pintar(true); })));
        async function pintar(sonar) {
          const [ton, q] = actual;
          sel.querySelectorAll('.boton').forEach((b, k) => b.classList.toggle('activo', DEST[k] === actual));
          const menor = q === 'm';
          const mu = muelle(ton, menor);
          const dom = mod(ton + 7);
          const lista = mu.tension.map(x => ({ c: x.c, t: x.t, texto: G.nombreNota(G.midi(x.c, x.t)), clase: 'muelle', relleno: true }))
            .concat(mu.reposo.map(x => ({ c: x.c, t: x.t, texto: G.nombreNota(G.midi(x.c, x.t)), clase: 'reposo', relleno: true })));
          m.marcar(lista);
          mu.tension.forEach((x, k) => m.linea([x, mu.reposo[k]], 'flecha-l'));
          texto.innerHTML = p('{n1} → {n2}. El muelle: {n3} sube un traste a {n4}; {n5} baja {n6} a {n7}.', {
            n1: AC(dom, '7'), n2: AC(ton, q), n3: N(ton + 11), n4: N(ton), n5: N(ton + 5), n6: menor ? t('dos trastes') : t('un traste'), n7: N(ton + (menor ? 3 : 4))
          });
          if (!sonar) return;
          G.rasguear(G.postura(dom, '7'));
          await espera(1200);
          G.notas(mu.tension.map(x => G.midi(x.c, x.t)), { vol: 0.36 });
          await espera(800);
          G.notas(mu.reposo.map(x => G.midi(x.c, x.t)), { vol: 0.36 });
          await espera(800);
          G.rasguear(G.postura(ton, q));
        }
        pintar(false);
        A.alCambiarNotacion(() => pintar(false));
      } },
      { titulo: 'Reto', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('La app toca un acorde con muelle y se para. Tú tocas (o pulsas) la nota de la casa adonde quiere ir.'));
        A.reto(caja, {
          id: 'dominante', rondas: 5,
          pregunta() {
            const ton = [0, 5, 7, 2, 9, 4][A.azar(6)], dom = mod(ton + 7);
            return {
              tipo: 'nota', respuesta: ton,
              texto: p('Escucha {n1}. ¿A qué nota quiere volver?', { n1: AC(dom, '7') }),
              respuestaHtml: N(ton),
              explicar: t('{n1} quiere ir a {n2}, una quinta por debajo.', { n1: AC(dom, '7'), n2: AC(ton, '') }),
              sonar: () => G.rasguear(G.postura(dom, '7'))
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('El muelle en ruedas de verdad. Cuando suena un acorde de séptima, sus dos notas apretadas salen marcadas.'));
        const m = G.mastil(caja, { trastes: 5 });
        A.ruedas(caja, {
          ruedas: [
            { nombre: t('Vuelta a casa'), acordes: [[0, ''], [9, 'm'], [2, 'm'], [7, '7']], nota: () => t('{n1} al final de la vuelta tira de la rueda hacia {n2}.', { n1: AC(7, '7'), n2: AC(0, '') }) },
            { nombre: t('El muelle en menor'), acordes: [[9, 'm'], [2, 'm'], [4, '7'], [9, 'm']], nota: () => t('{n1} → {n2}: el sonido de mil canciones en menor (y de la guitarra española).', { n1: AC(4, '7'), n2: AC(9, 'm') }) },
            { nombre: t('Re con muelle'), acordes: [[2, ''], [7, ''], [9, '7'], [2, '']], nota: () => t('{n1} prepara la vuelta a {n2}.', { n1: AC(9, '7'), n2: AC(2, '') }) },
            { nombre: t('Blues: muelles sin soltar'), acordes: [[9, '7'], [2, '7'], [9, '7'], [4, '7']], nota: () => t('En el blues todos los acordes llevan muelle y casi nunca se suelta: aquí la tensión es el color.') }
          ],
          alAcorde: a => {
            const pos = G.postura(a[0], a[1]);
            const ter = mod(a[0] + 4), sep = mod(a[0] + 10);
            m.postura(pos, { clase: x => a[1] === '7' && (mod(x.midi) === ter || mod(x.midi) === sep) ? 'muelle' : mod(x.midi) === a[0] ? 'casa' : 'luz' });
          }
        });
      } }
    ]
  });

  // =====================================================================
  // 7. Una canción es una figura
  // =====================================================================
  const FIGURA = [[0, '', '1', 6, 0], [7, '', '5', 5, 2], [9, 'm', '6', 6, -3], [5, '', '4', 5, 0]];   // [intervalo, calidad, grado, cuerda, traste relativo]
  const FACILES = [0, 7, 2, 9, 4];
  function cejillas(pc) {   // [cejilla, forma] para tocar en pc con formas fáciles de mayor
    const out = [];
    for (let c = 0; c <= 7; c++) { const forma = mod(pc - c); if (FACILES.indexOf(forma) >= 0) out.push([c, forma]); }
    return out;
  }
  A.leccion({
    id: 'figura', num: 7, titulo: 'Una canción es una figura',
    resumen: 'Los acordes de una canción son números, y en el mástil forman un dibujo. Mueve el dibujo y cambias de tono.',
    para: {
      escena: 'La persona que canta te pide subir o bajar el tono y tienes que reescribir todos los acordes. O pones la cejilla sin saber en qué tono acabas.',
      como: 'Una canción es un dibujo, no una lista de nombres: si mueves el dibujo entero por el mástil, es la misma canción en otro tono.',
      podras: ['Cambiar una canción de tono en segundos.', 'Saber en qué traste poner la cejilla para que alguien cante cómodo.', 'Hablar de acordes por números (I, IV, V) como hacen los músicos que tocan juntos.'],
      oir: { texto: 'La misma figura dos veces: primero en {n1} y luego dos trastes más arriba, en {n2}. Suena a la misma canción.', fn: () => A.acordes([[0, ''], [7, ''], [9, 'm'], [5, ''], [2, ''], [9, ''], [11, 'm'], [7, '']], 0.8) },
      vals: () => ({ n1: N(0), n2: N(2) })
    },
    pasos: [
      { titulo: 'Descubre', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Esta rueda tiene cuatro acordes. Mira dónde caen sus bajos, en la 6ª y la 5ª cuerda: forman una figura. Muévela entera, traste a traste.'));
        let f = 5;
        if (A.tonoPedido != null) for (let k = 3; k <= 12; k++) if (mod(G.AIRE[6] + k) === A.tonoPedido) f = k;
        const m = G.mastil(caja, { trastes: 14 });
        const texto = div(caja, 'explica');
        const fl = fila(caja);
        const ctrl = M.el('<div class="mover"><button type="button" class="paso menos" aria-label="Bajar un traste">−</button><output class="tono-f" translate="no"></output><button type="button" class="paso mas" aria-label="Subir un traste">＋</button></div>');
        fl.appendChild(ctrl);
        fl.appendChild(boton('▶ <span>Tocar la rueda</span>', () => tocar()));
        ctrl.querySelector('.menos').addEventListener('click', () => { if (f > 3) { f--; pintar(); tocar(); } });
        ctrl.querySelector('.mas').addEventListener('click', () => { if (f < 12) { f++; pintar(); tocar(); } });
        function ton() { return mod(G.AIRE[6] + f); }
        function pintar() {
          const tn = ton(), bm = bemolTon(tn);
          const pts = FIGURA.map(([iv, q, g, c, d]) => ({ c, t: f + d, texto: g, clase: g === '1' ? 'casa' : 'luz' }));
          m.marcar(pts);
          m.linea([pts[2], pts[0], pts[1], pts[3], pts[2]], 'figura');
          ctrl.querySelector('.tono-f').textContent = G.nombreNota(tn, bm);
          texto.innerHTML = p('En {n1}: {n2}. Los números (1, 5, 6 y 4) no cambian; los nombres sí.', { n1: N(tn, bm), n2: FIGURA.map(([iv, q]) => AC(tn + iv, q, bm)).join(' – ') });
        }
        async function tocar() {
          const tn = ton();
          for (const [iv, q] of FIGURA) { G.rasguear(G.postura(tn + iv, q), { vol: 0.28 }); await espera(650); }
        }
        pintar();
        A.alCambiarNotacion(pintar);
      } },
      { titulo: 'Mira y escucha', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('La cejilla hace lo mismo sin pensar: mueve tus posturas fáciles enteras. Elige en qué tono suena la canción y mira con qué cejilla la tocas.'));
        const sel = div(caja, 'notas12 tonos12');
        const tabla = div(caja, 'tabla-cejilla');
        let ton = A.tonoPedido != null ? A.tonoPedido : 10;
        for (let pc = 0; pc < 12; pc++) {
          const b = M.el(`<button type="button" class="nota-b" translate="no">${G.nombreNota(pc, bemolTon(pc))}</button>`);
          b.addEventListener('click', () => { ton = pc; pintar(); });
          sel.appendChild(b);
        }
        function pintar() {
          sel.querySelectorAll('.nota-b').forEach((b, k) => b.classList.toggle('activo', k === ton));
          const bm = bemolTon(ton);
          const filas = cejillas(ton).map(([c, forma]) => {
            const fbm = bemolTon(forma);
            const nombres = FIGURA.map(([iv, q]) => G.nombreAcorde(forma + iv, q, fbm)).join(' – ');
            return `<tr><td><b>${c === 0 ? t('Sin cejilla') : t('Traste {n1}', { n1: c })}</b></td><td translate="no">${t('Formas de {n1}', { n1: G.nombreNota(forma, fbm) })}</td><td translate="no">${nombres}</td><td><button type="button" class="boton oir" data-c="${c}" data-f="${forma}">▶</button></td></tr>`;
          }).join('');
          tabla.innerHTML = p('La rueda 1 – 5 – 6 – 4 sonando en {n1}:', { n1: N(ton, bm) }) + `<table><tbody>${filas}</tbody></table>` + p('Tocas los nombres de la tercera columna, pero suena {n1}: {n2}. La cejilla solo cambia el nombre.', { n1: N(ton, bm), n2: FIGURA.map(([iv, q]) => AC(ton + iv, q, bm)).join(' – ') }, 'tenue');
          tabla.querySelectorAll('.oir').forEach(b => b.addEventListener('click', async () => {
            for (const [iv, q] of FIGURA) { G.rasguear(G.postura(ton + iv, q), { vol: 0.28 }); await espera(650); }
          }));
        }
        pintar();
        A.alCambiarNotacion(pintar);
      } },
      { titulo: 'Reto', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Traduce números a acordes. Recuerda: en un tono mayor, 1, 4 y 5 son mayores; 2, 3 y 6, menores.'));
        const GR = [[0, '', '1'], [2, 'm', '2'], [4, 'm', '3'], [5, '', '4'], [7, '', '5'], [9, 'm', '6']];
        A.reto(caja, {
          id: 'figura', rondas: 6,
          pregunta() {
            const ton = FACILES[A.azar(5)], bm = bemolTon(ton);
            const g = GR[A.azar(6)];
            const resp = G.nombreAcorde(ton + g[0], g[1], bm);
            const otros = A.mezclar(GR.filter(x => x !== g)).slice(0, 3).map(x => G.nombreAcorde(ton + x[0], x[1], bm));
            const ops = A.mezclar([resp].concat(otros)).map(n => ({ v: n, html: `<b class="nn">${n}</b>` }));
            return {
              tipo: 'opcion', respuesta: resp, opciones: ops,
              texto: p('En el tono de {n1}, ¿qué acorde es el {n2}?', { n1: N(ton, bm), n2: `<b class="grado-n">${g[2]}</b>` }),
              respuestaHtml: `<b class="nn">${resp}</b>`,
              porNota: null
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Cuatro figuras que están en miles de canciones. Elige el tono con − y ＋: los números se quedan.'));
        let ton = 7;
        const ctrl = M.el('<div class="mover"><button type="button" class="paso menos" aria-label="Bajar un semitono">−</button><output class="tono-f" translate="no"></output><button type="button" class="paso mas" aria-label="Subir un semitono">＋</button><span class="cej" translate="no"></span></div>');
        caja.appendChild(ctrl);
        const zona = div(caja, '');
        const m = G.mastil(caja, { trastes: 7 });
        const FIGS = [['1 – 5 – 6 – 4', [[0, '', '1'], [7, '', '5'], [9, 'm', '6'], [5, '', '4']]],
                      ['1 – 6 – 4 – 5', [[0, '', '1'], [9, 'm', '6'], [5, '', '4'], [7, '', '5']]],
                      ['6 – 4 – 1 – 5', [[9, 'm', '6'], [5, '', '4'], [0, '', '1'], [7, '', '5']]],
                      ['1 – 4 – 5 – 4', [[0, '', '1'], [5, '', '4'], [7, '', '5'], [5, '', '4']]]];
        let rd = null, elegida = 0;
        function montar() {
          if (rd) rd.parar();
          zona.innerHTML = '';
          const bm = bemolTon(ton);
          ctrl.querySelector('.tono-f').textContent = G.nombreNota(ton, bm);
          const cj = cejillas(ton).filter(x => x[0] > 0)[0];
          ctrl.querySelector('.cej').innerHTML = FACILES.indexOf(ton) >= 0 ? t('Con posturas abiertas') : cj ? t('Cejilla en el traste {n1}, formas de {n2}', { n1: cj[0], n2: G.nombreNota(cj[1], bemolTon(cj[1])) }) : '';
          rd = A.ruedas(zona, {
            ruedas: FIGS.map(([nom, ac]) => ({ nombre: nom, acordes: ac.map(([iv, q, g]) => [ton + iv, q, g, bm]) })),
            alAcorde: a => m.postura(G.postura(a[0], a[1]), { clase: x => mod(x.midi) === mod(a[0]) ? 'casa' : 'luz' }),
            alElegir: r => { elegida = Math.max(0, FIGS.findIndex(f => f[0] === r.nombre)); }
          });
          setTimeout(() => rd.elegir(elegida), 10);
        }
        ctrl.querySelector('.menos').addEventListener('click', () => { ton = mod(ton - 1); montar(); });
        ctrl.querySelector('.mas').addEventListener('click', () => { ton = mod(ton + 1); montar(); });
        montar();
        A.alCambiarNotacion(montar);
      } }
    ]
  });

  // =====================================================================
  // 8. El modo de Mi flamenco
  // =====================================================================
  const TOQUES = [['Por arriba', 4], ['Por medio', 9], ['Granaína', 11], ['Taranta', 6]];
  const andaluza = casa => [[casa + 5, 'm'], [casa + 3, ''], [casa + 1, ''], [casa, '']].map(([pc, q]) => [mod(pc), q]);
  A.leccion({
    id: 'modo-mi', num: 8, titulo: 'La casa con la puerta a un traste',
    resumen: 'El modo de Mi flamenco: la casa es Mi y la puerta está un solo traste por encima.',
    para: {
      escena: 'Tocas la cadencia andaluza o un compás por arriba y suena a flamenco, pero no sabes qué notas usar para inventarte una falseta.',
      como: 'Una casa con la puerta a un traste: la nota de arriba, pegadita, siempre quiere caer en la casa. Ese medio tono es el quejío de la guitarra.',
      podras: ['Saber qué notas usar en tus falsetas por arriba y por medio.', 'Entender por qué la cadencia andaluza acaba en un acorde mayor.', 'Llevar el sonido flamenco a otros tonos con la cejilla.'],
      oir: { texto: 'La puerta, {n1}, cae en la casa, {n2}. Y luego la cadencia andaluza entera.', fn: () => A.acordes([[5, ''], [4, ''], [9, 'm'], [7, ''], [5, ''], [4, '']], 1.0) },
      vals: () => ({ n1: AC(5, ''), n2: AC(4, '') })
    },
    pasos: [
      { titulo: 'Descubre', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Con un bordón de {n1} sonando, toca la 6ª cuerda al aire ({n1}) y en el traste 1 ({n2}), una y otra vez. Ese medio tono que cae sobre la casa es lo que suena a flamenco.', { n1: N(4), n2: N(5) }));
        const m = G.mastil(caja, { trastes: 5 });
        const texto = div(caja, 'explica');
        const f = fila(caja);
        let bordon = null;
        const parar = () => { if (bordon) { bordon.parar(); bordon = null; } };
        f.appendChild(boton('▶ <span>Puerta y casa</span>', async () => {
          parar();
          m.marcar([{ c: 6, t: 0, texto: G.nombreNota(40), clase: 'casa', relleno: true }, { c: 6, t: 1, texto: G.nombreNota(41), clase: 'puerta' }]);
          bordon = G.bordon([40, 47, 52], { vol: 0.28, ciclo: 2.4 });
          await espera(700);
          for (const mm of [41, 40, 41, 40, 41, 41, 40]) { G.pulsar(mm + 12); m.destello(6, mm - 40); await espera(mm === 41 ? 380 : 700); }
          setTimeout(parar, 1500);
          texto.innerHTML = p('La casa es {n1}. La puerta, {n2}, a un solo traste por encima. En una escala mayor la nota de al lado de la casa está a dos trastes; aquí, a uno. Ese es el secreto.', { n1: N(4), n2: N(5) });
        }));
        f.appendChild(boton('▶ <span>La escala del modo de Mi</span>', async () => {
          parar();
          const ESC = [[6, 0], [6, 1], [6, 3], [6, 4], [5, 0], [5, 2], [5, 3], [4, 0], [4, 2]];
          m.marcar(ESC.map(([c, tr]) => { const pc = mod(G.midi(c, tr)); return { c, t: tr, texto: G.nombreNota(pc, false), clase: pc === 4 ? 'casa' : pc === 5 ? 'puerta' : (pc === 7 || pc === 8) ? 'interruptor' : 'luz' }; }));
          bordon = G.bordon([40, 47], { vol: 0.25, ciclo: 2.4 });
          await espera(600);
          for (const [c, tr] of ESC) { G.pulsar(G.midi(c, tr)); m.destello(c, tr); await espera(360); }
          setTimeout(parar, 1200);
          texto.innerHTML = p('Y tiene las dos terceras: {n1} y {n2} (lección 5). Por eso suena mayor y menor a la vez.', { n1: N(7), n2: N(8, false) });
        }));
        M.on('oculta', parar);
      } },
      { titulo: 'Mira y escucha', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('La cadencia andaluza baja escalón a escalón hasta la casa. Mira los bajos: el último escalón es el más corto, un traste. Es la puerta.'));
        const sel = div(caja, 'fila-botones');
        const m = G.mastil(caja, { trastes: 8 });
        const texto = div(caja, 'explica');
        let casa = 4;
        TOQUES.forEach(([nom, pc]) => sel.appendChild(boton(`<span>${t(nom)}</span> <small translate="no">(${G.nombreNota(pc, false)})</small>`, () => { casa = pc; pintar(true); })));
        function bajo(pc) {   // posición del bajo en la 6ª o 5ª cuerda, trastes 0..7
          const f6 = mod(pc - G.AIRE[6]), f5 = mod(pc - G.AIRE[5]);
          return f6 <= f5 || f5 > 7 ? { c: 6, t: f6 } : { c: 5, t: f5 };
        }
        async function pintar(sonar) {
          sel.querySelectorAll('.boton').forEach((b, k) => b.classList.toggle('activo', TOQUES[k][1] === casa));
          const ac = andaluza(casa);
          // bajos en la misma cuerda para que se vean los escalones: la de la casa
          const c0 = bajo(casa).c;
          const pts = ac.map(([pc]) => { let tr = mod(pc - G.AIRE[c0]); if (tr < mod(casa - G.AIRE[c0])) tr += 12; return { c: c0, t: tr }; });
          m.marcar(pts.map((x, k) => ({ c: x.c, t: x.t, texto: G.nombreNota(G.midi(x.c, x.t), false), clase: k === 3 ? 'casa' : k === 2 ? 'puerta' : 'luz' })));
          m.linea(pts, 'escalera');
          texto.innerHTML = p('{n1}: los bajos bajan {n2}, {n3}, {n4} y {n5}. La casa es {n6} mayor, no {n7} menor, y la puerta es {n8}.', {
            n1: `<b>${t(TOQUES.find(x => x[1] === casa)[0])}</b>`,
            n2: N(ac[0][0], false), n3: N(ac[1][0], false), n4: N(ac[2][0], ac[2][0] === 10), n5: N(casa, false), n6: AC(casa, '', false), n7: AC(ac[0][0], 'm', false), n8: AC(ac[2][0], '', ac[2][0] === 10)
          });
          if (!sonar) return;
          for (let k = 0; k < 4; k++) { G.pulsar(G.midi(pts[k].c, pts[k].t)); G.rasguear(G.postura(ac[k][0], ac[k][1]), { t: M.ctx().currentTime + 0.08, vol: 0.24 }); m.destello(pts[k].c, pts[k].t); await espera(1000); }
        }
        pintar(false);
        sel.firstChild.classList.add('activo');
        A.alCambiarNotacion(() => pintar(false));
      } },
      { titulo: 'Reto', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Casa y puerta en los cuatro toques. La puerta siempre está un traste por encima de la casa.'));
        A.reto(caja, {
          id: 'modo-mi', rondas: 6,
          pregunta(i) {
            const [nom, casa] = TOQUES[A.azar(4)];
            const puerta = mod(casa + 1);
            if (i % 2 === 0) return {
              tipo: 'nota', respuesta: puerta, bemol: true,
              texto: p('Toque {n1}: la casa es {n2}. ¿Cuál es la puerta?', { n1: `<b>${t(nom)}</b>`, n2: N(casa, false) }),
              respuestaHtml: N(puerta, true),
              sonar: () => G.rasguear(G.postura(casa, ''))
            };
            return {
              tipo: 'nota', respuesta: casa, bemol: false,
              texto: p('Escucha: puerta y casa. Si la puerta es {n1}, ¿dónde está la casa?', { n1: N(puerta, true) }),
              respuestaHtml: N(casa, false),
              sonar: () => { G.rasguear(G.postura(puerta, '')); setTimeout(() => G.rasguear(G.postura(casa, '')), 900); }
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(caja) {
        caja.insertAdjacentHTML('beforeend', p('Ruedas flamencas. Fíjate en que todas acaban bajando un traste hasta la casa.'));
        const m = G.mastil(caja, { trastes: 5 });
        A.ruedas(caja, {
          tempo: 96,
          ruedas: [
            { nombre: t('Andaluza por arriba'), acordes: andaluza(4).map(a => a.concat([null, false])) },
            { nombre: t('Andaluza por medio'), acordes: andaluza(9).map(a => a.concat([null, a[0] === 10])) },
            { nombre: t('Remate: puerta y casa'), acordes: [[5, ''], [4, ''], [5, ''], [4, '']], nota: () => t('Solo la puerta y la casa: {n1} – {n2}. Así cierran muchos compases por arriba.', { n1: AC(5, ''), n2: AC(4, '') }) },
            { nombre: t('Granaína'), acordes: andaluza(11).map(a => a.concat([null, false])) }
          ],
          alAcorde: (a, i, r) => m.postura(G.postura(a[0], a[1]), { clase: x => mod(x.midi) === mod(a[0]) ? 'casa' : 'luz' })
        });
      } }
    ]
  });
})();
