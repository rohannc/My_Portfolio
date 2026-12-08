const labels = {
  leetcode: 'LeetCode', geeksforgeeks: 'GeeksforGeeks', codeforces: 'Codeforces',
  codechef: 'CodeChef', atcoder: 'AtCoder', hackerrank: 'HackerRank', codestudio: 'Coding Ninjas'
};

export const platformLabel = name => labels[name] ?? name;
const numberFormatter = new Intl.NumberFormat('en-IN');
const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata'
});
export const formatNumber = value => Number.isFinite(value) || (typeof value === 'string' && /^\d+$/.test(value))
  ? numberFormatter.format(value)
  : value ?? '—';
export const formatDate = value => dateFormatter.format(new Date(value));
