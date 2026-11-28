# Láser Tag Altomira · Marcador en directo

Marcador del Láser Tag del Complejo Altomira: el árbitro puntúa desde el móvil y la pantalla de las teles se actualiza sola.

- Tele: https://altomirapadelvip.github.io/laser-tag-altomira/tele.html
- Panel del árbitro: https://altomirapadelvip.github.io/laser-tag-altomira/panel.html
- Ranking del mes (móvil): https://altomirapadelvip.github.io/laser-tag-altomira/ranking.html

## Archivos

- index.html: portada con dos botones (tele y panel)
- tele.html, tele.css, tele.js: pantalla pública para las televisiones
- panel.html, panel.css, panel.js: panel del árbitro (móvil en vertical)
- config.js: usuario y repositorio de GitHub (sin token)
- juegos.js: reglas de cada juego (misiones, puntos, rangos). Paintball ya preparado
- motor.js: puntos, rankings, Agente Doble, historial
- sync.js: subida a GitHub y lectura en directo

## Cómo viajan los datos

1. Cada pulsación del panel se guarda en el móvil y se sube a data/marcador.json en la rama datos (varias pulsaciones seguidas se juntan en una sola subida).
2. La tele lee ese archivo cada 2 segundos (con token de lectura) o cada minuto (sin token).
3. Los datos van en una rama aparte para que la web no se reconstruya en cada pulsación.
4. Al finalizar una partida se sube también data/historial.json.

## Tokens (se escriben una vez en cada aparato, nunca en este repositorio ni por chat)

- Panel: token fine-grained con acceso solo a este repositorio y permiso Contents: Read and write. Panel > Ajustes > Conexión con GitHub.
- Teles: token fine-grained con Public repositories (read-only). En la tele, abrir tele.html#config o pulsar la tecla C.

## Privacidad

El repositorio es público: en la web solo sale el nombre de pila o el alias, los puntos y el equipo. El Agente Doble no aparece hasta pulsar Revelar.

## Misiones (de qué van y cómo se juegan)

Se eligen en el panel, pestaña Misión. Las reglas salen solas en la tele antes y durante la partida.

Cada misión tiene además una historia corta (para ambientar a los niños) y un vídeo libre de Pexels, sin logos ni marcas. La historia sale en la tele con su vídeo antes de las reglas, y en el panel al elegir la misión. Se cambian en juegos.js (campos historia y video).

### Captura del núcleo (10 min)

Los tres equipos a la vez: defiende tu núcleo y roba el de los rivales.

- Cómo se monta: Pon un núcleo (cono o luz) en la base de cada equipo. Al tocarlo, el monitor marca Toca núcleo; si lo llevan a su base, Captura.
- Reglas: Cada equipo tiene un núcleo de energía en su base. Toca el núcleo enemigo para sumar puntos. Llévalo hasta tu base sin que te den y lo capturas. Si te dan, vuelve a tu base 10 segundos para recargar.
- Puntos: Impacto +10, Toca núcleo enemigo +50, Captura el núcleo +100, Eliminado -20

### Escolta del científico (10 min)

Cada equipo protege a un científico que no dispara hasta la base rival.

- Cómo se monta: Cada equipo elige un científico (sin pistola o con ella bajada). Marca Escolta al jugador que llegue con él a la base rival.
- Reglas: Cada equipo elige un científico: no dispara, solo camina. El resto del equipo lo protege hasta la base rival. Si le dan al científico, vuelve a empezar desde su base. Llegar a la base rival con él da la mayor puntuación.
- Puntos: Impacto +10, Eliminado -20, Escolta al científico +150

### Último superviviente (10 min)

Todos contra todos. Gana quien quede en pie.

- Cómo se monta: Configura 3 vidas por jugador en los equipos. Los eliminados esperan en la zona de espera. Marca Superviviente al último en pie.
- Reglas: Todos contra todos, sin equipos. Cada jugador tiene 3 vidas. Sin vidas, sales a la zona de espera y animas. El último que quede en pie gana el bonus.
- Puntos: Impacto +10, Eliminado -20, Último superviviente +100

### Bandera galáctica (10 min)

Roba la bandera de un equipo rival y llévala a tu base.

- Cómo se monta: Una bandera en cada base. Marca Bandera a quien la lleve hasta su base estando la suya en su sitio.
- Reglas: Cada equipo tiene una bandera en su base. Coge una bandera rival y llévala a tu base. Si te dan con la bandera, la dejas en el suelo donde estés. Tu bandera tiene que estar en tu base para poder puntuar.
- Puntos: Impacto +10, Eliminado -20, Captura la bandera +100

### Zona de aterrizaje (10 min)

Conquista la plataforma central y aguanta en ella.

- Cómo se monta: Marca una zona en el centro con conos. Cada minuto, mira qué equipo la controla y marca Zona a uno de sus jugadores dentro.
- Reglas: En el centro hay una zona marcada: la plataforma. El equipo que la tenga al acabar cada minuto suma puntos. Para conquistarla no puede quedar nadie del otro equipo dentro. Si te dan, sales de la zona y vuelves a tu base.
- Puntos: Impacto +10, Eliminado -20, Controla la zona (1 min) +30

### Cazadores de cristales (10 min)

Recoge cristales de energía por la arena y entrégalos en tu base.

- Cómo se monta: Reparte 15 o 20 cristales (pelotas o luces) por la arena y uno gigante en el centro. Marca Cristal o Gigante al entregarlo en la base.
- Reglas: Hay cristales de energía repartidos por la arena. Coge uno cada vez y llévalo a tu base. Si te dan, deja el cristal donde estés. El cristal gigante del centro vale mucho más.
- Puntos: Impacto +10, Eliminado -20, Entrega un cristal +25, Cristal gigante +100

### Invasión alienígena (8 min)

Unos pocos alienígenas contra todos los humanos. Cada humano eliminado se convierte en alien.

- Cómo se monta: Elige 3 alienígenas con chaleco de otro color. Cada humano eliminado pasa al equipo alienígena (cámbialo en el chaleco). Marca Resiste a cada humano que siga en pie al final.
- Reglas: Empiezan 3 alienígenas. El resto sois humanos. Si a un humano lo eliminan, se convierte en alienígena. Los alienígenas ganan si no queda ningún humano. Los humanos que aguanten hasta el final ganan el bonus.
- Puntos: Impacto +10, Eliminado -20, Humano que resiste +100

### Rescate de astronautas (10 min)

La misión de la historia: entra en la base enemiga y libera a los astronautas atrapados.

- Cómo se monta: En cada base, 2 o 3 astronautas atrapados (muñecos o petos). Marca Rescate a quien lleve un astronauta rival hasta su base sin que le den.
- Reglas: Cada base tiene astronautas atrapados de otro equipo. Entra, coge uno y llévalo a tu base. Solo puedes llevar un astronauta cada vez. Si te dan por el camino, el astronauta vuelve a su sitio.
- Puntos: Impacto +10, Eliminado -20, Rescata a un astronauta +120

## Normas que salen en la tele

- Normas de seguridad: Camina rápido, pero no corras. Nada de empujar, tirarse al suelo ni escalar. Nunca apuntes a la cara ni a los ojos. Sin contacto: deja un brazo de distancia. Si te mareas o te haces daño, levanta la mano y avisa al monitor.

- Cuidado del material: La pistola siempre con las dos manos y la correa puesta. No golpees, tires ni dejes en el suelo el equipo. No abras ni tires de los cables del chaleco. Si algo no funciona, avisa al monitor. Al acabar, entrega el chaleco y la pistola en su sitio.

- Buen comportamiento: Juega limpio: no tapes los sensores del chaleco. Respeta a tus compañeros y a los rivales. Escucha siempre al monitor: lo que dice va a misa. Nada de insultos ni burlas. Al final, choca la mano con todos los jugadores.

## Promoción en la tele

- QR de reservas siempre visible (config.js, apartado reservas: altomira.taykus.com y teléfono).
- Vídeos libres de Pexels, sin sonido y en bucle (config.js, apartado video).
- Ranking del mes: ranking.html, con QR en la tele. Suma los puntos de todas las partidas terminadas del mes (data/historial.json).
