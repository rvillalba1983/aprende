# Aprende

Teoría musical explicada de otra forma, sobre el mástil de la guitarra española y acústica, para quien ya
toca algo. Ocho lecciones vivas, cada una en cuatro pasos (Descubre · Mira y escucha · Reto · Úsalo):

1. **El círculo de quintas**: ya está en las cuerdas al aire y en la postura del power chord; la nota que cambia al girar.
2. **Cómo se forma un acorde**: la escala «saltando una» y los siete acordes de cualquier tono.
3. **El relativo menor**: las mismas notas con otra casa; tres trastes más abajo.
4. **Los armónicos construyen el acorde**: la serie armónica de cada cuerda es un acorde mayor.
5. **La tercera, interruptor del ánimo**: mayor, menor, sus2 y sus4, con ejemplos en ruedas de acordes.
6. **El muelle de la dominante**: el tritono que se suelta moviendo dos dedos un traste.
7. **Una canción es una figura**: grados en números, la figura que se mueve por el mástil y la cejilla.
8. **La casa con la puerta a un traste**: el modo de Mi flamenco, la cadencia andaluza y los toques.

Los retos escuchan la guitarra por el micrófono (YIN, en el navegador; no se graba ni se envía nada) o se
responden pulsando. El progreso se guarda en el aparato. PWA: funciona sin conexión en ordenador y móvil. 62 idiomas.

Web: https://rvillalba1983.github.io/aprende/

Usa el código común de [musica-comun](https://github.com/rvillalba1983/musica-comun)
(`/musica-comun/v1/base/` y `/musica-comun/v1/utilidades/`, incluido `acordes.js`). Lo propio de Aprende:
`js/config.js` (window.MusicaApp), `js/guitarra.js` (mástil, círculo, posturas y sonido), `js/oido.js`
(nota por el micrófono), `js/aprende.js` (lección, reto, ruedas, progreso), `js/lecciones-1.js` y
`js/lecciones-2.js` (las 8 lecciones), `js/app.js`, `css/estilo.css`, `img/` e `i18n/` (diccionarios:
clave = texto en español; inglés a mano, el resto traducción automática desde el inglés).

Probar en local: servir la carpeta que contiene este repo y `musica-comun` (`python3 -m http.server 8765`)
y abrir `http://localhost:8765/aprende/`.

## Configuración

Pages y lo demás que se configura fuera del código: [docs/CONFIGURACION.md](docs/CONFIGURACION.md).
