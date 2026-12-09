# Rohan Chakraborty — Developer Portfolio

[![GitHub stars](https://img.shields.io/github/stars/rohannc/My_Portfolio?style=social)](https://github.com/rohannc/My_Portfolio/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/rohannc/My_Portfolio?style=social)](https://github.com/rohannc/My_Portfolio/network/members)
[![GitHub issues](https://img.shields.io/github/issues/rohannc/My_Portfolio)](https://github.com/rohannc/My_Portfolio/issues)

I’m a Software Engineer at Visa and a Master of Computer Applications graduate from Jadavpur University. This portfolio brings together my engineering projects, professional experience, academic background, and competitive programming activity. It’s built with Vue 3, Vite 6, and Tailwind CSS 4.

## Portfolio features

- **Competitive Profiles** shows solved counts, Codolio rank, and platform ratings. The **Platforms**, **Contests & trends**, and **Skill radar** views cover linked profiles, contest history and placement charts, topic breakdowns, and weekly solved-count snapshots.
- **Coding activity** includes a rolling 365-day heatmap with separate views for GitHub contributions and coding submissions, plus a 30-day summary. The badges gallery can be filtered by platform and earned year.
- **Interactive architecture blueprints** trace four systems through their stages and technologies. They cover an agentic CI/CD pipeline, a distributed event-driven platform, a deepfake forensic verification engine, and an algorithmic optimization pipeline.
- **Featured projects** include a deepfake image detection system that combines Error Level Analysis with a PyTorch CNN. The project showcase includes a gallery, architecture details, and a demo link.
- **Developer terminal** supports command history, autocomplete, and commands such as `help`, `projects`, and `stats`. Open it from the navigation or footer, type `sudo` on the page, or press <kbd>Ctrl</kbd> + <kbd>`</kbd>.
- **Light and dark modes** are available from the toggle next to the menu on mobile and at the bottom left on desktop. The site remembers the selected mode and uses Outfit for headings, Plus Jakarta Sans for body text, Space Grotesk for selected metrics, and JetBrains Mono for the terminal.

## Run locally

Use Node.js 24 and npm.

```bash
git clone https://github.com/rohannc/My_Portfolio.git
cd My_Portfolio
npm ci
npm run dev
```

Open the URL printed by Vite. The site loads the JSON snapshots included in the repository.

For local contact form testing, copy [`.env.example`](.env.example) to `.env` and supply your EmailJS public key, service ID, and template ID. Restart Vite after changing the environment.

```bash
npm run build
npm run preview
```

## Portfolio data sync

Run `npm run sync-portfolio` to refresh all datasets locally. The command updates the JSON files in `src/data`. Individual refreshes are available through `npm run scrape`, `npm run scrape-heatmap`, and `npm run scrape-badges`.

The [Sync portfolio data workflow](.github/workflows/update-stats.yml) is scheduled daily at 00:00 UTC (05:30 IST) and can also be run from the Actions tab. It fetches the Codolio profile once, looks up the Codolio leaderboard rank, and retrieves the public GitHub contribution calendar. It tries GitHub GraphQL when a token is available and falls back to the public contribution calendar. The optional `PORTFOLIO_GITHUB_TOKEN` Actions secret takes precedence over the workflow token for GraphQL.

| Dataset | What it supplies |
| --- | --- |
| [`codolioStats.json`](src/data/codolioStats.json) | Solved counts, rank, streaks, platform metrics, contest results, and topic counts |
| [`heatmapStats.json`](src/data/heatmapStats.json) | Daily GitHub contributions and coding submissions across the rolling 365-day window |
| [`codolioBadges.json`](src/data/codolioBadges.json) | Badge names, icons, platforms, and earned dates where available |
| [`solvedHistory.json`](src/data/solvedHistory.json) | Weekly solved-count snapshots collected by this repository |

Valid corrections can raise or lower a saved solved count. By default, a change of 100 or more on one platform is held until a subsequent sync reports the same count. Set `CODOLIO_SOLVED_JUMP_THRESHOLD` to adjust the threshold. To accept a verified correction immediately, use the workflow’s **Accept a verified large solved-count correction** input or run:

```bash
npm run sync-portfolio -- --accept-large-changes
```

When a source fails, the sync retains the last available data for that source and can still publish valid updates from other sources. The Actions run summary records source failures, held corrections, and changed datasets. Refreshes use the latest data available from Codolio at the time of the request. The stats publication date describes the portfolio snapshot.

## Project layout

| Path | Role |
| --- | --- |
| [`src/App.vue`](src/App.vue) | Main portfolio layout |
| [`src/components/`](src/components/) | Vue sections, charts, and interactive controls |
| [`src/data/portfolioData.js`](src/data/portfolioData.js) | Profile, project, and achievement content |
| [`scripts/sync-portfolio.js`](scripts/sync-portfolio.js) | Fetches, validates, and writes the generated datasets |
| [`src/style.css`](src/style.css) | Shared typography, theme, and interaction styles |
| [`index.html`](index.html) | Page metadata and Schema.org structured data |

## Contact

- Email [chakrabortyrohan.abc01@gmail.com](mailto:chakrabortyrohan.abc01@gmail.com)
- [LinkedIn](https://www.linkedin.com/in/rohanchakraborty0108/) · [GitHub](https://github.com/rohannc) · [Codolio](https://codolio.com/profile/Rohann)
