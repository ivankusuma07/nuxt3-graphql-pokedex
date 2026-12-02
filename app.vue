<template>
  <div>
    <nav class="navbar">
      <div class="navbar-inner">
        <div class="navbar-center">
          <NuxtLink to="/" class="navbar-brand">Pokédex</NuxtLink>
        </div>
        <div class="navbar-right">
          <button class="theme-btn" @click="toggle" :title="isDark ? 'Light mode' : 'Dark mode'">
            <Sun v-if="isDark" :size="18" />
            <Moon v-else :size="18" />
          </button>
        </div>
      </div>
    </nav>
    <NuxtPage />
  </div>
</template>

<script lang="ts" setup>
import { Moon, Sun } from '@lucide/vue'

const { isDark, toggle, init } = useTheme()
onMounted(() => init())
</script>

<style>
/* Pokémon type colours, shared by the list and detail pages */
:root {
  --normal: #a8a77a;
  --fire: #ee8130;
  --water: #6390f0;
  --electric: #f7d02c;
  --grass: #7ac74c;
  --ice: #96d9d6;
  --fighting: #c22e28;
  --poison: #a33ea1;
  --ground: #e2bf65;
  --flying: #a98ff3;
  --psychic: #f95587;
  --bug: #a6b91a;
  --rock: #b6a136;
  --ghost: #735797;
  --dragon: #6f35fc;
  --dark: #705746;
  --steel: #b7b7ce;
  --fairy: #d685ad;
}

:root {
  --bg-primary: #f0f2f5;
  --bg-secondary: #ffffff;
  --bg-card: #ffffff;
  --bg-evo-circle: #e8eaed;
  --bg-stat-bar: #e5e7eb;
  --bg-input: #ffffff;
  --text-primary: #1a1a2e;
  --text-secondary: #6b7280;
  --text-muted: #9ca3af;
  --border-color: #e5e7eb;
  --shadow: rgba(0, 0, 0, 0.08);
  --card-title-base: rgb(55 65 81);
}

.dark {
  --bg-primary: #1a1a2e;
  --bg-secondary: #16213e;
  --bg-card: #16213e;
  --bg-evo-circle: #1a1a2e;
  --bg-stat-bar: #2a2a4a;
  --bg-input: #1a1a2e;
  --text-primary: #ffffff;
  --text-secondary: #a0a0b0;
  --text-muted: #6b7280;
  --border-color: #2a2a4a;
  --shadow: rgba(0, 0, 0, 0.3);
  --card-title-base: rgb(55 65 81);
}

body {
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: background 0.3s, color 0.3s;
  margin: 0;
}

.navbar {
  position: sticky;
  top: 0;
  z-index: 50;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-secondary);
  backdrop-filter: blur(8px);
}

.navbar-inner {
  max-width: 56rem;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 16px;
}

.navbar-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.navbar-brand {
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--text-secondary);
}

.navbar-brand:hover {
  opacity: 0.8;
}

.navbar-right {
  display: flex;
  align-items: center;
}

.theme-btn {
  padding: 8px;
  border-radius: 8px;
  transition: background 0.2s;
  cursor: pointer;
  border: none;
  color: var(--text-secondary);
  background: transparent;
  line-height: 0;
}

.theme-btn:hover {
  background: var(--bg-evo-circle);
}
</style>
