/* Reglas de cada juego. Añadir un juego nuevo (Paintball, temáticas de temporada…)
   es añadir una entrada aquí: misiones, acciones con sus puntos y rankings. */
window.LT = window.LT || {};

LT.JUEGOS = {
  'laser-tag': {
    id: 'laser-tag',
    nombre: 'Láser Tag',
    historia: 'Rescate en la base alienígena',
    lema: 'Protege tu núcleo de energía. Roba el de los rivales.',
    tema: 'espacial',
    disponible: true,
    equiposPorDefecto: [
      { id: 'verde', nombre: 'Marcianos Verdes', color: '#3dff8f' },
      { id: 'rojo', nombre: 'Cometas Rojos', color: '#ff3d5e' },
      { id: 'azul', nombre: 'Nebulosa Azul', color: '#3dbbff' }
    ],
    acciones: {
      impacto:       { nombre: 'Impacto',            corto: 'Impacto',   puntos: 10 },
      toque:         { nombre: 'Toca núcleo enemigo', corto: 'Toca núcleo', puntos: 50 },
      captura:       { nombre: 'Captura el núcleo',  corto: 'Captura',   puntos: 100, aviso: '¡NÚCLEO CAPTURADO!' },
      eliminado:     { nombre: 'Eliminado',          corto: 'Eliminado', puntos: -20 },
      escolta:       { nombre: 'Escolta al científico', corto: 'Escolta', puntos: 150, aviso: '¡CIENTÍFICO A SALVO!' },
      superviviente: { nombre: 'Último superviviente', corto: 'Superviviente', puntos: 100, aviso: '¡ÚLTIMO SUPERVIVIENTE!' },
      agente:        { nombre: 'Bonus Agente Doble', corto: 'Bonus agente', puntos: 75 }
    },
    misiones: [
      { id: 'nucleo', nombre: 'Captura del núcleo', minutos: 10,
        descripcion: 'Los tres equipos a la vez: defiende tu núcleo y roba el de los rivales.',
        acciones: ['impacto', 'toque', 'captura', 'eliminado'] },
      { id: 'escolta', nombre: 'Escolta del científico', minutos: 10,
        descripcion: 'Cada equipo protege a un científico que no dispara hasta la base rival.',
        acciones: ['impacto', 'eliminado', 'escolta'] },
      { id: 'superviviente', nombre: 'Último superviviente', minutos: 10,
        descripcion: 'Todos contra todos. Gana quien quede en pie.',
        acciones: ['impacto', 'eliminado', 'superviviente'] }
    ],
    titulos: ['Comandante', 'Capitán', 'Teniente'],
    /* Fase siguiente: rango por puntos acumulados (ficha de jugador). */
    rangos: [
      { nombre: 'Recluta', desde: 0 }, { nombre: 'Soldado', desde: 100 },
      { nombre: 'Sargento', desde: 250 }, { nombre: 'Teniente', desde: 500 },
      { nombre: 'Capitán', desde: 800 }, { nombre: 'Comandante', desde: 1200 }
    ]
  },
  'paintball': {
    id: 'paintball',
    nombre: 'Paintball',
    historia: 'Próximamente',
    disponible: false,
    equiposPorDefecto: [
      { id: 'a', nombre: 'Equipo A', color: '#ffb02e' },
      { id: 'b', nombre: 'Equipo B', color: '#b06bff' }
    ],
    acciones: {
      impacto: { nombre: 'Impacto', corto: 'Impacto', puntos: 10 },
      bandera: { nombre: 'Captura la bandera', corto: 'Bandera', puntos: 100, aviso: '¡BANDERA CAPTURADA!' },
      eliminado: { nombre: 'Eliminado', corto: 'Eliminado', puntos: -20 }
    },
    misiones: [
      { id: 'bandera', nombre: 'Captura la bandera', minutos: 3, descripcion: 'Reto por tiempo.', acciones: ['impacto', 'bandera', 'eliminado'] }
    ],
    titulos: ['Comandante', 'Capitán', 'Teniente'],
    rangos: []
  }
};
