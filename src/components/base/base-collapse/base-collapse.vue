<template>
  <Transition
    name="base-collapse"
    @enter="onEnter"
    @after-enter="clearHeight"
    @leave="onLeave"
    @after-leave="clearHeight"
  >
    <component
      :is="as"
      v-if="!lazy || open"
      v-show="open"
      :id="id"
      v-bind="$attrs"
      class="base-collapse"
    >
      <slot />
    </component>
  </Transition>
</template>

<script setup lang="ts">
import './base-collapse.css'

/**
 * Lo que se pliega y se despliega, con su altura animada: «Ver la
 * explicación», el detalle de una fila, un grupo del menú, un panel de
 * filtros. Abre en `--transition-slow` y cierra en `--transition`; con
 * `prefers-reduced-motion` va en seco.
 *
 * Sustituye a los `<details>` nativos, que no se pueden animar: quien lo usa
 * pone su botón con `aria-expanded` y `aria-controls` apuntando al `id` (o usa
 * BaseDisclosure, que ya lo trae). El contenido se queda en el DOM (`v-show`),
 * como en un `<details>`: lo que se escribió dentro no se pierde al plegar.
 * Con `lazy` solo existe mientras está abierto: para lo pesado, o para
 * formularios que no deben contar mientras están plegados.
 */
// La clase y los atributos que se le pongan van al envoltorio, no al
// <Transition>.
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    open: boolean
    /** Para el `aria-controls` del botón que lo abre. */
    id?: string
    /** La etiqueta del envoltorio (`div` por defecto; `ul`, `section`…). */
    as?: string
    /** Solo en el DOM mientras está abierto (`v-if` en vez de `v-show`). */
    lazy?: boolean
  }>(),
  { id: undefined, as: 'div', lazy: false }
)

// La altura de destino no se sabe de antemano: se mide con scrollHeight y se
// anima de 0 a esa altura (o al revés), y al acabar se suelta para que el
// contenido pueda crecer.
function onEnter(el: Element) {
  if (!(el instanceof HTMLElement)) return
  el.style.height = '0'
  void el.offsetHeight
  el.style.height = `${el.scrollHeight}px`
}

function onLeave(el: Element) {
  if (!(el instanceof HTMLElement)) return
  el.style.height = `${el.scrollHeight}px`
  void el.offsetHeight
  el.style.height = '0'
}

function clearHeight(el: Element) {
  if (el instanceof HTMLElement) el.style.height = ''
}
</script>
