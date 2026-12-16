/*
 * ============================================================
 *  CONFIGURACIÓN DE LA INVITACIÓN
 *  Edita SOLO este archivo para cambiar los datos de la página.
 *  Las fechas llevan la zona horaria de Bolivia (-04:00).
 * ============================================================
 */
window.INVITACION = {
  graduado: {
    nombres: "Luis Fernando",
    apellidos: "Romero Taboada",
    titulo: "Ingeniero de Sistemas",
    universidad: "Universidad Mayor, Real y Pontificia de San Francisco Xavier de Chuquisaca",
    universidadCorta: "Universidad San Francisco Xavier de Chuquisaca",
  },

  acto: {
    // Cuando confirmes la hora: pon la hora en "fecha" (p. ej. "2026-12-18T10:00:00-04:00")
    // y escríbela en "hora" (p. ej. "10:00"). Mientras "hora" esté vacía se muestra "Hora por confirmar".
    fecha: "2026-12-18T00:00:00-04:00",
    fechaTexto: "Viernes 18 de diciembre de 2026",
    hora: "",
    lugar: "Facultad de Ciencias y Tecnología",
    direccion: "Universidad San Francisco Xavier de Chuquisaca",
    mapsUrl: "https://maps.app.goo.gl/4SvvYahMZ6Sh8giE7",
    duracionHoras: 3,
  },

  recepcion: {
    fecha: "2026-12-18T19:00:00-04:00",
    fechaTexto: "Viernes 18 de diciembre de 2026",
    hora: "19:00",
    titulo: "Cena, brindis y celebración",
    lugar: "Mi domicilio",
    direccion: "Av. Circunvalación, barrio Bartolina Sisa, a 3 cuadras del Hospital Poconas",
    mapsUrl: "https://maps.app.goo.gl/EmKAseQGoJ5HEL348",
    duracionHoras: 5,
  },

  mensaje:
    "Terminé la carrera de Ingeniería de Sistemas y quiero celebrarlo con las personas que me acompañaron durante estos años. Te invito a mi Acto de Colación en la Facultad de Ciencias y Tecnología y, al terminar, a una cena en mi domicilio para brindar y pasar un buen rato juntos. Me dará mucho gusto contar contigo.",

  frase: {
    texto: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.",
    autor: "Robert Collier",
  },

  rsvp: {
    // URL de la app web de Google Apps Script (ver apps-script/INSTRUCCIONES.md)
    endpoint: "https://script.google.com/macros/s/AKfycbza3GApOwoO2aA5que1pBZAeV_cmRSbpM3hcbqApIcOQ8K1zLucgs8UXqHRZXGvF_j8/exec",
    // Desde este momento el formulario deja de aceptar respuestas
    cierre: "2026-12-19T00:00:00-04:00",
  },

  musica: "assets/musica.mp3",
  sitio: "invitation.lfromero.dev",
};
