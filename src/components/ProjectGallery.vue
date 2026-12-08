<script setup>
import { onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { A11y, Autoplay, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

defineProps({
  screenshots: { type: Array, required: true }
});

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion = ref(motionPreference.matches);
const isPlaying = ref(!reducedMotion.value);
const swiper = shallowRef(null);
const modules = [A11y, Autoplay, Navigation, Pagination];
const autoplay = { enabled: isPlaying.value, delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true };

function setPlaying(playing) {
  isPlaying.value = playing;
  if (playing) swiper.value?.autoplay.start();
  else swiper.value?.autoplay.stop();
}

function syncMotionPreference(event) {
  reducedMotion.value = event.matches;
  if (event.matches) setPlaying(false);
}

onMounted(() => motionPreference.addEventListener('change', syncMotionPreference));
onUnmounted(() => motionPreference.removeEventListener('change', syncMotionPreference));
</script>

<template>
  <Swiper
    :modules="modules"
    :loop="screenshots.length > 1"
    :speed="reducedMotion ? 0 : 350"
    :autoplay="autoplay"
    :pagination="{ clickable: true }"
    :navigation="screenshots.length > 1"
    class="w-full aspect-video"
    @swiper="swiper = $event"
  >
    <SwiperSlide v-for="screen in screenshots" :key="screen.src" class="relative">
      <img :src="screen.src" :alt="screen.caption" class="size-full object-cover" loading="lazy" decoding="async">
      <div class="absolute inset-x-0 bottom-0 border-t border-white/5 bg-slate-950/90 px-4 pt-2 pb-6 text-center text-xs text-slate-300 backdrop-blur-sm">
        {{ screen.caption }}
      </div>
    </SwiperSlide>
  </Swiper>
  <div v-if="screenshots.length > 1" class="flex h-11 justify-end border-t border-white/10 px-3">
    <button type="button" class="px-2 text-xs font-semibold text-cyan-300" @click="setPlaying(!isPlaying)">
      {{ isPlaying ? 'Pause slideshow' : 'Play slideshow' }}
    </button>
  </div>
</template>
