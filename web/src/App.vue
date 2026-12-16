<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { INVITACION as C } from "./config.js";
import { nombreCompleto } from "./util.js";
import Confeti from "./components/Confeti.vue";
import Confirmar from "./components/Confirmar.vue";
import Cuenta from "./components/Cuenta.vue";
import Fondo from "./components/Fondo.vue";
import Marco from "./components/Marco.vue";
import Programa from "./components/Programa.vue";

const confeti = ref(null);
const abierto = ref(false);
const listo = ref(false); // el marco se dibuja apenas carga la página

/* Borde irregular del lacre (círculo con ondulaciones) */
const bordeSello = (() => {
  const pts = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = 55 + Math.sin(a * 7) * 1.6 + Math.sin(a * 13 + 1) * 1.1 + Math.sin(a * 3 + 2) * 0.8;
    pts.push(`${(60 + Math.cos(a) * r).toFixed(1)} ${(60 + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
})();
const iniciales = C.graduado.nombres[0] + C.graduado.apellidos[0];

/* Aparición de cada bloque al hacer scroll */
const vRevelar = {
  mounted(el) {
    el.classList.add("revelar");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("visible"); io.disconnect(); }
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
  },
};

/* El fondo se acerca un poco a medida que se baja por la página */
function alScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const avance = max > 0 ? Math.min(1, window.scrollY / max) : 0;
  document.documentElement.style.setProperty("--avance", avance.toFixed(3));
}

async function abrir() {
  if (abierto.value) return;
  abierto.value = true;
  document.body.classList.remove("cerrado");
  await nextTick();
  const w = window.innerWidth, h = window.innerHeight;
  setTimeout(() => confeti.value?.estallido(w / 2, h * 0.3, 90, 1.1), 1500);
  setTimeout(() => { confeti.value?.estallido(w * 0.15, h * 0.2, 40); confeti.value?.estallido(w * 0.85, h * 0.2, 40); }, 1750);
}

function celebrar(x, y) { confeti.value?.estallido(x, y, 110); }

onMounted(() => {
  document.body.classList.add("cerrado");
  setTimeout(() => (listo.value = true), 150);
  window.addEventListener("scroll", alScroll, { passive: true });
});
onBeforeUnmount(() => window.removeEventListener("scroll", alScroll));
</script>

<template>
  <Fondo :encendido="abierto" />
  <Marco :visible="listo" />
  <Confeti ref="confeti" />

  <!-- Portada: sobre sellado con lacre -->
  <Transition name="portada">
    <div v-if="!abierto" class="portada" role="dialog" aria-label="Invitación cerrada">
      <p class="filete portada__pre">Tienes una invitación</p>
      <span class="ornamento" aria-hidden="true"><i></i><b></b><i></i></span>
      <div class="sello" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <defs>
            <radialGradient id="lacre" cx="38%" cy="32%" r="75%">
              <stop offset="0" stop-color="#34577D" />
              <stop offset=".55" stop-color="#1A3350" />
              <stop offset="1" stop-color="#0D1C2D" />
            </radialGradient>
            <linearGradient id="oroSello" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#F6E2B0" />
              <stop offset=".5" stop-color="#D9B46C" />
              <stop offset="1" stop-color="#A8823F" />
            </linearGradient>
          </defs>
          <circle class="sello__anillo" cx="60" cy="60" r="64" fill="none" stroke="#D9B46C" stroke-opacity=".55" stroke-width=".7" stroke-dasharray="1.5 4.5" />
          <path :d="bordeSello" fill="url(#lacre)" />
          <circle cx="60" cy="60" r="44" fill="none" stroke="url(#oroSello)" stroke-width="1.4" />
          <circle cx="60" cy="60" r="39.5" fill="none" stroke="#D9B46C" stroke-opacity=".5" stroke-width=".6" />
          <text class="sello__letras" x="60" y="71" text-anchor="middle" fill="url(#oroSello)">{{ iniciales }}</text>
          <path d="M60 24 l2.2 2.2 -2.2 2.2 -2.2 -2.2z M60 91.6 l2.2 2.2 -2.2 2.2 -2.2 -2.2z" fill="#D9B46C" />
          <ellipse cx="42" cy="33" rx="15" ry="7" transform="rotate(-30 42 33)" fill="#fff" opacity=".07" />
        </svg>
      </div>
      <p class="portada__nombre">{{ C.graduado.nombres }}</p>
      <p class="portada__apellidos">{{ C.graduado.apellidos }}</p>
      <p class="portada__fecha"><span>18</span><i></i><span>Diciembre</span><i></i><span>2026</span></p>
      <button class="boton boton--lleno portada__boton" type="button" @click="abrir">Abrir invitación</button>
      <p class="portada__pista">Acto de colación · Ingeniería de Sistemas</p>
    </div>
  </Transition>

  <main v-if="abierto" class="contenido">
    <!-- Encabezado -->
    <header class="hero">
      <p class="filete hero__a">Acto de colación · 2026</p>
      <h1 class="hero__nombre">
        <span class="pila hero__b">{{ C.graduado.nombres }}</span>
        <span class="apellidos hero__c">{{ C.graduado.apellidos }}</span>
      </h1>
      <span class="ornamento hero__o" aria-hidden="true"><i></i><b></b><i></i></span>
      <p class="profesion hero__d"><span class="profesion__marca" aria-hidden="true">&lt;/&gt;</span>{{ C.graduado.titulo }}</p>
      <p class="hero__uni hero__e">{{ C.graduado.universidadCorta }}</p>
      <div class="fecha hero__f">
        <span class="fecha__dia">18</span>
        <span class="fecha__resto"><b>Viernes</b><span>Diciembre 2026</span></span>
      </div>
      <a class="desliza hero__g" href="#mensaje" aria-label="Ver el resto de la invitación"><span>Desliza</span><i aria-hidden="true"></i></a>
    </header>

    <!-- Mensaje -->
    <section id="mensaje" v-revelar class="bloque" aria-label="Mensaje">
      <article class="mensaje vidrio">
        <p class="mensaje__saludo">Familia y amigos,</p>
        <p class="mensaje__texto">{{ C.mensaje }}</p>
        <blockquote class="cita">
          <p>“{{ C.frase.texto }}”</p>
          <cite>{{ C.frase.autor }}</cite>
        </blockquote>
      </article>
    </section>

    <Cuenta v-revelar />
    <Programa v-revelar />
    <Confirmar v-revelar @celebrar="celebrar" />

    <footer v-revelar class="pie">
      <p class="pie__gracias">Gracias por ser parte de este logro.</p>
      <p class="pie__firma">{{ nombreCompleto }}</p>
    </footer>
  </main>
</template>
