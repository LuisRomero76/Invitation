import { INVITACION as C } from "./config.js";

export const nombreCompleto = `${C.graduado.nombres} ${C.graduado.apellidos}`;

const dos = (n) => String(n).padStart(2, "0");
const fmtHora = (d) => d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()) + "T" + dos(d.getHours()) + dos(d.getMinutes()) + "00";
const fmtDia = (d) => d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate());

/* Enlace "Agregar a Google Calendar" para el acto o la recepción */
export function enlaceCalendario(clave) {
  const ev = C[clave];
  const ini = new Date(ev.fecha);
  let dates;
  if (clave === "acto" && !C.acto.hora) {
    dates = `${fmtDia(ini)}/${fmtDia(new Date(ini.getTime() + 864e5))}`; // día completo
  } else {
    dates = `${fmtHora(ini)}/${fmtHora(new Date(ini.getTime() + (ev.duracionHoras || 2) * 3600e3))}`;
  }
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: clave === "acto" ? `Acto de Colación de ${nombreCompleto}` : `Celebración de graduación de ${C.graduado.nombres}`,
    dates,
    location: `${ev.lugar}, ${ev.direccion}`,
    details: `Invitación: https://${C.sitio}`,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export const reducido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
