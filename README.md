# Invitación · Acto de Colación

Invitación digital publicada en https://invitation.lfromero.dev

- `public/` — sitio estático (HTML, CSS, JS). Todos los datos se editan en `public/config.js`.
- `apps-script/` — script de Google Sheets que recibe las confirmaciones.
- `tarjeta/` — diseño de las imágenes para WhatsApp; `exportar.ps1` genera los PNG y `public/assets/og-image.jpg`.
- `wrangler.toml` — Cloudflare Worker con assets estáticos y dominio propio.

Publicar manualmente: `npx wrangler deploy`
