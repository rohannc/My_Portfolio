import fs from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const dayMs = 86_400_000;
const profileUrl = 'https://api.codolio.com/profile?userKey=Rohann';
const dataDirectory = new URL('../src/data/', import.meta.url);
const args = new Set(process.argv.slice(2));
const selected = ['stats', 'heatmap', 'badges'].filter(name => args.has(name));
const wants = name => selected.length === 0 || selected.includes(name);
const counts = value => Number.isSafeInteger(value) && value >= 0;
const date = time => new Date(time).toISOString().slice(0, 10);
const optional = value => counts(value) ? value : null;

async function request(url, options = {}, json = true) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { ...options, signal: AbortSignal.timeout(12_000) });
      if (!response.ok) {
        const error = new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
        if (response.status !== 429 && response.status < 500) error.permanent = true;
        throw error;
      }
      return await (json ? response.json() : response.text());
    } catch (error) {
      if (attempt === 2 || error.permanent) throw error;
      await delay(1000 * (attempt + 1));
    }
  }
}

async function read(name, fallback) {
  try {
    return JSON.parse(await fs.readFile(new URL(name, dataDirectory), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return fallback;
  }
}

async function write(name, value, previous) {
  if (JSON.stringify(value) === JSON.stringify(previous)) return;
  const target = new URL(name, dataDirectory);
  const temp = new URL(`${name}.${process.pid}.tmp`, dataDirectory);
  await fs.writeFile(temp, JSON.stringify(value, null, 2) + '\n');
  try {
    await fs.rename(temp, target);
  } finally {
    await fs.rm(temp, { force: true });
  }
  console.log(`Updated ${name}`);
}

async function source(name, load) {
  try {
    return await load();
  } catch (error) {
    console.error(`${name} unavailable: ${error.message}`);
    if (process.env.GITHUB_STEP_SUMMARY) {
      await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, `- ${name}: unavailable. Previous data retained where available.\n`);
    }
    process.exitCode = 1;
    return null;
  }
}

async function profile() {
  const response = await request(profileUrl);
  const platforms = response.data?.platformProfiles?.platformProfiles;
  if (!Array.isArray(platforms) || !platforms.length) throw new Error('Missing platform list');
  const names = new Set();
  for (const platform of platforms) {
    const count = platform?.totalQuestionStats?.totalQuestionCounts;
    if (!platform?.platform || names.has(platform.platform) || (count != null && !counts(count))) {
      throw new Error('Invalid platform or solved count');
    }
    names.add(platform.platform);
  }
  if (!platforms.some(platform => counts(platform.totalQuestionStats?.totalQuestionCounts))) {
    throw new Error('Missing solved counts');
  }
  return platforms;
}

function submissionCalendar(platform) {
  const activity = platform.dailyActivityStatsResponse;
  if (activity?.error) throw new Error(`${platform.platform} submission calendar returned an error`);
  const calendar = {};
  for (const [timestamp, count] of Object.entries(activity?.submissionCalendar ?? {})) {
    if (!/^\d+$/.test(timestamp) || !counts(count)) throw new Error('Invalid submission calendar entry');
    const day = date(Number(timestamp) * 1000);
    if (count > 0) calendar[day] = (calendar[day] ?? 0) + count;
  }
  return calendar;
}

function mergeCalendars(platforms) {
  const merged = {};
  for (const platform of platforms) {
    for (const [day, count] of Object.entries(submissionCalendar(platform))) {
      merged[day] = (merged[day] ?? 0) + count;
    }
  }
  if (!Object.keys(merged).length) throw new Error('Missing positive submission counts');
  return merged;
}

function streaks(calendar, today) {
  const active = Object.keys(calendar).filter(day => day <= today).sort();
  let longest = 0;
  let streak = 0;
  let previous = -Infinity;
  for (const day of active) {
    const timestamp = Date.parse(day);
    streak = timestamp - previous === dayMs ? streak + 1 : 1;
    longest = Math.max(longest, streak);
    previous = timestamp;
  }
  return { activeDays: active.length, maxStreak: longest, currentStreak: Date.parse(today) - previous <= dayMs ? streak : 0 };
}

function publicUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function platformStats(platform) {
  const { platform: name, userStats: user, totalQuestionStats: solved } = platform;
  const currentRating = optional(user?.currentRating);
  const peakRating = optional(user?.maxRating);
  const contests = (platform.contestActivityStats?.contestActivityList ?? [])
    .filter(contest => typeof contest.contestName === 'string' && counts(contest.contestDate) && contest.contestDate > 0)
    .map(contest => ({
      name: contest.contestName, date: new Date(contest.contestDate * 1000).toISOString(),
      rank: optional(contest.rank), rating: optional(contest.rating)
    }));
  const topics = Object.entries(platform.topicAnalysisStats?.topicWiseDistribution ?? {})
    .filter(([, count]) => counts(count) && count > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 12)
    .map(([name, count]) => ({ name, count }));
  return {
    name, userName: user?.handle ?? '', profileUrl: publicUrl(platform.platformUrl ?? platform.profileUrl),
    verified: platform.isVerified === true, totalSolved: optional(solved?.totalQuestionCounts),
    easy: optional(solved?.easyQuestionCounts), medium: optional(solved?.mediumQuestionCounts),
    hard: optional(solved?.hardQuestionCounts), currentRating, peakRating,
    rank: user?.rank && Number.isFinite(Number(user.rank)) ? user.rank : null,
    userLevelName: user?.userLevelName ?? null, stars: optional(user?.stars), avatar: publicUrl(user?.titlePhoto),
    contests, topics
  };
}

async function log(message) {
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) {
    await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, `- ${message}\n`);
  }
}

async function updateStats(platforms, activity, today) {
  const name = 'codolioStats.json';
  const previous = await read(name, {});
  const leaderboard = await source('Codolio leaderboard', async () => {
    const response = await request('https://node.codolio.com/api/leaderboard/v1/get-user-leaderboard?userId=19268');
    const rank = Number(response.data?.global?.['1']?.rank);
    if (!counts(rank) || !rank) throw new Error('Missing global rank');
    return rank;
  });
  const prior = new Map(previous.platforms?.map(platform => [platform.name, platform]));
  const threshold = Number(process.env.CODOLIO_SOLVED_JUMP_THRESHOLD ?? 100);
  if (!counts(threshold) || !threshold) throw new Error('Invalid solved count threshold');
  const normalized = platforms.map(platformStats);
  const pending = {};
  let acceptedCorrection = false;
  for (const platform of normalized) {
    const oldCount = prior.get(platform.name)?.totalSolved;
    const newCount = platform.totalSolved;
    if (!counts(oldCount) || !counts(newCount) || Math.abs(newCount - oldCount) < threshold) continue;
    if (args.has('--accept-large-changes') || previous.pendingCounts?.[platform.name] === newCount) {
      acceptedCorrection = true;
      await log(`Accepted ${platform.name} solved count correction: ${oldCount} → ${newCount}`);
    } else {
      pending[platform.name] = newCount;
      platform.totalSolved = oldCount;
      for (const key of ['easy', 'medium', 'hard']) platform[key] = prior.get(platform.name)[key] ?? null;
      await log(`Held ${platform.name} solved count ${oldCount} → ${newCount} pending another successful sync`);
    }
  }
  // A platform disappearing or temporarily omitting its count does not imply zero solves.
  for (const platform of normalized) {
    platform.totalSolved ??= prior.get(platform.name)?.totalSolved ?? null;
  }
  for (const [name, platform] of prior) {
    if (!normalized.some(item => item.name === name)) normalized.push(platform);
  }
  const totalSolved = normalized.reduce((sum, platform) => sum + (platform.totalSolved ?? 0), 0);
  const contestsAttended = normalized.reduce((sum, platform) => sum + (platform.contests?.length ?? 0), 0);
  const activityStats = activity ? streaks(activity, today) : {
    activeDays: previous.activeDays ?? null, maxStreak: previous.maxStreak ?? null, currentStreak: previous.currentStreak ?? null
  };
  const values = { totalSolved, globalRank: leaderboard ?? previous.globalRank ?? null, contestsAttended, ...activityStats, platforms: normalized };
  const { publishedOn, pendingCounts, ...previousValues } = previous;
  await write(name, {
    ...values,
    publishedOn: JSON.stringify(values) === JSON.stringify(previousValues) ? publishedOn : today,
    ...(Object.keys(pending).length ? { pendingCounts: pending } : {})
  }, previous);
  if (Object.keys(pending).length) return;
  const historyName = 'solvedHistory.json';
  const history = await read(historyName, []);
  const week = date(Date.parse(today) - ((new Date(today).getUTCDay() + 6) % 7) * dayMs);
  const snapshot = { week, date: today, totalSolved };
  if (history.at(-1)?.week !== week || (acceptedCorrection && history.at(-1).totalSolved !== totalSolved)) {
    await write(historyName, [...history.filter(point => point.week !== week), snapshot].slice(-104), history);
  }
}

async function githubCalendar(from, to, useApi = true) {
  const token = process.env.PORTFOLIO_GITHUB_TOKEN || process.env.GITHUB_TOKEN;
  const github = {};
  if (token && useApi) {
    const response = await request('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'query($from:DateTime!, $to:DateTime!) { user(login:"rohannc") { contributionsCollection(from:$from,to:$to) { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }',
        variables: { from: `${from}T00:00:00Z`, to: `${to}T23:59:59Z` }
      })
    });
    const weeks = response.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
    if (response.errors?.length || !Array.isArray(weeks)) throw new Error('GraphQL contribution calendar unavailable');
    for (const week of weeks) {
      for (const day of week.contributionDays) {
        if (!counts(day.contributionCount)) throw new Error('Invalid GitHub contribution count');
        github[day.date] = day.contributionCount;
      }
    }
  } else {
    const html = await request('https://github.com/users/rohannc/contributions', {}, false);
    const tooltips = new Map(Array.from(html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*([^<]+)<\/tool-tip>/gi), match => [match[1], match[2].trim()]));
    for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/gi)) {
      const cellDate = /\bdata-date="([^"]+)"/i.exec(tag)?.[1];
      const id = /\sid="([^"]+)"/i.exec(tag)?.[1];
      const tooltip = tooltips.get(id);
      if (/^no contributions?\b/i.test(tooltip ?? '')) github[cellDate] = 0;
      else {
        const count = /^(\d[\d,]*) contributions?\b/i.exec(tooltip ?? '')?.[1];
        if (count) github[cellDate] = Number(count.replaceAll(',', ''));
      }
    }
  }
  const required = Array.from({ length: 365 }, (_, index) => date(Date.parse(from) + index * dayMs));
  if (required.some(day => !counts(github[day]))) throw new Error('GitHub returned incomplete daily coverage');
  return github;
}

async function updateHeatmap(activity, today) {
  const name = 'heatmapStats.json';
  const previous = await read(name, { days: [] });
  const from = date(Date.parse(today) - 364 * dayMs);
  const github = await source('GitHub contributions', async () => {
    try {
      return await githubCalendar(from, today);
    } catch (error) {
      if (!process.env.PORTFOLIO_GITHUB_TOKEN && !process.env.GITHUB_TOKEN) throw error;
      await log('GitHub GraphQL calendar unavailable. Trying the public contribution calendar.');
      return githubCalendar(from, today, false);
    }
  });
  if (!github && !activity) return;
  const previousDays = new Map(previous.days.map(day => [day.date, day]));
  const days = Array.from({ length: 365 }, (_, index) => {
    const day = date(Date.parse(from) + index * dayMs);
    const old = previousDays.get(day);
    const contributions = github?.[day] ?? old?.github ?? null;
    const submissions = activity ? activity[day] ?? 0 : old?.codolio ?? null;
    return { date: day, github: contributions, codolio: submissions, total: contributions === null || submissions === null ? null : contributions + submissions };
  });
  await write(name, { maxTotal: Math.max(...days.map(day => day.total ?? 0)), days }, previous);
}

function badgeIcon(platform, name, icon, previous) {
  if (icon?.startsWith('/static/images/badges/') && platform === 'leetcode') {
    return 'https://assets.leetcode.com/static_assets/public/images/badges/' + icon.split('/').at(-1);
  }
  if (icon?.startsWith('/') && platform === 'leetcode') return publicUrl(new URL(icon, 'https://assets.leetcode.com').href);
  const hackerRankIcons = { c: 'c-d1985901e6', python: 'python-f70befd824', 'problem solving': 'problem-solving-ecaf59a612' };
  const fallback = hackerRankIcons[name.toLowerCase()];
  return publicUrl(icon) ?? previous.find(badge => badge.name === name && (!badge.platform || badge.platform === platform))?.url
    ?? (platform === 'hackerrank' && fallback ? `https://hrcdn.net/fcore/assets/badges/${fallback}.svg` : null)
    ?? (platform === 'codestudio' ? 'https://codolio.com/badges/codestudio_achiever.svg' : null);
}

async function updateBadges(platforms) {
  const file = 'codolioBadges.json';
  const previous = await read(file, []);
  const badges = new Map();
  const supplied = new Set();
  for (const platform of platforms) {
    const list = platform.badgeStats?.badgeList;
    if (!Array.isArray(list)) continue;
    supplied.add(platform.platform);
    for (const badge of list) {
      const name = badge.displayName || badge.name || badge.shortName;
      if (typeof name !== 'string' || !name.trim()) throw new Error(`Invalid badge from ${platform.platform}`);
      const earnedOn = counts(badge.creationDate) && badge.creationDate > 0
        ? date(badge.creationDate * (badge.creationDate >= 1e12 ? 1 : 1000)) : null;
      const id = `${platform.platform}:${badge.id ?? `${name}:${earnedOn ?? badge.shortName ?? ''}`}`;
      badges.set(id, {
        id, name, platform: platform.platform, earnedOn, stars: optional(badge.stars),
        url: badgeIcon(platform.platform, name, badge.icon, previous)
      });
    }
  }
  if (!supplied.size) throw new Error('No platform returned badge data');
  for (const badge of previous) {
    if (badge.platform && !supplied.has(badge.platform)) badges.set(badge.id, badge);
  }
  await write(file, [...badges.values()].sort((a, b) => (b.earnedOn ?? '').localeCompare(a.earnedOn ?? '') || a.id.localeCompare(b.id)), previous);
}

const today = date(Date.now());
const platforms = await source('Codolio profile', profile);
const activity = platforms && (wants('heatmap') || wants('stats'))
  ? await source('Codolio submission calendars', () => mergeCalendars(platforms)) : null;
if (platforms && wants('stats')) {
  await source('Portfolio stats', () => updateStats(platforms, activity, today));
}
if (wants('heatmap')) await source('Activity heatmap', () => updateHeatmap(activity, today));
if (platforms && wants('badges')) await source('Portfolio badges', () => updateBadges(platforms));
