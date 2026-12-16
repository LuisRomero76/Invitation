<script setup>
import { ref } from "vue";
import { INVITACION as C } from "../config.js";

const emit = defineEmits(["celebrar"]);
const cerrado = Date.now() >= new Date(C.rsvp.cierre).getTime();
const nombre = ref("");
const asiste = ref("Sí");
const mensaje = ref("");
const estado = ref({ tipo: "", texto: "" });
const enviando = ref(false);
const enviado = ref(false);
const campoNombre = ref(null);
const formulario = ref(null);

async function enviar() {
  estado.value = { tipo: "", texto: "" };
  if (Date.now() >= new Date(C.rsvp.cierre).getTime()) {
    estado.value = { tipo: "error", texto: "Las confirmaciones ya cerraron." };
    return;
  }
  const n = nombre.value.trim();
  if (!n) {
    estado.value = { tipo: "error", texto: "Escribe tu nombre para enviar la confirmación." };
    campoNombre.value.focus();
    return;
  }
  if (!C.rsvp.endpoint) {
    estado.value = { tipo: "error", texto: "La confirmación aún no está activa. Falta configurar rsvp.endpoint en config.js." };
    return;
  }
  enviando.value = true;
  try {
    const r = await fetch(C.rsvp.endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ nombre: n, asiste: asiste.value, mensaje: mensaje.value.trim() }),
    });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || "error");
    const pila = n.split(" ")[0];
    estado.value = { tipo: "ok", texto: asiste.value === "Sí" ? `¡Gracias, ${pila}! Te espero.` : `Gracias por avisarme, ${pila}. Te extrañaré.` };
    enviado.value = true;
    if (asiste.value === "Sí") {
      const b = formulario.value.getBoundingClientRect();
      emit("celebrar", b.left + b.width / 2, b.top + 60);
    }
  } catch {
    estado.value = { tipo: "error", texto: "No se pudo enviar la confirmación. Revisa tu conexión e inténtalo de nuevo." };
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <section class="bloque" id="confirmar" aria-labelledby="t-rsvp">
    <p class="antetitulo filete">Hasta el 18 de diciembre</p>
    <h2 id="t-rsvp" class="titulo">Confirma tu asistencia</h2>

    <p v-if="cerrado" class="cerrado vidrio">Las confirmaciones ya cerraron. ¡Gracias a todos los que me acompañaron!</p>

    <div v-else-if="enviado" class="gracias vidrio" role="status">
      <p>{{ estado.texto }}</p>
    </div>

    <form v-else ref="formulario" class="rsvp vidrio" novalidate @submit.prevent="enviar">
      <label class="campo">
        <span>Tu nombre</span>
        <input ref="campoNombre" v-model="nombre" type="text" autocomplete="name" maxlength="80" required />
      </label>
      <fieldset class="campo">
        <legend>¿Podrás acompañarme?</legend>
        <div class="opciones">
          <label class="opcion" :class="{ activa: asiste === 'Sí' }"><input v-model="asiste" type="radio" value="Sí" /> Sí, ahí estaré</label>
          <label class="opcion" :class="{ activa: asiste === 'No' }"><input v-model="asiste" type="radio" value="No" /> No podré ir</label>
        </div>
      </fieldset>
      <label class="campo">
        <span>Un mensaje para mí <em>(opcional)</em></span>
        <textarea v-model="mensaje" rows="3" maxlength="500"></textarea>
      </label>
      <button class="boton boton--lleno" type="submit" :disabled="enviando">{{ enviando ? "Enviando…" : "Enviar confirmación" }}</button>
      <p class="estado" :class="estado.tipo" role="status" aria-live="polite">{{ estado.texto }}</p>
    </form>
  </section>
</template>

<style scoped>
.rsvp { display: grid; gap: 1.3rem; padding: 1.7rem 1.1rem; border-radius: 24px; text-align: left; }
.campo { display: grid; gap: .55rem; border: 0; margin: 0; padding: 0; }
.campo > span, legend { padding: 0; font-family: var(--f-titulo); font-size: .72rem; font-weight: 600; letter-spacing: .18em; text-transform: uppercase; color: var(--oro); margin-bottom: .55rem; }
em { font-family: var(--f-texto); font-size: 1rem; text-transform: none; letter-spacing: 0; font-weight: 500; color: var(--humo); }
input[type="text"], textarea {
  width: 100%; font: inherit; color: var(--crema); background: rgba(6, 12, 18, .55);
  border: 1px solid rgba(217, 180, 108, .25); border-radius: 12px; padding: .85rem 1rem;
  transition: border-color .25s, box-shadow .25s;
}
input:focus, textarea:focus { outline: none; border-color: var(--oro); box-shadow: 0 0 0 3px rgba(217, 180, 108, .22); }
.opciones { display: grid; grid-template-columns: 1fr 1fr; gap: .4rem; }
.opcion {
  display: flex; align-items: center; justify-content: center; gap: .45rem; cursor: pointer; padding: .85rem .4rem; white-space: nowrap;
  border-radius: 12px; border: 1px solid rgba(217, 180, 108, .25); background: rgba(6, 12, 18, .45); font-weight: 600; font-size: 1.1rem;
  transition: background .25s, border-color .25s, color .25s;
}
.opcion input { accent-color: var(--oro); margin: 0; width: 1.05rem; height: 1.05rem; }
.opcion.activa { background: var(--oro); border-color: var(--oro); color: var(--tinta); }
.opcion.activa input { accent-color: var(--tinta); }
.estado { margin: 0; min-height: 1.5em; text-align: center; font-size: 1.05rem; }
.estado.error { color: #F2A99B; }
.gracias, .cerrado { padding: 2.2rem 1.4rem; border-radius: 24px; text-align: center; }
.gracias p { margin: 0; font-family: var(--f-firma); font-size: 2.5rem; line-height: 1.25; color: var(--oro-claro); }
.cerrado { margin: 0; font-family: var(--f-display); font-style: italic; font-size: 1.3rem; color: var(--oro-claro); }
@media (min-width: 760px) { .rsvp { padding: 2.4rem 2.2rem; } }
</style>
