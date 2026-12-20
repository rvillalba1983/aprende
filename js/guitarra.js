/*
 * guitarra.js — Aprende: la guitarra dibujada y sonando (nivel 3).
 *
 * Guitarra.AIRE[c]                     MIDI de cada cuerda al aire (c = 1 aguda … 6 grave), afinación normal
 * Guitarra.midi(c, t)                  nota MIDI de la cuerda c en el traste t
 * Guitarra.nota(pc, bemol)             nombre de nota en la notación elegida, en <b class="nn">
 * Guitarra.acorde(pc, q, bemol)        nombre de acorde (Acordes.escribir) en <b class="nn">
 * Guitarra.postura(pc, q)              [6ª … 1ª] trastes (-1 = no se toca): abierta si la hay, si no con cejilla
 * Guitarra.pulsar(midi, o)             una nota de cuerda pulsada
 * Guitarra.rasguear(postura, o)        la postura rasgueada (o.arriba, o.t, o.vol)
 * Guitarra.armonico(midi, o)           un armónico (campana suave)
 * Guitarra.mastil(caja, o)             mástil en SVG -> {marcar, limpiar, linea, destello, postura}
 * Guitarra.rueda(caja, o)              círculo de quintas en SVG -> {iluminar, ventana, limpiar}
 */
window.Guitarra = (function () {
  'use strict';
  const M = window.Musica;
  const AIRE = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
  const SVG = 'http://www.w3.org/2000/svg';
  const mod = n => ((n % 12) + 12) % 12;

  const midi = (c, t) => AIRE[c] + t;
  // Bemoles en las tonalidades de bemoles; Fa♯ y Do♯ con sostenido
  function bemolDe(pc) { pc = mod(pc); return pc === 1 || pc === 3 || pc === 8 || pc === 10; }
  function nombreNota(pc, bemol) { return M.notas.clase(mod(pc), bemol == null ? bemolDe(pc) : bemol); }
  const nota = (pc, bemol) => `<b class="nn">${nombreNota(pc, bemol)}</b>`;
  function nombreAcorde(pc, q, bemol) {
    q = q || '';
    if (bemol == null) bemol = /^m(?!aj)/.test(q) ? (mod(pc) === 3 || mod(pc) === 10) : bemolDe(pc);
    return nombreNota(pc, bemol) + (q === 'dim' ? '°' : q);
  }
  const acorde = (pc, q, bemol) => `<b class="nn">${nombreAcorde(pc, q, bemol)}</b>`;

  // ---------- posturas ----------
  const X = -1;
  const ABIERTAS = {
    '0': [X, 3, 2, 0, 1, 0], '07': [X, 3, 2, 3, 1, 0],
    '2': [X, X, 0, 2, 3, 2], '2m': [X, X, 0, 2, 3, 1], '27': [X, X, 0, 2, 1, 2], '2sus2': [X, X, 0, 2, 3, 0], '2sus4': [X, X, 0, 2, 3, 3],
    '4': [0, 2, 2, 1, 0, 0], '4m': [0, 2, 2, 0, 0, 0], '47': [0, 2, 0, 1, 0, 0], '4sus4': [0, 2, 2, 2, 0, 0],
    '5': [1, 3, 3, 2, 1, 1], '5m': [1, 3, 3, 1, 1, 1],
    '7': [3, 2, 0, 0, 0, 3], '77': [3, 2, 0, 0, 0, 1],
    '9': [X, 0, 2, 2, 2, 0], '9m': [X, 0, 2, 2, 1, 0], '97': [X, 0, 2, 0, 2, 0], '9sus2': [X, 0, 2, 2, 0, 0], '9sus4': [X, 0, 2, 2, 3, 0], '9m7': [X, 0, 2, 0, 1, 0],
    '117': [X, 2, 1, 2, 0, 2]
  };
  const FORMA_E = { '': [0, 2, 2, 1, 0, 0], m: [0, 2, 2, 0, 0, 0], 7: [0, 2, 0, 1, 0, 0], sus4: [0, 2, 2, 2, 0, 0], sus2: [0, 2, 4, 4, 0, 0], m7: [0, 2, 0, 0, 0, 0] };
  const FORMA_A = { '': [X, 0, 2, 2, 2, 0], m: [X, 0, 2, 2, 1, 0], 7: [X, 0, 2, 0, 2, 0], sus4: [X, 0, 2, 2, 3, 0], sus2: [X, 0, 2, 2, 0, 0], m7: [X, 0, 2, 0, 1, 0], dim: [X, 0, 1, 2, 1, X] };
  // ¿Las notas de un acorde se escriben con bemoles? (Sol♯ en Mi mayor, Mi♭ en Do menor)
  function bemolAcorde(pc, q) { pc = mod(pc); return /^m(?!aj)|dim/.test(q || '') ? [0, 2, 5, 7, 10, 3, 8].indexOf(pc) >= 0 : [5, 10, 3, 8, 1].indexOf(pc) >= 0; }
  function postura(pc, q) {
    const p = posturaSin(pc, q);
    p.acorde = [mod(pc), q || ''];
    return p;
  }
  function posturaSin(pc, q) {
    pc = mod(pc); q = q || '';
    if (ABIERTAS[pc + q]) return ABIERTAS[pc + q].slice();
    const fe = mod(pc - 4) || 12, fa = mod(pc - 9) || 12;
    const usarE = FORMA_E[q] && (!FORMA_A[q] || fe <= fa);
    const forma = usarE ? FORMA_E[q] : (FORMA_A[q] || FORMA_A['']);
    const f = usarE ? fe : fa;
    return forma.map(x => x < 0 ? X : x + f);
  }
  // postura [6ª…1ª] -> [{c, t, midi}]
  function puntosDe(p) { return p.map((t, i) => t < 0 ? null : { c: 6 - i, t, midi: midi(6 - i, t) }).filter(Boolean); }

  // ---------- sonido ----------
  function pulsar(m, o) {
    o = o || {};
    return Sintes.pulsar(M.notas.frec(m, 440), { t: o.t, vol: o.vol == null ? 0.42 : o.vol, dur: o.dur || 2.6, brillo: o.brillo || 0.6 });
  }
  function rasguear(p, o) {
    o = o || {};
    const ctx = M.ctx();
    const t0 = o.t || ctx.currentTime + 0.02;
    let ns = puntosDe(p).map(x => x.midi);
    if (o.arriba) ns = ns.reverse();
    ns.forEach((m, i) => pulsar(m, { t: t0 + i * (o.paso || 0.022), vol: (o.vol || 0.3) * (o.arriba ? 0.8 : 1), dur: o.dur || 2.4, brillo: 0.55 }));
  }
  function notas(ms, o) {          // notas a la vez o seguidas (o.paso)
    o = o || {};
    const ctx = M.ctx();
    const t0 = o.t || ctx.currentTime + 0.02;
    ms.forEach((m, i) => pulsar(m, { t: t0 + i * (o.paso || 0), vol: o.vol || 0.36, dur: o.dur }));
    return t0 + ms.length * (o.paso || 0);
  }
  function armonico(m, o) {
    o = o || {};
    const ctx = M.ctx();
    const t = o.t || ctx.currentTime + 0.02;
    const f = M.notas.frec(m, 440);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.vol || 0.28, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, t + (o.dur || 2.8));
    g.connect(M.salida);
    [[1, 1], [2, 0.08], [3, 0.03]].forEach(([k, a]) => {
      const os = ctx.createOscillator(); os.type = 'sine'; os.frequency.value = f * k;
      const ga = ctx.createGain(); ga.gain.value = a;
      os.connect(ga); ga.connect(g); os.start(t); os.stop(t + (o.dur || 2.8) + 0.1);
    });
  }

  // ---------- mástil ----------
  function el(nombre, at, padre) {
    const e = document.createElementNS(SVG, nombre);
    for (const k in at) e.setAttribute(k, at[k]);
    if (padre) padre.appendChild(e);
    return e;
  }

  function mastil(caja, o) {
    o = o || {};
    const T = o.trastes || 12;
    const W = 64, H = 30, IZQ = 62, ARR = 22;
    const ancho = IZQ + T * W + 16, alto = ARR + 5 * H + 30;
    const x = t => t === 0 ? IZQ - 24 : IZQ + (t - 0.5) * W;
    const y = c => ARR + (c - 1) * H;
    const envol = document.createElement('div');
    envol.className = 'mastil';
    const svg = el('svg', { viewBox: `0 0 ${ancho} ${alto}`, role: 'img', 'aria-label': o.etiqueta || 'Mástil de la guitarra' });
    envol.setAttribute('translate', 'no');
    svg.style.minWidth = Math.round(ancho * 0.78) + 'px';
    svg.style.maxWidth = Math.round(ancho * 1.25) + 'px';
    envol.appendChild(svg);
    caja.appendChild(envol);

    el('rect', { x: IZQ, y: ARR - 8, width: T * W, height: 5 * H + 16, rx: 4, class: 'madera' }, svg);
    [3, 5, 7, 9, 15, 17].filter(t => t <= T).forEach(t => el('circle', { cx: x(t), cy: ARR + 2.5 * H, r: 5, class: 'incrust' }, svg));
    if (T >= 12) { el('circle', { cx: x(12), cy: ARR + 1.5 * H, r: 5, class: 'incrust' }, svg); el('circle', { cx: x(12), cy: ARR + 3.5 * H, r: 5, class: 'incrust' }, svg); }
    for (let t = 0; t <= T; t++) el('line', { x1: IZQ + t * W, y1: ARR - 8, x2: IZQ + t * W, y2: ARR + 5 * H + 8, class: t === 0 ? 'cejuela' : 'traste' }, svg);
    for (let c = 1; c <= 6; c++) el('line', { x1: IZQ - 44, y1: y(c), x2: IZQ + T * W + 8, y2: y(c), class: 'cuerda', 'stroke-width': 0.8 + (c - 1) * 0.32 }, svg);
    for (let t = 1; t <= T; t++) { const n = el('text', { x: x(t), y: alto - 6, class: 'num-traste' }, svg); n.textContent = t; }
    for (let c = 1; c <= 6; c++) { const n = el('text', { x: 10, y: y(c) + 4, class: 'num-cuerda' }, svg); n.textContent = c; }

    const capaLineas = el('g', { class: 'capa-lineas' }, svg);
    const capa = el('g', { class: 'capa-puntos' }, svg);
    // zonas para tocar
    const zonas = el('g', { class: 'zonas' }, svg);
    for (let c = 1; c <= 6; c++) for (let t = 0; t <= T; t++) {
      const r = el('rect', { x: t === 0 ? IZQ - 44 : IZQ + (t - 1) * W, y: y(c) - H / 2, width: t === 0 ? 44 : W, height: H, class: 'zona' }, zonas);
      r.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        const m = midi(c, t);
        if (o.sonar !== false) pulsar(m);
        destello(c, t);
        if (o.alPulsar) o.alPulsar(c, t, m);
      });
    }

    const puntos = new Map();
    function marcar(lista, op) {
      op = op || {};
      if (!op.conservar) limpiar();
      lista.forEach(p => {
        const g = el('g', { class: 'punto ' + (p.clase || ''), transform: `translate(${x(p.t)},${y(p.c)})` }, capa);
        if (p.t === 0 && !p.relleno) el('circle', { r: 11, class: 'aire' }, g);
        else el('circle', { r: 12 }, g);
        if (p.texto != null) { const tx = el('text', { y: 4.5 }, g); tx.textContent = p.texto; }
        puntos.set(p.c + ':' + p.t, g);
      });
    }
    function limpiar() { capa.innerHTML = ''; capaLineas.innerHTML = ''; puntos.clear(); }
    function linea(lista, clase) {
      const d = lista.map((p, i) => (i ? 'L' : 'M') + x(p.t) + ' ' + y(p.c)).join(' ');
      el('path', { d, class: 'linea ' + (clase || '') }, capaLineas);
    }
    function destello(c, t) {
      const g = el('circle', { cx: x(t), cy: y(c), r: 13, class: 'destello' }, svg);
      setTimeout(() => g.remove(), 650);
    }
    // marca una postura: o.textos (nota | grado | null), o.clases {c: clase}
    function marcarPostura(p, op) {
      op = op || {};
      const bm = op.bemol != null ? op.bemol : p.acorde ? bemolAcorde(p.acorde[0], p.acorde[1]) : undefined;
      const ls = puntosDe(p).map(q => ({ c: q.c, t: q.t, texto: op.texto ? op.texto(q) : nombreNota(q.midi, bm), clase: (op.clase && op.clase(q)) || '' }));
      marcar(ls, op);
      p.forEach((t, i) => { if (t < 0) { const g = el('text', { x: IZQ - 24, y: y(6 - i) + 5, class: 'muda' }, capa); g.textContent = '×'; } });
    }
    return { marcar, limpiar, linea, destello, postura: marcarPostura, svg, punto: (c, t) => puntos.get(c + ':' + t) };
  }

  // ---------- círculo de quintas ----------
  // Por fuera los mayores, por dentro su relativo menor. Arriba Do.
  const ORDEN = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
  function rueda(caja, o) {
    o = o || {};
    const R = 150, C = 160;
    const envol = document.createElement('div');
    envol.className = 'rueda';
    const svg = el('svg', { viewBox: '0 0 320 320', role: 'img', 'aria-label': 'Círculo de quintas' });
    envol.setAttribute('translate', 'no');
    envol.appendChild(svg); caja.appendChild(envol);
    const ang = i => (i * 30 - 90) * Math.PI / 180;
    function sector(i, r1, r2) {
      const a1 = ang(i - 0.5), a2 = ang(i + 0.5);
      const p = (r, a) => (C + r * Math.cos(a)).toFixed(2) + ' ' + (C + r * Math.sin(a)).toFixed(2);
      return `M${p(r2, a1)} A${r2} ${r2} 0 0 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)} Z`;
    }
    const casillas = {};
    ORDEN.forEach((pc, i) => {
      [[false, 98, R], [true, 52, 98]].forEach(([menor, r1, r2]) => {
        const raiz = menor ? mod(pc + 9) : pc;
        const g = el('g', { class: 'casilla' + (menor ? ' menor' : '') }, svg);
        el('path', { d: sector(i, r1, r2) }, g);
        const rm = (r1 + r2) / 2;
        const t = el('text', { x: C + rm * Math.cos(ang(i)), y: C + rm * Math.sin(ang(i)) + 5, translate: 'no' }, g);
        g._nombre = () => menor ? nombreAcorde(raiz, 'm') : nombreAcorde(pc, '');
        t.textContent = g._nombre();
        g.addEventListener('pointerdown', ev => {
          ev.preventDefault();
          rasguear(postura(raiz, menor ? 'm' : ''), { vol: 0.28 });
          if (o.alPulsar) o.alPulsar(raiz, menor);
        });
        casillas[raiz + (menor ? 'm' : '')] = g;
      });
    });
    const ventana = el('g', { class: 'ventana', 'pointer-events': 'none' }, svg);
    const centro = el('text', { x: C, y: C + 5, class: 'centro' }, svg);
    centro.textContent = o.centro || '';

    function limpiar() { Object.values(casillas).forEach(g => g.setAttribute('class', g.getAttribute('class').replace(/ (luz\S*|vecina|apagada)/g, ''))); }
    function iluminar(lista, op) {
      op = op || {};
      if (!op.conservar) limpiar();
      lista.forEach(([pc, menor, clase]) => { const g = casillas[mod(pc) + (menor ? 'm' : '')]; if (g) g.setAttribute('class', g.getAttribute('class') + ' ' + (clase || 'luz')); });
    }
    // la ventana de una tonalidad mayor: IV I V por fuera y ii vi iii por dentro
    function ponerVentana(pc) {
      ventana.innerHTML = '';
      if (pc == null) return;
      const i = ORDEN.indexOf(mod(pc));
      const a1 = ang(i - 1.5), a2 = ang(i + 1.5);
      const p = (r, a) => (C + r * Math.cos(a)).toFixed(2) + ' ' + (C + r * Math.sin(a)).toFixed(2);
      ventana.innerHTML = `<path d="M${p(R + 6, a1)} A${R + 6} ${R + 6} 0 0 1 ${p(R + 6, a2)} L${p(48, a2)} A48 48 0 0 0 ${p(48, a1)} Z"/>`;
    }
    function texto(t) { centro.textContent = t || ''; }
    function renombrar() { Object.values(casillas).forEach(g => { g.querySelector('text').textContent = g._nombre(); }); }
    M.on('notacion', renombrar);
    return { iluminar, limpiar, ventana: ponerVentana, texto, svg };
  }

  return { bemolAcorde, AIRE, midi, nota, nombreNota, acorde, nombreAcorde, bemolDe, postura, puntosDe, pulsar, rasguear, notas, armonico, mastil, rueda, ORDEN, mod };
})();
