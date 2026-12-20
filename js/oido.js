/*
 * oido.js — Aprende: escuchar por el micrófono qué nota suena (nivel 3).
 *
 * Oido.escuchar(fn)   fn({midi, pc, cents}) cada vez que una nota se mantiene clara un momento
 *                     (vuelve a avisar si cambia la nota o si se toca otra vez tras un silencio)
 * Oido.parar()
 * Oido.activo
 * Detección: YIN (de Cheveigné y Kawahara, 2002) sobre 2048 muestras.
 */
window.Oido = (function () {
  'use strict';
  const M = window.Musica;
  let analizador = null, fuente = null, buf = null, raf = 0, fnAviso = null;
  let ultima = null, cuenta = 0, avisada = null, silencio = 0;

  function yin(x, sr) {
    const n = x.length, mitad = n >> 1;
    let rms = 0;
    for (let i = 0; i < n; i++) rms += x[i] * x[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.012) return { f: 0, rms };
    const d = new Float32Array(mitad);
    for (let tau = 1; tau < mitad; tau++) {
      let s = 0;
      for (let i = 0; i < mitad; i++) { const v = x[i] - x[i + tau]; s += v * v; }
      d[tau] = s;
    }
    // diferencia normalizada acumulada
    let acum = 0;
    d[0] = 1;
    for (let tau = 1; tau < mitad; tau++) { acum += d[tau]; d[tau] = d[tau] * tau / (acum || 1); }
    const minTau = Math.floor(sr / 1400), maxTau = Math.min(mitad - 1, Math.floor(sr / 65));
    let tau = -1;
    for (let t = minTau; t < maxTau; t++) {
      if (d[t] < 0.15) { while (t + 1 < maxTau && d[t + 1] < d[t]) t++; tau = t; break; }
    }
    if (tau < 0) return { f: 0, rms };
    const a = d[tau - 1], b = d[tau], c = d[tau + 1];
    const den = a + c - 2 * b;
    const fino = den ? tau + (a - c) / (2 * den) : tau;
    return { f: sr / fino, rms, claridad: 1 - b };
  }

  function bucle() {
    raf = requestAnimationFrame(bucle);
    analizador.getFloatTimeDomainData(buf);
    const r = yin(buf, M.ctx().sampleRate);
    if (!r.f) {
      if (++silencio > 6) { avisada = null; ultima = null; cuenta = 0; }
      return;
    }
    silencio = 0;
    const m = M.notas.midiDe(r.f, 440), red = Math.round(m);
    if (red === ultima) cuenta++; else { ultima = red; cuenta = 1; }
    if (cuenta === 4 && red !== avisada) {
      avisada = red;
      if (fnAviso) fnAviso({ midi: red, pc: ((red % 12) + 12) % 12, cents: Math.round((m - red) * 100), frec: r.f });
    }
  }

  async function escuchar(fn) {
    fnAviso = fn;
    if (analizador) return;
    const flujo = await M.microfono.pedir('aprende');
    const ctx = M.ctx();
    fuente = ctx.createMediaStreamSource(flujo);
    analizador = ctx.createAnalyser();
    analizador.fftSize = 2048;
    buf = new Float32Array(analizador.fftSize);
    fuente.connect(analizador);
    api.activo = true;
    bucle();
  }
  function parar() {
    cancelAnimationFrame(raf);
    if (fuente) try { fuente.disconnect(); } catch (e) {}
    fuente = analizador = null; fnAviso = null; avisada = ultima = null;
    api.activo = false;
    M.microfono.soltar('aprende');
  }
  M.on('oculta', () => { if (api.activo) { parar(); M.emitir('oido-parado'); } });

  const api = { escuchar, parar, activo: false, _yin: yin };
  return api;
})();
