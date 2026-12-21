<template>
  <ol
    class="base-steps"
    :class="[`base-steps--${orientation}`, { 'base-steps--compact': compact }]"
    :aria-label="label"
  >
    <li
      v-for="(step, i) in steps"
      :key="step.key"
      class="item"
      :class="`item--${stateOf(step.key)}`"
      :aria-current="step.key === current ? 'step' : undefined"
    >
      <component
        :is="canSelect(step.key) ? 'button' : 'span'"
        :type="canSelect(step.key) ? 'button' : undefined"
        class="step"
        @click="canSelect(step.key) && emit('select', step.key)"
      >
        <span class="number" aria-hidden="true">
          <Check v-if="stateOf(step.key) === 'done'" :size="14" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span class="text">
          <span class="label" :title="orientation === 'horizontal' ? step.label : undefined">
            {{ step.label }}
          </span>
          <span v-if="step.detail && !compact" class="detail">{{ step.detail }}</span>
        </span>
        <span v-if="stateOf(step.key) === 'done'" class="sr-only">{{ doneLabel }}</span>
      </component>
    </li>
  </ol>
</template>

<script setup lang="ts">
import './base-steps.css'
import { Check } from 'lucide-vue-next'

export interface Step {
  key: string
  label: string
  /** Una línea debajo: lo elegido en ese paso, o de qué va. */
  detail?: string
}

export type StepState = 'done' | 'current' | 'todo'

/**
 * Los pasos numerados de un asistente (importar, dar de alta) o las fases de
 * un proyecto. El actual en primario, los hechos con ✓ y, con `navigable`,
 * pulsables para volver atrás. Sin barras de color: el número va en un
 * cuadrado de 22 px y los pasos se unen con una línea fina.
 */
const props = withDefaults(
  defineProps<{
    steps: Step[]
    current: string
    /** Los pasos hechos. Si no se dan, los anteriores al actual. */
    done?: string[]
    orientation?: 'horizontal' | 'vertical'
    /**
     * Los hechos se pueden pulsar: emiten `select`. Con `'all'`, todos (las
     * fases de un proyecto: cada una baja a su sección).
     */
    navigable?: boolean | 'all'
    compact?: boolean
    /** Nombre accesible de la lista («Pasos del alta»). */
    label?: string
    /** Lo que oye el lector de pantalla tras un paso hecho. */
    doneLabel?: string
  }>(),
  {
    done: undefined,
    orientation: 'horizontal',
    navigable: false,
    compact: false,
    label: undefined,
    doneLabel: 'hecho',
  }
)

const emit = defineEmits<{ select: [key: string] }>()

function stateOf(key: string): StepState {
  if (key === props.current) return 'current'
  if (props.done) return props.done.includes(key) ? 'done' : 'todo'
  const currentIndex = props.steps.findIndex((s) => s.key === props.current)
  return props.steps.findIndex((s) => s.key === key) < currentIndex ? 'done' : 'todo'
}

function canSelect(key: string) {
  if (props.navigable === 'all') return true
  return props.navigable && stateOf(key) === 'done'
}
</script>
