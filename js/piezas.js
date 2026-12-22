/*
 * piezas.js — Aprende: piezas que usan varias lecciones de trucos, solos y canciones (Lito, 22-dic).
 *
 * Aprende.escena({acordes, notas, armonicos, golpes, marcas, alFin}) -> {parar}   acordes, melodía y luces en un mismo reloj.
 *     Tiempos en segundos desde el principio. Solo suena una escena a la vez: empezar otra calla la anterior.
 *     acordes:   [[seg, postura | [pc, q], dura, vol, arp]…]   arp: segundos entre cuerdas (si no, rasgueo)
 *     notas:     [[seg, midi, dura, vol]…]     armonicos: igual, con sonido de armónico
 *     golpes:    [[seg, vol, frec]…]   golpe seco sin nota, para marcar el pulso
 *     marcas:    [[seg, fn]…]                  alFin(): al acabar o al callarla
 * Aprende.callar()                       calla la escena que suene
 * Aprende.notasDe([[midi | null, segundos]…], {t, vol, dura}) -> [[seg, midi, dura, vol]…]   una frase, para `notas`
 * Aprende.contorno(caja, {nombres, alto}) -> {poner(grupos), ahora(i), el}   el dibujo de una melodía: más alto, más agudo;
 *     más ancho, más larga. grupos: [{notas: [[midi | null, segundos]…], clase}…], uno detrás de otro.
 *     Devuelve en poner() el segundo en que empieza cada grupo.
 * Aprende.tuRueda(caja, {opciones: [{html(), acorde}…], inicial: [índice…], trastes, tempo})   la rueda que montas tú
 */
(function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra, A = window.Aprende;

  // ---------- escena ----------
  let viva = null;
  function callar() { if (viva) viva.parar(); }
  function escena(o) {
    callar();
    const t0 = M.ctx().currentTime + 0.08, suenan = [], ids = [];
    let fin = 0;
    const apunta = (seg, dura) => { fin = Math.max(fin, seg + dura); };
    (o.acordes || []).forEach(([seg, a, dura = 1.6, vol = 0.2, arp = 0.02]) => {
      const pos = typeof a[1] === 'number' && a.length === 6 ? a : (a[4] || G.postura(a[0], a[1]));
      G.puntosDe(pos).forEach((x, i) => suenan.push(G.pulsar(x.midi, { t: t0 + seg + i * arp, vol, dur: Math.max(0.3, dura - i * arp) })));
      apunta(seg, dura);
    });
    (o.notas || []).forEach(([seg, m, dura = 1, vol = 0.5]) => { suenan.push(G.pulsar(m, { t: t0 + seg, vol, dur: dura })); apunta(seg, dura); });
    (o.armonicos || []).forEach(([seg, m, dura = 2.6, vol = 0.28]) => { suenan.push(G.armonico(m, { t: t0 + seg, vol, dur: dura })); apunta(seg, dura); });
    (o.golpes || []).forEach(([seg, vol, frec]) => { suenan.push(window.TiraRitmo.seco(t0 + seg, { vol, frec })); apunta(seg, 0.1); });
    (o.marcas || []).forEach(([seg, fn]) => { ids.push(setTimeout(fn, (seg + 0.08) * 1000)); apunta(seg, 0); });
    const yo = {
      parar() {
        if (viva !== yo) return;
        viva = null;
        ids.forEach(clearTimeout);
        suenan.forEach(x => x && x.parar && x.parar());
        if (o.alFin) o.alFin();
      }
    };
    viva = yo;
    ids.push(setTimeout(() => yo.parar(), (fin + 0.2) * 1000));
    return yo;
  }
  M.on('oculta', callar);

  function notasDe(frase, o) {
    o = o || {};
    let seg = o.t || 0;
    const out = [];
    frase.forEach(([m, d]) => { if (m != null) out.push([seg, m, o.dura || Math.max(0.5, d * 1.5), o.vol]); seg += d; });
    return out;
  }

  // ---------- el dibujo de una melodía ----------
  function contorno(caja, o) {
    o = o || {};
    const el = document.createElement('div');
    el.className = 'contorno';
    el.setAttribute('translate', 'no');
    el.setAttribute('aria-hidden', 'true');          // lo que dice ya está escrito en el texto de al lado
    if (o.alto) el.style.setProperty('--alto', o.alto + 'px');
    caja.appendChild(el);
    let barras = [], grupos = [], luz = -1;
    function pintar() {
      const todas = grupos.flatMap(g => g.notas), ms = todas.filter(n => n[0] != null).map(n => n[0]);
      const total = todas.reduce((s, n) => s + n[1], 0), bajo = Math.min(...ms), alto = Math.max(bajo + 1, ...ms);
      el.textContent = ''; barras = []; luz = -1;
      let seg = 0;
      grupos.forEach(g => g.notas.forEach(([m, d]) => {
        if (m != null) {
          const b = document.createElement('i');
          b.className = g.clase || '';
          b.style.left = (seg / total * 100) + '%';
          b.style.width = `calc(${d / total * 100}% - 3px)`;
          b.style.bottom = `calc((100% - 26px) * ${(m - bajo) / (alto - bajo)})`;
          if (o.nombres) b.textContent = G.nombreNota(m);
          el.appendChild(b); barras.push(b);
        }
        seg += d;
      }));
    }
    function poner(gs) {
      grupos = gs; pintar();
      let seg = 0;
      return gs.map(g => { const x = seg; seg += g.notas.reduce((s, n) => s + n[1], 0); return x; });
    }
    function ahora(i) {
      if (barras[luz]) barras[luz].classList.remove('ahora');
      luz = i;
      if (barras[i]) barras[i].classList.add('ahora');
    }
    if (o.nombres) M.on('notacion', () => { if (grupos.length) pintar(); });
    return { poner, ahora, el };
  }

  // ---------- la rueda que montas tú ----------
  function tuRueda(caja, o) {
    const f = A.fila(caja), m = G.mastil(caja, { trastes: o.trastes || 12 }), zona = A.div(caja);
    const ver = a => m.postura(a[4] || G.postura(a[0], a[1]), { bemol: G.bemolAcorde(a[0], a[1]) });
    let mia = o.inicial.slice(), limpia = false, rd = null;
    function poner() {
      if (rd) rd.parar();
      zona.innerHTML = '';
      const ac = mia.map(i => o.opciones[i].acorde);
      rd = A.ruedas(zona, { tempo: o.tempo || 84, arpegio: true, ruedas: [{ nombre: () => ac.map(a => G.nombreAcorde(a[0], a[1], a[3])).join(' · '), acordes: ac }], alElegir: r => ver(r.acordes[0]), alAcorde: ver });
    }
    const bs = o.opciones.map((x, i) => A.boton('<span translate="no"></span>', () => { mia = limpia && mia.length < 8 ? mia.concat(i) : [i]; limpia = true; poner(); }));
    const rotular = () => bs.forEach((b, i) => { b.firstElementChild.innerHTML = o.opciones[i].html(); });
    bs.forEach(b => f.appendChild(b));
    f.appendChild(A.boton('↺ <span>Empezar de cero</span>', () => { mia = [0]; limpia = true; poner(); }));
    rotular(); poner();
    M.on('notacion', rotular);
  }

  Object.assign(A, { escena, callar, notasDe, contorno, tuRueda });
})();
