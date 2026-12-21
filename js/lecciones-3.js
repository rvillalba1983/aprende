/*
 * lecciones-3.js — Aprende: lecciones 9 a 11, improvisación (Lito, 20-dic):
 * la pentatónica, apuntar a las notas del acorde y pregunta y respuesta.
 * Todo en la «caja» de la pentatónica menor: la misma figura de 4 trastes que se mueve por el mástil.
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, posiciones, div, fila, espera } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const PENTA = [0, 3, 5, 7, 10];              // pentatónica menor
  const QUITADAS = [2, 8];                     // las dos notas de la escala menor que se quitan
  const pentaDe = r => PENTA.map(i => mod(r + i));
  const trasteCaja = r => { const f = mod(r - G.AIRE[6]); return f < 3 ? f + 12 : f; };   // la caja empieza donde está la casa en la 6ª
  const bm = r => [0, 2, 5, 7].indexOf(mod(r)) >= 0;      // Do, Re, Fa y Sol menor se escriben con bemoles
  const TONOS = [9, 4, 2, 7, 0];

  // la caja: puntos del mástil y notas MIDI ordenadas
  function caja(r, clase) {
    const f = trasteCaja(r);
    const pts = posiciones(pentaDe(r), f, f + 3, { bemol: bm(r), clase: clase || (pc => pc === mod(r) ? 'casa' : 'luz') });
    const ms = Array.from(new Set(pts.map(x => G.midi(x.c, x.t)))).sort((a, b) => a - b);
    return { pts, ms, f };
  }
  const donde = (r, m) => { const f = trasteCaja(r); for (let c = 6; c >= 1; c--) { const tr = m - G.AIRE[c]; if (tr >= f && tr <= f + 3) return { c, t: tr }; } return null; };

  // una frase al azar por la caja que termina en la nota pc
  function inventar(ms, fin, largo) {
    let i = Math.floor(ms.length / 2) + A.azar(3) - 1;
    const out = [];
    const ritmos = [0.25, 0.25, 0.25, 0.5, 0.375, 0.125];
    for (let k = 0; k < (largo || 5); k++) {
      out.push([ms[i], ritmos[A.azar(ritmos.length)]]);
      i = Math.max(0, Math.min(ms.length - 1, i + [-2, -1, -1, 1, 1, 2][A.azar(6)]));
    }
    // la última: la nota fin más cercana
    const ult = out[out.length - 1][0];
    const cand = ms.filter(m => mod(m) === mod(fin)).sort((a, b) => Math.abs(a - ult) - Math.abs(b - ult));
    out.push([cand[0], 0.9]);
    return out;
  }
  // toca una frase y la enciende en el mástil
  function tocarFrase(mas, r, frase, t0) {
    const ctx = M.ctx();
    const ini = t0 || ctx.currentTime + 0.05;
    const fin = A.frase(frase, { t: ini, vol: 0.45 });
    let tt = ini;
    frase.forEach(([m, d]) => {
      const pos = donde(r, m);
      if (pos) setTimeout(() => mas.destello(pos.c, pos.t), Math.max(0, (tt - ctx.currentTime) * 1000));
      tt += d;
    });
    return fin;
  }

  A.caja = caja; A.trasteCaja = trasteCaja; A.tocarFrase = tocarFrase;

  // =====================================================================
  // 9. La pentatónica: cinco notas que no chirrían
  // =====================================================================
  A.leccion({
    id: 'pentatonica', titulo: 'Cinco notas que no chirrían',
    resumen: 'La pentatónica: quitas dos notas de la escala y te queda una caja para improvisar sin miedo, que se mueve entera por el mástil.',
    para: {
      escena: 'Suena una base, te apetece hacer un solo y no te atreves porque temes meter una nota que chirríe.',
      como: 'Es un camino con barandillas: de las siete notas quitas las dos que más tropiezan y te quedan cinco que casi nunca fallan.',
      podras: ['Improvisar sobre una rueda de acordes sin miedo a fallar.', 'Llevar la misma caja a cualquier tono moviéndola por el mástil.', 'Saber qué dos notas añadir cuando quieras más color.'],
      oir: { texto: 'Un bordón de {n1} y la app improvisando solo con las cinco notas. Ni una suena mal.', fn: () => {
        const b = G.bordon([45, 52, 57], { vol: 0.22, ciclo: 2.4 });
        const { ms } = caja(9);
        let tt = M.ctx().currentTime + 0.6;
        for (let k = 0; k < 3; k++) tt = A.frase(inventar(ms, k === 2 ? 9 : [4, 0, 7][A.azar(3)], 5), { t: tt, vol: 0.42 }) + 0.4;
        setTimeout(() => b.parar(), (tt - M.ctx().currentTime + 1) * 1000);
      } },
      vals: () => ({ n1: N(9) })
    },
    pasos: [
      { titulo: 'Descubre', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La escala de {n1} menor tiene siete notas. Quita dos, {n2} y {n3}: son las que se pegan a otras a un solo traste y, si caen en mal sitio, chirrían. Te quedan cinco: la pentatónica.', { n1: N(9), n2: N(11), n3: N(5) }));
        const m = G.mastil(cj, { trastes: 12 });
        const texto = div(cj, 'explica');
        const f = fila(cj);
        let bord = null;
        const parar = () => { if (bord) { bord.parar(); bord = null; } };
        const pintarCaja = () => m.marcar(caja(9).pts);
        pintarCaja();
        f.appendChild(boton('▶ <span>Las siete notas</span>', async () => {
          parar();
          const ESC = [[6, 5], [6, 7], [6, 8], [5, 5], [5, 7], [5, 8], [4, 5], [4, 7]];
          m.marcar(ESC.map(([c, tr]) => { const pc = mod(G.midi(c, tr)); return { c, t: tr, texto: G.nombreNota(pc), clase: pc === 9 ? 'casa' : (pc === 11 || pc === 5) ? 'puerta' : 'luz' }; }));
          bord = G.bordon([45, 52], { vol: 0.22, ciclo: 2.4 });
          await espera(500);
          for (const [c, tr] of ESC) { G.pulsar(G.midi(c, tr)); m.destello(c, tr); await espera(360); }
          setTimeout(parar, 1000);
          texto.innerHTML = p('Las dos rosas son {n1} y {n2}: cada una está a un traste de una vecina. Son las que quitamos.', { n1: N(11), n2: N(5) });
        }));
        f.appendChild(boton('▶ <span>Solo las cinco</span>', async () => {
          parar(); pintarCaja();
          bord = G.bordon([45, 52], { vol: 0.22, ciclo: 2.4 });
          await espera(500);
          for (const x of caja(9).pts.slice().sort((a, b) => G.midi(a.c, a.t) - G.midi(b.c, b.t))) { G.pulsar(G.midi(x.c, x.t)); m.destello(x.c, x.t); await espera(330); }
          setTimeout(parar, 1000);
          texto.innerHTML = p('Esta es la caja: dos notas por cuerda, en cuatro trastes, con la casa ({n1}) en la 6ª cuerda. Aprende el dibujo con los dedos, no los nombres.', { n1: N(9) });
        }));
        f.appendChild(boton('▶ <span>La app improvisa</span>', () => {
          parar(); pintarCaja();
          bord = G.bordon([45, 52, 57], { vol: 0.22, ciclo: 2.4 });
          const { ms } = caja(9);
          let tt = M.ctx().currentTime + 0.6;
          for (let k = 0; k < 4; k++) tt = tocarFrase(m, 9, inventar(ms, k === 3 ? 9 : [4, 0, 7, 2][A.azar(4)], 5), tt) + 0.35;
          setTimeout(parar, (tt - M.ctx().currentTime + 1) * 1000);
          texto.innerHTML = p('Notas al azar dentro de la caja, y todas encajan. Eso es lo que te da la pentatónica: libertad sin miedo.');
        }));
        M.on('oculta', parar);
      } },
      { titulo: 'Mira y escucha', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La caja se mueve entera. Busca la casa en la 6ª cuerda y pon ahí el primer dedo: el dibujo es el mismo en todos los tonos. Pon el bordón y toca encima pulsando el mástil, o con tu guitarra.'));
        const sel = div(cj, 'fila-botones tonos');
        const m = G.mastil(cj, { trastes: 15 });
        const texto = div(cj, 'explica');
        const f = fila(cj);
        let r = 9, bord = null;
        const parar = () => { if (bord) { bord.parar(); bord = null; bb.classList.remove('activo'); } };
        TONOS.forEach(pc => sel.appendChild(boton(`<span translate="no">${G.nombreNota(pc, bm(pc))}m</span>`, () => { r = pc; pintar(); if (bord) { parar(); ponerBordon(); } })));
        function ponerBordon() { const b0 = 40 + mod(r - 4); bord = G.bordon([b0, b0 + 7, b0 + 12], { vol: 0.2, ciclo: 2.4 }); bb.classList.add('activo'); }
        const bb = boton('🎵 <span>Bordón para tocar encima</span>', () => { if (bord) parar(); else ponerBordon(); });
        f.appendChild(bb);
        function pintar() {
          sel.querySelectorAll('.boton').forEach((b, k) => b.classList.toggle('activo', TONOS[k] === r));
          const c = caja(r);
          m.marcar(c.pts);
          texto.innerHTML = p('{n1} menor: la casa está en el traste {n2} de la 6ª cuerda y la caja ocupa del traste {n2} al {n3}. Notas: {n4}.', { n1: N(r, bm(r)), n2: `<b>${c.f}</b>`, n3: `<b>${c.f + 3}</b>`, n4: pentaDe(r).map(pc => N(pc, bm(r))).join(' ') });
        }
        pintar();
        A.alCambiarNotacion(pintar);
        M.on('oculta', parar);
      } },
      { titulo: 'Reto', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Seis preguntas. Responde tocando en la guitarra o pulsando la nota.'));
        A.reto(cj, {
          id: 'pentatonica', rondas: 6,
          pregunta(i) {
            const r = TONOS[A.azar(TONOS.length)];
            const ps = pentaDe(r);
            if (i % 2 === 0) return {
              tipo: 'nota', bemol: bm(r), respuesta: ps[1],
              comprobar: pc => ps.indexOf(pc) > 0,
              texto: p('Toca una nota de la pentatónica de {n1} menor que no sea la casa.', { n1: N(r, bm(r)) }),
              respuestaHtml: ps.slice(1).map(pc => N(pc, bm(r))).join(' '),
              sonar: () => G.rasguear(G.postura(r, 'm'))
            };
            const qs = QUITADAS.map(x => mod(r + x));
            return {
              tipo: 'nota', bemol: bm(r), respuesta: qs[0],
              comprobar: pc => qs.indexOf(pc) >= 0,
              texto: p('En la escala de {n1} menor, ¿qué nota se quita para hacer la pentatónica? (vale cualquiera de las dos)', { n1: N(r, bm(r)) }),
              respuestaHtml: qs.map(pc => N(pc, bm(r))).join(' / '),
              sonar: () => G.rasguear(G.postura(r, 'm'))
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pon una rueda y toca en tu guitarra las notas encendidas. Empieza con dos o tres notas y repítelas con calma: improvisar no es correr.'));
        const m = G.mastil(cj, { trastes: 15 });
        A.ruedas(cj, {
          tempo: 88,
          ruedas: [
            { nombre: t('Blues en La'), r: 9, acordes: [[9, '7'], [2, '7'], [9, '7'], [4, '7']], nota: () => t('Caja de {n1} menor, en el traste 5.', { n1: N(9) }) },
            { nombre: t('Pop (I – V – vi – IV)'), r: 9, acordes: [[0, ''], [7, ''], [9, 'm'], [5, '']], nota: () => t('Está en {n1} mayor, y su relativo es {n2} menor (lección 3): la misma caja sirve.', { n1: N(0), n2: N(9) }) },
            { nombre: t('Rock en Mi'), r: 4, acordes: [[4, 'm'], [7, ''], [9, ''], [4, 'm']], nota: () => t('Caja de {n1} menor, en el traste 12 (o al aire).', { n1: N(4) }) },
            { nombre: t('Balada en Re menor'), r: 2, acordes: [[2, 'm'], [10, ''], [0, ''], [2, 'm']], nota: () => t('Caja de {n1} menor, en el traste 10.', { n1: N(2, true) }) }
          ],
          alElegir: rd => m.marcar(caja(rd.r).pts)
        });
      } }
    ]
  });

  // =====================================================================
  // 10. Apunta a las notas del acorde
  // =====================================================================
  const TRIADA = (pc, q) => q === 'm' ? [pc, pc + 3, pc + 7].map(mod) : [pc, pc + 4, pc + 7].map(mod);
  const conAcorde = (r, a) => {
    const tri = TRIADA(a[0], a[1]);
    const f = trasteCaja(r);
    const pts = caja(r, pc => tri.indexOf(pc) >= 0 ? (pc === mod(a[0]) ? 'casa' : 'luz') : 'tenue').pts;
    // notas del acorde que no están en la pentatónica: también se ven (en rosa)
    posiciones(tri.filter(pc => pentaDe(r).indexOf(pc) < 0), f, f + 3, { bemol: bm(r), clase: () => 'nueva' }).forEach(x => pts.push(x));
    return pts;
  };
  A.conAcorde = conAcorde; A.TRIADA = TRIADA;
  A.leccion({
    id: 'apuntar', titulo: 'Las piedras del río',
    resumen: 'Apunta a las notas del acorde que suena: tus frases dejan de sonar a escala y empiezan a decir algo.',
    para: {
      escena: 'Tu solo usa las notas buenas, pero suena a escala subiendo y bajando, sin decir nada.',
      como: 'Las notas del acorde son las piedras del río donde apoyas el pie; las demás son el agua que cruzas de paso. Si pisas en el agua, te mojas.',
      podras: ['Que tus frases sigan los cambios de acorde y suenen a melodía.', 'Elegir en qué nota terminar cada frase.', 'Ver en el mástil, en cada momento, las notas que mandan.'],
      oir: { texto: 'Sobre {n1}, la misma frase dos veces: primero acaba en {n2}, una piedra; luego en {n3}, en el agua. La segunda se queda colgando.', fn: () => {
        const fr = [[57, .25], [60, .25], [62, .25], [60, .25], [57, .25]];
        const t0 = M.ctx().currentTime + 0.05;
        G.rasguear(G.postura(9, 'm'), { t: t0, vol: 0.2 });
        let tt = A.frase(fr.concat([[52, .9]]), { t: t0 + 0.3 });
        G.rasguear(G.postura(9, 'm'), { t: tt + 0.5, vol: 0.2 });
        A.frase(fr.concat([[50, .9]]), { t: tt + 0.8 });
      } },
      vals: () => ({ n1: AC(9, 'm'), n2: N(4), n3: N(2) })
    },
    pasos: [
      { titulo: 'Descubre', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('En la caja de {n1} menor, mientras suena {n2}, enciende solo sus tres notas: {n3}, {n4} y {n5}. Las demás se quedan en gris: sirven para pasar, no para pararse.', { n1: N(9), n2: AC(9, 'm'), n3: N(9), n4: N(0), n5: N(4) }));
        const m = G.mastil(cj, { trastes: 12 });
        const texto = div(cj, 'explica');
        const f = fila(cj);
        m.marcar(conAcorde(9, [9, 'm']));
        const fr = [[57, .25], [60, .25], [62, .25], [60, .25], [57, .25]];
        function prueba(ult, bien) {
          m.marcar(conAcorde(9, [9, 'm']));
          const t0 = M.ctx().currentTime + 0.05;
          G.rasguear(G.postura(9, 'm'), { t: t0, vol: 0.22 });
          tocarFrase(m, 9, fr.concat([[ult, 1]]), t0 + 0.3);
          texto.innerHTML = bien ? p('Acaba en {n1}, una nota del acorde: suena a punto y aparte.', { n1: N(ult) }) : p('Acaba en {n1}, que no es del acorde: suena a que falta algo. No está mal, pero no es un final.', { n1: N(ult) });
        }
        f.appendChild(boton('▶ <span>Acabar en una piedra</span>', () => prueba(52, true)));
        f.appendChild(boton('▶ <span>Acabar en el agua</span>', () => prueba(50, false)));
      } },
      { titulo: 'Mira y escucha', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige un acorde y mira cómo cambian las piedras dentro de la misma caja. Si una nota del acorde no está en la pentatónica, sale en rosa: es un color extra que puedes tomar prestado.'));
        const ACS = [[9, 'm'], [2, 'm'], [0, ''], [7, ''], [5, ''], [4, '']];
        const sel = div(cj, 'fila-botones');
        const m = G.mastil(cj, { trastes: 12 });
        const texto = div(cj, 'explica');
        let a = ACS[0];
        ACS.forEach(x => sel.appendChild(boton(`<span translate="no">${G.nombreAcorde(x[0], x[1])}</span>`, () => { a = x; pintar(true); })));
        function pintar(sonar) {
          sel.querySelectorAll('.boton').forEach((b, k) => b.classList.toggle('activo', ACS[k] === a));
          m.marcar(conAcorde(9, a));
          const tri = TRIADA(a[0], a[1]);
          texto.innerHTML = p('{n1}: sus notas son {n2}. Esas son ahora las piedras.', { n1: AC(a[0], a[1]), n2: tri.map(pc => N(pc)).join(' ') });
          if (sonar) G.rasguear(G.postura(a[0], a[1]), { vol: 0.28 });
        }
        pintar(false);
        A.alCambiarNotacion(() => pintar(false));
      } },
      { titulo: 'Reto', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena un acorde. Toca una de sus tres notas, la que quieras, en cualquier cuerda.'));
        const ACS = [[9, 'm'], [0, ''], [2, 'm'], [4, 'm'], [7, ''], [5, ''], [4, ''], [2, '']];
        A.reto(cj, {
          id: 'apuntar', rondas: 6,
          pregunta() {
            const a = ACS[A.azar(ACS.length)];
            const tri = TRIADA(a[0], a[1]);
            const bmA = G.bemolAcorde(a[0], a[1]);
            return {
              tipo: 'nota', bemol: bmA, respuesta: tri[0],
              comprobar: pc => tri.indexOf(pc) >= 0,
              texto: p('Suena {n1}. Pisa una piedra: toca una nota del acorde.', { n1: AC(a[0], a[1]) }),
              respuestaHtml: tri.map(pc => N(pc, bmA)).join(' '),
              sonar: () => G.rasguear(G.postura(a[0], a[1]))
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Ahora en movimiento: pon una rueda y mira cómo se encienden las piedras de cada acorde mientras suena. Regla de oro: cuando cambie el acorde, cae en una nota encendida.'));
        const m = G.mastil(cj, { trastes: 12 });
        A.ruedas(cj, {
          tempo: 76,
          ruedas: [
            { nombre: t('Pop (I – V – vi – IV)'), acordes: [[0, ''], [7, ''], [9, 'm'], [5, '']] },
            { nombre: t('Menor que gira'), acordes: [[9, 'm'], [2, 'm'], [0, ''], [7, '']] },
            { nombre: t('Cadencia andaluza'), acordes: [[9, 'm'], [7, ''], [5, ''], [4, '']], nota: () => t('En {n1} sale en rosa {n2}: no está en la pentatónica, pero es la nota que hace sonar flamenco ese acorde. Tómala prestada.', { n1: AC(4, ''), n2: N(8, false) }) }
          ],
          alElegir: rd => m.marcar(conAcorde(9, rd.acordes[0])),
          alAcorde: a => m.marcar(conAcorde(9, a))
        });
      } }
    ]
  });

  // =====================================================================
  // 11. Pregunta y respuesta
  // =====================================================================
  A.leccion({
    id: 'pregunta', titulo: 'Improvisar es conversar',
    resumen: 'Pregunta y respuesta: frases cortas, silencios, y un final que deja la puerta abierta o la cierra.',
    para: {
      escena: 'Te pones a improvisar, te salen notas sin parar, sin respirar, y a los diez segundos ya no sabes qué tocar.',
      como: 'Improvisar es conversar: dices algo corto, callas y te contestas. Una frase que acaba fuera de casa pregunta; una que acaba en casa responde.',
      podras: ['Hacer frases cortas con principio y final.', 'Dejar silencios que dan sentido a lo que tocas.', 'Contestar a otro músico, o a la app, en una conversación de guitarras.'],
      oir: { texto: 'Una pregunta que acaba en {n1} y su respuesta, que vuelve a {n2}.', fn: () => {
        const tt = A.frase([[57, .25], [60, .25], [62, .5], [64, 1]]);
        A.frase([[67, .25], [64, .25], [62, .5], [60, .25], [57, 1]], { t: tt + 0.5 });
      } },
      vals: () => ({ n1: N(4), n2: N(9) })
    },
    pasos: [
      { titulo: 'Descubre', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Escucha las dos frases. Son casi iguales; solo cambia la última nota. La que acaba fuera de casa deja la puerta abierta. La que acaba en {n1} la cierra.', { n1: N(9) }));
        const m = G.mastil(cj, { trastes: 12 });
        const texto = div(cj, 'explica');
        const f = fila(cj);
        m.marcar(caja(9).pts);
        f.appendChild(boton('▶ <span>Pregunta</span>', () => {
          m.marcar(caja(9).pts);
          tocarFrase(m, 9, [[57, .25], [60, .25], [62, .25], [60, .25], [64, 1]]);
          texto.innerHTML = p('Acaba en {n1}: suena a que alguien tiene que contestar.', { n1: N(4) });
        }));
        f.appendChild(boton('▶ <span>Respuesta</span>', () => {
          m.marcar(caja(9).pts);
          tocarFrase(m, 9, [[64, .25], [62, .25], [60, .25], [62, .25], [57, 1]]);
          texto.innerHTML = p('Acaba en {n1}, la casa: suena a punto final.', { n1: N(9) });
        }));
        f.appendChild(boton('▶ <span>Las dos, con silencio en medio</span>', () => {
          m.marcar(caja(9).pts);
          const tt = tocarFrase(m, 9, [[57, .25], [60, .25], [62, .25], [60, .25], [64, 1]]);
          tocarFrase(m, 9, [[64, .25], [62, .25], [60, .25], [62, .25], [57, 1]], tt + 0.8);
          texto.innerHTML = p('El silencio de en medio también es música: es el momento en que la otra persona piensa su respuesta.');
        }));
      } },
      { titulo: 'Mira y escucha', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La app pregunta y tú respondes. Cuatro turnos: escucha su frase y, en el silencio, contesta con tu guitarra acabando en {n1}. No hace falta que sea larga: tres notas bastan.', { n1: N(9) }));
        const m = G.mastil(cj, { trastes: 12 });
        const turno = div(cj, 'explica turno');
        const f = fila(cj);
        let vivo = false, bord = null, ids = [];
        m.marcar(caja(9).pts);
        function parar() { vivo = false; ids.forEach(clearTimeout); ids = []; if (bord) { bord.parar(); bord = null; } b.innerHTML = '▶ <span>' + t('Empezar la conversación') + '</span>'; turno.innerHTML = ''; }
        const b = boton('▶ <span>Empezar la conversación</span>', () => {
          if (vivo) { parar(); return; }
          vivo = true; b.innerHTML = '■ <span>' + t('Parar') + '</span>';
          bord = G.bordon([45, 52, 57], { vol: 0.2, ciclo: 2.4 });
          const { ms } = caja(9);
          let tt = M.ctx().currentTime + 1;
          for (let k = 0; k < 4; k++) {
            const ini = tt;
            const fr = inventar(ms, [4, 0, 7, 2][A.azar(4)], 4);
            tt = tocarFrase(m, 9, fr, ini);
            const hueco = tt - ini + 0.6;
            ids.push(setTimeout(() => { turno.innerHTML = p('La app pregunta…'); }, (ini - M.ctx().currentTime) * 1000));
            ids.push(setTimeout(() => { turno.innerHTML = p('Tu turno: responde y acaba en {n1}.', { n1: N(9) }, 'tu-turno'); }, (tt - M.ctx().currentTime) * 1000));
            tt += hueco + 0.4;
          }
          ids.push(setTimeout(() => { parar(); turno.innerHTML = p('Fin. Repite cuando quieras: cada vez pregunta otra cosa.'); }, (tt - M.ctx().currentTime) * 1000));
        });
        f.appendChild(b);
        M.on('oculta', parar);
      } },
      { titulo: 'Reto', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena {n1} y luego una frase. ¿Pregunta o respuesta? Fíjate solo en la última nota.', { n1: AC(9, 'm') }));
        const { ms } = caja(9);
        A.reto(cj, {
          id: 'pregunta', rondas: 6,
          pregunta() {
            const resp = A.azar(2) === 0;
            const fr = inventar(ms, resp ? 9 : [4, 0, 2, 7][A.azar(4)], 4);
            const sonar = () => { const t0 = M.ctx().currentTime + 0.05; G.rasguear(G.postura(9, 'm'), { t: t0, vol: 0.2 }); A.frase(fr, { t: t0 + 0.7, vol: 0.45 }); };
            return {
              tipo: 'opcion', respuesta: resp ? 'r' : 'p',
              opciones: [{ v: 'p', texto: 'Pregunta (se queda abierta)' }, { v: 'r', texto: 'Respuesta (vuelve a casa)' }],
              texto: p('¿Esta frase pregunta o responde?'),
              respuestaHtml: t(resp ? 'una respuesta' : 'una pregunta'),
              explicar: p('Acababa en {n1}.', { n1: N(fr[fr.length - 1][0]) }),
              sonar
            };
          }
        });
      } },
      { titulo: 'Úsalo', crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Turnos de dos acordes: en el primero pregunta (acaba en cualquier nota encendida que no sea la casa) y en el segundo responde (acaba en {n1}). Si tocas con alguien, uno pregunta y el otro responde.', { n1: N(9) }));
        const m = G.mastil(cj, { trastes: 12 });
        m.marcar(caja(9).pts);
        A.ruedas(cj, {
          tempo: 80,
          ruedas: [
            { nombre: t('Menor que gira'), acordes: [[9, 'm'], [2, 'm'], [0, ''], [7, '']] },
            { nombre: t('Blues en La'), acordes: [[9, '7'], [2, '7'], [9, '7'], [4, '7']] },
            { nombre: t('Pop (I – V – vi – IV)'), acordes: [[0, ''], [7, ''], [9, 'm'], [5, '']] }
          ],
          alAcorde: (a, i) => { const tu = i % 2 === 0; M.aviso(t(tu ? 'Pregunta' : 'Responde'), 900); }
        });
      } }
    ]
  });
})();
