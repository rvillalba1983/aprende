# Configuración de Aprende

Lo que hay que configurar fuera del código para que Aprende funcione. Aquí no hay claves ni secretos.
La configuración común a todas las apps (Supabase, Google, Redirect URLs, cómo rehacerlo todo desde cero) está en [musica-comun/docs/CONFIGURACION.md](https://github.com/rvillalba1983/musica-comun/blob/main/docs/CONFIGURACION.md) y todo el SQL en [musica-comun/supabase/](https://github.com/rvillalba1983/musica-comun/blob/main/supabase/README.md).

## GitHub Pages

- Web: https://rvillalba1983.github.io/aprende/
- Settings → Pages → Deploy from a branch → `main` / (root): se publica solo al fusionar en `main`, sin secretos. Los GitHub Actions del repo son solo comprobaciones (CI, licencias, seguridad y SBOM).
- Necesita que `musica-comun` esté publicado en el mismo dominio: carga el código común desde `/musica-comun/v1/…` (incluido `v1/utilidades/acordes.js`).

## Supabase

- No tiene login. Usa Supabase solo a través del código común, con el SQL ya ejecutado y nada que configurar:
  - métricas de uso anónimas (`metricas.sql`; las carga `sello.js`);
  - enlaces cortos, solo cuando alguien comparte un enlace o un QR demasiado largo (`enlaces-cortos.sql`);
  - avisos para practicar, solo si la persona los activa en «Mi práctica» (`avisos.sql`).

## En el navegador

- Claves de `localStorage` con el prefijo de `MusicaApp.prefijo` en `js/config.js` (`musica-aprende`, no cambiarlo nunca): `progreso-lecciones` (aciertos del reto de cada lección) y `notacion` (Do Re Mi o C D E).
- Micrófono: solo mientras está pulsado «Responder tocando la guitarra» en un reto; se suelta al acabar el reto o al ocultar la app.
