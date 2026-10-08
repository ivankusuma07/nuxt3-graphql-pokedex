<template>
  <nav class="navbar" v-if="mounted">
    <div class="navbar-inner">
      <div class="navbar-center">
        <span class="navbar-title">Pokédex</span>
      </div>
      <div class="navbar-right">
        <button class="theme-btn" @click="toggle" :title="isDark ? 'Light mode' : 'Dark mode'">
          <Sun v-if="isDark" :size="18" />
          <Moon v-else :size="18" />
        </button>
      </div>
    </div>
  </nav>
</template>

<script lang="ts" setup>
import { Moon, Sun } from '@lucide/vue'

const { isDark, toggle } = useTheme()
const mounted = ref(false)
onMounted(() => { mounted.value = true })
</script>

<style lang="postcss">
.navbar {
  @apply sticky top-0 z-50 border-b;
  background: var(--bg-secondary);
  border-color: var(--border-color);
  backdrop-filter: blur(8px);
}

.navbar-inner {
  @apply max-w-4xl mx-auto flex items-center justify-between h-12 px-4;
}

.navbar-center {
  @apply flex-1 flex justify-center;
}

.navbar-title {
  @apply text-sm font-bold tracking-wider uppercase;
  color: var(--text-secondary);
}

.navbar-right {
  @apply flex items-center;
}

.theme-btn {
  @apply p-2 rounded-lg transition-colors cursor-pointer border-none;
  color: var(--text-secondary);
  background: transparent;
  line-height: 0;
}

.theme-btn:hover {
  background: var(--bg-evo-circle);
}
</style>
