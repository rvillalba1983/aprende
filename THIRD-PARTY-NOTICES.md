# Avisos de terceros

El código propio está bajo 0BSD (ver `LICENSE`). Los componentes de esta lista
**no** están bajo 0BSD: conservan su licencia y sus condiciones.

| Componente | Tipo | Licencia | Origen | Dónde |
|---|---|---|---|---|
| Código común de las apps (`/musica-comun/v1/…`) | dependencia propia | 0BSD (mismo autor) | https://github.com/rvillalba1983/musica-comun | se carga desde `/musica-comun/v1/` |
| Guitarra española: muestras de nailon FluidR3_GM, Frank Wen | recurso (sonido) | CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/) | https://github.com/gleitz/midi-js-soundfonts | `sonidos/nylon/` (una muestra cada 3 semitonos; se afinan al reproducirlas) |
| lamejs (codificar grabaciones en MP3) | dependencia | LGPL-3.0 | https://github.com/zhuker/lamejs | lo carga musica-comun al exportar en MP3; no está en este repo |
| Fraunces | recurso (tipografía) | OFL-1.1 | Google Fonts | servida desde `/musica-comun/v1/fuentes/fraunces/` (con OFL.txt) |
| DM Sans | recurso (tipografía) | OFL-1.1 | Google Fonts | servida desde `/musica-comun/v1/fuentes/dm-sans/` (con OFL.txt) |
| DM Mono | recurso (tipografía) | OFL-1.1 | Google Fonts | servida desde `/musica-comun/v1/fuentes/dm-mono/` (con OFL.txt) |
| Supabase | servicio | Términos de Supabase | https://supabase.com | métricas anónimas (vía musica-comun); un fork debe usar su propio proyecto |
| Iconos e imágenes (`img/`, `js/dibujos.js`) | recurso | propios del autor, 0BSD | — | `img/`, `js/dibujos.js` |
| Código asistido por IA (Claude) | IA | revisado y asumido por el autor; publicado como propio bajo 0BSD | commits con «Co-Authored-By: Claude» | todo el repo |
