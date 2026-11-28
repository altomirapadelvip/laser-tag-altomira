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
      agente:        { nombre: 'Bonus Agente Doble', corto: 'Bonus agente', puntos: 75 },
      bandera:       { nombre: 'Captura la bandera', corto: 'Bandera',   puntos: 100, aviso: '¡BANDERA CAPTURADA!' },
      zona:          { nombre: 'Controla la zona (1 min)', corto: 'Zona', puntos: 30 },
      cristal:       { nombre: 'Entrega un cristal', corto: 'Cristal',   puntos: 25 },
      tesoro:        { nombre: 'Cristal gigante',    corto: 'Gigante',   puntos: 100, aviso: '¡CRISTAL GIGANTE!' },
      resiste:       { nombre: 'Humano que resiste', corto: 'Resiste',   puntos: 100, aviso: '¡LA TIERRA RESISTE!' },
      rescate:       { nombre: 'Rescata a un astronauta', corto: 'Rescate', puntos: 120, aviso: '¡ASTRONAUTA RESCATADO!' }
    },
    misiones: [
      { id: 'nucleo', nombre: 'Captura del núcleo', minutos: 10,
        historia: "Año 3025. La base alienígena funciona con tres núcleos de energía, uno por cada equipo de exploradores. Quien consiga más energía podrá encender los motores de su nave y volver a casa. Pero cuidado: los demás equipos también quieren tu núcleo. ¡Defiéndelo con todo y ve a por los suyos!",
        video: 'https://videos.pexels.com/video-files/29496370/12696674_1920_1080_30fps.mp4',
        montaje: 'Pon un núcleo (cono o luz) en la base de cada equipo. Al tocarlo, el monitor marca Toca núcleo; si lo llevan a su base, Captura.',
        descripcion: 'Los tres equipos a la vez: defiende tu núcleo y roba el de los rivales.',
        reglas: [
          'Cada equipo tiene un núcleo de energía en su base.',
          'Toca el núcleo enemigo para sumar puntos.',
          'Llévalo hasta tu base sin que te den y lo capturas.',
          'Si te dan, vuelve a tu base 10 segundos para recargar.'
        ],
        acciones: ['impacto', 'toque', 'captura', 'eliminado'] },
      { id: 'escolta', nombre: 'Escolta del científico', minutos: 10,
        historia: "El profesor Zork, el científico más listo de la galaxia, ha descubierto cómo abrir las puertas de la base. El problema es que no sabe defenderse. Tu equipo tiene que protegerlo y llevarlo sano y salvo hasta el hangar enemigo. ¡Si lo pierdes por el camino, la misión fracasa!",
        video: 'https://videos.pexels.com/video-files/30944958/13231525_2560_1440_24fps.mp4',
        montaje: 'Cada equipo elige un científico (sin pistola o con ella bajada). Marca Escolta al jugador que llegue con él a la base rival.',
        descripcion: 'Cada equipo protege a un científico que no dispara hasta la base rival.',
        reglas: [
          'Cada equipo elige un científico: no dispara, solo camina.',
          'El resto del equipo lo protege hasta la base rival.',
          'Si le dan al científico, vuelve a empezar desde su base.',
          'Llegar a la base rival con él da la mayor puntuación.'
        ],
        acciones: ['impacto', 'eliminado', 'escolta'] },
      { id: 'superviviente', nombre: 'Último superviviente', minutos: 10,
        historia: "Ha saltado la alarma: el escudo de la base se ha roto y solo quedan unas pocas cápsulas de escape. Cada explorador tiene tres vidas de energía en su traje. Esquiva, escóndete y aguanta todo lo que puedas. Solo el último que quede en pie podrá subir a la cápsula y salvar la misión.",
        video: 'https://videos.pexels.com/video-files/36096869/15308293_2560_1440_24fps.mp4',
        montaje: 'Configura 3 vidas por jugador en los equipos. Los eliminados esperan en la zona de espera. Marca Superviviente al último en pie.',
        descripcion: 'Todos contra todos. Gana quien quede en pie.',
        reglas: [
          'Todos contra todos, sin equipos.',
          'Cada jugador tiene 3 vidas.',
          'Sin vidas, sales a la zona de espera y animas.',
          'El último que quede en pie gana el bonus.'
        ],
        acciones: ['impacto', 'eliminado', 'superviviente'] },
      { id: 'bandera', nombre: 'Bandera galáctica', minutos: 10,
        historia: "En el planeta Zentor, quien tiene la bandera galáctica manda en todo el sistema solar. Cada equipo ha clavado la suya en su base y la vigila día y noche. Tu misión es colarte, robar la bandera rival y traerla a casa. Pero no te olvides de la tuya: ¡sin ella no vale!",
        video: 'https://videos.pexels.com/video-files/34718798/14716898_2560_1440_30fps.mp4',
        montaje: 'Una bandera en cada base. Marca Bandera a quien la lleve hasta su base estando la suya en su sitio.',
        descripcion: 'Roba la bandera de un equipo rival y llévala a tu base.',
        reglas: [
          'Cada equipo tiene una bandera en su base.',
          'Coge una bandera rival y llévala a tu base.',
          'Si te dan con la bandera, la dejas en el suelo donde estés.',
          'Tu bandera tiene que estar en tu base para poder puntuar.'
        ],
        acciones: ['impacto', 'eliminado', 'bandera'] },
      { id: 'zona', nombre: 'Zona de aterrizaje', minutos: 10,
        historia: "Una nave nodriza gigante está a punto de aterrizar en el centro de la arena. Solo dejará subir al equipo que controle la plataforma de aterrizaje. Cada minuto que la defiendas, tu equipo gana puntos. ¡Conquista la zona y no dejes que nadie te la quite!",
        video: 'https://videos.pexels.com/video-files/36017526/15273274_2560_1440_24fps.mp4',
        montaje: 'Marca una zona en el centro con conos. Cada minuto, mira qué equipo la controla y marca Zona a uno de sus jugadores dentro.',
        descripcion: 'Conquista la plataforma central y aguanta en ella.',
        reglas: [
          'En el centro hay una zona marcada: la plataforma.',
          'El equipo que la tenga al acabar cada minuto suma puntos.',
          'Para conquistarla no puede quedar nadie del otro equipo dentro.',
          'Si te dan, sales de la zona y vuelves a tu base.'
        ],
        acciones: ['impacto', 'eliminado', 'zona'] },
      { id: 'cristales', nombre: 'Cazadores de cristales', minutos: 10,
        historia: "Una lluvia de meteoritos ha llenado la base de cristales de energía brillantes. Son el combustible que necesitan las naves para volver a la Tierra. Recógelos uno a uno y llévalos a tu base antes que nadie. Y en el centro brilla el cristal gigante… ¡el más valioso de todos!",
        video: 'https://videos.pexels.com/video-files/29836207/12813479_1920_1080_30fps.mp4',
        montaje: 'Reparte 15 o 20 cristales (pelotas o luces) por la arena y uno gigante en el centro. Marca Cristal o Gigante al entregarlo en la base.',
        descripcion: 'Recoge cristales de energía por la arena y entrégalos en tu base.',
        reglas: [
          'Hay cristales de energía repartidos por la arena.',
          'Coge uno cada vez y llévalo a tu base.',
          'Si te dan, deja el cristal donde estés.',
          'El cristal gigante del centro vale mucho más.'
        ],
        acciones: ['impacto', 'eliminado', 'cristal', 'tesoro'] },
      { id: 'invasion', nombre: 'Invasión alienígena', minutos: 8,
        historia: "¡Alerta máxima! Tres alienígenas se han escapado del laboratorio y quieren convertir a todos los humanos en marcianos. Cada humano al que eliminen pasa a su bando. Los humanos tienen que resistir hasta que llegue la nave de rescate. ¿Quién ganará: la Tierra o los alienígenas?",
        video: 'https://videos.pexels.com/video-files/33599717/14282360_2560_1440_30fps.mp4',
        montaje: 'Elige 3 alienígenas con chaleco de otro color. Cada humano eliminado pasa al equipo alienígena (cámbialo en el chaleco). Marca Resiste a cada humano que siga en pie al final.',
        descripcion: 'Unos pocos alienígenas contra todos los humanos. Cada humano eliminado se convierte en alien.',
        reglas: [
          'Empiezan 3 alienígenas. El resto sois humanos.',
          'Si a un humano lo eliminan, se convierte en alienígena.',
          'Los alienígenas ganan si no queda ningún humano.',
          'Los humanos que aguanten hasta el final ganan el bonus.'
        ],
        acciones: ['impacto', 'eliminado', 'resiste'] },
      { id: 'rescate', nombre: 'Rescate de astronautas', minutos: 10,
        historia: "Esta es la gran misión. Los alienígenas han capturado a varios astronautas y los tienen atrapados en las bases. Solo los exploradores más valientes pueden entrar, liberarlos y traerlos a casa uno a uno. Trabaja en equipo, cúbrete las espaldas… ¡y que no quede ningún astronauta atrás!",
        video: 'https://videos.pexels.com/video-files/5299577/5299577-hd_1280_720_24fps.mp4',
        montaje: 'En cada base, 2 o 3 astronautas atrapados (muñecos o petos). Marca Rescate a quien lleve un astronauta rival hasta su base sin que le den.',
        descripcion: 'La misión de la historia: entra en la base enemiga y libera a los astronautas atrapados.',
        reglas: [
          'Cada base tiene astronautas atrapados de otro equipo.',
          'Entra, coge uno y llévalo a tu base.',
          'Solo puedes llevar un astronauta cada vez.',
          'Si te dan por el camino, el astronauta vuelve a su sitio.'
        ],
        acciones: ['impacto', 'eliminado', 'rescate'] }
    ],
    /* Normas que salen en la tele entre los rankings. Pensadas para niños de unos 10 años. */
    normas: [
      { id: 'seguridad', titulo: 'Normas de seguridad', color: '#ff3d5e', items: [
        'Camina rápido, pero no corras.',
        'Nada de empujar, tirarse al suelo ni escalar.',
        'Nunca apuntes a la cara ni a los ojos.',
        'Sin contacto: deja un brazo de distancia.',
        'Si te mareas o te haces daño, levanta la mano y avisa al monitor.'
      ] },
      { id: 'material', titulo: 'Cuidado del material', color: '#3dbbff', items: [
        'La pistola siempre con las dos manos y la correa puesta.',
        'No golpees, tires ni dejes en el suelo el equipo.',
        'No abras ni tires de los cables del chaleco.',
        'Si algo no funciona, avisa al monitor.',
        'Al acabar, entrega el chaleco y la pistola en su sitio.'
      ] },
      { id: 'conducta', titulo: 'Buen comportamiento', color: '#3dff8f', items: [
        'Juega limpio: no tapes los sensores del chaleco.',
        'Respeta a tus compañeros y a los rivales.',
        'Escucha siempre al monitor: lo que dice va a misa.',
        'Nada de insultos ni burlas.',
        'Al final, choca la mano con todos los jugadores.'
      ] }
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
