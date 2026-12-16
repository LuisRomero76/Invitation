# Activar las confirmaciones (Google Sheets)

1. Entra a https://sheets.new y nombra la hoja, por ejemplo **"Confirmaciones Colación"**.
2. Menú **Extensiones › Apps Script**.
3. Borra el contenido de `Código.gs` y pega todo el contenido de [Code.gs](Code.gs). Guarda (Ctrl+S).
4. Botón **Implementar › Nueva implementación**.
   - Tipo: **Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
5. Pulsa **Implementar**, autoriza los permisos con tu cuenta de Google (aparecerá "Google no verificó esta app": *Configuración avanzada › Ir a proyecto*; es tu propio script).
6. Copia la **URL de la aplicación web** (termina en `/exec`).
7. Pégala en `public/config.js`:
   ```js
   rsvp: {
     endpoint: "https://script.google.com/macros/s/XXXXXXXX/exec",
     ...
   }
   ```
8. Prueba enviando una confirmación desde la página: debe aparecer una fila nueva en la hoja.

> Si cambias el código del script, usa **Implementar › Administrar implementaciones › Editar › Nueva versión** para que la URL siga siendo la misma.
