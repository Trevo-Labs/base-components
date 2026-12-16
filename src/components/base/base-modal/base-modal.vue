<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="base-modal-overlay" @click.self="closeOnBackdrop && close()">
        <div
          ref="dialog"
          :class="['modal', `modal--${size}`]"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          @keydown.esc="close"
          @keydown.tab="trapFocus"
        >
          <div class="header">
            <h2 :id="titleId" class="title">{{ title }}</h2>
            <button class="close" aria-label="Cerrar" @click="close">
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
import { nextTick, onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title: string
    size?: 'sm' | 'md' | 'lg'
    // Solo el clic en el fondo: Escape y la X cierran siempre, son gestos queridos.
    closeOnBackdrop?: boolean
  }>(),
  {
    size: 'md',
    closeOnBackdrop: true,
  }
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const titleId = useId()
const dialog = useTemplateRef<HTMLElement>('dialog')

// Lo que el tabulador recorre: lo visible que no está deshabilitado ni fuera del orden.
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]',
  '[contenteditable="true"]',
].join(',')

// Quien tenía el foco al abrir (el botón que lo abrió): lo recupera al cerrar.
let previousFocus: HTMLElement | null = null

function close() {
  emit('update:modelValue', false)
}

/**
 * Al abrir, el foco entra en el diálogo: si se queda en el botón de detrás,
 * Escape no llega y el lector sigue leyendo la página. Si el contenido ya se
 * ha llevado el foco a un campo, se respeta.
 */
async function focusDialog() {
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
 * lector, así que Tab tampoco puede llevar allí. Del último se vuelve al
 * primero y, con Mayúsculas, del primero (o del propio diálogo) al último.
 */
function trapFocus(e: KeyboardEvent) {
  const root = dialog.value
  if (!root) return
  const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.tabIndex >= 0 && (typeof el.checkVisibility !== 'function' || el.checkVisibility())
  )
  const first = items[0]
  const last = items[items.length - 1]
  if (!first || !last) return
  const active = document.activeElement
  let target: HTMLElement | null = null
  if (e.shiftKey && (active === first || active === root)) target = last
  else if (!e.shiftKey && active === last) target = first
  if (!target) return
  e.preventDefault()
  target.focus()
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
