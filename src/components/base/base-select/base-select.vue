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
      :aria-required="isRequired || undefined"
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
        <div v-if="open" ref="panel" class="base-select-panel" :style="panelStyle">
          <div v-if="searchable" class="search">
            <Search :size="14" class="search-icon" aria-hidden="true" />
            <input
              ref="searchInput"
              v-model="query"
              type="text"
              class="search-input"
              :placeholder="searchPlaceholder"
              :aria-label="searchPlaceholder"
              :aria-controls="listId"
              autocomplete="off"
              @keydown="onSearchKeydown"
            />
          </div>

          <ul :id="listId" class="list" role="listbox">
            <li
              v-for="opt in visibleOptions"
              :key="opt.value"
              :class="[
                'option',
                {
                  'option--selected': opt.value === modelValue,
                  'option--active': opt.value === activeValue,
                  'option--disabled': opt.disabled,
                },
              ]"
              role="option"
              :aria-selected="opt.value === modelValue"
              :aria-disabled="opt.disabled || undefined"
              @click="choose(opt.value)"
              @mouseenter="activeValue = opt.value"
            >
              <!-- Apagada, con su porqué debajo: quien la busca ve que existe
                   y por qué no la puede elegir. -->
              <span v-if="opt.reason" class="option-text">
                <span class="option-label">{{ opt.label }}</span>
                <span class="option-reason">{{ opt.reason }}</span>
              </span>
              <span v-else class="option-label">{{ opt.label }}</span>
              <Check v-if="opt.value === modelValue" :size="15" class="option-check" />
            </li>

            <!-- Crear la opción que se está buscando cuando no existe todavía. -->
            <li
              v-if="showCreate"
              :class="[
                'option',
                'option--create',
                { 'option--active': activeValue === CREATE_VALUE },
              ]"
              role="option"
              :aria-selected="false"
              @click="emitCreate()"
              @mouseenter="activeValue = CREATE_VALUE"
            >
              <Plus :size="15" class="option-check" aria-hidden="true" />
              <span class="option-label">{{ createLabel }} «{{ query.trim() }}»</span>
            </li>

            <li v-if="!visibleOptions.length && !showCreate" class="empty">
              {{ query ? noResultsText : noOptionsText }}
            </li>
          </ul>
        </div>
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
import { ChevronDown, Check, Search, Plus } from 'lucide-vue-next'
import { BASE_FIELD_LABEL } from '../base-field/base-field'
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
    /**
     * Pone `aria-required` en el trigger. No llega al nativo (ver arriba): la
     * validación la hace el formulario. Dentro de un BaseField basta con
     * ponerlo en el campo.
     */
    required?: boolean
    /**
     * Buscador dentro del panel que filtra las opciones. **Encendido por
     * defecto**: un select con muchas opciones sin buscador obliga a hacer
     * scroll hasta encontrar la buena, y nadie sabe de antemano cuántas tendrá
     * cada catálogo. Para apagarlo, `:searchable="false"`.
     */
    searchable?: boolean
    /**
     * Ofrece «crear» lo tecleado cuando no casa con ninguna opción. Emite
     * `create` con el texto; el padre decide si da de alta y con qué valor.
     * Requiere `searchable`.
     */
    creatable?: boolean
    createLabel?: string
    searchPlaceholder?: string
    noResultsText?: string
    noOptionsText?: string
  }>(),
  {
    searchable: true,
    createLabel: 'Crear',
    searchPlaceholder: 'Buscar',
    noResultsText: 'Sin resultados',
    noOptionsText: 'Sin opciones',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  create: [value: string]
}>()

// Valor centinela de la fila «crear»: nunca puede colisionar con un id real.
const CREATE_VALUE = '\0__create__'
const query = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
// Dentro de un BaseField adopta su id para enlazar el <label for> con el trigger.
// Un id propio (con su <label for> fuera) también vale.
const injectedId = inject<string | undefined>('baseFieldId', undefined)
const ownId = useId()
const attrsId = attrs.id as string | undefined
const id = attrsId ?? injectedId ?? ownId
const listId = `${id}-options`
const valueId = `${id}-value`

// Un combobox no toma el nombre de su texto, como un botón: sin etiqueta se
// quedaría mudo. Dentro de un BaseField, su `<label>`; si no, el `aria-label`
// o el `<label for>` de su `id`, y en último caso el propio valor.
const fieldLabel = inject(BASE_FIELD_LABEL, undefined)
const ariaLabelledby = computed(() => {
  const own = attrs['aria-labelledby'] as string | undefined
  if (own) return own
  if (ariaLabel.value) return undefined
  if (fieldLabel?.value.id) return fieldLabel.value.id
  if (injectedId || attrsId) return undefined
  return valueId
})
const isRequired = computed(() => props.required || !!fieldLabel?.value.isRequired)
const slots = useSlots()

const nativeSelect = ref<HTMLSelectElement | null>(null)
const activeValue = ref<string | undefined>(undefined)
const panel = useTemplateRef<HTMLElement>('panel')

const GAP = 4

const {
  open,
  panelStyle,
  openPanel: openFloating,
  close: closeFloating,
  reposition,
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
  /**
   * Más texto por el que se encuentra la opción sin enseñarlo (una referencia,
   * una calle). Se pasa con `data-search` en el `<option>`.
   */
  search?: string
  /** `<option disabled>`: se ve, pero no se elige. */
  disabled?: boolean
  /** Por qué no se puede elegir. Se pasa con `data-reason` en el `<option>`. */
  reason?: string
}

/** `<option disabled>` llega como `''`; `:disabled="false"`, como `false`. */
function isDisabledProp(value: unknown): boolean {
  return value === '' || value === true || value === 'true'
}

/** Minúsculas y sin tildes: «colon» encuentra «Colón». */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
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
      const search = node.props?.['data-search']
      const disabled = isDisabledProp(node.props?.disabled)
      const reason = node.props?.['data-reason']
      out.push({
        value,
        label,
        ...(search ? { search: String(search) } : {}),
        ...(disabled ? { disabled } : {}),
        ...(disabled && reason ? { reason: String(reason) } : {}),
      })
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

// Sin `searchable` la lista es la completa.
const visibleOptions = computed<Opt[]>(() => {
  if (!props.searchable) return options.value
  const q = normalize(query.value.trim())
  if (!q) return options.value
  return options.value.filter((o) => normalize(`${o.label} ${o.search ?? ''}`).includes(q))
})

// Solo se ofrece crear si hay texto y ninguna opción coincide exactamente
// (sin distinguir mayúsculas).
const showCreate = computed(() => {
  if (!props.creatable || !props.searchable) return false
  const q = query.value.trim()
  if (!q) return false
  return !options.value.some((o) => o.label.toLowerCase() === q.toLowerCase())
})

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
async function openPanel() {
  query.value = ''
  activeValue.value = props.modelValue ?? options.value[0]?.value
  await openFloating()
  // Con buscador el foco va al input: se puede teclear nada más abrir.
  if (props.searchable) searchInput.value?.focus()
}

function close() {
  if (!open.value) return
  // Si el foco estaba en el buscador, vuelve al trigger: el panel se va y, sin
  // esto, se perdería en `<body>` (y dentro de un modal, Escape y Tab dejarían
  // de llegarle). Si se cerró al clicar en otro campo, se queda allí.
  if (panel.value?.contains(document.activeElement)) {
    document.getElementById(id)?.focus()
  }
  closeFloating()
}

function choose(value: string) {
  if (options.value.find((o) => o.value === value)?.disabled) return
  emit('update:modelValue', value)
  close()
}

function emitCreate() {
  const value = query.value.trim()
  if (!value) return
  emit('create', value)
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

// Al teclear, el resaltado salta a la primera coincidencia para que Enter elija
// lo que se ve arriba del todo.
watch(query, () => {
  activeValue.value =
    visibleOptions.value[0]?.value ?? (showCreate.value ? CREATE_VALUE : undefined)
  nextTick(reposition)
})

function onSearchKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    moveActive(e.key === 'ArrowDown' ? 1 : -1)
  } else if (e.key === 'Enter') {
    e.preventDefault()
    // Enter sobre la fila de crear (o sin ninguna opción que casar) da de alta.
    if (activeValue.value === CREATE_VALUE || (!visibleOptions.value.length && showCreate.value)) {
      emitCreate()
    } else if (activeValue.value !== undefined) {
      choose(activeValue.value)
    }
  } else if (e.key === 'Escape') {
    // Cierra el panel y nada más: dentro de un modal, el Escape no llega a él.
    e.preventDefault()
    e.stopPropagation()
    close()
  }
}

function moveActive(dir: number) {
  // La fila «crear» participa en el recorrido como una opción más.
  const values = visibleOptions.value.filter((o) => !o.disabled).map((o) => o.value)
  if (showCreate.value) values.push(CREATE_VALUE)
  if (!values.length) return
  const idx = values.indexOf(activeValue.value ?? '')
  const next = (idx + dir + values.length) % values.length
  activeValue.value = values[next]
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
