/*
 * lecciones-18.js — Aprende: la melodía desde el acento de la letra (Lito, 22-dic: «solo en español»).
 * Depende de cómo se acentúa el español: en los demás idiomas la lección no aparece (soloEs en config.js) y sus textos
 * no están en los diccionarios. Parte la frase en sílabas, busca las fuertes y las pone en el golpe.
 */
(function () {
  'use strict';
  if (window.I18N && I18N.lang !== 'es') return;
  const M = window.Musica, A = window.Aprende, T = window.TiraRitmo, G = window.Guitarra;
  const { p, boton, div, fila } = A;

  // ---------- sílabas ----------
  const VOCAL = /[aeiouáéíóúü]/, FUERTE = /[aeoáéíóú]/, PAREJA = /^(?:[pbcfgkt][lr]|dr|ch|ll|rr)$/;
  // palabras sin acento propio: se apoyan en la siguiente
  const ATONAS = new Set(('el la los las un una unos unas lo al del de a en con por para sin y e o u ni que si es ha he has mi tu su mis tus sus me te se nos os le les ' +
    'como pero porque cuando donde desde sobre entre hasta aunque mientras nuestro nuestra nuestros nuestras').split(' '));
  function silabas(w) {
    const l = w.toLowerCase().split('');
    const es = i => {
      const c = l[i];
      if (!c) return false;
      if (c === 'y') return i === l.length - 1;                                        // hoy, y
      if (c === 'u' && /[eiéí]/.test(l[i + 1] || '') && /[qg]/.test(l[i - 1] || '')) return false;   // que, guitarra
      return VOCAL.test(c);
    };
    const nucleos = [];
    for (let i = 0; i < l.length; i++) {
      if (!es(i)) continue;
      const u = nucleos[nucleos.length - 1];
      // van juntas salvo dos fuertes (ma-re-o, rí-o)
      if (u && u[1] === i - 1 && !(FUERTE.test(l[i - 1]) && FUERTE.test(l[i]))) u[1] = i; else nucleos.push([i, i]);
    }
    if (nucleos.length < 2) return [w];
    const cortes = [];
    for (let k = 1; k < nucleos.length; k++) {
      const a = nucleos[k - 1][1] + 1, b = nucleos[k][0], cons = l.slice(a, b).join('').replace(/([qg])u$/, '$1');
      const n = cons.length;
      cortes.push(n < 2 ? a : PAREJA.test(cons.slice(-2)) ? a + n - 2 : a + n - 1);
    }
    return cortes.concat(w.length).map((c, k) => w.slice(k ? cortes[k - 1] : 0, c));
  }
  function tonica(w, sil) {
    const con = sil.findIndex(s => /[áéíóú]/i.test(s));
    if (con >= 0) return con;
    if (sil.length === 1) return ATONAS.has(w.toLowerCase()) ? -1 : 0;
    if (ATONAS.has(w.toLowerCase())) return -1;
    return /[aeiouns]$/i.test(w) ? sil.length - 2 : sil.length - 1;
  }
  // frase -> [{s: 'lu', f: es fuerte}…]; la vocal del final y la del principio de la siguiente se cantan juntas
  function partir(frase) {
    const out = [];
    let junta = false;
    (frase.normalize('NFC').match(/[a-záéíóúüñ]+|[^a-záéíóúüñ\s]+/gi) || []).forEach(w => {
      if (!/[a-záéíóúüñ]/i.test(w)) { junta = false; return; }
      const sil = silabas(w), k = tonica(w, sil);
      sil.forEach((s, i) => {
        const u = out[out.length - 1], f = i === k;
        if (!i && u && junta && /^h?[aeiouáéíóú]|^y$/i.test(s) && !/^h[iu][ae]/i.test(s) && !(u.f && f)) { u.s += '\u00a0' + s; u.f = u.f || f; } else out.push({ s, f });
      });
      junta = /[aeiouáéíóúy]$/i.test(w);
    });
    return out;
  }

  // ---------- del acento al ritmo y a la melodía ----------
  // cada sílaba fuerte cae en un golpe (casilla par); las flojas llenan lo que hay entre medias
  function colocar(fs) {
    const pos = [], uno = fs.indexOf(true);
    let c = uno > 0 && uno % 2 ? 1 : 0;
    fs.forEach((f, i) => {
      if (f && c % 2) c++;
      pos.push(c); c++;
      if (f) { const flojas = fs.indexOf(true, i + 1) - i - 1; if (flojas > 0 && flojas % 2 === 0) c++; }   // la fuerte se alarga para que la siguiente caiga en su golpe
    });
    return { pos, n: Math.ceil((c + 1) / 8) * 8 };
  }
  // al revés: el golpe cae en la vecina floja de cada sílaba fuerte
  const alReves = fs => { const o = fs.map(() => false); fs.forEach((f, i) => { if (f) o[i > 0 && !fs[i - 1] ? i - 1 : i + 1 < fs.length ? i + 1 : i] = true; }); return o; };
  const PENTA = [60, 62, 64, 67, 69, 72, 74];
  const DIBUJOS = [[4, 5, 3], [3, 4, 5], [5, 4, 3], [3, 5, 4]];
  // las fuertes, altas; las flojas, un escalón por debajo de la que viene; al final, a casa
  function melodia(fs, dibujo) {
    const cimas = fs.map((f, i) => f ? i : -1).filter(i => i >= 0), ult = cimas[cimas.length - 1], D = DIBUJOS[dibujo % DIBUJOS.length];
    const alto = i => i === ult ? (ult === fs.length - 1 ? 0 : 2) : D[cimas.indexOf(i) % 3];
    return fs.map((f, i) => {
      if (f) return PENTA[alto(i)];
      const sig = cimas.find(x => x > i);
      if (sig == null) return PENTA[cimas.length ? 0 : 2];
      return PENTA[Math.max(0, alto(sig) - (sig - i > 1 ? 2 : 1))];
    });
  }
  // todo lo que hace falta para dibujar y tocar una frase; pesa: dónde se aprieta (si no, en las fuertes)
  function montar(sil, o) {
    o = o || {};
    const f = sil.map(x => x.f), pesa = o.mal ? alReves(f) : f, { pos, n } = colocar(pesa);
    return { sil, f, pesa, pos, n, mel: melodia(pesa, o.dibujo || 0) };
  }
  const filas = x => {
    const celdas = Array(x.n).fill(''), clases = Array(x.n).fill('');
    x.sil.forEach((s, i) => { celdas[x.pos[i]] = s.s; clases[x.pos[i]] = x.f[i] ? 'acento' : x.pesa[i] ? 'aviso' : ''; });
    return [{ nombre: 'Letra', celdas, clases }, { nombre: 'Golpe', celdas: celdas.map((_, i) => i % 2 ? '' : '●'), clases: celdas.map((_, i) => i % 2 ? '' : 'grave') }];
  };
  const golpe = x => (i, tt, v, d) => {
    if (i % 2 === 0) T.seco(tt, { frec: i % 8 ? 1400 : 900, vol: i % 8 ? 0.4 : 0.75 });
    const k = x.pos.indexOf(i);
    if (k < 0) return;
    const sig = k + 1 < x.pos.length ? x.pos[k + 1] : i + 3;
    G.pulsar(x.mel[k], { t: tt, vol: x.pesa[k] ? 0.6 : 0.3, dur: Math.max(0.45, (sig - i) * d + 0.2) });
  };
  const PASO = 0.27;
  // con sílabas largas (más de cuatro letras no caben en ocho columnas de móvil), renglones de cuatro
  const patron = (nombre, x, texto) => ({ nombre, n: x.n, linea: x.sil.some(s => s.s.length > 4) ? 4 : 8, filas: filas(x), golpe: golpe(x), texto: () => p(texto) });
  const suena = (x, vueltas) => T.tocar({ n: x.n, vueltas: vueltas || 1, paso: PASO, golpe: golpe(x) });

  const FRASES = ['La luna baja despacio', 'Quédate un poco más', 'No me digas que no', 'Esta calle me conoce'];
  // para el reto: cada una con su propio ritmo
  const BANCO = FRASES.concat(['Mañana vuelvo a verte', 'Canta conmigo', 'Se me olvidó tu nombre', 'Dímelo otra vez', 'Tengo una pena vieja', 'Bajo la lluvia', 'Llévame al mar', 'Nunca es tarde']);
  const huella = x => x.pos.map((c, i) => c + (x.pesa[i] ? 'f' : '')).join(' ');
  const PALABRAS = ['corazón', 'guitarra', 'música', 'ventana', 'pájaro', 'camino', 'canción', 'después', 'silencio', 'madrugada', 'lágrima', 'soledad', 'carretera', 'recuerdo', 'último', 'volveré'];
  // la frase que se escribe en el paso 2 y se usa en el 4
  const mia = { sil: partir(FRASES[0]), dibujo: 0, cambia: null };

  A.leccion({
    id: 'acento-letra', titulo: 'La melodía ya está en la letra',
    resumen: 'Cada frase trae su ritmo puesto: el de sus sílabas fuertes. Ponlas en el golpe y la melodía casi sale sola.',
    para: {
      escena: 'Tienes una letra que te gusta y, al cantarla, suena forzada, como si la dijera alguien de fuera.',
      como: 'Una frase es un camino con piedras. Las sílabas fuertes son las piedras, y el pie tiene que caer en ellas. Si pisas entre piedra y piedra, te mojas.',
      podras: ['Encontrar las sílabas fuertes de cualquier frase.', 'Sacar un ritmo y una melodía de lo que has escrito.', 'Saber por qué un verso no entra en la música.'],
      oir: { texto: 'La frase «La luna baja despacio» dos veces: primero con el golpe donde no va y después donde va. Dila en voz baja mientras suena.', fn: () => {
        const a = montar(partir(FRASES[0]), { mal: true }), b = montar(partir(FRASES[0]));
        T.tocar({ n: a.n + b.n, vueltas: 1, paso: PASO, golpe: (i, tt, v, d) => i < a.n ? golpe(a)(i, tt, v, d) : golpe(b)(i - a.n, tt, v, d) });
      } }
    },
    pasos: [
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Elige una frase, dila en voz alta mientras suena y fíjate en las casillas. En amarillo, sus sílabas fuertes; en azul, los golpes del compás.'));
        const zona = div(cj);
        const f = i => {
          T.parar(); zona.innerHTML = '';
          const sil = partir(FRASES[i]);
          A.ritmo(zona, { paso: PASO, patrones: [
            patron('En su sitio', montar(sil), 'Cada sílaba fuerte cae en un golpe y sube. La frase se entiende a la primera.'),
            patron('Al revés', montar(sil, { mal: true }), 'El golpe aprieta en las sílabas rosas, que son flojas. Intenta decirla así: parece otro idioma.')
          ] });
        };
        A.elige(cj, FRASES.map((x, i) => [() => x, i]), f);
        cj.appendChild(zona);
        f(0);
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Escribe una frase tuya. La app la parte en sílabas, busca las fuertes y le pone ritmo y melodía. Si una sílaba no te cuadra, púlsala para hacerla fuerte o floja.'));
        const campo = M.el('<input type="text" class="frase-letra" maxlength="60" autocomplete="off" aria-label="Tu frase">');
        campo.value = FRASES[0];
        cj.appendChild(campo);
        const pat = { nombre: 'Tocar' };
        let r = null;
        function poner() {
          const x = montar(mia.sil, { dibujo: mia.dibujo }), n = mia.sil.length, fu = mia.sil.filter(s => s.f).length;
          Object.assign(pat, patron('Tocar', x, ''), {
            texto: null,
            alPulsar(i) { const k = x.pos.indexOf(i); if (k < 0) return; mia.sil[k].f = !mia.sil[k].f; T.parar(); poner(); const c = r.tira.el.querySelectorAll('button.tira-r-c')[0]; if (c) c.focus({ preventScroll: true }); }
          });
          if (r) r.tira.poner(pat);
          texto.innerHTML = p(!fu ? 'Sin ninguna sílaba fuerte no hay dónde pisar. Pulsa una.' : `${n} ${n === 1 ? 'sílaba' : 'sílabas'} y ${fu} ${fu === 1 ? 'golpe' : 'golpes'}. Las vocales que se tocan entre dos palabras se cantan juntas.`);
          if (mia.cambia) mia.cambia();
        }
        const texto = div(cj, 'explica');
        poner();
        r = A.ritmo(cj, { paso: PASO, patrones: [pat] });
        cj.appendChild(texto);
        campo.addEventListener('input', () => { const s = partir(campo.value); if (!s.length) return; T.parar(); mia.sil = s; poner(); });
        const f = fila(cj);
        f.appendChild(boton('🎲 <span>Otra melodía</span>', () => { mia.dibujo = (mia.dibujo + 1) % DIBUJOS.length; poner(); suena(montar(mia.sil, { dibujo: mia.dibujo })); }));
        cj.insertAdjacentHTML('beforeend', p('No es una ley. Muchas canciones descolocan un acento a propósito, y tiene gracia porque lo demás está en su sitio.', null, 'nota'));
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Unas veces buscas la sílaba fuerte de una palabra. Otras suena un ritmo y dices qué frase encaja en él.'));
        const quedan = A.mezclar(PALABRAS);
        A.reto(cj, {
          id: 'acento-letra', rondas: 6, sinMicro: true,
          pregunta(i) {
            if (i % 2 === 0) {
              const w = quedan[(i / 2) % quedan.length], s = silabas(w), k = tonica(w, s);
              quedan.push(quedan.shift());
              return { tipo: 'opcion', respuesta: k, opciones: s.map((x, v) => ({ v, html: x })), texto: p(`¿Qué sílaba tiene que caer en el golpe? <b>${w}</b>`), respuestaHtml: s[k] };
            }
            const vistas = new Set(), tres = A.mezclar(BANCO).map(x => ({ x, m: montar(partir(x)) })).filter(({ m }) => !vistas.has(huella(m)) && vistas.add(huella(m))).slice(0, 3);
            const bien = tres[0];
            return {
              tipo: 'opcion', respuesta: bien.x, opciones: A.mezclar(tres).map(o => ({ v: o.x, html: o.x })),
              texto: p('¿Qué frase encaja en este ritmo? Dilas por dentro mientras suena.'), respuestaHtml: bien.x,
              sonar: () => suena(bien.m)
            };
          }
        });
      } },
      { crear(cj) {
        cj.insertAdjacentHTML('beforeend', p('Tu frase del paso 2, ahora con acordes. Escúchala una vuelta y cántala tú encima. Después toca solo la rueda y prueba con otra frase que tenga los golpes en los mismos sitios: ya tienes el segundo verso.'));
        const RUEDA = [[0, ''], [7, ''], [9, 'm'], [5, '']], zona = div(cj);
        mia.cambia = () => {
          T.parar(); zona.innerHTML = '';
          const x = montar(mia.sil, { dibujo: mia.dibujo });
          A.ritmo(zona, { paso: PASO, patrones: [['Con la melodía', true], ['Solo acordes', false]].map(([nombre, mel]) => Object.assign(patron(nombre, x, mel ? 'Canta encima de la guitarra.' : 'Ahora la melodía es tuya.'), {
            golpe: (i, tt, v, d) => {
              if (i % 4 === 0) { const a = RUEDA[(Math.floor(i / 8) + v * x.n / 8) % 4]; G.rasguear(G.postura(a[0], a[1]), { t: tt, vol: i % 8 ? 0.13 : 0.2, dur: d * 4.5 }); }
              if (mel) golpe(x)(i, tt, v, d); else if (i % 2 === 0) T.seco(tt, { frec: i % 8 ? 1400 : 900, vol: i % 8 ? 0.4 : 0.75 });
            }
          })) });
        };
        mia.cambia();
        cj.insertAdjacentHTML('beforeend', p('Los acordes, uno cada cuatro golpes: {n1}.', { n1: RUEDA.map(a => G.acorde(a[0], a[1])).join(' · ') }, 'nota'));
        A.ruedas(cj, { tempo: 111, ruedas: [{ nombre: () => RUEDA.map(a => G.nombreAcorde(a[0], a[1])).join(' · '), acordes: RUEDA }] });
      } }
    ]
  });
  A.partirFrase = partir;      // para las pruebas
})();
