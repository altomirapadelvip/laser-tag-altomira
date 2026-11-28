/* Configuración de la web. Rellena owner y repo con tu usuario y repositorio de GitHub.
   El token NUNCA va aquí: se escribe en el panel (y en cada tele) y se queda guardado en ese aparato. */
window.LT_CONFIG = {
  github: {
    owner: 'altomirapadelvip',
    repo: 'laser-tag-altomira',
    rama: 'datos',      // rama donde se guardan los datos en directo
    ruta: 'data/marcador.json'
  },
  // Vídeos de la tele: sin sonido, uno detrás de otro y en bucle. Son clips libres de Pexels
  // (uso gratuito, sin logos ni marcas). Para poner uno vuestro, sustituye o añade su dirección .mp4.
  video: {
    clips: [
      'https://videos.pexels.com/video-files/6499145/6499145-hd_1280_720_25fps.mp4',
      'https://videos.pexels.com/video-files/6498266/6498266-hd_1280_720_25fps.mp4',
      'https://videos.pexels.com/video-files/13306927/13306927-hd_1280_720_24fps.mp4'
    ],
    texto: 'Láser Tag en el Complejo Altomira'
  },
  // Código QR de reservas que se ve siempre en la tele.
  reservas: {
    url: 'https://altomira.taykus.com',
    titulo: 'Reserva tu actividad',
    tel: '621 191 756'
  }
};
