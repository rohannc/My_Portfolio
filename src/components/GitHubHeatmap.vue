<script setup>
import { ref } from 'vue';
import codolioStats from '../data/codolioStats.json';
import CodingHistory from './CodingHistory.vue';
import { formatDate } from '../data/activityFormat.js';
import ActivityHeatmapGrid from './ActivityHeatmapGrid.vue';
import DsaSkillRadarChart from './DsaSkillRadarChart.vue';

const activeStatsView = ref('platforms');

// Platform metadata mapping
const platformMeta = {
  leetcode: {
    title: 'LeetCode',
    color: '#FFA116',
    bg: 'rgba(255, 161, 22, 0.1)',
    border: 'rgba(255, 161, 22, 0.25)',
    icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/leetcode.svg',
    url: 'https://leetcode.com/u/rohanch0108003/'
  },
  geeksforgeeks: {
    title: 'GeeksforGeeks',
    color: '#2F8D46',
    bg: 'rgba(47, 141, 70, 0.1)',
    border: 'rgba(47, 141, 70, 0.25)',
    icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/geeksforgeeks.svg',
    url: 'https://auth.geeksforgeeks.org/user/rohannju/'
  },
  codechef: {
    title: 'CodeChef',
    color: '#8B4513',
    bg: 'rgba(139, 69, 19, 0.1)',
    border: 'rgba(139, 69, 19, 0.25)',
    icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/codechef.svg',
    url: 'https://www.codechef.com/users/rohannc'
  },
  codeforces: {
    title: 'Codeforces',
    color: '#1F8ACB',
    bg: 'rgba(31, 138, 203, 0.1)',
    border: 'rgba(31, 138, 203, 0.25)',
    icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/codeforces.svg',
    url: 'https://codeforces.com/profile/Rohannc01'
  },
  codestudio: {
    title: 'Coding Ninjas',
    color: '#F48024',
    bg: 'rgba(244, 128, 36, 0.1)',
    border: 'rgba(244, 128, 36, 0.25)',
    icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/codingninjas.svg',
    url: 'https://www.naukri.com/code360'
  },
  atcoder: {
    title: 'AtCoder', color: '#b3c5dc', bg: '#19263b', border: '#425879',
    icon: 'https://atcoder.jp/favicon.ico', url: 'https://atcoder.jp'
  },
  hackerrank: {
    title: 'HackerRank',
    color: '#00EA64',
    bg: 'rgba(0, 234, 100, 0.1)',
    border: 'rgba(0, 234, 100, 0.25)',
    icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/hackerrank.svg',
    url: 'https://www.hackerrank.com/profile/chakrabortyroha2'
  }
};

const profileViews = [
  { id: 'platforms', label: 'Platforms' },
  { id: 'history', label: 'Contests & trends' },
  { id: 'radar', label: 'Skill radar' }
];
const profiles = ['leetcode', 'geeksforgeeks', 'codeforces', 'codechef', 'atcoder', 'codestudio', 'hackerrank']
  .map(name => {
    const platform = codolioStats.platforms.find(item => item.name === name);
    return platform ? { ...platform, meta: platformMeta[name] } : null;
  })
  .filter(Boolean);
const difficulty = [
  { key: 'easy', label: 'Easy', color: 'text-emerald-300' },
  { key: 'medium', label: 'Medium', color: 'text-amber-300' },
  { key: 'hard', label: 'Hard', color: 'text-rose-300' }
];
const metric = value => value == null ? '—' : Number(value).toLocaleString();
function profileLink(platform) {
  if (platform.profileUrl) return platform.profileUrl;
  if (platform.name === 'atcoder' && platform.userName) {
    return `https://atcoder.jp/users/${encodeURIComponent(platform.userName)}`;
  }
  return platform.meta.url;
}
</script>

<template>
  <section id="heatmap" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-16">
    <div class="glass-card rounded-3xl p-6 sm:p-8 border border-white/5 relative overflow-hidden group">
      <!-- Ambient Glow -->
      <div class="absolute -inset-x-20 -top-20 bg-cyan-500/10 blur-[100px] rounded-full h-64 pointer-events-none transition-opacity group-hover:opacity-100 opacity-50"></div>
      
      <div class="relative z-10">
        <!-- Section Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
          <div>
            <h3 class="text-xl sm:text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <svg class="w-6 h-6 text-cyan-400" fill="currentColor" viewBox="0 0 24 24">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
              Coding Activity & Platform Metrics
            </h3>
            <p class="text-sm text-slate-400">
              GitHub contributions and coding submissions over the past year.
              <span class="text-cyan-400">Stronger color indicates more activity.</span>
            </p>
          </div>
          <div class="flex items-center justify-center sm:justify-start gap-2 px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 w-full sm:w-fit">
            <span class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span class="text-sm font-semibold text-cyan-300">{{ codolioStats.activeDays ?? '—' }} Active Days</span>
            <span class="text-xs text-slate-400">(Codolio)</span>
          </div>
        </div>
        
        <!-- Activity Heatmap Grid -->
        <div class="w-full overflow-hidden rounded-xl bg-slate-900/50 border border-white/5 p-4 flex justify-center mb-8">
          <ActivityHeatmapGrid />
        </div>

        <section aria-labelledby="competitive-profiles" class="border-t border-white/10 pt-6 sm:pt-8">
          <div class="competitive-header overflow-hidden rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-cyan-950/55 via-slate-950/75 to-indigo-950/60">
            <div class="grid items-center gap-4 px-4 py-5 sm:px-6 lg:grid-cols-[1fr_1.25fr] lg:gap-6">
              <h3 id="competitive-profiles" class="scroll-mt-24 text-xl font-semibold tracking-tight text-white sm:text-2xl">Competitive Profiles</h3>
              <dl class="grid grid-cols-2 gap-2 text-center sm:gap-3">
                <div class="min-w-0 rounded-xl border border-cyan-200/15 bg-slate-950/45 px-3 py-3 sm:px-4">
                  <dt class="text-xs font-medium text-slate-300">Problems solved</dt>
                  <dd class="font-heading mt-1 text-2xl font-semibold tabular-nums text-cyan-200 sm:text-4xl">{{ metric(codolioStats.totalSolved) }}</dd>
                </div>
                <div v-if="codolioStats.globalRank" class="min-w-0 rounded-xl border border-indigo-200/15 bg-slate-950/45 px-3 py-3 sm:px-4">
                  <dt class="text-xs font-medium text-slate-300">Codolio rank</dt>
                  <dd class="font-heading mt-1 text-2xl font-semibold tabular-nums text-indigo-200 sm:text-4xl"><span class="mr-0.5 text-lg text-indigo-300 sm:text-2xl">#</span>{{ metric(codolioStats.globalRank) }}</dd>
                </div>
              </dl>
            </div>
            <div class="competitive-tabs grid grid-cols-3 gap-1 border-t border-white/10 bg-slate-950/45 p-1.5 sm:flex sm:px-3" role="group" aria-label="Competitive profile views">
              <button
                v-for="view in profileViews" :key="view.id" type="button"
                :aria-pressed="activeStatsView === view.id"
                class="contrast-focus min-h-11 rounded-lg border px-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:px-4 sm:text-sm"
                :class="activeStatsView === view.id ? 'theme-selection border-cyan-300/30 bg-cyan-300/15 text-cyan-100' : 'border-transparent text-slate-300 hover:bg-white/10 hover:text-white'"
                @click="activeStatsView = view.id"
              >{{ view.label }}</button>
            </div>
          </div>

          <div v-if="activeStatsView === 'platforms'" class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <article v-for="(platform, index) in profiles" :key="platform.name" data-platform-card
              :class="[index < 3 ? 'lg:col-span-4' : 'lg:col-span-3', profiles.length % 2 && index === 0 ? 'sm:col-span-2' : '']"
              class="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-slate-950/55 p-4 text-center">
              <div class="grid justify-items-center gap-2">
                <div class="platform-mark flex size-10 shrink-0 items-center justify-center rounded-xl border p-2"
                  :style="{ backgroundColor: platform.meta.bg, borderColor: platform.meta.border }">
                  <img :src="platform.meta.icon" alt="" class="size-full object-contain invert opacity-90"
                    @error="event => event.target.hidden = true">
                </div>
                <div class="min-w-0 max-w-full">
                  <h4 class="flex items-center justify-center gap-1.5 text-base font-semibold text-white">
                    {{ platform.meta.title }}
                    <span v-if="platform.verified" aria-label="Verified by Codolio" title="Verified by Codolio" class="text-xs text-cyan-300">✓</span>
                  </h4>
                  <p v-if="platform.userName" class="mt-0.5 break-all text-xs text-slate-400">@{{ platform.userName }}</p>
                </div>
              </div>
              <dl class="mt-4 flex justify-evenly gap-2 border-t border-white/10 pt-3">
                <div>
                  <dt class="text-xs text-slate-400">Solved</dt>
                  <dd class="mt-0.5 text-lg font-semibold tabular-nums text-white">{{ metric(platform.totalSolved) }}</dd>
                </div>
                <div v-if="platform.currentRating != null || platform.peakRating != null">
                  <dt class="text-xs text-slate-400">Rating</dt>
                  <dd class="mt-0.5 text-lg font-semibold tabular-nums text-cyan-200">{{ metric(platform.currentRating) }}</dd>
                </div>
                <div v-if="platform.peakRating != null">
                  <dt class="text-xs text-slate-400">Peak</dt>
                  <dd class="mt-0.5 text-lg font-semibold tabular-nums text-white">{{ metric(platform.peakRating) }}</dd>
                </div>
                <div v-else-if="platform.rank != null">
                  <dt class="text-xs text-slate-400">Rank</dt>
                  <dd class="mt-0.5 text-sm font-semibold tabular-nums text-white">#{{ metric(platform.rank) }}</dd>
                </div>
              </dl>
              <ul v-if="difficulty.some(level => platform[level.key] > 0)" class="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 border-t border-white/10 pt-3 text-xs tabular-nums">
                <li v-for="level in difficulty.filter(item => platform[item.key] != null)" :key="level.key" :class="level.color">
                  {{ level.label }} {{ metric(platform[level.key]) }}
                </li>
              </ul>
              <p v-else-if="platform.userLevelName || platform.stars" class="mt-3 text-xs text-amber-200">
                {{ platform.userLevelName || (platform.stars + ' ★') }}
              </p>
              <div class="mt-auto pt-4">
                <a :href="profileLink(platform)" target="_blank" rel="noopener noreferrer"
                  :aria-label="'View ' + platform.meta.title + ' profile'"
                  class="competitive-profile-link contrast-focus inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-amber-300/55 bg-amber-300/15 px-3.5 text-xs font-semibold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-300 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">
                  View profile <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          </div>
          <div v-else-if="activeStatsView === 'radar'" class="mt-5 min-w-0">
            <DsaSkillRadarChart />
          </div>
          <CodingHistory v-else />
        </section>
        <p v-if="codolioStats.publishedOn" class="mt-4 text-xs text-slate-400">
          Stats published {{ formatDate(codolioStats.publishedOn) }}<span v-if="codolioStats.pendingCounts"> · Solved count change awaiting confirmation</span>
        </p>
      </div>
    </div>
  </section>
</template>

