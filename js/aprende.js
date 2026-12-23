/*
 * aprende.js — Aprende: el armazón de las lecciones vivas (nivel 3).
 *
 * Aprende.t(plantilla, {n1: html, …})  traduce la plantilla (I18N) y pone dentro nombres de notas/acordes
 * Aprende.p(plantilla, vals, clase)     <p translate="no"> con eso (ya traducido: el traductor de la página no lo toca)
 * Aprende.leccion({id, titulo, resumen, para, pasos: [{titulo, crear(caja)}…]})
 *     para = {escena, como, podras: […], oir: {texto, fn}, vals: () => {n1…}}: ficha «¿Para qué te sirve?»
 *     encima de los pasos (Lito, 20-dic: que se entienda la utilidad de cada tema).
 *     Las lecciones donde se toca llevan «Verme las manos» (espejo.js común): la cámara en directo, pegada arriba, sin grabar.
 *     Cada lección se apunta en Musica.registrar y sale en la página con sus 4 pasos:
 *     Descubre · Mira y escucha · Reto · Úsalo. El paso se crea la primera vez que se abre.
 * Aprende.reto(caja, {id, rondas, sinMicro, pregunta(i) -> {texto, tipo:'nota'|'opcion', respuesta, opciones, sonar}})
 *     sinMicro: ninguna pregunta se responde con una nota. Preguntas con respuesta tocando la guitarra (micrófono) o pulsando. Guarda la nota de la lección.
 * Aprende.ruedas(caja, {ruedas:[{nombre, acordes:[[pc, q]…], nota}], alAcorde(acorde, i, rueda), tempo})
 *     Botones de ruedas de acordes que suenan en bucle y avisan de cada acorde.
 *     Un acorde puede llevar su postura y un bajo que pone la app: [pc, q, etiqueta, bemol, postura, midiBajo].
 *     nombre puede ser una función (nombres de acorde); o.arpegio: nota a nota en vez de rasgueo.
 * Aprende.viaje(caja, {paradas:[{p: postura, n(): nombre, texto(), clase(q), bajo, nota(q): lo que se escribe en el punto}], trastes, paso, arp})
 *     Mástil y una ficha por postura: se pulsa una o suenan todas seguidas.
 *     o.ritmo = {n, paso, cada, filas(), linea, golpe(i, t, acorde, siguiente, primera, paso)}: ritmo propio con su tira
 *     (tira-ritmo.js común). n casillas por vuelta, paso en negras por casilla, un acorde cada `cada` casillas (si no, n);
 *     siguiente = el acorde que viene; primera = la primera vuelta desde que se pulsó Tocar.
 * Aprende.ritmo(caja, {patrones:[{nombre, filas, n, linea, golpe(i, t, vuelta, paso), texto()}], paso, vueltas}) -> {tira}
 *     Tira de ritmo con un botón por patrón (suena en bucle; otra pulsación lo para) y «Despacio».
 * Aprende.P('x 0 2 2 1 0') -> postura; Aprende.posturas([postura…], {paso, arp, bajos}) las hace sonar.
 * Aprende.fondo([[pc, q]…], {tempo, veces}) -> {parar}   una rueda de fondo, sin enseñar los acordes.
 * Aprende.progreso: get(id) -> {aciertos, de} | null
 */
window.Aprende = (function () {
  'use strict';
  const M = window.Musica, G = window.Guitarra;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function t(pl, vals) {
    let s = (window.I18N && I18N.t) ? I18N.t(pl) : pl;
    if (vals) s = s.replace(/\{(n\d+)\}/g, (m, k) => vals[k] != null ? vals[k] : m);
    return s;
  }
  const p = (pl, vals, clase) => `<p translate="no" class="${clase || ''}">${t(pl, vals)}</p>`;

  // ---------- progreso ----------
  const progreso = {
    todo() { return M.ajustes.get('progreso-lecciones', {}); },
    get(id) { return progreso.todo()[id] || null; },
    set(id, aciertos, de) {
      const tdo = progreso.todo();
      const antes = tdo[id];
      if (!antes || aciertos >= antes.aciertos) tdo[id] = { aciertos, de, cuando: Date.now() };
      else if (aciertos >= Math.ceil(de * 0.8)) antes.cuando = Date.now();     // repasada: se queda la mejor nota
      M.ajustes.set('progreso-lecciones', tdo);
      M.emitir('progreso', { id });
    }
  };

  // ---------- lección ----------
  const PASOS = ['Descubre', 'Mira y escucha', 'Reto', 'Úsalo'];
  // el número sale del orden de config.js: al añadir lecciones a un grupo se renumeran solas
  // las de `soloEs` dependen de cómo suena el español: en los demás idiomas no salen ni cuentan
  if (window.I18N && I18N.lang !== 'es') M.APP.herramientas = M.APP.herramientas.filter(id => !(M.APP.soloEs || []).includes(id));
  const numero = id => (M.APP.herramientas || []).indexOf(id) + 1;
  // el grupo de una lección: el último que empieza antes o en ella
  const grupoDe = id => (M.APP.grupos || []).filter(g => numero(g.desde) <= numero(id)).pop() || {};
  // contador del grupo en el índice: superadas / todas (solo el total mientras no hay ninguna)
  function contar(g) {
    if (!g) return;
    const n = g.querySelectorAll('.ind.hecha').length, de = g.querySelectorAll('.ind').length;
    g.querySelector('.ind-g-n').textContent = n ? n + '/' + de : de;
  }
  // lo superado se marca en el índice sin esperar a que la lección se abra (montar.js las crea de una en una)
  const superada = id => { const pr = progreso.get(id); return !!pr && pr.aciertos >= Math.ceil(pr.de * 0.8); };
  function marcarIndice(id) {
    const ind = document.querySelector(`#indice a[href="#h-${id}"]`);
    if (!ind) return;
    ind.classList.toggle('hecha', superada(id));
    contar(ind.closest('.ind-g'));
  }
  M.on('montado', d => d.ids.forEach(marcarIndice));
  M.on('progreso', d => marcarIndice(d.id));
  // «Hoy te propongo» con un reto pendiente: directo al reto, aunque la lección aún no se haya abierto
  const abridores = {};
  let alReto = null;
  M.on('propuesta', d => { if (d.tipo !== 'reto') return; if (abridores[d.id]) abridores[d.id](2); else alReto = d.id; });
  // al cambiar de lección se calla todo, como al salir de la app
  M.on('seccion', d => { if (d.antes) M.emitir('oculta'); });

  function leccion(L) {
    M.registrar({
      id: L.id,
      titulo: L.titulo,
      icono: `<span class="num-l">${numero(L.id)}</span>`,
      resumen: L.resumen,
      crear(caja) {
        caja.innerHTML = `<div class="para-caja"></div><div class="espejo-fila"></div><div class="con-espejo"><div class="pasos" role="tablist"></div><div class="paneles"></div></div>`;
        if (window.Espejo && !grupoDe(L.id).sinManos) Espejo.boton(caja.querySelector('.espejo-fila'), caja.querySelector('.con-espejo'));   // verse las manos (espejo.js común)
        if (L.para) para(caja.querySelector('.para-caja'), L.para);
        const barra = caja.querySelector('.pasos'), paneles = caja.querySelector('.paneles');
        const hechos = [];
        L.pasos.forEach((ps, i) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'paso-b'; b.setAttribute('role', 'tab');
          b.innerHTML = `<span class="n">${i + 1}</span><span class="tit">${ps.titulo || PASOS[i]}</span>`;
          barra.appendChild(b);
          const pan = document.createElement('div');
          pan.className = 'panel'; pan.setAttribute('role', 'tabpanel'); pan.hidden = true;
          paneles.appendChild(pan);
          b.addEventListener('click', () => abrir(i));
        });
        function abrir(i) {
          barra.querySelectorAll('.paso-b').forEach((b, k) => { b.classList.toggle('activo', k === i); b.setAttribute('aria-selected', k === i); });
          paneles.querySelectorAll('.panel').forEach((pn, k) => { pn.hidden = k !== i; });
          const pan = paneles.children[i];
          if (!hechos[i]) {
            hechos[i] = true;
            try { L.pasos[i].crear(pan); } catch (e) { console.error(e); pan.innerHTML = '<p class="nota">No se pudo cargar este paso en este navegador.</p>'; }
            if (i < L.pasos.length - 1) {
              const sig = M.el(`<div class="siguiente"><button type="button" class="boton" translate="no">${t('Siguiente paso')}: ${t(L.pasos[i + 1].titulo || PASOS[i + 1])} →</button></div>`);
              sig.querySelector('button').addEventListener('click', () => { abrir(i + 1); barra.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
              pan.appendChild(sig);
            }
          }
        }
        const marca = () => { const b = barra.children[2]; if (b) b.classList.toggle('superado', superada(L.id)); };
        M.on('progreso', d => { if (d.id === L.id) marca(); });
        marca();
        abridores[L.id] = abrir;
        abrir(alReto === L.id ? 2 : 0);
        alReto = null;
      }
    });
  }

  // ---------- ¿para qué te sirve? ----------
  function para(caja, P) {
    const det = document.createElement('details');
    det.className = 'para';
    det.open = true;
    caja.appendChild(det);
    function pintar() {
      const v = P.vals ? P.vals() : null;
      det.innerHTML = `<summary translate="no">${t('¿Para qué te sirve?')}</summary>
        <div class="para-cuerpo">
          <div class="para-b escena"><h4 translate="no">${t('Te pasa esto')}</h4>${p(P.escena, v)}</div>
          <div class="para-b como"><h4 translate="no">${t('Piénsalo así')}</h4>${p(P.como, v)}</div>
          <div class="para-b podras"><h4 translate="no">${t('Cuando acabes podrás')}</h4><ul translate="no">${P.podras.map(x => `<li>${t(x, v)}</li>`).join('')}</ul></div>
        </div>
        ${P.oir ? `<div class="para-oir"><button type="button" class="boton">▶ <span translate="no">${t('Escúchalo')}</span></button>${p(P.oir.texto, v)}</div>` : ''}`;
      const b = det.querySelector('.para-oir .boton');
      if (b) b.addEventListener('click', () => P.oir.fn());
    }
    pintar();
    M.on('notacion', pintar);
  }

  // ---------- reto ----------
  function reto(caja, R) {
    const N = R.rondas || 5;
    caja.insertAdjacentHTML('beforeend', `
      <div class="reto">
        <div class="reto-cab">
          <ol class="rondas" aria-label="Rondas">${'<li></li>'.repeat(N)}</ol>
          <button type="button" class="boton micro" aria-pressed="false">🎤 <span>Responder tocando la guitarra</span></button>
        </div>
        <div class="reto-cuerpo">
          <div class="pregunta" translate="no"></div>
          <div class="reto-acciones"><button type="button" class="boton otra-vez" hidden>🔊 <span>Oír otra vez</span></button></div>
          <div class="respuestas"></div>
          <p class="veredicto" translate="no" aria-live="polite"></p>
          <div class="reto-fin" hidden></div>
        </div>
        <button type="button" class="boton empezar">Empezar el reto</button>
      </div>`);
    const caj = caja.querySelector('.reto:last-of-type');
    const q = s => caj.querySelector(s);
    const rondas = caj.querySelectorAll('.rondas li');
    let i = 0, aciertos = 0, actual = null, esperando = false;
    q('.reto-cuerpo').hidden = true;
    q('.micro').hidden = !!R.sinMicro;

    function empezar() {
      i = 0; aciertos = 0;
      rondas.forEach(li => { li.className = ''; });
      q('.reto-fin').hidden = true;
      q('.empezar').hidden = true;
      q('.reto-cuerpo').hidden = false;
      ronda();
    }
    function ronda() {
      actual = R.pregunta(i);
      esperando = true;
      rondas.forEach((li, k) => li.classList.toggle('ahora', k === i));
      q('.pregunta').innerHTML = actual.texto;
      q('.veredicto').textContent = '';
      q('.veredicto').className = 'veredicto';
      q('.otra-vez').hidden = !actual.sonar;
      const resp = q('.respuestas');
      resp.innerHTML = '';
      if (actual.tipo === 'nota') {
        resp.className = 'respuestas notas12';
        for (let pc = 0; pc < 12; pc++) {
          const b = M.el(`<button type="button" class="nota-b" translate="no">${G.nombreNota(pc, actual.bemol)}</button>`);
          b.addEventListener('click', () => { G.pulsar(60 + pc, { vol: 0.3 }); responder(pc, b); });
          resp.appendChild(b);
        }
      } else {
        resp.className = 'respuestas opciones';
        actual.opciones.forEach(o => {
          const b = M.el(`<button type="button" class="opcion-b" translate="no">${o.html || t(o.texto)}</button>`);
          b.addEventListener('click', () => responder(o.v, b));
          resp.appendChild(b);
        });
      }
      if (actual.sonar) setTimeout(actual.sonar, 250);
    }
    function responder(v, boton) {
      if (!esperando) return;
      esperando = false;
      TiraRitmo.parar(); window.Aprende.callar();
      const bien = actual.comprobar ? actual.comprobar(v) : v === actual.respuesta;
      if (bien) aciertos++;
      rondas[i].className = bien ? 'bien' : 'mal';
      if (boton) boton.classList.add(bien ? 'bien' : 'mal');
      const ver = q('.veredicto');
      ver.className = 'veredicto ' + (bien ? 'bien' : 'mal');
      ver.innerHTML = bien ? t('¡Eso es!') + (actual.explicar ? ' ' + actual.explicar : '') :
        t('Era {n1}.', { n1: actual.respuestaHtml || '' }) + (actual.explicar ? ' ' + actual.explicar : '');
      if (actual.tipo !== 'nota') q('.respuestas').querySelectorAll('.opcion-b').forEach((b, k) => { if (actual.opciones[k].v === actual.respuesta) b.classList.add('era'); });
      else q('.respuestas').querySelectorAll('.nota-b').forEach((b, k) => { if (actual.comprobar ? actual.comprobar(k) : k === actual.respuesta) b.classList.add('era'); });
      setTimeout(() => {
        i++;
        if (i < N) ronda(); else fin();
      }, bien ? 1300 : 2600);
    }
    function fin() {
      rondas.forEach(li => li.classList.remove('ahora'));
      progreso.set(R.id, aciertos, N);
      const f = q('.reto-fin');
      const superado = aciertos >= Math.ceil(N * 0.8);
      f.innerHTML = `<p class="nota-final" translate="no"><b>${aciertos}/${N}</b> ${superado ? t('Reto superado. Lección aprendida.') : t('Casi. Repasa los pasos anteriores y vuelve a intentarlo.')}</p>`;
      f.hidden = false;
      q('.pregunta').innerHTML = ''; q('.respuestas').innerHTML = ''; q('.veredicto').textContent = ''; q('.otra-vez').hidden = true;
      q('.empezar').hidden = false;
      q('.empezar').textContent = t('Otra vez');
      if (Oido.activo) micro(false);
    }
    // micrófono
    async function micro(si) {
      const b = q('.micro');
      if (si) {
        try {
          await Oido.escuchar(n => {
            if (!esperando || !actual) return;
            if (actual.tipo === 'nota') {
              const boton = q('.respuestas').children[n.pc];
              responder(n.pc, boton);
            } else if (actual.porNota) {
              const o = actual.porNota(n.pc);
              if (o != null) responder(o, null);
            }
            M.aviso(t('Has tocado {n1}', { n1: G.nombreNota(n.pc, actual.bemol) }), 1200);
          });
          b.setAttribute('aria-pressed', 'true'); b.classList.add('activo');
        } catch (e) { M.aviso(e.message || String(e), 5000); }
      } else {
        Oido.parar(); b.setAttribute('aria-pressed', 'false'); b.classList.remove('activo');
      }
    }
    q('.micro').addEventListener('click', () => micro(!Oido.activo));
    M.on('oido-parado', () => { q('.micro').setAttribute('aria-pressed', 'false'); q('.micro').classList.remove('activo'); });
    q('.empezar').addEventListener('click', empezar);
    q('.otra-vez').addEventListener('click', () => actual && actual.sonar && actual.sonar());
  }

  // ---------- ruedas de acordes ----------
  function ruedas(caja, o) {
    const tempo = o.tempo || 84;
    const cont = M.el(`<div class="ruedas"><div class="ruedas-lista"></div><div class="ruedas-sonando"><button type="button" class="boton tocar" disabled>▶ <span>Tocar</span></button><div class="fichas" translate="no"></div></div><div class="ruedas-nota"></div><div class="ruedas-kit" hidden></div></div>`);
    caja.appendChild(cont);
    const lista = cont.querySelector('.ruedas-lista'), fichas = cont.querySelector('.fichas'), btn = cont.querySelector('.tocar'), notaR = cont.querySelector('.ruedas-nota');
    const kit = cont.querySelector('.ruedas-kit');
    let sel = null, sonando = false, idT = 0, paso = 0, proximo = 0, enTira = null;
    const R = o.ritmo, cada = R && (R.cada || R.n);
    const tira = R && TiraRitmo.crear(cont, { filas: R.filas(), linea: R.linea });
    if (R) cont.insertBefore(tira.el, notaR);
    // Llevar la rueda elegida al resto del kit (Lito, 20-dic): Armonía de Directo, bordón de Afina y metrónomo
    function pintarKit(r) {
      const E = window.Enlaces;
      if (!E || !r || !r.acordes.length) { kit.hidden = true; return; }
      const texto = r.acordes.map(a => G.nombreAcorde(a[0], a[1], a[3])).join('   ');
      const ton = r.acordes[0][0];
      kit.hidden = false;
      kit.innerHTML = `<p class="kit-t" translate="no">${t('Llévalo al resto del kit')}</p><div class="kit-b">
        <a class="boton" target="_blank" rel="noopener" translate="no" href="${esc(E.url('directo', { acordes: texto }, 'h-armonia'))}">${t('Armonía en Directo')}</a>
        <a class="boton" target="_blank" rel="noopener" translate="no" href="${esc(E.url('afina', { nota: ((ton % 12) + 12) % 12 }, 'h-bordon'))}">${t('Bordón en Afina')}</a>
        <button type="button" class="boton kit-metro" aria-haspopup="menu" translate="no">${t('Metrónomo a este tempo')}</button></div>`;
      kit.querySelector('.kit-metro').addEventListener('click', e => E.menuMetronomos(e.currentTarget, tempo));
    }
    const nombreR = r => typeof r.nombre === 'function' ? r.nombre() : r.nombre;
    M.on('notacion', () => lista.querySelectorAll('.rueda-b b').forEach((b, i) => { b.textContent = nombreR(o.ruedas[i]); }));
    o.ruedas.forEach((r, k) => {
      const b = M.el(`<button type="button" class="rueda-b"><b>${esc(nombreR(r))}</b></button>`);
      b.addEventListener('click', () => elegir(k));
      lista.appendChild(b);
    });
    function pintar(r) {
      fichas.innerHTML = r.acordes.map((a, i) => `<button type="button" class="ficha" data-i="${i}">${a[2] ? `<small>${a[2]}</small>` : ''}${G.nombreAcorde(a[0], a[1], a[3])}</button>`).join('');
      fichas.querySelectorAll('.ficha').forEach(f => f.addEventListener('click', () => { const i = +f.dataset.i; sonar(r, i); }));
    }
    function elegir(k) {
      parar();
      sel = o.ruedas[k];
      lista.querySelectorAll('.rueda-b').forEach((b, i) => b.classList.toggle('activo', i === k));
      pintar(sel);
      notaR.innerHTML = sel.nota ? `<p translate="no">${sel.nota()}</p>` : '';
      pintarKit(sel);
      btn.disabled = false;
      if (o.alElegir) o.alElegir(sel);
    }
    function luz(r, i) {
      fichas.querySelectorAll('.ficha').forEach((f, k) => f.classList.toggle('ahora', k === i));
      if (o.alAcorde) o.alAcorde(r.acordes[i], i, r);
    }
    function sonar(r, i, tt) {
      const a = r.acordes[i];
      const ctx = M.ctx();
      const t0 = tt || ctx.currentTime + 0.03;
      const pos = a[4] || G.postura(a[0], a[1]);
      const negra = 60 / tempo;
      if (a[5] != null) G.pulsar(a[5], { t: t0, vol: 0.42, dur: tt ? negra * 3.6 : 2.4 });
      if (o.arpegio) arpegio(pos, t0, tt ? negra / 2 : 0.16, tt ? 8 : 0);
      else if (tt) { G.rasguear(pos, { t: t0, vol: 0.3 }); G.rasguear(pos, { t: t0 + negra * 1.5, vol: 0.2, arriba: true }); G.rasguear(pos, { t: t0 + negra * 2, vol: 0.26 }); G.rasguear(pos, { t: t0 + negra * 3, vol: 0.2, arriba: true }); }
      else G.rasguear(pos, { t: t0, vol: 0.3 });
      const retraso = Math.max(0, (t0 - ctx.currentTime) * 1000);
      setTimeout(() => luz(r, i), retraso);
    }
    function bucle() {
      const ctx = M.ctx();
      while (proximo < ctx.currentTime + 0.3) {
        sonar(sel, paso % sel.acordes.length, proximo);
        proximo += 4 * 60 / tempo;
        paso++;
      }
      idT = setTimeout(bucle, 80);
    }
    function tocar() {
      if (sonando) { parar(); return; }
      if (!sel) return;
      sonando = true;
      btn.innerHTML = '■ <span>Parar</span>';
      if (R) { conRitmo(sel); return; }
      paso = 0; proximo = M.ctx().currentTime + 0.08;
      M.despierto(true);
      bucle();
    }
    // con ritmo propio manda el reloj de la tira: una vuelta suya es la rueda entera
    function conRitmo(r) {
      const L = r.acordes.length;
      enTira = TiraRitmo.tocar({
        n: L * cada, paso: R.paso * 60 / tempo,
        golpe: (i, t, vuelta, d) => { const k = Math.floor(i / cada); R.golpe(i % R.n, t, r.acordes[k], r.acordes[(k + 1) % L], !vuelta && i < R.n, d); },
        casilla: i => { tira.ahora(i < 0 ? -1 : i % R.n); if (i >= 0 && i % cada === 0) luz(r, i / cada); },
        fin: () => { enTira = null; sonando = false; btn.innerHTML = '▶ <span>Tocar</span>'; }
      });
    }
    function parar() {
      if (!sonando) return;
      if (enTira) { enTira.parar(); return; }
      sonando = false; clearTimeout(idT);
      btn.innerHTML = '▶ <span>Tocar</span>';
      M.despierto(false);
    }
    btn.addEventListener('click', tocar);
    M.on('oculta', parar);
    if (o.ruedas.length) setTimeout(() => elegir(0), 0);
    return { parar, elegir, refrescar: () => { if (sel) { pintar(sel); pintarKit(sel); } } };
  }

  // ---------- ritmos: tira con un botón por patrón ----------
  function ritmo(caja, o) {
    const pat = o.patrones, tira = TiraRitmo.crear(caja, pat[0]);
    const f = M.el('<div class="fila-botones"></div>'), texto = M.el('<div class="explica"></div>');
    let lento = false, suena = -1;
    caja.appendChild(f); caja.appendChild(texto);
    const bs = pat.map((x, k) => boton('', () => { if (suena === k) TiraRitmo.parar(); else tocar(k); }));
    const pintar = () => bs.forEach((b, k) => { b.innerHTML = `${k === suena ? '■' : '▶'} <span>${pat[k].nombre}</span>`; b.classList.toggle('activo', k === suena); });
    function tocar(k) {
      const x = pat[k];
      tira.poner(x);
      if (x.texto) texto.innerHTML = x.texto();
      TiraRitmo.tocar({
        n: x.n, vueltas: o.vueltas, paso: () => (x.paso || o.paso) * (lento ? 1.8 : 1), golpe: x.golpe,
        casilla: tira.ahora, fin: () => { suena = -1; pintar(); }
      });
      suena = k; pintar();
    }
    bs.forEach(b => f.appendChild(b));
    const bl = boton('<span>Despacio</span>', () => { lento = !lento; bl.classList.toggle('activo', lento); bl.setAttribute('aria-pressed', lento); });
    bl.setAttribute('aria-pressed', 'false');
    f.appendChild(bl);
    pintar();
    M.on('notacion', () => { if (suena >= 0 && pat[suena].texto) texto.innerHTML = pat[suena].texto(); });
    return { tira };
  }

  // ---------- utilidades para las lecciones ----------
  function azar(n) { return Math.floor(Math.random() * n); }
  function mezclar(l) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = azar(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }
  // acordes rasgueados uno tras otro (para los «Escúchalo»): [[pc, q]…], segundos entre acordes
  function acordes(lista, paso) {
    const t0 = M.ctx().currentTime + 0.05;
    lista.forEach((a, i) => window.Guitarra.rasguear(window.Guitarra.postura(a[0], a[1]), { t: t0 + i * (paso || 0.9), vol: 0.28 }));
  }
  const P = s => s.split(' ').map(x => x === 'x' ? -1 : +x);
  // una postura nota a nota: baja del bordón a la prima y vuelve; n = cuántas notas (0 = una pasada)
  function arpegio(pos, t0, paso, n) {
    const ns = G.puntosDe(pos).map(x => x.midi), vuelta = ns.concat(ns.slice(1, -1).reverse());
    const total = n || ns.length;
    for (let k = 0; k < total; k++) G.pulsar(vuelta[k % vuelta.length], { t: t0 + k * paso, vol: k % vuelta.length ? 0.34 : 0.44, dur: Math.max(1, paso * (total - k)) });
  }
  function postura1(pos, t0, o) {
    if (o.bajo != null) G.pulsar(o.bajo, { t: t0, vol: 0.42 });
    if (o.arp) arpegio(pos, t0, o.arp, 0); else G.rasguear(pos, { t: t0, vol: 0.3 });
  }
  function posturas(lista, o) {
    o = o || {};
    const t0 = M.ctx().currentTime + 0.05;
    lista.forEach((x, i) => postura1(x, t0 + i * (o.paso || 1.2), { arp: o.arp, bajo: o.bajos && o.bajos[i] }));
  }
  function viaje(caja, V) {
    const m = G.mastil(caja, { trastes: V.trastes || 12 });
    const f = M.el('<div class="fila-botones viaje"></div>');
    caja.appendChild(f);
    const fichas = M.el('<div class="fichas" translate="no"></div>');
    const texto = M.el('<div class="explica"></div>');
    let ids = [], actual = 0;
    function callar() { ids.forEach(clearTimeout); ids = []; }
    function ver(i) {
      actual = i;
      const x = V.paradas[i];
      m.postura(x.p, { clase: x.clase, bemol: x.bemol, texto: x.nota });
      fichas.querySelectorAll('.ficha').forEach((b, k) => b.classList.toggle('ahora', k === i));
      texto.innerHTML = x.texto ? x.texto() : '';
    }
    function sonar(i) { ver(i); postura1(V.paradas[i].p, M.ctx().currentTime + 0.03, { arp: V.arp, bajo: V.paradas[i].bajo }); }
    function pintar() {
      fichas.innerHTML = V.paradas.map(x => `<button type="button" class="ficha">${x.n()}</button>`).join('');
      fichas.querySelectorAll('.ficha').forEach((b, i) => b.addEventListener('click', () => { callar(); sonar(i); }));
      ver(actual);
    }
    f.appendChild(boton('▶ <span>Uno detrás de otro</span>', () => {
      callar();
      V.paradas.forEach((x, i) => ids.push(setTimeout(() => sonar(i), i * (V.paso || 1.4) * 1000)));
    }));
    f.appendChild(fichas); caja.appendChild(texto);
    pintar();
    M.on('notacion', pintar);
    M.on('oculta', callar);
    return { mastil: m, ver, sonar };
  }
  function fondo(lista, o) {
    o = o || {};
    const paso = 60 / (o.tempo || 84) * 2, total = (o.veces || 0) * lista.length;
    let sig = M.ctx().currentTime + 0.08, i = 0, id = 0;
    (function programar() {
      while (sig < M.ctx().currentTime + 0.3) {
        if (total && i >= total) return;
        const a = lista[i % lista.length], pos = a[4] || G.postura(a[0], a[1]);
        G.rasguear(pos, { t: sig, vol: o.vol || 0.22, dur: paso + 0.2 });
        G.rasguear(pos, { t: sig + paso * 0.75, vol: (o.vol || 0.22) * 0.6, arriba: true, dur: paso * 0.3 });
        sig += paso; i++;
      }
      id = setTimeout(programar, 90);
    })();
    return { parar() { clearTimeout(id); } };
  }
  // notas una tras otra: [[midi, segundos]…]
  function frase(lista, o) {
    o = o || {};
    let tt = (o.t || M.ctx().currentTime + 0.05);
    lista.forEach(([m, d]) => { if (m != null) window.Guitarra.pulsar(m, { t: tt, vol: o.vol || 0.4, dur: Math.max(0.8, d * 2) }); tt += d; });
    return tt;
  }
  function boton(html, fn, clase) { const b = M.el(`<button type="button" class="boton ${clase || ''}">${html}</button>`); b.addEventListener('click', fn); return b; }
  // repinta los nombres de nota cuando se cambia Do Re Mi / C D E
  function alCambiarNotacion(fn) { M.on('notacion', fn); }

  // ?tono=0…11 (desde Directo, «¿Por qué suena así?»): la lección de la figura se abre en ese tono
  const tonoPedido = (() => { const v = window.Enlaces && Enlaces.recibir ? Enlaces.recibir('tono') : null; const n = parseInt(v, 10); return n >= 0 && n < 12 ? n : null; })();

  return { ritmo, P, posturas, viaje, fondo, acordes, frase, tonoPedido, t, p, leccion, reto, ruedas, progreso, azar, mezclar, boton, esc, alCambiarNotacion };
})();
