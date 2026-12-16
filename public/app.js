(function () {
  "use strict";
  const C = window.INVITACION;
  const $ = (s) => document.querySelector(s);
  const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), C);
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nombreCompleto = `${C.graduado.nombres} ${C.graduado.apellidos}`;

  /* ---------- Rellenar textos desde config.js ---------- */
  document.querySelectorAll("[data-c]").forEach((el) => {
    const v = get(el.dataset.c);
    if (v != null) el.textContent = v;
  });
  document.querySelectorAll("[data-href]").forEach((el) => {
    el.href = get(el.dataset.href) || "#";
  });
  document.title = `Invitación · ${nombreCompleto}`;

  const horaActo = $("#hora-acto");
  if (C.acto.hora) horaActo.textContent = C.acto.hora;
  else { horaActo.textContent = "Hora por confirmar"; horaActo.classList.add("pendiente"); }

  /* ---------- Enlaces de Google Calendar ---------- */
  const dos = (n) => String(n).padStart(2, "0");
  const fmtHora = (d) =>
    d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()) + "T" + dos(d.getHours()) + dos(d.getMinutes()) + "00";
  const fmtDia = (d) => d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate());

  document.querySelectorAll("[data-cal]").forEach((el) => {
    const clave = el.dataset.cal;
    const ev = C[clave];
    const ini = new Date(ev.fecha);
    let dates;
    if (clave === "acto" && !C.acto.hora) {
      // Hora sin confirmar: evento de día completo
      const sig = new Date(ini.getTime() + 864e5);
      dates = `${fmtDia(ini)}/${fmtDia(sig)}`;
    } else {
      const fin = new Date(ini.getTime() + (ev.duracionHoras || 2) * 3600e3);
      dates = `${fmtHora(ini)}/${fmtHora(fin)}`;
    }
    const p = new URLSearchParams({
      action: "TEMPLATE",
      text: clave === "acto" ? `Acto de Colación de ${nombreCompleto}` : `Celebración de graduación de ${C.graduado.nombres}`,
      dates,
      location: `${ev.lugar}, ${ev.direccion}`,
      details: `Invitación: https://${C.sitio}`,
    });
    el.href = `https://calendar.google.com/calendar/render?${p}`;
  });

  /* ---------- Cuenta regresiva ---------- */
  const meta = new Date(C.acto.fecha).getTime();
  const finDia = meta + (C.acto.hora ? (C.acto.duracionHoras || 3) * 3600e3 : 864e5);
  function tic() {
    const ahora = Date.now();
    const resto = meta - ahora;
    if (resto <= 0) {
      $("#cuenta").hidden = true;
      $("#t-cuenta").hidden = true;
      const fin = $("#cuenta-fin");
      fin.hidden = false;
      fin.textContent = ahora < finDia ? "¡Hoy es el gran día!" : "¡Gracias por acompañarme!";
      return false;
    }
    const s = Math.floor(resto / 1000);
    poner("#c-dias", dos(Math.floor(s / 86400)));
    poner("#c-horas", dos(Math.floor((s % 86400) / 3600)));
    poner("#c-min", dos(Math.floor((s % 3600) / 60)));
    poner("#c-seg", dos(s % 60));
    return true;
  }
  /* Cambia un número con efecto de paleta solo si su valor cambió */
  function poner(sel, valor) {
    const el = $(sel);
    if (el.textContent === valor) return;
    el.textContent = valor;
    el.classList.remove("cambia");
    void el.offsetWidth; // reinicia la animación
    el.classList.add("cambia");
  }
  if (tic()) { const id = setInterval(() => { if (!tic()) clearInterval(id); }, 1000); }

  /* ---------- Música ---------- */
  const audio = $("#audio");
  const btnMusica = $("#musica");
  audio.src = C.musica;
  function setMusica(on) {
    btnMusica.setAttribute("aria-pressed", String(on));
    btnMusica.setAttribute("aria-label", on ? "Pausar música" : "Reproducir música");
  }
  function play() {
    audio.volume = 0.5;
    return audio.play().then(() => setMusica(true)).catch(() => setMusica(false));
  }
  let sinMusica = false;
  audio.addEventListener("error", () => { sinMusica = true; btnMusica.hidden = true; });
  btnMusica.addEventListener("click", () => {
    if (audio.paused) play(); else { audio.pause(); setMusica(false); }
  });

  /* ---------- Abrir la invitación: se lanza el birrete y se abre el telón ---------- */
  const P = () => window.Particulas;
  function abrir() {
    if (document.body.classList.contains("abierto")) return;
    const r = $("#birrete-previa").getBoundingClientRect();
    const cx = r.left + r.width / 2;

    document.body.classList.add("abierto");
    document.body.classList.remove("cerrado");
    $("#abrir").blur();
    $("#previa").setAttribute("aria-hidden", "true");

    if (!reducido) {
      if (P()) P().estallido(cx, r.top + r.height / 2, 40);
      // En lo más alto del vuelo, lluvia de confeti desde arriba
      setTimeout(() => {
        if (!P()) return;
        P().estallido(cx, window.innerHeight * 0.12, 110);
        P().estallido(window.innerWidth * 0.15, window.innerHeight * 0.2, 45);
        P().estallido(window.innerWidth * 0.85, window.innerHeight * 0.2, 45);
      }, 750);
    }

    if (!sinMusica) { btnMusica.hidden = false; play(); }
    iniciarRevelado();
  }
  $("#abrir").addEventListener("click", abrir);

  /* ---------- Revelado al hacer scroll ---------- */
  function iniciarRevelado() {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".revelar").forEach((el) => io.observe(el));
  }

  /* ---------- Confirmación de asistencia ---------- */
  const form = $("#rsvp");
  const estado = $("#rsvp-estado");
  if (Date.now() >= new Date(C.rsvp.cierre).getTime()) {
    form.hidden = true;
    $("#rsvp-nota").hidden = true;
    $("#rsvp-cerrado").hidden = false;
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    estado.className = "rsvp__estado";
    if (Date.now() >= new Date(C.rsvp.cierre).getTime()) {
      estado.textContent = "Las confirmaciones ya cerraron.";
      estado.classList.add("error");
      return;
    }
    const nombre = form.nombre.value.trim();
    if (!nombre) {
      estado.textContent = "Escribe tu nombre para enviar la confirmación.";
      estado.classList.add("error");
      form.nombre.focus();
      return;
    }
    const datos = { nombre, asiste: form.asiste.value, mensaje: form.mensaje.value.trim() };
    if (!C.rsvp.endpoint) {
      estado.textContent = "La confirmación aún no está activa. Falta configurar rsvp.endpoint en config.js.";
      estado.classList.add("error");
      return;
    }
    const btn = $("#rsvp-enviar");
    btn.disabled = true; btn.textContent = "Enviando…";
    try {
      const r = await fetch(C.rsvp.endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(datos),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || "error");
      form.classList.add("enviado");
      estado.classList.add("ok");
      if (P() && datos.asiste === "Sí") {
        const b = form.getBoundingClientRect();
        P().estallido(b.left + b.width / 2, b.top + 40, 110);
      }
      const pila = nombre.split(" ")[0];
      estado.textContent = datos.asiste === "Sí" ? `¡Gracias, ${pila}! Te espero.` : `Gracias por avisarme, ${pila}. Te extrañaré.`;
    } catch (err) {
      estado.textContent = "No se pudo enviar la confirmación. Revisa tu conexión e inténtalo de nuevo.";
      estado.classList.add("error");
      btn.disabled = false; btn.textContent = "Enviar confirmación";
    }
  });
})();
