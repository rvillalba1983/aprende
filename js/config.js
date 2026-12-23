/*
 * config.js — Lo propio de Aprende (nivel 3). El código común está en /musica-comun/v1/.
 */
window.MusicaApp = {
  web: 'aprende',
  nombre: 'Aprende',
  prefijo: 'musica-aprende',        // claves del navegador: no cambiarlo nunca
  instalarTitulo: 'Instala Aprende en tu ordenador o móvil; funciona sin conexión',

  // Lecciones que salen, en este orden (ids de Musica.registrar)
  herramientas: [
    'quintas', 'acorde', 'relativo', 'armonicos', 'tercera', 'dominante', 'figura', 'modo-mi',
    'una-cuerda', 'cinco-sitios', 'cinco-formas', 'septimas', 'casa-salon', 'otro-muelle', 'prestados', 'termometro',
    'un-dedo', 'cejilla-un-dedo', 'decimas', 'esqueleto', 'una-nota', 'dos-dedos', 'forma-mi',
    'tres-tres-dos', 'tres-contra-cuatro', 'el-doce', 'dos-a-la-vez', 'compas-cojo', 'cinco-golpes', 'pulgar-solo', 'tremolo-picado',
    'cambia-bajo', 'linea-baja', 'dos-salidas', 'abrir-acorde', 'ganzua', 'cuartas', 'casas-libres', 'arpa',
    'campanelas', 'voz-canta', 'bajo-anda', 'dos-guitarras', 'medio-acorde', 'otra-afinacion',
    'pentatonica', 'apuntar', 'pregunta', 'la-casa', 'nota-mala', 'nota-fija', 'tres-notas', 'disfraces', 'mapa-solo', 'contar-cancion', 'donde-empieza',
    'rodear', 'caja-vecina', 'tres-pisos', 'cuerda-aire', 'tarde-pronto',
    'misma-melodia', 'esconder-casa', 'reloj-acordes', 'habla-canta', 'puente', 'subir-tono', 'rueda-prestada', 'tres-compases', 'acento-letra', 'taller',
    'estilo-flamenco', 'estilo-blues', 'estilo-son', 'estilo-jazz', 'estilo-autor'],
  // Solo en español (se apoyan en la sílaba fuerte de las palabras): en los demás idiomas no aparecen
  soloEs: ['acento-letra'],
  // Cada grupo, con su color y su dibujo (js/dibujos.js); el índice y las lecciones los usan.
  // `sinManos`: en sus lecciones no se trabaja la mano, y no sale «Verme las manos»
  grupos: [
    { nombre: 'Teoría', desde: 'quintas', sinManos: true, color: '#F2C94C', icono: DibujosGrupo.buho },
    { nombre: 'Pocos dedos, mucho acorde', desde: 'un-dedo', color: '#F0865F', icono: DibujosGrupo.dedo },
    { nombre: 'Ritmos que parecen raros', desde: 'tres-tres-dos', color: '#84BEE0', icono: DibujosGrupo.pulpo },
    { nombre: 'Trucos de guitarrista', desde: 'cambia-bajo', color: '#C3A0F0', icono: DibujosGrupo.conejo },
    { nombre: 'Improvisar', desde: 'pentatonica', color: '#A9D65C', icono: DibujosGrupo.gato },
    { nombre: 'Crear canciones', desde: 'misma-melodia', sinManos: true, color: '#F28FC4', icono: DibujosGrupo.gallina },
    { nombre: 'Por estilos', desde: 'estilo-flamenco', color: '#4FCFC0', icono: DibujosGrupo.guitarra }],

  // Se ve una lección cada vez (una-a-una.js común), no las setenta y tantas en una página
  unaAUna: { volver: 'Todas las lecciones', progreso: 'progreso-lecciones' },

  // «Hoy te propongo» (propuesta.js común): qué conviene saber antes de cada lección. Al añadir una lección,
  // apuntar aquí las suyas; sin apuntar, puede salir desde el primer día.
  propuesta: {
    progreso: 'progreso-lecciones',
    antes: {
      relativo: ['acorde'], armonicos: ['acorde'], tercera: ['acorde'], dominante: ['acorde'], figura: ['acorde'], 'modo-mi': ['dominante'],
      'cinco-formas': ['acorde'], septimas: ['acorde'], 'casa-salon': ['dominante', 'figura'], 'otro-muelle': ['casa-salon', 'septimas'],
      prestados: ['tercera', 'casa-salon'], termometro: ['una-cuerda'],
      'cejilla-un-dedo': ['un-dedo'], decimas: ['tercera'], esqueleto: ['decimas', 'dominante'], 'una-nota': ['acorde'], 'forma-mi': ['dos-dedos'],
      'tres-contra-cuatro': ['tres-tres-dos'], 'el-doce': ['tres-tres-dos'], 'dos-a-la-vez': ['el-doce'], 'compas-cojo': ['tres-tres-dos'],
      'cinco-golpes': ['modo-mi'], 'pulgar-solo': ['esqueleto', 'tres-tres-dos'],
      apuntar: ['pentatonica', 'acorde'], pregunta: ['pentatonica'], 'nota-mala': ['pentatonica'], 'nota-fija': ['acorde'], 'tres-notas': ['pentatonica'],
      'estilo-flamenco': ['modo-mi'], 'estilo-blues': ['pentatonica', 'tercera'], 'estilo-son': ['tres-notas'],
      'estilo-jazz': ['esqueleto', 'apuntar'], 'estilo-autor': ['decimas'],
      'cambia-bajo': ['acorde'], 'linea-baja': ['tercera'], 'dos-salidas': ['esqueleto'], arpa: ['armonicos'],
      'abrir-acorde': ['acorde'], ganzua: ['dominante'], cuartas: ['tercera'], 'casas-libres': ['modo-mi'],
      rodear: ['apuntar'], 'caja-vecina': ['pentatonica'], 'tres-pisos': ['pentatonica'], 'tarde-pronto': ['pregunta'],
      campanelas: ['una-cuerda'], 'voz-canta': ['acorde'], 'bajo-anda': ['esqueleto'], 'dos-guitarras': ['figura'], 'medio-acorde': ['tres-tres-dos'],
      disfraces: ['tres-notas'], 'mapa-solo': ['disfraces'], 'misma-melodia': ['acorde'], 'esconder-casa': ['figura'],
      'contar-cancion': ['rodear'], 'donde-empieza': ['pregunta'], 'habla-canta': ['misma-melodia'], puente: ['casa-salon'],
      'subir-tono': ['dominante', 'figura'], 'rueda-prestada': ['misma-melodia'], 'tres-compases': ['reloj-acordes'], taller: ['habla-canta', 'disfraces'],
      'tremolo-picado': ['el-doce'], 'otra-afinacion': ['figura'], 'acento-letra': ['donde-empieza']
    }
  },

  notacion: null                    // 'latina' (Do Re Mi), 'anglo' (C D E) o null = según el idioma
};
