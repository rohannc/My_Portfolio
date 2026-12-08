const labels = {
  leetcode: 'LeetCode', geeksforgeeks: 'GeeksforGeeks', codeforces: 'Codeforces',
  codechef: 'CodeChef', atcoder: 'AtCoder', hackerrank: 'HackerRank', codestudio: 'Coding Ninjas'
};

export const platformLabel = name => labels[name] ?? name;
export const formatDate = value => new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata'
}).format(new Date(value));
