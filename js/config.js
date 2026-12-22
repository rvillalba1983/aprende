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
    'un-dedo', 'cejilla-un-dedo', 'decimas', 'esqueleto', 'una-nota', 'dos-dedos', 'forma-mi',
    'pentatonica', 'apuntar', 'pregunta', 'la-casa', 'nota-mala', 'nota-fija', 'tres-notas',
    'estilo-flamenco', 'estilo-blues', 'estilo-son', 'estilo-jazz', 'estilo-autor'],
  grupos: [{ nombre: 'Teoría', desde: 'quintas' }, { nombre: 'Pocos dedos, mucho acorde', desde: 'un-dedo' }, { nombre: 'Improvisar', desde: 'pentatonica' }, { nombre: 'Por estilos', desde: 'estilo-flamenco' }],

  // «Hoy te propongo» (propuesta.js común): qué conviene saber antes de cada lección. Al añadir una lección,
  // apuntar aquí las suyas; sin apuntar, puede salir desde el primer día.
  propuesta: {
    progreso: 'progreso-lecciones',
    antes: {
      relativo: ['acorde'], armonicos: ['acorde'], tercera: ['acorde'], dominante: ['acorde'], figura: ['acorde'], 'modo-mi': ['dominante'],
      'cejilla-un-dedo': ['un-dedo'], decimas: ['tercera'], esqueleto: ['decimas', 'dominante'], 'una-nota': ['acorde'], 'forma-mi': ['dos-dedos'],
      apuntar: ['pentatonica', 'acorde'], pregunta: ['pentatonica'], 'nota-mala': ['pentatonica'], 'nota-fija': ['acorde'], 'tres-notas': ['pentatonica'],
      'estilo-flamenco': ['modo-mi'], 'estilo-blues': ['pentatonica', 'tercera'], 'estilo-son': ['tres-notas'],
      'estilo-jazz': ['esqueleto', 'apuntar'], 'estilo-autor': ['decimas']
    }
  },

  notacion: null                    // 'latina' (Do Re Mi), 'anglo' (C D E) o null = según el idioma
};
