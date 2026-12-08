<script setup>
import { ref, computed } from "vue";
import { achievements, codolioBadges } from "../data/portfolioData.js";
import { platformLabel, formatDate } from "../data/activityFormat.js";

const badgePlatform = ref("");
const badgeYear = ref("");
const badgePlatforms = [...new Set(codolioBadges.map(badge => badge.platform).filter(Boolean))].sort();
const badgeYears = [...new Set(codolioBadges.map(badge => badge.earnedOn?.slice(0, 4)).filter(Boolean))].sort().reverse();
const filteredBadges = computed(() => codolioBadges.filter(badge =>
  (!badgePlatform.value || badge.platform === badgePlatform.value) &&
  (!badgeYear.value || badge.earnedOn?.startsWith(badgeYear.value))
));

const selectedFilter = ref("all");

const filterOptions = [
  { label: "All Milestones", value: "all" },
  { label: "Winner", value: "gold" },
  { label: "Podiums & Finalists", value: "podium" }
];

const filteredAchievements = computed(() => {
  if (selectedFilter.value === "all") return achievements;
  if (selectedFilter.value === "podium") {
    return achievements.filter((item) => item.badgeType === "bronze" || item.badgeType === "finalist");
  }
  return achievements.filter((item) => item.badgeType === selectedFilter.value);
});
</script>

<template>
  <section id="achievements" class="scroll-mt-20 py-10 sm:py-14 relative border-t border-white/5">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-2xl mx-auto mb-8">
        <span class="text-xs font-mono font-semibold tracking-wider text-cyan-400 uppercase">Competitive Milestones</span>
        <h2 class="text-3xl sm:text-4xl font-extrabold text-white mt-1.5 tracking-tight">
          Honors & Achievements
        </h2>
        <p class="text-sm sm:text-base text-slate-400 mt-3">
          State-level entrance ranks, competitive coding victories, and hackathon milestones.
        </p>

        <!-- Filter Pills -->
        <div class="flex flex-wrap items-center justify-center gap-2 mt-6">
          <button
            v-for="filter in filterOptions"
            :key="filter.value"
            @click="selectedFilter = filter.value"
            type="button"
            class="px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
            :class="[
              selectedFilter === filter.value
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-white border border-white/5 hover:border-white/20'
            ]"
          >
            {{ filter.label }}
          </button>
        </div>
      </div>

      <!-- Achievements Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="(item, idx) in filteredAchievements"
          :key="idx"
          class="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between border border-white/5"
        >
          <div>
            <!-- Top Badges Row -->
            <div class="flex items-center justify-between gap-2 mb-4">
              <!-- Position Badge -->
              <span
                class="px-2.5 py-1 rounded-lg text-xs font-semibold font-mono"
                :class="{
                  'bg-amber-500/10 text-amber-300 border border-amber-500/30': item.badgeType === 'gold',
                  'bg-orange-500/10 text-orange-300 border border-orange-500/30': item.badgeType === 'bronze',
                  'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30': item.badgeType === 'rank',
                  'bg-purple-500/10 text-purple-300 border border-purple-500/30': item.badgeType === 'finalist',
                  'bg-blue-500/10 text-blue-300 border border-blue-500/30': item.badgeType === 'participant'
                }"
              >
                {{ item.position }}
              </span>

              <span class="text-xs font-mono text-slate-500">
                {{ item.year }}
              </span>
            </div>

            <!-- Title & Institution -->
            <h3 class="text-lg font-bold text-white mb-1.5 leading-snug">
              {{ item.title }}
            </h3>
            <p class="text-xs font-medium text-indigo-300 mb-3">
              {{ item.subtitle }}
            </p>

            <p class="text-xs text-slate-400 leading-relaxed mb-6">
              {{ item.description }}
            </p>
          </div>

          <!-- Bottom Action Buttons -->
          <div class="pt-4 border-t border-white/5 flex items-center justify-between text-xs">
            <a
              v-if="item.view"
              :href="item.view"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
              </svg>
              View Document
            </a>
            <span v-else class="text-slate-600">No document</span>

            <a
              v-if="item.linkedin"
              :href="item.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200 transition-colors"
              data-tooltip="View on LinkedIn"
              data-tooltip-pos="top"
              aria-label="View on LinkedIn"
            >
              <span>LinkedIn</span>
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <!-- Badges Section -->
      <div class="mt-16 max-w-5xl mx-auto">
        <div class="text-center mb-8">
          <h3 class="text-xl sm:text-2xl font-bold text-white tracking-tight">Platform Badges</h3>
          <div class="mt-3 flex justify-center gap-2">
            <select v-model="badgePlatform" aria-label="Badge platform" class="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-sm text-slate-300">
              <option value="">All platforms</option>
              <option v-for="platform in badgePlatforms" :key="platform" :value="platform">{{ platformLabel(platform) }}</option>
            </select>
            <select v-model="badgeYear" aria-label="Badge year" class="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-sm text-slate-300">
              <option value="">All years</option>
              <option v-for="year in badgeYears" :key="year" :value="year">{{ year }}</option>
            </select>
          </div>
        </div>
        
        <div class="glass-card rounded-2xl p-6 border border-white/5 relative overflow-hidden">
          <p v-if="!filteredBadges.length" class="text-center text-sm text-slate-400">No badges match these filters.</p>
          <!-- Scrollable Container -->
          <div class="flex overflow-x-auto pb-4 pt-2 gap-6 items-center snap-x badge-scrollbar" style="scroll-behavior: smooth;">
            <div 
              v-for="badge in filteredBadges"
              :key="badge.id || badge.name"
              class="flex-shrink-0 flex flex-col items-center justify-center gap-3 w-28 group snap-center cursor-pointer select-none"
            >
              <div class="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-full bg-slate-800/50 border border-white/10 group-hover:border-cyan-500/50 group-hover:bg-slate-800 transition-all duration-300 p-2 shadow-lg">
                <img 
                  v-if="badge.url"
                  :src="badge.url" 
                  :alt="badge.name" 
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-contain filter drop-shadow-md group-hover:scale-110 transition-transform duration-300"
                  @error="(e) => e.target.hidden = true"
                />
                <span v-else class="text-xs text-cyan-300">{{ platformLabel(badge.platform) }}</span>
              </div>
              <span class="text-[10px] sm:text-xs text-center font-medium text-slate-300 group-hover:text-cyan-400 transition-colors line-clamp-2 px-1">
                {{ badge.name }}
              </span>
              <span v-if="badge.earnedOn || badge.stars" class="text-[10px] text-center text-slate-400">
                {{ badge.earnedOn ? formatDate(badge.earnedOn) : '' }}{{ badge.stars ? ' · ' + badge.stars + ' ★' : '' }}
              </span>
            </div>
          </div>
          
          <!-- Fade edges for scroll indication -->
          <div class="absolute top-0 bottom-0 left-0 w-8 sm:w-12 bg-gradient-to-r from-slate-900/90 to-transparent pointer-events-none"></div>
          <div class="absolute top-0 bottom-0 right-0 w-8 sm:w-12 bg-gradient-to-l from-slate-900/90 to-transparent pointer-events-none"></div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.badge-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(6, 182, 212, 0.45) rgba(15, 23, 42, 0.6);
}

.badge-scrollbar::-webkit-scrollbar {
  height: 6px;
}

.badge-scrollbar::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.6);
  border-radius: 9999px;
  margin: 0 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.badge-scrollbar::-webkit-scrollbar-thumb {
  background: linear-gradient(90deg, #06b6d4, #6366f1);
  border-radius: 9999px;
  box-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
  transition: all 0.3s ease;
}

.badge-scrollbar::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(90deg, #22d3ee, #818cf8);
  box-shadow: 0 0 14px rgba(34, 211, 238, 0.8);
}
</style>
