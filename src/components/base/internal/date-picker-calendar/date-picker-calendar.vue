<template>
  <div class="date-picker-calendar">
    <!-- Año a año además de mes a mes: llegar a una fecha de hace cinco años
         eran sesenta clics. -->
    <div class="head">
      <button
        type="button"
        class="nav"
        :title="labels.previousYear"
        :aria-label="labels.previousYear"
        @click="emit('prev-year')"
      >
        <ChevronsLeft :size="16" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="nav"
        :title="labels.previousMonth"
        :aria-label="labels.previousMonth"
        @click="emit('prev-month')"
      >
        <ChevronLeft :size="16" aria-hidden="true" />
      </button>
      <span class="title">{{ monthLabel }}</span>
      <button
        type="button"
        class="nav"
        :title="labels.nextMonth"
        :aria-label="labels.nextMonth"
        @click="emit('next-month')"
      >
        <ChevronRight :size="16" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="nav"
        :title="labels.nextYear"
        :aria-label="labels.nextYear"
        @click="emit('next-year')"
      >
        <ChevronsRight :size="16" aria-hidden="true" />
      </button>
    </div>

    <div class="days weekdays">
      <span v-for="d in weekdays" :key="d" class="weekday">{{ d }}</span>
    </div>

    <div class="days">
      <button
        v-for="cell in cells"
        :key="cell.iso"
        type="button"
        :class="[
          'day',
          {
            'day--muted': !cell.inMonth,
            'day--today': cell.isToday,
            'day--selected':
              cell.iso === selectedDate || cell.iso === rangeFrom || cell.iso === rangeTo,
            'day--in-range': isInsideRange(cell.iso),
          },
        ]"
        @click="emit('choose-day', cell.iso)"
      >
        {{ cell.day }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import './date-picker-calendar.css'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'

export interface DateCell {
  iso: string
  day: number
  inMonth: boolean
  isToday: boolean
}

const props = defineProps<{
  monthLabel: string
  weekdays: string[]
  cells: DateCell[]
  selectedDate: string
  /** Con un rango: sus dos puntas, marcadas, y los días de en medio. */
  rangeFrom?: string
  rangeTo?: string
}>()

const labels = {
  previousYear: 'Año anterior',
  previousMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  nextYear: 'Año siguiente',
}

/** Uno de los días de en medio del rango, sin sus puntas. */
function isInsideRange(iso: string): boolean {
  const { rangeFrom, rangeTo } = props
  return !!rangeFrom && !!rangeTo && iso > rangeFrom && iso < rangeTo
}

const emit = defineEmits<{
  'prev-month': []
  'next-month': []
  'prev-year': []
  'next-year': []
  'choose-day': [iso: string]
}>()
</script>
