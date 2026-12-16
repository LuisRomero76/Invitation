/**
 * Recibe las confirmaciones de asistencia de la invitación
 * y las guarda como filas en la hoja activa.
 */
const ENCABEZADOS = ["Fecha", "Nombre", "Asiste", "Mensaje"];
// Después de este momento ya no se aceptan confirmaciones (hora de Bolivia)
const CIERRE = new Date("2026-12-19T00:00:00-04:00");

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (new Date() >= CIERRE) return responder({ ok: false, error: "Las confirmaciones ya cerraron" });
    const datos = JSON.parse(e.postData.contents);
    const nombre = String(datos.nombre || "").trim().slice(0, 80);
    if (!nombre) return responder({ ok: false, error: "Falta el nombre" });

    const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (hoja.getLastRow() === 0) hoja.appendRow(ENCABEZADOS);

    hoja.appendRow([
      new Date(),
      limpiar(nombre),
      datos.asiste === "No" ? "No" : "Sí",
      limpiar(String(datos.mensaje || "").slice(0, 500)),
    ]);
    return responder({ ok: true });
  } catch (err) {
    return responder({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Evita que un texto que empiece con = + - @ se interprete como fórmula
function limpiar(t) {
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
