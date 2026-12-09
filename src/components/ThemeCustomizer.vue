<script setup>
import { computed, onMounted, ref } from 'vue';

const isLightMode = ref(false);
const toggleLabel = computed(() => isLightMode.value ? 'Switch to Dark Mode' : 'Switch to Light Mode');

onMounted(() => {
  try {
    isLightMode.value = localStorage.getItem('portfolio_theme_mode') === 'light';
  } catch {
    // Dark mode is the default when storage is unavailable.
  }
  document.body.classList.toggle('light-mode', isLightMode.value);
});

function toggleTheme() {
  isLightMode.value = !isLightMode.value;
  document.body.classList.toggle('light-mode', isLightMode.value);
  try {
    localStorage.setItem('portfolio_theme_mode', isLightMode.value ? 'light' : 'dark');
  } catch {
    // The mode still applies for the current page.
  }
}
</script>

<template>
  <button
    id="theme-toggle"
    type="button"
    class="flex size-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-slate-900/50 text-white transition-colors hover:bg-slate-800 max-lg:before:hidden max-lg:after:hidden lg:fixed lg:bottom-6 lg:left-6 lg:z-50 lg:size-12 lg:rounded-full lg:bg-slate-800 lg:shadow-xl lg:hover:bg-slate-700"
    :aria-label="toggleLabel"
    :data-tooltip="toggleLabel"
    data-tooltip-pos="right"
    @click="toggleTheme"
  >
    <svg v-if="isLightMode" aria-hidden="true" class="size-5 text-indigo-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20.8 15.1A9 9 0 0 1 8.9 3.2a9 9 0 1 0 11.9 11.9Z" />
    </svg>
    <svg v-else aria-hidden="true" class="size-5 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </svg>
  </button>
</template>
