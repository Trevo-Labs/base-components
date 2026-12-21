<template>
  <!-- Carga: se pinta la rejilla real (cabeceras incluidas) con filas skeleton.
       Un spinner centrado ocupa otro alto que la tabla y hace saltar la página
       al llegar los datos; y además esconde las columnas, que sí se conocen
       desde el primer momento porque vienen en props. -->
  <div class="table table--loading" role="table" aria-busy="true">
    <span class="sr-only" role="status" aria-live="polite">{{ loadingText }}</span>

    <div class="head" role="row" :style="gridStyle">
      <div v-if="selectable" class="th th--check" role="columnheader" />
      <div
        v-for="col in columns"
        :key="col.key"
        class="th"
        :class="alignClass(col)"
        :data-col="col.key"
        role="columnheader"
      >
        <span v-ellipsis class="th-label">{{ col.label }}</span>
      </div>
      <div v-if="hasActions" class="th th--actions" role="columnheader">
        <span class="sr-only">{{ actionsLabel }}</span>
      </div>
    </div>

    <div
      v-for="row in SKELETON_ROWS"
      :key="row"
      :class="['row', rowClass]"
      :style="gridStyle"
      role="row"
    >
      <div v-if="selectable" class="td td--check" role="cell" />
      <div
        v-for="(col, i) in columns"
        :key="col.key"
        class="td"
        :class="columnClass(col)"
        :data-col="col.key"
        :data-label="col.label"
        role="cell"
      >
        <BaseSkeleton variant="text" :width="skeletonWidth(row, i)" silent />
      </div>
      <div v-if="hasActions" class="td td--actions" role="cell" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ClassValue, StyleValue } from 'vue'
import { vEllipsis } from './ellipsis'
import BaseSkeleton from '../base-skeleton/base-skeleton.vue'
import { alignClass, type GridColumn } from './grid-column'

defineProps<{
  columns: GridColumn[]
  gridStyle: StyleValue
  rowClass: Record<string, boolean>
  columnClass: (col: GridColumn) => ClassValue
  selectable: boolean
  hasActions: boolean
  loadingText: string
  actionsLabel: string
}>()

/** Filas de esqueleto que se pintan mientras carga. */
const SKELETON_ROWS = 6

// Anchos variados y deterministas para las celdas del esqueleto. Con todas al
// mismo ancho la tabla parece una rejilla de bloques; variándolas se lee como
// datos de verdad. Deterministas a propósito: con `Math.random()` el esqueleto
// cambiaría en cada repintado y bailaría delante del usuario.
const SKELETON_WIDTHS = ['82%', '55%', '68%', '45%', '75%', '60%', '90%', '50%']

function skeletonWidth(row: number, column: number) {
  return SKELETON_WIDTHS[(row * 3 + column) % SKELETON_WIDTHS.length]
}
</script>
