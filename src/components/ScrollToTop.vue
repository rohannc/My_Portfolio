<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue';

const pastThreshold = ref(false);
const footerButtonVisible = ref(false);
const isVisible = computed(() => pastThreshold.value && !footerButtonVisible.value);
const desktopViewport = window.matchMedia('(min-width: 64rem)');
let hero;
let footerObserver;

const handleScroll = () => {
  pastThreshold.value = !desktopViewport.matches && hero
    ? hero.getBoundingClientRect().bottom <= 0
    : window.scrollY > 400;
};

const scrollToTop = () => {
  window.scrollTo({ top: 0 });
};

onMounted(() => {
  hero = document.getElementById('about');
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll);
  handleScroll();

  const footerButton = document.getElementById('footer-back-to-top');
  if (footerButton) {
    footerObserver = new IntersectionObserver(([entry]) => {
      footerButtonVisible.value = entry.intersectionRatio >= 1;
    }, { threshold: 1 });
    footerObserver.observe(footerButton);
  }
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
  window.removeEventListener('resize', handleScroll);
  footerObserver?.disconnect();
});
</script>

<template>
  <transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0 translate-y-4 scale-90"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 translate-y-4 scale-90"
  >
    <button
      v-if="isVisible"
      @click="scrollToTop"
      type="button"
      class="floating-back-to-top fixed bottom-[calc(1.375rem+env(safe-area-inset-bottom,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] z-40 flex size-11 items-center justify-center rounded-full glass-card bg-slate-900/80 text-cyan-300 border border-white/10 shadow-xl transition-all duration-300 hover:scale-110 hover:bg-slate-800 hover:text-white hover:border-cyan-500/40 active:scale-95 group lg:bottom-6 lg:right-6 lg:size-12"
      data-tooltip="Scroll to Top"
      data-tooltip-pos="left"
      aria-label="Scroll to Top"
    >
      <svg
        class="w-5 h-5 group-hover:-translate-y-0.5 transition-transform duration-200"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2.5"
          d="M5 15l7-7 7 7"
        />
      </svg>
    </button>
  </transition>
</template>
