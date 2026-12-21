<template>
  <Teleport to="body">
    <Transition name="modal">
      <!-- Por defecto el fondo NO cierra: casi todos los diálogos son
           formularios a medio rellenar, y un clic de más fuera de la caja no
           puede tirarlos. Se sale por la X, Escape o Cancelar, que se hacen
           queriendo. `closeOnBackdrop` lo activa donde no hay nada que perder. -->
      <div
        v-if="modelValue"
        ref="overlay"
        :class="[
          'base-modal-overlay',
          {
            'base-modal-overlay--on-top': onTop,
            'base-modal-overlay--mandatory': mandatory,
          },
        ]"
        @click.self="closeOnBackdrop && requestClose()"
      >
        <div
          ref="dialog"
          :class="['modal', `modal--${size}`]"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          @keydown.esc="requestClose"
          @keydown.tab="onTab"
        >
          <div class="header">
            <h2 :id="titleId" class="title">
              <span v-if="$slots.icon" class="icon"><slot name="icon" /></span>
              {{ title }}
            </h2>
            <button v-if="!mandatory" class="close" :aria-label="closeLabel" @click="requestClose">
              <X :size="18" aria-hidden="true" />
            </button>
          </div>
          <div class="body">
            <slot />
          </div>
          <div v-if="$slots.footer" class="footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import './base-modal.css'
import { computed, nextTick, onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { useBackgroundLock } from '@/composables/use-background-lock'
import { useConfirm } from '@/composables/use-confirm'
import { trapTab } from './focus-trap'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title: string
    size?: 'sm' | 'md' | 'lg'
    /** Cerrar también al pinchar en el fondo. Escape y la X cierran siempre. */
    closeOnBackdrop?: boolean
    /**
     * Por encima de cualquier otro modal abierto. Para el diálogo de confirmar,
     * que se monta al arrancar la app: por el orden del DOM quedaría debajo del
     * modal desde el que se pide.
     */
    onTop?: boolean
    /**
     * No se puede cerrar: sin X, por encima de toda la app y con el resto de la
     * página apagado, teclado incluido. Solo se sale por lo que haya en el pie.
     * Para lo que no admite un «luego» (una versión nueva obligatoria).
     */
    mandatory?: boolean
    /** Texto accesible del botón de cerrar. */
    closeLabel?: string
  }>(),
  {
    size: 'md',
    closeOnBackdrop: false,
    closeLabel: 'Cerrar',
  }
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

// Todo diálogo se anuncia con su título (axe: aria-dialog-name).
const titleId = `modal-title-${useId()}`

const overlay = useTemplateRef<HTMLElement>('overlay')
const dialog = useTemplateRef<HTMLElement>('dialog')

useBackgroundLock(computed(() => (props.mandatory ? overlay.value : null)))

const { current: pendingConfirm } = useConfirm()

/**
 * Cierra como la X. Escape también, salvo en el obligatorio (no se cierra) y
 * con la confirmación abierta encima: ese Escape es para ella, no para el
 * formulario de debajo.
 */
function requestClose() {
  if (props.mandatory) return
  if (!props.onTop && pendingConfirm.value) return
  emit('update:modelValue', false)
}

// Quien tenía el foco al abrir (el botón que lo abrió): lo recupera al cerrar.
let previousFocus: HTMLElement | null = null

/**
 * Al abrir, el foco entra en el diálogo: si se queda en el botón de detrás,
 * Escape no llega y el lector sigue leyendo la página. Si el contenido ya se
 * ha llevado el foco a un campo, se respeta. El obligatorio lo hace
 * `useBackgroundLock`, que además apaga el resto de la página.
 */
async function focusDialog() {
  if (props.mandatory) return
  const active = document.activeElement
  previousFocus = active instanceof HTMLElement && !dialog.value?.contains(active) ? active : null
  await nextTick()
  if (dialog.value && !dialog.value.contains(document.activeElement)) dialog.value.focus()
}

function restoreFocus() {
  if (previousFocus?.isConnected) previousFocus.focus()
  previousFocus = null
}

/**
 * Trampa de foco: con `aria-modal`, la página de detrás no existe para el
 * lector, así que Tab tampoco puede llevar allí.
 */
function onTab(e: KeyboardEvent) {
  if (dialog.value) trapTab(e, dialog.value)
}

watch(
  () => props.modelValue,
  (isOpen) => (isOpen ? focusDialog() : restoreFocus()),
  { flush: 'post' }
)

onMounted(() => {
  if (props.modelValue) focusDialog()
})

onBeforeUnmount(() => {
  if (props.modelValue) restoreFocus()
})
</script>
