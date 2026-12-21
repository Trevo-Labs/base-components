<template>
  <div class="base-auth-card">
    <div class="card">
      <header class="header">
        <slot name="logo">
          <img v-if="logo" :src="logo" alt="" class="logo" />
        </slot>
        <h1 class="title">{{ title }}</h1>
        <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
      </header>
      <div class="body">
        <slot />
      </div>
      <footer v-if="$slots.footer" class="footer">
        <slot name="footer" />
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import './base-auth-card.css'

/**
 * La caja centrada de las pantallas sin sesión: entrar, recuperar la
 * contraseña, ponerla nueva. Una sola pieza para que no haya cuatro copias de
 * los mismos estilos de login, cada una con sus márgenes.
 *
 * Ocupa la pantalla entera y centra la caja; en el móvil la caja es la
 * pantalla, sin borde ni sombra. El logo, por URL (`logo`) o en el slot `logo`.
 */
defineProps<{
  title: string
  subtitle?: string
  /** URL del logo que va encima del título. */
  logo?: string
}>()
</script>
