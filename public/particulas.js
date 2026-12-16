/*
 * Polvo de oro: partículas que flotan lentamente hacia arriba con
 * profundidad (parallax), centelleo y una leve reacción al dedo/ratón.
 * Expone window.Particulas.estallido(x, y, n) para lluvias de confeti.
 */
(function () {
  "use strict";
  const canvas = document.getElementById("particulas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORES = ["#F5E3B0", "#D9B46A", "#E8C987", "#FFF4D6", "#B48840"];

  let W = 0, H = 0, dpr = 1, polvo = [], confeti = [], activo = true;
  const puntero = { x: -9999, y: -9999 };

  /* Sprite de brillo pre-renderizado (mucho más rápido que shadowBlur) */
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  (function () {
    const s = sprite.getContext("2d");
    const g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,244,214,1)");
    g.addColorStop(0.18, "rgba(241,223,174,.85)");
    g.addColorStop(0.45, "rgba(212,175,106,.25)");
    g.addColorStop(1, "rgba(212,175,106,0)");
    s.fillStyle = g;
    s.fillRect(0, 0, 64, 64);
  })();

  /* Destello de cuatro puntas, como los brillos de una tarjeta de gala */
  const estrella = document.createElement("canvas");
  estrella.width = estrella.height = 64;
  (function () {
    const s = estrella.getContext("2d");
    s.drawImage(sprite, 16, 16, 32, 32);
    const brazo = (horizontal) => {
      const g = horizontal ? s.createLinearGradient(0, 32, 64, 32) : s.createLinearGradient(32, 0, 32, 64);
      g.addColorStop(0, "rgba(255,244,214,0)");
      g.addColorStop(0.5, "rgba(255,248,226,1)");
      g.addColorStop(1, "rgba(255,244,214,0)");
      s.fillStyle = g;
      if (horizontal) s.fillRect(0, 31, 64, 2); else s.fillRect(31, 0, 2, 64);
    };
    brazo(true); brazo(false);
  })();

  const azar = (a, b) => a + Math.random() * (b - a);

  function nueva(y) {
    const z = Math.random(); // 0 = lejos, 1 = cerca
    return {
      x: azar(0, W),
      y: y == null ? azar(0, H) : y,
      z,
      r: 0.6 + z * z * 2.6,
      vy: -(0.08 + z * 0.35),
      fase: azar(0, Math.PI * 2),
      osc: azar(0.002, 0.006),
      amp: azar(0.15, 0.5),
      brillo: azar(0.004, 0.02),
      estrella: Math.random() < 0.14,
      dx: 0, dy: 0,
    };
  }

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const meta = Math.round(Math.min(110, Math.max(40, (W * H) / 11000)));
    while (polvo.length < meta) polvo.push(nueva());
    polvo.length = meta;
  }

  let scrollPrev = window.scrollY;
  function cuadro(t) {
    ctx.clearRect(0, 0, W, H);

    /* parallax: al hacer scroll las partículas cercanas se mueven más */
    const ds = window.scrollY - scrollPrev;
    scrollPrev = window.scrollY;

    ctx.globalCompositeOperation = "lighter";
    for (const p of polvo) {
      p.y += p.vy - ds * p.z * 0.25;
      p.x += Math.sin(t * p.osc + p.fase) * p.amp * 0.3;

      /* el dedo/ratón aparta suavemente las partículas */
      const ex = p.x - puntero.x, ey = p.y - puntero.y;
      const d2 = ex * ex + ey * ey;
      if (d2 < 14400) {
        const f = (1 - d2 / 14400) * 1.6;
        const d = Math.sqrt(d2) || 1;
        p.dx += (ex / d) * f;
        p.dy += (ey / d) * f;
      }
      p.dx *= 0.92; p.dy *= 0.92;
      p.x += p.dx; p.y += p.dy;

      if (p.y < -20) Object.assign(p, nueva(H + 20));
      if (p.y > H + 30) Object.assign(p, nueva(-20));
      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;

      const alfa = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * p.brillo + p.fase))) * (0.35 + p.z * 0.65);
      ctx.globalAlpha = alfa;
      if (p.estrella) {
        const tam = p.r * 9 * (0.6 + 0.4 * Math.sin(t * p.brillo * 1.5 + p.fase));
        ctx.drawImage(estrella, p.x - tam / 2, p.y - tam / 2, tam, tam);
      } else {
        const tam = p.r * 7;
        ctx.drawImage(sprite, p.x - tam / 2, p.y - tam / 2, tam, tam);
      }
    }

    /* confeti de los estallidos */
    ctx.globalCompositeOperation = "source-over";
    for (let i = confeti.length - 1; i >= 0; i--) {
      const c = confeti[i];
      c.vy += 0.12; c.vx *= 0.985; c.vy *= 0.985;
      c.x += c.vx; c.y += c.vy; c.rot += c.vr; c.vida -= 1;
      if (c.vida <= 0 || c.y > H + 40) { confeti.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, c.vida / 40);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(1, Math.cos(c.rot * 2)); // giro en 3D
      ctx.fillStyle = c.color;
      if (c.brillo) {
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(sprite, -c.t * 2, -c.t * 2, c.t * 4, c.t * 4);
      } else {
        ctx.fillRect(-c.t / 2, -c.t / 4, c.t, c.t / 2);
      }
      ctx.restore();
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1;

    if (activo) requestAnimationFrame(cuadro);
  }

  function estallido(x, y, n = 70) {
    if (reducido) return;
    for (let i = 0; i < n; i++) {
      const ang = azar(0, Math.PI * 2);
      const vel = azar(2, 9);
      confeti.push({
        x, y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel - 3,
        rot: azar(0, Math.PI),
        vr: azar(-0.25, 0.25),
        t: azar(5, 10),
        color: COLORES[(Math.random() * COLORES.length) | 0],
        brillo: Math.random() < 0.35,
        vida: azar(80, 150),
      });
    }
    if (!activo) { activo = true; requestAnimationFrame(cuadro); }
  }

  window.addEventListener("resize", medir);
  window.addEventListener("pointermove", (e) => { puntero.x = e.clientX; puntero.y = e.clientY; }, { passive: true });
  window.addEventListener("pointerleave", () => { puntero.x = puntero.y = -9999; });
  document.addEventListener("visibilitychange", () => {
    const antes = activo;
    activo = !document.hidden && !reducido;
    if (activo && !antes) requestAnimationFrame(cuadro);
  });

  medir();
  if (reducido) {
    activo = false;
    cuadro(0); // un cuadro estático
  } else {
    requestAnimationFrame(cuadro);
  }

  window.Particulas = { estallido };
})();
