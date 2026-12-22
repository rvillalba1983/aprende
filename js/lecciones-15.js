/*
 * lecciones-15.js — Aprende: improvisar desde la melodía, dónde entra la frase y tres trucos para que una canción
 * respire: el reloj de los acordes, estrofa y estribillo, y el puente (Lito, 22-dic).
 * Usa A.tiraAcordes, A.pasada y A.enTono (lecciones-9.js) y A.elige (lecciones-10.js).
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;
  const { t, p, boton, div, fila } = A;
  const N = G.nota, AC = G.acorde, mod = G.mod;
  const nombre = a => G.nombreAcorde(a[0], a[1], a[3]);
  const nombres = l => l.map(nombre).join(' · ');
  const LAm = [9, 'm'], DO = [0, ''], FA = [5, ''], SOL = [7, ''];
  const largo = fr => fr.reduce((s, x) => s + x[1], 0);
  const suenan = fr => fr.filter(x => x[0] != null).length;
  const activo = (bs, k) => bs.forEach((b, i) => { b.classList.toggle('activo', i === k); b.setAttribute('aria-pressed', i === k); });
  const avisa = (el, pl, v) => { el.innerHTML = p(pl, v, 'tu-turno'); };
  // cuenta las vueltas de una rueda: si se para, la siguiente vez empieza por la primera
  function vueltas(fn) {
    let v = -1, ultima = 0;
    return {
      cero() { v = -1; },
      acorde(i) {
        const ya = performance.now();
        if (ya - ultima > 4500) v = -1;
        ultima = ya;
        if (!i) fn(++v);
      }
    };
  }
  // enciende una barra del dibujo con cada nota
  function luces(fr, o) {
    const out = [];
    let seg = o.t || 0, k = o.desde || 0;
    fr.forEach(([m, d]) => { if (m != null) { const i = k++; out.push([seg, () => { if (o.dib) o.dib.ahora(i); if (o.m) o.m.destello(...sitio(m)); }]); } seg += d; });
    return out;
  }
  // dónde está cada nota sin salir de los primeros trastes
  const sitio = m => m >= 64 ? [1, m - 64] : m >= 59 ? [2, m - 59] : [3, m - 55];

  Object.assign(A, { activo, avisa, vueltas, luces, sitio });      // las usan también las lecciones 16

  // =====================================================================
  // Contar la canción con otras palabras
  // =====================================================================
  const CANCION = [DO, SOL, FA, DO], COMPAS = 2;                                  // segundos por acorde
  const CLAVES = [67, 62, 65, 64];                                               // la nota importante de cada acorde
  const VERSIONES = [
    [[[67, 2]], [[62, 2]], [[65, 2]], [[64, 2]]],
    [[[67, 0.75], [69, 0.25], [67, 0.5], [64, 0.5]], [[62, 1], [64, 0.5], [62, 0.5]], [[65, 0.75], [67, 0.25], [65, 0.5], [60, 0.5]], [[64, 2]]],
    [[[69, 0.2], [66, 0.2], [67, 0.6], [69, 0.25], [72, 0.25], [67, 0.25], [64, 0.25]], [[64, 0.2], [61, 0.2], [62, 0.6], [67, 0.25], [64, 0.25], [62, 0.25], [59, 0.25]],
      [[67, 0.2], [64, 0.2], [65, 0.6], [69, 0.25], [67, 0.25], [65, 0.25], [60, 0.25]], [[65, 0.2], [62, 0.2], [64, 1.6]]]
  ];
  const VER = ['Resumida', 'Tal cual', 'Adornada'];
  // una melodía por compases ([compás][nota]) con sus acordes; ks: qué compases suenan
  function tocarMelodia(frs, o) {
    o = o || {};
    const t0 = o.t || 0, acs = o.acordes || CANCION;
    const e = { acordes: [], notas: [], marcas: [] };
    let desde = o.desde || 0;
    frs.forEach((fr, k) => {
      const seg = t0 + k * COMPAS, ult = k === frs.length - 1;
      e.acordes.push([seg, acs[k], COMPAS + (ult && !o.sigue ? 0.8 : 0), 0.13]);
      e.notas.push(...A.notasDe(fr, { t: seg, vol: 0.54 }));
      if (o.casilla) e.marcas.push([seg, () => o.casilla(k)]);
      if (o.dib || o.m) e.marcas.push(...luces(fr, { t: seg, dib: o.dib, m: o.m, desde }));
      desde += suenan(fr);
    });
    return e;
  }
  const suenaMelodia = (frs, o) => A.escena(Object.assign(tocarMelodia(frs, o), { alFin: () => { if (o && o.dib) o.dib.ahora(-1); if (o && o.casilla) o.casilla(-1); } }));
  // las notas importantes en rosa y el resto en amarillo
  const pintaMelodia = (dib, frs) => dib.poner(frs.flatMap((fr, k) => fr.map(x => ({ notas: [x], clase: x[0] === CLAVES[k] ? 'cima' : '' }))));
  const claves = m => m.marcar(CLAVES.map(x => { const [c, tr] = sitio(x); return { c, t: tr, texto: G.nombreNota(x, false), clase: 'nueva' }; }));
  A.leccion({
    id: 'contar-cancion', titulo: 'Contar la canción con otras palabras',
    resumen: 'Para improvisar, parte de la melodía y no de la escala: quítale notas, adórnala, y el público la seguirá reconociendo.',
    para: {
      escena: 'Llega tu solo y tocas una escala bonita que valdría para cualquier otra canción.',
      como: 'Es contar una película a un amigo. Unas veces la resumes en tres frases y otras te entretienes en los detalles, pero siempre es la misma película.',
      podras: ['Sacar un solo de la propia melodía de la canción.', 'Saber qué notas no puedes quitar.', 'Adornar sin que se pierda el tema.'],
      oir: { texto: 'Primero la melodía y después la misma con adornos.', fn: () => { const a = tocarMelodia(VERSIONES[1], { sigue: true }), b = tocarMelodia(VERSIONES[2], { t: 8.4 }); A.escena({ acordes: a.acordes.concat(b.acordes), notas: a.notas.concat(b.notas) }); } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La misma melodía contada de tres maneras. En rosa, las notas que la sostienen: {n1}, {n2}, {n3} y {n4}. Están en las tres.', { n1: N(7), n2: N(2), n3: N(5), n4: N(4) }));
        const f = fila(cj), dib = A.contorno(cj, { alto: 140 }), texto = div(cj, 'explica'), m = G.mastil(cj, { trastes: 9 });
        const EXPL = ['Cuatro notas, una por acorde. Es el esqueleto, y aun así se reconoce.', 'La melodía entera, como la cantarías.', 'Cada nota importante llega rodeada de sus vecinas y se despide con otras. El camino cambia y las paradas no.'];
        const bs = VER.map((tx, i) => boton(`▶ <span>${tx}</span>`, () => { activo(bs, i); pintaMelodia(dib, VERSIONES[i]); texto.innerHTML = p(EXPL[i]); suenaMelodia(VERSIONES[i], { dib, m }); }));
        [1, 0, 2].forEach(i => f.appendChild(bs[i]));
        pintaMelodia(dib, VERSIONES[1]);
        const ver = () => claves(m);
        ver(); A.alCambiarNotacion(ver);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cuéntala tú. Cada casilla es un acorde: púlsala para resumir, dejarla tal cual o adornarla. Luego escucha tu versión.'));
        const mapa = div(cj, 'mapa mapa-2'), f = fila(cj), dib = A.contorno(cj, { alto: 130 }), texto = div(cj, 'explica');
        const modo = [1, 1, 0, 2];
        const frs = () => modo.map((v, k) => VERSIONES[v][k]);
        const cs = modo.map((_, k) => {
          const b = M.el('<button type="button"><i></i><span translate="no"></span></button>');
          b.addEventListener('click', () => { modo[k] = (modo[k] + 1) % 3; ver(); });
          mapa.appendChild(b);
          return b;
        });
        function ver() {
          cs.forEach((b, k) => { b.style.setProperty('--n', modo[k] + 1); b.querySelector('span').textContent = t(VER[modo[k]]); });
          pintaMelodia(dib, frs());
          const n = v => modo.filter(x => x === v).length;
          texto.innerHTML = p(n(2) === 4 ? 'Adornos en todas partes: cuesta respirar. Prueba a resumir una casilla.' : n(0) === 4 ? 'Todo resumido. Es un buen principio, y deja sitio para crecer.' : n(1) === 4 ? 'Es la melodía tal cual. Cambia una casilla y ya estás improvisando.' : 'Mezclas resumen y detalle: así habla la gente.');
        }
        const oir = () => { ver(); suenaMelodia(frs(), { dib, casilla: k => cs.forEach((b, i) => b.classList.toggle('ahora', i === k)) }); };
        f.appendChild(boton('▶ <span>Escuchar mi versión</span>', oir));
        f.appendChild(boton('🎲 <span>Otra versión</span>', () => { const antes = modo.join(); do { modo.forEach((_, k) => { modo[k] = A.azar(3); }); } while (modo.join() === antes); oir(); }));
        ver();
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena un trozo de la melodía y luego otra cosa. ¿Es la misma contada de otra manera, o es otra distinta?'));
        const OTRAS = [[[[60, 0.5], [64, 0.5], [72, 1]], [[71, 0.75], [69, 0.25], [67, 1]]], [[[64, 1], [60, 0.5], [64, 0.5]], [[67, 0.5], [71, 0.5], [74, 1]]]];
        const RESP = ['Resumida', 'Adornada', 'Otra melodía'];
        let antes = -1;
        A.reto(cj, {
          id: 'contar-cancion', rondas: 6, sinMicro: true,
          pregunta() {
            let k; do { k = A.azar(3); } while (k === antes); antes = k;
            const ini = k === 2 ? 0 : A.azar(2) * 2, corta = v => VERSIONES[v].slice(ini, ini + 2), acs = CANCION.slice(ini, ini + 2);
            const dos = k === 0 ? corta(0) : k === 1 ? corta(2) : OTRAS[A.azar(2)];
            return {
              tipo: 'opcion', respuesta: k, opciones: RESP.map((texto, v) => ({ v, texto })),
              texto: p('¿Qué ha pasado con la melodía?'), respuestaHtml: t(RESP[k]),
              sonar: () => { const a = tocarMelodia(corta(1), { acordes: acs, sigue: true }), b = tocarMelodia(dos, { acordes: acs, t: 2 * COMPAS + 0.7 }); A.escena({ acordes: a.acordes.concat(b.acordes), notas: a.notas.concat(b.notas) }); }
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Ahora con la rueda sonando. En el mástil tienes la nota importante de cada acorde: cae en ella y cuenta lo demás a tu manera. Después hazlo con una canción tuya.'));
        const turno = div(cj, 'explica turno'), m = G.mastil(cj, { trastes: 9 });
        const QUE = ['La melodía tal cual.', 'Solo las notas importantes.', 'Con adornos, sin perder las importantes.', 'Como tú quieras.'];
        const v = vueltas(n => avisa(turno, QUE[n % 4]));
        const luz = i => m.marcar(CLAVES.map((x, k) => { const [c, tr] = sitio(x); return { c, t: tr, texto: G.nombreNota(x, false), clase: k === i ? 'casa' : 'tenue' }; }));
        A.ruedas(cj, { tempo: 80, ruedas: [{ nombre: () => nombres(CANCION), acordes: CANCION }], alElegir: () => { v.cero(); turno.innerHTML = ''; claves(m); }, alAcorde: (a, i) => { v.acorde(i); luz(i); } });
      } }
    ]
  });

  // =====================================================================
  // ¿Dónde empieza la frase?
  // =====================================================================
  // la frase en corcheas: [en qué corchea, nota, cuánto dura]; dos compases de ocho corcheas
  const FRASE = [[0, 64, 0.35], [1, 62, 0.35], [2, 60, 0.6], [4, 57, 1]], CORCHEA = 0.3;
  const ENTRADAS = [[6, 'Antes', 'Entra un pulso antes que el acorde. Empuja: cuando llega el uno, tú ya estás hablando.'], [8, 'En el uno', 'Entra a la vez que el acorde. Afirma, como quien da un golpe en la mesa.'], [10, 'Después', 'Deja pasar el uno y entra. Respira, y se oye mejor el acorde.']];
  const filasFrase = ini => [
    { nombre: 'Pulso', celdas: Array.from({ length: 16 }, (_, i) => i % 2 ? '' : i / 2 % 4 + 1), clases: Array.from({ length: 16 }, (_, i) => i % 8 ? '' : 'acento') },
    { nombre: 'Frase', celdas: Array.from({ length: 16 }, (_, i) => FRASE.some(([k]) => (ini + k) % 16 === i) ? '●' : ''), clases: Array.from({ length: 16 }, (_, i) => FRASE.some(([k]) => (ini + k) % 16 === i) ? 'grave' : '') }];
  const golpeFrase = ini => (i, tt) => {
    if (i % 2 === 0) TiraRitmo.seco(tt, { vol: i % 8 ? 0.9 : 1.4, frec: i % 8 ? 2400 : 1600 });
    if (i === 8) G.rasguear(G.postura(9, 'm'), { t: tt, vol: 0.15, dur: 2.2 });
    FRASE.forEach(([k, m, d]) => { if ((ini + k) % 16 === i) G.pulsar(m, { t: tt, vol: 0.52, dur: d }); });
  };
  const entra = ini => A.escena({
    golpes: Array.from({ length: 8 }, (_, i) => [i * 2 * CORCHEA, i % 4 ? 0.9 : 1.4, i % 4 ? 2400 : 1600]), acordes: [[8 * CORCHEA, LAm, 2.6, 0.15]],
    notas: FRASE.map(([k, m, d]) => [(ini + k) * CORCHEA, m, d, 0.52])
  });
  A.leccion({
    id: 'donde-empieza', titulo: '¿Dónde empieza la frase?',
    resumen: 'La misma frase puede entrar en el uno, antes o después. Sin cambiar una nota, afirma, empuja o respira.',
    para: {
      escena: 'Todas tus frases empiezan igual: suena el acorde y entras tú, siempre en el uno.',
      como: 'Es entrar en una conversación. Puedes hablar justo cuando te toca, adelantarte un poco o dejar un silencio antes de contestar.',
      podras: ['Dar tres vidas a una frase que ya tienes.', 'Colocar mejor la letra de una estrofa.', 'Dejar de sonar siempre igual al empezar.'],
      oir: { texto: 'La misma frase, primero en el uno y luego un pulso antes.', fn: () => {
        const e = { golpes: [], acordes: [], notas: [] };
        [8, 6].forEach((ini, v) => { const s = v * 16 * CORCHEA; for (let i = 0; i < 8; i++) e.golpes.push([s + i * 2 * CORCHEA, i % 4 ? 0.9 : 1.4, i % 4 ? 2400 : 1600]); e.acordes.push([s + 8 * CORCHEA, LAm, 2.2, 0.15]); FRASE.forEach(([k, m, d]) => e.notas.push([s + (ini + k) * CORCHEA, m, d, 0.52])); });
        A.escena(e);
      } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Dos compases: el primero solo cuenta y en el segundo suena el acorde. El golpe grave es el uno. Escucha dónde entra la frase.'));
        A.ritmo(cj, { paso: CORCHEA, patrones: [1, 0, 2].map(k => ({ nombre: ENTRADAS[k][1], n: 16, linea: 8, filas: filasFrase(ENTRADAS[k][0]), golpe: golpeFrase(ENTRADAS[k][0]), texto: () => p(ENTRADAS[k][2]) })) });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Pulsa una casilla y la frase empieza ahí, también mientras suena. Prueba las que caen entre dos números: son las que menos usamos.'));
        let ini = 9, r = null;
        const texto = M.el('<div class="explica" aria-live="polite"></div>');
        const x = { nombre: 'Tocar', n: 16, linea: 8, golpe: (i, tt) => golpeFrase(ini)(i, tt), alPulsar(i) { ini = i; poner(); const c = r.tira.el.querySelectorAll('.tira-r-c')[i]; if (c) c.focus(); } };
        function poner() {
          x.filas = filasFrase(ini);
          if (r) r.tira.poner(x);
          texto.innerHTML = p(ini === 8 ? 'En el uno del acorde: firme.' : ini === 0 ? 'En el uno del compás vacío: la frase habla sola y el acorde le contesta.' : ini % 2 ? 'Entre dos golpes: entra a contratiempo y hace mover el pie.' : ini > 4 && ini < 8 ? 'Justo antes del acorde: empuja hacia él.' : ini > 8 ? 'Después del acorde: primero suena él y luego hablas tú.' : 'En el compás vacío: rellena el hueco que deja el acorde.');
        }
        poner();
        r = A.ritmo(cj, { paso: CORCHEA, patrones: [x] });
        cj.appendChild(texto);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Cuenta con los golpes: el grave es el uno. ¿La frase entra antes que el acorde, con él o después?'));
        let antes = -1;
        A.reto(cj, {
          id: 'donde-empieza', rondas: 6, sinMicro: true,
          pregunta() {
            let k; do { k = A.azar(3); } while (k === antes); antes = k;
            return {
              tipo: 'opcion', respuesta: k, opciones: ENTRADAS.map(([, texto], v) => ({ v, texto })),
              texto: p('¿Dónde ha entrado?'), respuestaHtml: t(ENTRADAS[k][1]), sonar: () => entra(ENTRADAS[k][0])
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Inventa una frase de cuatro notas y no la cambies. En cada vuelta de la rueda, cambia solo el momento de entrar.'));
        const turno = div(cj, 'explica turno'), m = G.mastil(cj, { trastes: 9 });
        const ver = () => m.marcar(A.caja(9).pts);
        const QUE = ['Entra en el uno, a la vez que el acorde.', 'Deja sonar el acorde y entra después.', 'Adelántate: empieza antes de que cambie el acorde.', 'Mezcla las tres.'];
        const v = vueltas(n => avisa(turno, QUE[n % 4]));
        A.ruedas(cj, { tempo: 80, ruedas: [[LAm, FA, DO, SOL], [LAm, [2, 'm'], LAm, [4, 'm']]].map(l => ({ nombre: () => nombres(l), acordes: l })), alElegir: () => { v.cero(); turno.innerHTML = ''; ver(); }, alAcorde: (a, i) => v.acorde(i) });
        A.alCambiarNotacion(ver);
      } }
    ]
  });

  // =====================================================================
  // El reloj de los acordes
  // =====================================================================
  const TIEMPO = 0.5, CUATRO = [DO, SOL, LAm, FA];
  // melodía de 16 tiempos que vale para las dos velocidades
  const TARAREO = [[67, 1], [67, 0.5], [69, 0.5], [67, 1], [64, 1], [62, 1], [64, 0.5], [62, 0.5], [62, 2], [64, 1], [62, 0.5], [64, 0.5], [67, 1], [64, 1], [62, 1], [60, 0.5], [62, 0.5], [60, 2]];
  // acordes con lo que dura cada uno, en tiempos: [[acorde, tiempos]…]
  function conReloj(l, o) {
    o = o || {};
    const e = { acordes: [], golpes: [], marcas: [], notas: [], alFin: () => { if (o.ver) o.ver(-1); } };
    let k = 0;
    l.forEach(([a, n], i) => {
      const s = k * TIEMPO;
      if (o.ver) e.marcas.push([s, () => o.ver(i)]);
      e.acordes.push([s, a, n * TIEMPO + (i === l.length - 1 ? 0.6 : 0), 0.27]);
      for (let j = 2; j < n; j += 2) e.acordes.push([s + j * TIEMPO, a, (n - j) * TIEMPO, 0.13]);
      k += n;
    });
    if (o.golpes) for (let i = 0; i < k; i++) e.golpes.push([i * TIEMPO, 0.6, 2400]);
    if (o.melodia) e.notas = A.notasDe(TARAREO.map(([m, d]) => [m, d * TIEMPO]), { vol: 0.5 });
    A.escena(e);
  }
  // dibujo: cada acorde ocupa lo que dura
  function reloj(cj, alPulsar) {
    const el = div(cj, 'reloj');
    el.setAttribute('translate', 'no');
    let l = [];
    const pintar = () => {
      el.innerHTML = l.map(([a, n]) => `<${alPulsar ? 'button type="button"' : 'div'} style="--n:${n}"><span>${nombre(a)}</span><small>${n}</small></${alPulsar ? 'button' : 'div'}>`).join('');
      if (alPulsar) [...el.children].forEach((b, i) => { b.setAttribute('aria-label', t('{n1}: {n2} tiempos', { n1: nombre(l[i][0]), n2: l[i][1] })); b.addEventListener('click', () => alPulsar(i)); });
    };
    A.alCambiarNotacion(pintar);
    return { poner(x) { l = x; pintar(); }, ahora: i => [...el.children].forEach((b, k) => b.classList.toggle('ahora', k === i)), el };
  }
  const RELOJES = [
    ['Despacio', CUATRO.map(a => [a, 4]), 'Un acorde por compás. Sujeta la melodía y le deja sitio: es buena para una estrofa.'],
    ['Deprisa', CUATRO.concat(CUATRO).map(a => [a, 2]), 'Dos acordes por compás. La misma melodía parece que tiene prisa.'],
    ['Acelera', [[DO, 6], [SOL, 6], [LAm, 2], [FA, 2]], 'Largos al principio y cortos al final. Avisa de que va a llegar algo.']
  ];
  A.leccion({
    id: 'reloj-acordes', titulo: 'El reloj de los acordes',
    resumen: 'Los mismos cuatro acordes, más deprisa o más despacio. Estrofa y estribillo pueden compartir rueda y no parecerse.',
    para: {
      escena: 'Tu canción usa los mismos cuatro acordes de principio a fin y todo suena a lo mismo.',
      como: 'Es el paisaje por la ventanilla. El camino es el mismo en bici y en tren, pero en uno te fijas en cada casa y en el otro solo notas que corres.',
      podras: ['Separar estrofa y estribillo sin buscar otros acordes.', 'Crear tensión acortando los últimos acordes.', 'Dar calma alargándolos.'],
      oir: { texto: 'Los cuatro acordes despacio, y luego el doble de rápido.', fn: () => conReloj(CUATRO.map(a => [a, 4]).concat(CUATRO.map(a => [a, 2]), [[DO, 4]])) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La melodía va siempre igual y a la misma velocidad. Lo único que cambia es cuánto dura cada acorde. El número son sus tiempos.'));
        const f = fila(cj), dib = reloj(cj), texto = div(cj, 'explica');
        const bs = RELOJES.map(([tx, l, expl], i) => boton(`▶ <span>${tx}</span>`, () => { activo(bs, i); dib.poner(l); texto.innerHTML = p(expl); conReloj(l, { ver: dib.ahora, melodia: true }); }));
        bs.forEach(b => f.appendChild(b));
        dib.poner(RELOJES[0][1]);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Estira y encoge tú. Pulsa un acorde para cambiar cuánto dura y escucha la vuelta entera.'));
        const l = CUATRO.map(a => [a, 4]), PASOS = [1, 2, 3, 4, 6];
        const dib = reloj(cj, i => { l[i][1] = PASOS[(PASOS.indexOf(l[i][1]) + 1) % PASOS.length]; ver(); dib.el.children[i].focus(); });
        const f = fila(cj), texto = div(cj, 'explica');
        f.appendChild(boton('▶ <span>Escuchar</span>', () => conReloj(l.concat([[DO, 2]]), { ver: i => dib.ahora(i < 4 ? i : -1), golpes: true })));
        f.appendChild(boton('↺ <span>Todos iguales</span>', () => { l.forEach(x => { x[1] = 4; }); ver(); }));
        function ver() {
          dib.poner(l);
          const s = l.reduce((x, y) => x + y[1], 0);
          texto.innerHTML = s % 4 ? p('Suman {n1} tiempos, que no llenan compases de cuatro. La vuelta tropieza, y a veces es justo lo que buscas.', { n1: s }) : p('Suman {n1} tiempos: compases de cuatro completos. Encaja con cualquier batería.', { n1: s });
        }
        ver();
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suenan cuatro acordes con el pulso marcado. No importa cuáles son, solo cuánto duran.'));
        const F = [['Todos duran igual', [4, 4, 4, 4]], ['Se van acortando', [6, 4, 2, 1]], ['Se van alargando', [1, 2, 4, 6]]];
        const TONOS = [0, 7, 2, 9];
        let antes = -1;
        A.reto(cj, {
          id: 'reloj-acordes', rondas: 6, sinMicro: true,
          pregunta(i) {
            const l = A.enTono(TONOS[A.azar(4)], [[0, ''], [7, ''], [9, 'm'], [5, '']]);
            if (i % 2) {
              const n = 2 + A.azar(3);
              return {
                tipo: 'opcion', respuesta: n, opciones: [2, 3, 4].map(v => ({ v, html: String(v) })),
                texto: p('¿Cuántos golpes dura cada acorde?'), respuestaHtml: String(n), sonar: () => conReloj(l.map(a => [a, n]), { golpes: true })
              };
            }
            let k; do { k = A.azar(3); } while (k === antes); antes = k;
            return {
              tipo: 'opcion', respuesta: k, opciones: F.map(([texto], v) => ({ v, texto })),
              texto: p('¿Qué les pasa a los acordes?'), respuestaHtml: t(F[k][0]), sonar: () => conReloj(l.map((a, j) => [a, F[k][1][j]]), { golpes: true })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Canta o tararea la misma melodía sobre las dos ruedas. En la primera cada acorde dura dos compases, y en la segunda, uno. ¿Cuál es tu estrofa y cuál tu estribillo?'));
        const turno = div(cj, 'explica turno');
        const doble = CUATRO.flatMap(a => [a, a]);
        A.ruedas(cj, { tempo: 108, ruedas: [{ nombre: t('Despacio'), acordes: doble }, { nombre: t('Deprisa'), acordes: CUATRO }, { nombre: t('Las dos seguidas'), acordes: doble.concat(CUATRO, CUATRO), cambia: 8 }],
          alElegir: () => { turno.innerHTML = ''; }, alAcorde: (a, i, r) => { if (r.cambia) avisa(turno, i < r.cambia ? 'Estrofa: acordes largos, sin prisa.' : 'Estribillo: los mismos acordes, el doble de rápido.'); } });
      } }
    ]
  });

  // =====================================================================
  // La estrofa habla, el estribillo canta
  // =====================================================================
  const RUEDA = [LAm, FA, DO, SOL], TRAMO = 1.6;
  const HABLA = [[null, 0.4], [60, 0.2], [60, 0.2], [62, 0.2], [60, 0.4], [null, 0.2]], HABLA_SOL = HABLA.map(([m, d]) => [m === 60 ? 59 : m, d]);
  // la melodía de un acorde según lo que se le cambie a la estrofa
  function tramo(k, o) {
    const fr = o.larga ? [[k === 3 ? 59 : 60, 1], [62, 0.6]] : k === 3 ? HABLA_SOL : HABLA;
    return fr.map(([m, d]) => [m == null ? null : m + (o.alta ? 12 : 0), d]);
  }
  const PARTE = o => RUEDA.map((_, k) => tramo(k, o));
  const CANTA = [[[76, 1.6]], [[72, 0.8], [69, 0.8]], [[67, 1.6]], [[74, 1.7]]];
  function tocarParte(frs, o) {
    o = o || {};
    const e = { acordes: [], notas: [], marcas: [], alFin: () => { if (o.dib) o.dib.ahora(-1); } };
    let desde = 0, seg = 0;
    frs.forEach((fr, i) => {
      const f = o.fuerte && (o.fuerte === true || i >= o.fuerte), a = o.acordes ? o.acordes[i] : RUEDA[i % 4];
      if (o.pausa && i === o.pausa) seg += 0.6;
      e.acordes.push([seg, a, TRAMO, f ? 0.27 : 0.12]);
      e.notas.push(...fr.length ? A.notasDe(fr, { t: seg, vol: f ? 0.66 : 0.34 }).map(x => { x[2] = Math.max(0.18, x[2] / 1.5); return x; }) : []);
      if (o.dib) e.marcas.push(...luces(fr, { t: seg, dib: o.dib, desde }));
      desde += suenan(fr); seg += TRAMO;
    });
    A.escena(e);
  }
  const dibuja = (dib, partes) => dib.poner(partes.flatMap(([frs, clase]) => frs.map(notas => ({ notas, clase }))));
  A.leccion({
    id: 'habla-canta', titulo: 'La estrofa habla, el estribillo canta',
    resumen: 'Con la misma rueda para las dos, lo que las separa es la melodía: notas cortas y graves para contar, largas y altas para cantar.',
    para: {
      escena: 'Has escrito estrofa y estribillo, pero quien escucha no sabe cuándo ha llegado el estribillo.',
      como: 'Es alguien que te cuenta algo en voz baja y de pronto abre los brazos y grita la buena noticia. No hace falta avisar: se nota.',
      podras: ['Distinguir las dos partes sin cambiar de acordes.', 'Arreglar un estribillo que no despega.', 'Saber qué tocar para subir o bajar la emoción.'],
      oir: { texto: 'Los mismos acordes: primero habla y luego canta.', fn: () => tocarParte(PARTE({}).concat(CANTA), { fuerte: 4 }) }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Los acordes son siempre {n1}. Mira el dibujo: en amarillo la estrofa y en rosa el estribillo.', { n1: `<b>${nombres(RUEDA)}</b>` }));
        const f = fila(cj), dib = A.contorno(cj, { alto: 150 }), texto = div(cj, 'explica');
        const estrofa = PARTE({});
        [['Estrofa', [[estrofa, '']], 0, 'Notas cortas, graves y juntas, con huecos. Es casi hablar, y se entiende la letra.'],
          ['Estribillo', [[CANTA, 'cima']], true, 'Pocas notas, altas y largas. Se puede cantar a pleno pulmón.'],
          ['Una detrás de otra', [[estrofa, ''], [CANTA, 'cima']], 4, 'El dibujo da un salto justo donde llega el estribillo.'],
          ['Las dos iguales', [[estrofa, ''], [estrofa, 'cima']], 0, 'El estribillo está, pero nadie se entera.']
        ].forEach(([tx, partes, fuerte, expl]) => f.appendChild(boton(`▶ <span>${tx}</span>`, () => { dibuja(dib, partes); texto.innerHTML = p(expl); tocarParte(partes.flatMap(x => x[0]), { dib, fuerte }); })));
        dibuja(dib, [[estrofa, ''], [CANTA, 'cima']]);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Este estribillo es una copia de la estrofa. Enciende los cambios de uno en uno y escucha cuánto hace cada uno.'));
        const f = fila(cj), f2 = fila(cj), dib = A.contorno(cj, { alto: 140 }), texto = div(cj, 'explica');
        const o = { alta: false, larga: false, fuerte: false };
        const oir = () => tocarParte(PARTE({}).concat(PARTE(o)), { dib, fuerte: o.fuerte ? 4 : 0 });
        [['Más alta', 'alta'], ['Más larga', 'larga'], ['Más fuerte', 'fuerte']].forEach(([tx, k]) => {
          const b = boton(`<span>${tx}</span>`, () => { o[k] = !o[k]; b.classList.toggle('activo', o[k]); b.setAttribute('aria-pressed', o[k]); ver(); oir(); });
          b.setAttribute('aria-pressed', 'false');
          f.appendChild(b);
        });
        f2.appendChild(boton('▶ <span>Estrofa y estribillo</span>', oir));
        function ver() {
          const n = o.alta + o.larga + o.fuerte;
          dibuja(dib, [[PARTE({}), ''], [PARTE(o), 'cima']]);
          texto.innerHTML = p(['Sin cambios: el estribillo no llega nunca.', 'Un solo cambio y ya se oye que empieza otra cosa.', 'Dos cambios: ahora despega.', 'Los tres a la vez. Si los gastas en el primer estribillo, no te queda nada para el último.'][n]);
        }
        ver();
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Suena un trozo de estrofa y luego el mismo con un solo cambio. ¿Cuál?'));
        const Q = [['Más alta', { alta: true }], ['Más larga', { larga: true }], ['Más fuerte', {}]];
        let antes = -1;
        A.reto(cj, {
          id: 'habla-canta', rondas: 6, sinMicro: true,
          pregunta() {
            let k; do { k = A.azar(3); } while (k === antes); antes = k;
            const ini = A.azar(3), acs = RUEDA.slice(ini, ini + 2), trozo = o => PARTE(o).slice(ini, ini + 2);
            return {
              tipo: 'opcion', respuesta: k, opciones: Q.map(([texto], v) => ({ v, texto })),
              texto: p('¿Qué le ha pasado a la melodía?'), respuestaHtml: t(Q[k][0]),
              sonar: () => tocarParte(trozo({}).concat(trozo(Q[k][1])), { acordes: acs.concat(acs), fuerte: k === 2 ? 2 : 0, pausa: 2 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La rueda no cambia: cambias tú. Di cualquier frase en voz alta para la estrofa y alarga una sola palabra para el estribillo.'));
        const turno = div(cj, 'explica turno');
        const v = vueltas(n => avisa(turno, n % 4 < 2 ? 'Estrofa: habla. Notas cortas, graves y con huecos.' : 'Estribillo: canta. Pocas notas, altas y largas.'));
        A.ruedas(cj, { tempo: 92, ruedas: [RUEDA, [DO, SOL, LAm, FA]].map(l => ({ nombre: () => nombres(l), acordes: l })), alElegir: () => { v.cero(); turno.innerHTML = ''; }, alAcorde: (a, i) => v.acorde(i) });
      } }
    ]
  });

  // =====================================================================
  // El puente: abrir una ventana
  // =====================================================================
  const VUELTA = [[0, ''], [9, 'm'], [5, ''], [7, '']];
  // de dónde sale el primer acorde del puente; los grados marcados son de fuera del tono (se escriben con bemol)
  const VENTANAS = [
    ['Uno del tono sin usar', [[2, 'm'], [4, 'm'], [5, ''], [7, '']], 'Es de la familia, pero todavía no había salido. Abre con suavidad.'],
    ['Uno de fuera', [[10, ''], [5, ''], [10, ''], [7, '']], 'Este acorde no es del tono. Entra otra luz y no asusta a nadie.'],
    ['Uno de más lejos', [[8, ''], [3, ''], [8, ''], [7, '']], 'Los dos primeros vienen del tono menor. La canción se nubla y luego vuelve a salir el sol.'],
    ['Uno ya gastado', [[0, ''], [9, 'm'], [5, ''], [7, '']], 'Otra vez la misma rueda. No se abre nada: el oído pide aire y no se lo das.']
  ];
  const enSuTono = (ton, l) => A.enTono(ton, l).map((a, i) => [3, 8, 10].indexOf(l[i][0]) >= 0 ? [a[0], a[1], null, true] : a);
  const cancion = (ton, k) => enSuTono(ton, VUELTA.concat(k == null ? VUELTA : VENTANAS[k][1], [[0, '']]));
  A.leccion({
    id: 'puente', titulo: 'El puente: abrir una ventana',
    resumen: 'Después de dos vueltas, el oído pide aire. Empieza el puente en un acorde que no había salido y vuelve a casa por la puerta.',
    para: {
      escena: 'Llevas dos estrofas y dos estribillos, y el tercero ya cansa antes de empezar.',
      como: 'Es abrir la ventana en una habitación llena de gente. No cambias de casa: entra aire y luego la cierras.',
      podras: ['Escribir un puente de cuatro acordes.', 'Elegir cuánto quieres sorprender.', 'Volver al estribillo con ganas.'],
      oir: { texto: 'La rueda, el puente que empieza en {n1} y la vuelta a {n2}.', fn: () => A.pasada(cancion(0, 1)) },
      vals: () => ({ n1: AC(10, '', true), n2: AC(0, '') })
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('La rueda usa {n1}. El puente empieza en {n2}, que no había sonado nunca, y acaba en {n3}, la puerta que devuelve a casa.', { n1: `<b>${nombres(A.enTono(0, VUELTA))}</b>`, n2: AC(10, '', true), n3: AC(7, '') }));
        const f = fila(cj), tira = A.tiraAcordes(cj), texto = div(cj, 'explica');
        [['Sin puente', cancion(0, null), 'La rueda se repite. A la segunda vuelta ya sabes todo lo que va a pasar.'],
          ['Con puente', cancion(0, 1), 'En el quinto acorde se abre la ventana. Al volver, la casa parece nueva.']
        ].forEach(([tx, l, expl]) => f.appendChild(boton(`▶ <span>${tx}</span>`, () => { tira.poner(l, 0); texto.innerHTML = p(expl); A.pasada(l, { ver: tira.ahora }); })));
        tira.poner(cancion(0, 1), 0);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('¿Qué acorde abre la ventana? Prueba cuatro en el tono que quieras. La primera línea es la canción y la segunda, el puente.'));
        const TONOS = [0, 7, 2, 9];
        let ton = 0, k = 1;
        A.elige(cj, TONOS.map(x => [() => G.nombreNota(x), x]), x => { ton = x; pintar(); oir(); });
        const f = fila(cj), uno = A.tiraAcordes(cj), dos = A.tiraAcordes(cj), texto = div(cj, 'explica');
        const bs = VENTANAS.map(([tx], i) => boton(`<span>${tx}</span>`, () => { k = i; pintar(); oir(); }));
        [1, 0, 2, 3].forEach(i => f.appendChild(bs[i]));
        const oir = () => A.pasada(cancion(ton, k), { ver: i => { uno.ahora(i < 4 ? i : -1); dos.ahora(i - 4); } });
        function pintar() {
          activo(bs, k);
          uno.poner(enSuTono(ton, VUELTA), ton); dos.poner(cancion(ton, k).slice(4), ton);
          texto.innerHTML = p(VENTANAS[k][2]);
        }
        pintar();
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces escuchas y dices si se ha abierto un puente. Otras ves los acordes de una canción y buscas uno que no haya salido.'));
        const TONOS = [0, 7, 2, 9, 5];
        A.reto(cj, {
          id: 'puente', rondas: 6, sinMicro: true,
          pregunta(i) {
            const ton = TONOS[A.azar(TONOS.length)], v = enSuTono(ton, VUELTA);
            if (i % 2) {
              const abre = enSuTono(ton, [VENTANAS[A.azar(3)][1][0]])[0], malos = A.mezclar(v).slice(0, 2);
              return {
                tipo: 'opcion', respuesta: nombre(abre), opciones: A.mezclar([abre, ...malos]).map(a => ({ v: nombre(a), html: nombre(a) })),
                texto: p('La canción va por {n1}. ¿Con qué acorde abres el puente?', { n1: `<b>${nombres(v)}</b>` }), respuestaHtml: `<b>${nombre(abre)}</b>`,
                sonar: () => A.pasada(v, { paso: 0.8 })
              };
            }
            const hay = A.azar(2) === 1, l = cancion(ton, hay ? 1 + A.azar(2) : null);
            return {
              tipo: 'opcion', respuesta: hay, opciones: [{ v: true, texto: 'Se abre un puente' }, { v: false, texto: 'Se repite la rueda' }],
              texto: p('Suenan ocho acordes y la casa. ¿Qué pasa en la segunda mitad?'), respuestaHtml: t(hay ? 'Se abre un puente' : 'Se repite la rueda'),
              explicar: nombres(l) + '.', sonar: () => A.pasada(l, { paso: 0.85 })
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Una canción entera en miniatura: dos vueltas, el puente y a casa. En el puente haz lo contrario de lo que venías haciendo: si cantabas alto, baja; si corrías, para.'));
        const turno = div(cj, 'explica turno');
        A.ruedas(cj, { tempo: 104, ruedas: [0, 7, 2].map(ton => ({
          nombre: () => t('Casa: {n1}', { n1: G.nombreNota(ton) }),
          acordes: enSuTono(ton, VUELTA.concat(VUELTA, VENTANAS[1][1], VUELTA)).map((a, i) => i === 8 ? [a[0], a[1], t('puente'), a[3]] : a)
        })), alElegir: () => { turno.innerHTML = ''; },
          alAcorde: (a, i) => avisa(turno, i < 4 ? 'Primera vuelta: presenta tu idea.' : i < 7 ? 'Segunda vuelta: la misma idea.' : i === 7 ? 'Prepárate: se abre la ventana.' : i < 11 ? 'Puente: haz lo contrario.' : i === 11 ? 'La puerta: ya vuelves.' : 'En casa otra vez, con tu primera idea.') });
      } }
    ]
  });
})();
