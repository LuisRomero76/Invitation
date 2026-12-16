<script setup>
import { INVITACION as C } from "../config.js";
import { enlaceCalendario } from "../util.js";

const momentos = [
  {
    clave: "acto",
    hora: C.acto.hora,
    titulo: "Ceremonia de colación",
    lugar: C.acto.lugar,
    direccion: C.acto.direccion,
    maps: C.acto.mapsUrl,
    icono: "birrete",
  },
  {
    clave: "recepcion",
    hora: C.recepcion.hora,
    titulo: C.recepcion.titulo,
    lugar: C.recepcion.lugar,
    direccion: C.recepcion.direccion,
    maps: C.recepcion.mapsUrl,
    icono: "copas",
  },
];
</script>

<template>
  <section class="bloque" aria-labelledby="t-programa">
    <p class="antetitulo filete">Viernes 18 de diciembre</p>
    <h2 id="t-programa" class="titulo">El programa</h2>
    <ol class="programa">
      <li v-for="m in momentos" :key="m.clave" class="momento vidrio">
        <div class="momento__cabeza">
          <svg class="momento__icono" viewBox="0 0 48 48" aria-hidden="true">
            <template v-if="m.icono === 'birrete'">
              <path d="M24 9 L44 17 L24 25 L4 17 Z" /><path d="M12 21 V30 C12 34 36 34 36 30 V21" /><path d="M40 18.5 V29" />
            </template>
            <template v-else>
              <path d="M13 7 H23 L21 21 C20 25 16 25 15 21 Z" /><path d="M18 24 V39 M13 41 H23" />
              <path d="M27 11 H37 L35 25 C34 29 30 29 29 25 Z" /><path d="M32 28 V41 M27 43 H37" />
            </template>
          </svg>
          <p class="momento__hora" :class="{ pendiente: !m.hora }">{{ m.hora || "Hora por confirmar" }}</p>
        </div>
        <h3>{{ m.titulo }}</h3>
        <p class="momento__lugar">{{ m.lugar }}</p>
        <p class="momento__dir">{{ m.direccion }}</p>
        <div class="acciones">
          <a class="boton" :href="m.maps" target="_blank" rel="noopener">Cómo llegar</a>
          <a class="boton boton--sutil" :href="enlaceCalendario(m.clave)" target="_blank" rel="noopener">Agregar al calendario</a>
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.programa { list-style: none; margin: 0; padding: 0; display: grid; gap: 1rem; }
.momento { padding: 1.6rem 1.4rem 1.5rem; border-radius: 22px; text-align: left; }
.momento__cabeza { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1rem; }
.momento__icono { width: 2.6rem; height: 2.6rem; fill: none; stroke: var(--oro); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; flex: none; }
.momento__hora { margin: 0; font-family: var(--f-titulo); font-weight: 500; font-size: 2.3rem; line-height: 1; color: var(--crema); }
.momento__hora.pendiente { font-family: var(--f-texto); font-style: italic; font-weight: 500; font-size: 1.45rem; color: var(--humo); }
h3 { margin: 0 0 .6rem; font-family: var(--f-titulo); font-size: .74rem; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: var(--oro); }
.momento__lugar { margin: 0; font-size: 1.65rem; font-weight: 600; line-height: 1.2; color: var(--crema); }
.momento__dir { margin: .35rem 0 1.25rem; font-size: 1.1rem; color: var(--humo); line-height: 1.4; }
.acciones { display: flex; flex-wrap: wrap; gap: .55rem; }
@media (min-width: 760px) { .programa { grid-template-columns: 1fr 1fr; } }
</style>
