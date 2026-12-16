<template>
  <div
    ref="root"
    class="base-select"
    :class="[attrsClass, { 'base-select--error': error }]"
    :style="attrsStyle"
  >
    <!-- El select nativo está oculto: solo aporta las opciones, el `name` y el
         change para formularios. No lleva el `id`: el `<label for>` apunta al
         trigger, que es lo que se enfoca y lo que el lector anuncia.
         Tampoco lleva `required`: oculto y sin foco, el navegador cancelaría
         el envío sin enseñar nada. Lo obligatorio va en `aria-required` del
         trigger y la validación, en el formulario (INF-942). -->
    <select
      ref="nativeSelect"
      :value="modelValue"
      :disabled="disabled || readonly"
      class="native"
      v-bind="nativeAttrs"
      tabindex="-1"
      aria-hidden="true"
      @change="onNativeChange"
    >
      <slot />
    </select>

    <!-- Patrón combobox de solo selección (APG): el lector dice la etiqueta
         del campo, el valor y si es obligatorio («Estado, combobox, Activo»).
         Como `button` se anunciaba solo con el valor. -->
    <button
      :id="id"
      type="button"
      role="combobox"
      :class="['trigger', { 'trigger--open': open, 'trigger--readonly': readonly }]"
      :disabled="disabled"
      :aria-disabled="readonly || disabled"
      :aria-expanded="open"
      :aria-controls="open ? listId : undefined"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-required="required || undefined"
      aria-haspopup="listbox"
      @click="toggle"
      @keydown="onTriggerKeydown"
    >
      <span :id="valueId" :class="['value', { 'value--placeholder': !selectedLabel }]">
        {{ selectedLabel || placeholder || '—' }}
      </span>
      <ChevronDown
        v-if="!readonly"
        :size="16"
        aria-hidden="true"
        :class="['chevron', { 'chevron--open': open }]"
      />
    </button>

    <Teleport to="body">
      <Transition name="select-pop">
        <ul
          v-if="open"
          :id="listId"
          ref="panel"
          class="base-select-panel"
          role="listbox"
          :style="panelStyle"
        >
          <li
            v-for="opt in options"
            :key="opt.value"
            :class="[
              'option',
              {
                'option--selected': opt.value === modelValue,
                'option--active': opt.value === activeValue,
              },
            ]"
            role="option"
            :aria-selected="opt.value === modelValue"
            @click="choose(opt.value)"
            @mouseenter="activeValue = opt.value"
          >
            <span class="option-label">{{ opt.label }}</span>
            <Check v-if="opt.value === modelValue" :size="15" class="option-check" />
          </li>
        </ul>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import './base-select.css'
import {
  useId,
  useSlots,
  useAttrs,
  useTemplateRef,
  inject,
  ref,
  computed,
  watch,
  nextTick,
  type VNode,
} from 'vue'
import { ChevronDown, Check } from 'lucide-vue-next'
import { useFloatingPanel } from '@/composables/use-floating-panel'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
// class/style dimensionan el control visible; id y los aria de nombre van al
// trigger, que es el control; el resto (name, data-*) va al select nativo.
const attrsClass = computed(() => attrs.class)
const attrsStyle = computed(() => attrs.style)
const nativeAttrs = computed(() => {
  const { class: _c, style: _s, id: _i, 'aria-label': _l, 'aria-labelledby': _lb, ...rest } = attrs
  return rest
})
const ariaLabel = computed(() => attrs['aria-label'] as string | undefined)

const props = withDefaults(
  defineProps<{
    modelValue?: string
    error?: boolean
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    required?: boolean
  }>(),
  {}
)

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
// Dentro de un BaseField adopta su id para enlazar el <label for> con el trigger.
// Un id propio (con su <label for> fuera) también vale.
const injectedId = inject<string | undefined>('baseFieldId', undefined)
const ownId = useId()
const attrsId = attrs.id as string | undefined
const id = attrsId ?? injectedId ?? ownId
const listId = `${id}-options`
const valueId = `${id}-value`

// Un combobox no toma el nombre de su texto: sin etiqueta (ni BaseField, ni id
// propio, ni aria-label) se nombra con su valor y no se queda mudo.
const ariaLabelledby = computed(() => {
  const own = attrs['aria-labelledby'] as string | undefined
  if (own) return own
  if (ariaLabel.value || injectedId || attrsId) return undefined
  return valueId
})
const slots = useSlots()

const nativeSelect = ref<HTMLSelectElement | null>(null)
const activeValue = ref<string | undefined>(undefined)
const panel = useTemplateRef<HTMLElement>('panel')

const GAP = 4

const {
  open,
  panelStyle,
  openPanel: openFloating,
  close,
} = useFloatingPanel({
  triggerEl: useTemplateRef<HTMLElement>('root'),
  panelEl: panel,
  // El panel toma el ancho del trigger y se abre hacia arriba si no cabe abajo.
  position: (r, el): Record<string, string> => {
    const h = el.offsetHeight
    const opensUp = r.bottom + h + GAP > window.innerHeight && r.top - h - GAP > 0
    return {
      left: `${r.left}px`,
      width: `${r.width}px`,
      ...(opensUp
        ? { bottom: `${window.innerHeight - r.top + GAP}px` }
        : { top: `${r.bottom + GAP}px` }),
    }
  },
  // Recolocamos al hacer scroll (p.ej. dentro de un modal) en vez de cerrar.
  onScroll: 'reposition',
})

interface Opt {
  value: string
  label: string
}

// Aplana los vnodes del slot (incluye fragmentos de v-for) y extrae los <option>.
function extractOptions(nodes: VNode[] | undefined): Opt[] {
  const out: Opt[] = []
  if (!nodes) return out
  for (const node of nodes) {
    if (Array.isArray(node.children)) {
      out.push(...extractOptions(node.children as VNode[]))
      continue
    }
    if (node.type === 'option') {
      const value = String(node.props?.value ?? '')
      const label = extractText(node.children)
      out.push({ value, label })
    }
  }
  return out
}

function extractText(children: unknown): string {
  if (typeof children === 'string') return children
  if (Array.isArray(children)) return children.map(extractText).join('')
  if (children && typeof children === 'object' && 'children' in children) {
    return extractText((children as { children: unknown }).children)
  }
  return ''
}

const options = computed<Opt[]>(() => extractOptions(slots.default?.()))

const selectedLabel = computed(
  () => options.value.find((o) => o.value === props.modelValue)?.label ?? ''
)

function onNativeChange(e: Event) {
  emit('update:modelValue', (e.target as HTMLSelectElement).value)
}

function toggle() {
  if (props.disabled || props.readonly) return
  open.value ? close() : openPanel()
}

/** Abre el panel dejando activa la opción seleccionada (o la primera). */
function openPanel() {
  activeValue.value = props.modelValue ?? options.value[0]?.value
  return openFloating()
}

function choose(value: string) {
  emit('update:modelValue', value)
  close()
}

function onTriggerKeydown(e: KeyboardEvent) {
  if (props.readonly) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (!open.value) {
      openPanel()
      return
    }
    moveActive(e.key === 'ArrowDown' ? 1 : -1)
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (open.value && activeValue.value !== undefined) {
      choose(activeValue.value)
    } else {
      openPanel()
    }
  } else if (e.key === 'Escape' && open.value) {
    // Dentro de un BaseModal, Escape cierra el panel y no el modal.
    e.stopPropagation()
    close()
  }
}

function moveActive(dir: number) {
  const opts = options.value
  if (!opts.length) return
  const idx = opts.findIndex((o) => o.value === activeValue.value)
  const next = (idx + dir + opts.length) % opts.length
  activeValue.value = opts[next].value
  scrollActiveIntoView()
}

function scrollActiveIntoView() {
  nextTick(() => {
    panel.value?.querySelector('.option--active')?.scrollIntoView?.({ block: 'nearest' })
  })
}

// Si el valor cambia desde fuera, mantiene el nativo sincronizado.
watch(
  () => props.modelValue,
  (v) => {
    if (nativeSelect.value && nativeSelect.value.value !== v) {
      nativeSelect.value.value = v ?? ''
    }
  }
)
</script>
