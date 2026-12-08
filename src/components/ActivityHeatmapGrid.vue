<script setup>
import { computed, ref, onMounted } from 'vue';
import heatmapData from '../data/heatmapStats.json';
import stats from '../data/codolioStats.json';
import { formatDate } from '../data/activityFormat.js';

const mode = ref('total');
const filters = { total: 'Combined', github: 'GitHub', codolio: 'Coding submissions' };
const recent = computed(() => heatmapData.days.slice(-30));
const summary = computed(() => ['github', 'codolio'].map(key => ({
  key,
  count: recent.value.reduce((sum, day) => sum + (day[key] ?? 0), 0),
  complete: recent.value.every(day => day[key] != null)
})));
const countsForDay = day => `${day.github ?? 'Unavailable'} GitHub contributions · ${day.codolio ?? 'Unavailable'} coding submissions`;

const tooltipContent = ref('');
const showTooltip = ref(false);
const tooltipX = ref(0);
const tooltipY = ref(0);

const handleMouseOver = (event, day) => {
  const rect = event.target.getBoundingClientRect();
  tooltipX.value = Math.min(window.innerWidth - 100, Math.max(100, rect.left + rect.width / 2));
  tooltipY.value = rect.top - 10;
  
  tooltipContent.value = `${formatDate(day.date)} · ${countsForDay(day)}`;
  showTooltip.value = true;
};

const handleMouseLeave = () => {
  showTooltip.value = false;
};

const getLevel = (total) => {
  if (total == null) return -1;
  if (total === 0) return 0;
  if (total <= 2) return 1;
  if (total <= 5) return 2;
  if (total <= 8) return 3;
  return 4;
};

const getColor = (level) => {
  switch (level) {
    case -1: return 'var(--heatmap-missing, #475569)';
    case 1: return 'var(--heatmap-low, #164e63)';
    case 2: return 'var(--heatmap-medium, #0e7490)';
    case 3: return 'var(--heatmap-high, #06b6d4)';
    case 4: return 'var(--heatmap-peak, #22d3ee)';
    default: return 'var(--heatmap-empty, rgba(255, 255, 255, 0.05))';
  }
};

const weeks = computed(() => {
  const result = [];
  let currentWeek = [];
  
  heatmapData.days.forEach((day, index) => {
    currentWeek.push(day);
    if (currentWeek.length === 7 || index === heatmapData.days.length - 1) {
      result.push(currentWeek);
      currentWeek = [];
    }
  });
  
  return result;
});

const monthLabels = computed(() => {
  const labels = [];
  let lastMonth = -1;
  
  weeks.value.forEach((week, index) => {
    if (week.length === 0) return;
    
    // Parse date securely
    const dateObj = new Date(week[0].date);
    const month = dateObj.getUTCMonth();
    
    if (month !== lastMonth) {
      labels.push({
        text: dateObj.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
        x: index
      });
      lastMonth = month;
    }
  });
  
  // Prevent labels from bunching up too closely (if a month change happens in consecutive weeks)
  const filteredLabels = [];
  labels.forEach(label => {
    if (filteredLabels.length === 0 || (label.x - filteredLabels[filteredLabels.length - 1].x) >= 2) {
      filteredLabels.push(label);
    }
  });
  
  return filteredLabels;
});

const scrollContainer = ref(null);

onMounted(() => {
  // On mobile/smaller screens, auto-scroll to the most recent weeks (right side)
  if (scrollContainer.value && window.innerWidth < 1024) {
    scrollContainer.value.scrollLeft = scrollContainer.value.scrollWidth;
  }
});
</script>

<template>
  <div class="w-full min-w-0">
  <div class="mb-3 flex flex-wrap items-center gap-2">
    <button v-for="(label, key) in filters" :key="key" type="button" :aria-pressed="mode === key"
      class="rounded-lg border px-2.5 py-1 text-xs"
      :class="mode === key ? 'theme-selection border-cyan-400/40 bg-cyan-400/10 text-cyan-200' : 'border-white/10 text-slate-300'"
      @click="mode = key">{{ label }}</button>
  </div>
  <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
    <span>Last 30 dates:</span>
    <span v-for="item in summary" :key="item.key">{{ item.count }} {{ item.key === 'github' ? 'GitHub contributions' : 'coding submissions' }}{{ item.complete ? '' : ' (partial)' }}</span>
    <span v-if="stats.currentStreak != null">Coding streak {{ stats.currentStreak }} days · Longest {{ stats.maxStreak }} days</span>
  </div>
  <div ref="scrollContainer" class="relative w-full overflow-x-auto custom-scrollbar pb-3">
    <div class="min-w-fit flex justify-center">
      <svg width="980" height="164" class="heatmap-svg mx-auto">
        <g transform="translate(16, 16)">
          
          <!-- Month Labels -->
          <text 
            v-for="label in monthLabels" 
            :key="label.text + label.x"
            :x="label.x * 18" 
            y="0" 
            class="text-xs fill-slate-400 font-medium select-none"
          >
            {{ label.text }}
          </text>

          <!-- Grid -->
          <g transform="translate(0, 16)">
            <g v-for="(week, weekIndex) in weeks" :key="weekIndex" :transform="`translate(${weekIndex * 18}, 0)`">
              <rect 
                v-for="(day, dayIndex) in week" 
                :key="day.date"
                width="14" 
                height="14" 
                :y="dayIndex * 18" 
                rx="3" 
                ry="3" 
                :fill="getColor(getLevel(day[mode]))"
                class="transition-all duration-200 hover:stroke-white hover:stroke-1 cursor-pointer"
                @mouseover="(e) => handleMouseOver(e, day)"
                @mouseleave="handleMouseLeave"
                @click="(e) => handleMouseOver(e, day)"
              ><title>{{ formatDate(day.date) }} · {{ countsForDay(day) }}</title></rect>
            </g>
          </g>
          
        </g>
      </svg>
    </div>

    <!-- Tooltip -->
    <Teleport to="body">
      <div 
        v-if="showTooltip" 
        class="fixed z-50 px-3 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full border border-white/10"
        :style="{ top: `${tooltipY}px`, left: `${tooltipX}px` }"
      >
        {{ tooltipContent }}
        <div class="absolute w-2 h-2 bg-slate-900 border-b border-r border-white/10 transform rotate-45 -bottom-1 left-1/2 -translate-x-1/2"></div>
      </div>
    </Teleport>
  </div>
  </div>
</template>

<style scoped>
.heatmap-svg {
  min-width: 980px;
}
.custom-scrollbar::-webkit-scrollbar {
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(6, 182, 212, 0.5);
  border-radius: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(6, 182, 212, 0.8);
}
</style>
