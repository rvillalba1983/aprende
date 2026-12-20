# Aprende

Teoría musical explicada de otra forma, sobre el mástil de la guitarra española y acústica, para quien ya
toca algo. Once lecciones vivas. Cada una empieza con «¿Para qué te sirve?» (una escena real, una comparación,
lo que podrás hacer y un ejemplo que suena) y sigue en cuatro pasos (Descubre · Mira y escucha · Reto · Úsalo):

1. **El círculo de quintas**: ya está en las cuerdas al aire y en la postura del power chord; la nota que cambia al girar.
2. **Cómo se forma un acorde**: la escala «saltando una» y los siete acordes de cualquier tono.
3. **El relativo menor**: las mismas notas con otra casa; tres trastes más abajo.
4. **Los armónicos construyen el acorde**: la serie armónica de cada cuerda es un acorde mayor.
5. **La tercera, interruptor del ánimo**: mayor, menor, sus2 y sus4, con ejemplos en ruedas de acordes.
6. **El muelle de la dominante**: el tritono que se suelta moviendo dos dedos un traste.
7. **Una canción es una figura**: grados en números, la figura que se mueve por el mástil y la cejilla.
8. **La casa con la puerta a un traste**: el modo de Mi flamenco, la cadencia andaluza y los toques.

Improvisación:

9. **Cinco notas que no chirrían**: la pentatónica menor y su caja de cuatro trastes, que se mueve entera.
10. **Las piedras del río**: apuntar a las notas del acorde que suena (cambian con cada acorde de la rueda).
11. **Improvisar es conversar**: pregunta y respuesta; la app pregunta y tú contestas en el silencio.

Sonido: guitarra española con muestras de cuerdas de nailon (`sonidos/nylon/`, FluidR3_GM de Frank Wen vía
gleitz/midi-js-soundfonts, CC BY 3.0; una muestra cada 3 semitonos, afinada con playbackRate). Mientras
cargan, suena la cuerda sintética de `Sintes`.

Los retos escuchan la guitarra por el micrófono (YIN, en el navegador; no se graba ni se envía nada) o se
responden pulsando. El progreso se guarda en el aparato. PWA: funciona sin conexión en ordenador y móvil. 62 idiomas.

Web: https://rvillalba1983.github.io/aprende/

Usa el código común de [musica-comun](https://github.com/rvillalba1983/musica-comun)
(`/musica-comun/v1/base/` y `/musica-comun/v1/utilidades/`, incluido `acordes.js`). Lo propio de Aprende:
`js/config.js` (window.MusicaApp), `js/guitarra.js` (mástil, círculo, posturas y sonido), `js/oido.js`
(nota por el micrófono), `js/aprende.js` (lección, reto, ruedas, progreso), `js/lecciones-1.js`,
`js/lecciones-2.js` y `js/lecciones-3.js` (las 11 lecciones), `js/app.js`, `css/estilo.css`, `img/` e `i18n/` (diccionarios:
clave = texto en español; inglés a mano, el resto traducción automática desde el inglés).

Probar en local: servir la carpeta que contiene este repo y `musica-comun` (`python3 -m http.server 8765`)
y abrir `http://localhost:8765/aprende/`.

## Configuración

Pages y lo demás que se configura fuera del código: [docs/CONFIGURACION.md](docs/CONFIGURACION.md).
