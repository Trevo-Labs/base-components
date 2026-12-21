<template>
  <Teleport to="body">
    <TransitionGroup tag="div" name="notify" class="base-notify-stack">
      <div
        v-for="n in notifications"
        :key="n.id"
        class="notify"
        :class="`notify--${n.type}`"
        role="alert"
      >
        <span class="icon">
          <component :is="iconFor(n.type)" :size="18" />
        </span>
        <div class="body">
          <span class="title">{{ n.title ?? titleFor(n.type) }}</span>
          <span class="message">{{ n.message }}</span>
        </div>
        <button v-if="n.action" class="action" @click="runAction(n)">
          {{ n.action.label }}
        </button>
        <button class="close" aria-label="Cerrar" @click="dismiss(n.id)">
          <X :size="15" />
        </button>
      </div>
    </TransitionGroup>
  </Teleport>
</template>

<script setup lang="ts">
import './base-notify.css'
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-vue-next'
import { useNotify, type Notification, type NotifyType } from '@/composables/use-notify'

const { notifications, dismiss } = useNotify()

/** Lo que ofrece el aviso, una vez: se ejecuta y el aviso se va. */
function runAction(n: Notification) {
  dismiss(n.id)
  n.action?.run()
}

function iconFor(type: NotifyType) {
  return {
    success: CheckCircle2,
    error: XCircle,
    info: Info,
    warning: AlertTriangle,
  }[type]
}

function titleFor(type: NotifyType) {
  return {
    success: 'Hecho',
    error: 'Error',
    info: 'Información',
    warning: 'Atención',
  }[type]
}
</script>
