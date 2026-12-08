<script setup>
import { computed, ref, watch } from 'vue';
import stats from '../data/codolioStats.json';
import history from '../data/solvedHistory.json';
import { platformLabel, formatDate, formatNumber } from '../data/activityFormat.js';
import ProfileDropdown from './ProfileDropdown.vue';

const filter = ref('');
const results = ref(null);
const topicPlatforms = stats.platforms.filter(platform => platform.topics?.length);
const topicPlatform = ref(topicPlatforms[0]?.name ?? '');
const topicOptions = topicPlatforms.map(platform => ({ value: platform.name, label: platformLabel(platform.name) }));
const chartMetric = ref('rank');
const contests = (stats.platforms ?? []).flatMap(platform =>
  (platform.contests ?? []).map(contest => ({ ...contest, platform: platform.name }))
).sort((a, b) => b.date.localeCompare(a.date));
const contestPlatforms = [...new Set(contests.map(contest => contest.platform))].sort();
const contestOptions = [
  { value: '', label: 'All platforms' },
  ...contestPlatforms.map(platform => ({ value: platform, label: platformLabel(platform) }))
];
const chartOptions = [
  { value: 'rank', label: 'Placement' },
  { value: 'rating', label: 'Reported rating' }
];
const filtered = computed(() => filter.value ? contests.filter(contest => contest.platform === filter.value) : contests);
watch(filter, () => {
  if (results.value) results.value.scrollTop = 0;
});
const topics = computed(() => stats.platforms.find(platform => platform.name === topicPlatform.value)?.topics ?? []);
const activeMetric = computed(() => filter.value === 'leetcode' ? chartMetric.value : 'rank');
const chartContests = computed(() => filter.value
  ? filtered.value.filter(contest => contest[activeMetric.value] > 0).reverse()
  : []);

function chartPoints(items, field, lowerIsBetter = false) {
  const values = items.map(item => item[field]);
  const min = Math.min(...values);
  const span = Math.max(...values) - min;
  const firstDate = Date.parse(items[0]?.date);
  const dateSpan = Date.parse(items.at(-1)?.date) - firstDate;
  return items.map(item => {
    const ratio = span ? (item[field] - min) / span : 0.5;
    const x = dateSpan ? 14 + (Date.parse(item.date) - firstDate) * 292 / dateSpan : 160;
    return { x, y: 12 + 76 * (lowerIsBetter ? ratio : 1 - ratio), item };
  });
}

const contestPoints = computed(() => chartPoints(chartContests.value, activeMetric.value, activeMetric.value === 'rank'));
const solvedPoints = chartPoints(history, 'totalSolved');
const line = points => points.map(point => `${point.x},${point.y}`).join(' ');
</script>

<template>
  <div class="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
    <section class="min-w-0 rounded-2xl border border-white/10 bg-slate-950/55 p-4 sm:p-5" aria-labelledby="contest-history-title">
      <div class="flex flex-wrap items-end justify-between gap-3 pb-4">
        <div>
          <h4 id="contest-history-title" class="text-base font-semibold text-white">Contest history</h4>
          <p class="mt-1 text-xs text-slate-400" aria-live="polite">{{ filtered.length }} {{ filtered.length === 1 ? 'result' : 'results' }}</p>
        </div>
        <ProfileDropdown v-model="filter" label="Contest platform" :options="contestOptions" />
      </div>
      <div class="overflow-hidden rounded-xl border border-white/10">
        <div class="flex justify-between bg-slate-800/65 px-3 py-2.5 text-xs font-semibold text-slate-300" aria-hidden="true">
          <span>Contest</span><span>Rank</span>
        </div>
        <ol ref="results" aria-label="Contest results" tabindex="0"
          class="contest-results contrast-focus h-80 divide-y divide-white/10 overflow-y-auto overscroll-y-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300">
          <li v-if="!filtered.length" class="p-3 text-sm text-slate-400">No contest results available.</li>
          <li v-for="contest in filtered" :key="contest.platform + contest.date + contest.name"
            class="flex items-center justify-between gap-2 bg-slate-950/70 px-3 py-3 text-sm even:bg-slate-900/60">
            <div class="min-w-0">
              <p class="break-words font-medium text-slate-100">{{ contest.name }}</p>
              <p class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                <span class="rounded-md bg-indigo-300/10 px-1.5 py-0.5 text-indigo-200">{{ platformLabel(contest.platform) }}</span>
                <time :datetime="contest.date">{{ formatDate(contest.date) }}</time>
              </p>
            </div>
            <span class="shrink-0 rounded-md bg-cyan-300/10 px-2 py-1 text-xs font-medium tabular-nums text-cyan-200">
              <span class="sr-only">Rank </span>{{ contest.rank ? '#' + formatNumber(contest.rank) : '—' }}
            </span>
          </li>
        </ol>
      </div>
    </section>
    <div class="grid min-w-0 content-start gap-4">
      <section v-if="filter && filtered.length > 1" class="rounded-2xl border border-white/10 bg-slate-950/55 p-4 sm:p-5" aria-labelledby="contest-performance-title">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <h4 id="contest-performance-title" class="font-semibold text-white">Contest performance over time</h4>
          <ProfileDropdown v-if="filter === 'leetcode'" v-model="chartMetric" label="Chart metric" :options="chartOptions" />
        </div>
        <svg v-if="contestPoints.length > 1" class="mt-3 w-full" viewBox="0 0 320 100" role="img" :aria-label="'Contest ' + activeMetric + ' history'">
          <polyline :points="line(contestPoints)" fill="none" stroke="var(--activity-chart-accent)" stroke-width="2" />
          <circle v-for="(point, index) in contestPoints" :key="index" :cx="point.x" :cy="point.y" r="3" fill="var(--activity-chart-accent)">
            <title>{{ point.item.name }} · {{ activeMetric }} {{ point.item[activeMetric] }}</title>
          </circle>
        </svg>
        <div v-if="contestPoints.length > 1" class="mb-2 flex justify-between gap-2 text-xs text-slate-400">
          <span>{{ formatDate(chartContests[0].date) }}</span>
          <span>{{ formatDate(chartContests.at(-1).date) }}</span>
        </div>
        <p v-if="contestPoints.length < 2" class="mt-3 text-xs text-slate-400">Too few results for a chart.</p>
        <p v-else-if="activeMetric === 'rank'" class="text-xs text-slate-400">Lower ranks are better. Contest sizes may vary.</p>
      </section>
      <section class="min-w-0 rounded-2xl border border-white/10 bg-slate-950/55 p-4 sm:p-5" aria-labelledby="topic-title">
        <div class="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
          <h4 id="topic-title" class="font-semibold text-white">Problems solved by topic</h4>
          <ProfileDropdown v-if="topicOptions.length" v-model="topicPlatform" label="Topic platform" :options="topicOptions" />
        </div>
        <ul class="mt-3 space-y-2">
          <li v-for="topic in topics.slice(0, 5)" :key="topic.name" class="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-2 text-xs text-slate-300">
            <span>{{ topic.name }}</span>
            <div class="h-1.5 rounded-full bg-white/10"><div class="h-full rounded-full bg-(--activity-chart-accent)" :style="{ width: (topic.count / topics[0].count * 100) + '%' }"></div></div>
            <span class="tabular-nums">{{ topic.count }}</span>
          </li>
        </ul>
        <p class="mt-3 text-xs text-slate-400">{{ topics.length ? 'A problem can appear under multiple topics.' : 'No topic counts available.' }}</p>
      </section>
      <section class="rounded-2xl border border-white/10 bg-slate-950/55 p-4 sm:p-5" aria-labelledby="solved-trend-title">
        <h4 id="solved-trend-title" class="font-semibold text-white">Solved count over time</h4>
        <svg v-if="solvedPoints.length > 1" class="mt-3 w-full" viewBox="0 0 320 100" role="img" aria-label="Weekly solved count history">
          <polyline :points="line(solvedPoints)" fill="none" stroke="var(--activity-chart-accent)" stroke-width="2" />
          <circle v-for="point in solvedPoints" :key="point.item.date" :cx="point.x" :cy="point.y" r="3" fill="var(--activity-chart-accent)">
            <title>{{ formatDate(point.item.date) }} · {{ formatNumber(point.item.totalSolved) }} solved</title>
          </circle>
        </svg>
        <p class="mt-2 text-sm text-slate-300" v-if="history.length">{{ formatNumber(history.at(-1).totalSolved) }} solved · {{ formatDate(history.at(-1).date) }}</p>
        <p v-if="history.length < 2" class="mt-1 text-xs text-slate-400">The trend will appear after a second weekly snapshot.</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.contest-results {
  --contest-scrollbar-thumb: #368293;
  --contest-scrollbar-track: #0f172a;
  scrollbar-width: thin;
  scrollbar-color: var(--contest-scrollbar-thumb) var(--contest-scrollbar-track);
  scrollbar-gutter: stable;
}

:global(.light-mode .contest-results) {
  --contest-scrollbar-thumb: #637ba0;
  --contest-scrollbar-track: #e4e9f6;
}

@supports selector(::-webkit-scrollbar) {
  .contest-results {
    /* Non-auto standard properties override the scrollbar pseudo-elements. */
    scrollbar-width: auto;
    scrollbar-color: auto;
  }

  .contest-results::-webkit-scrollbar {
    width: 8px;
  }

  .contest-results::-webkit-scrollbar-button {
    display: none;
  }

  .contest-results::-webkit-scrollbar-track {
    border-radius: 9999px;
    background: var(--contest-scrollbar-track);
  }

  .contest-results::-webkit-scrollbar-thumb {
    border-radius: 9999px;
    background: var(--contest-scrollbar-thumb);
  }
}
</style>
