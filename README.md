# Láser Tag Altomira · Marcador en directo

Marcador del Láser Tag del Complejo Altomira: el árbitro puntúa desde el móvil y la pantalla de las teles se actualiza sola.

- Tele: https://altomirapadelvip.github.io/laser-tag-altomira/tele.html
- Panel del árbitro: https://altomirapadelvip.github.io/laser-tag-altomira/panel.html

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
