/* sw.js — Service worker de Aprende: todo el trabajo lo hace el común (/musica-comun/v1/base/sw-base.js). */
self.MUSICA_SW = { cache: 'aprende-', fijos: [40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76, 79, 82, 85, 88].map(m => 'sonidos/nylon/' + m + '.mp3') };   // guitarra española (guitarra.js)
importScripts('/musica-comun/v1/base/sw-base.js');
