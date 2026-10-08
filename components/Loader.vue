<template>
  <div class="loader" :class="`loader-${size}`" role="status" aria-live="polite">
    <div class="pokeball">
      <div class="pokeball-button" />
    </div>
    <span v-if="label" class="loader-label">{{ label }}</span>
  </div>
</template>

<script lang="ts" setup>
withDefaults(defineProps<{
  label?: string
  size?: 'sm' | 'md'
}>(), {
  label: '',
  size: 'md'
})
</script>

<style lang="postcss">
.loader {
  @apply flex flex-col items-center justify-center gap-4;
  color: var(--text-secondary);
}

.loader-sm {
  @apply flex-row gap-2;
}

.pokeball {
  --size: 64px;
  --band: 6px;
  position: relative;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  border: var(--band) solid var(--text-primary);
  background: linear-gradient(to bottom, #ef4444 50%, #ffffff 50%);
  animation: pokeball-wobble 1.2s ease-in-out infinite;
  overflow: hidden;
}

.pokeball::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: var(--band);
  transform: translateY(-50%);
  background: var(--text-primary);
}

.pokeball-button {
  position: absolute;
  z-index: 1;
  top: 50%;
  left: 50%;
  width: calc(var(--size) * 0.3);
  height: calc(var(--size) * 0.3);
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: calc(var(--band) * 0.75) solid var(--text-primary);
  background: #ffffff;
  animation: pokeball-blink 1.2s ease-in-out infinite;
}

.loader-sm .pokeball {
  --size: 20px;
  --band: 2px;
}

.loader-label {
  @apply text-sm font-medium;
}

@keyframes pokeball-wobble {
  0%, 100% { transform: rotate(0deg); }
  20% { transform: rotate(-25deg); }
  40% { transform: rotate(20deg); }
  60% { transform: rotate(-10deg); }
  80% { transform: rotate(0deg); }
}

@keyframes pokeball-blink {
  0%, 60%, 100% { background: #ffffff; }
  70%, 90% { background: #fca5a5; }
}

@media (prefers-reduced-motion: reduce) {
  .pokeball {
    animation: none;
  }
}
</style>
