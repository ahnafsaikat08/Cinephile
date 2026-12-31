<div align="center">
  <img src="public/og-image.png" alt="Cinephile — Movies & Series Streaming" width="100%" />

  # 🎬 Cinephile

  🍿 A dark-themed movie and TV series discovery and streaming web application powered by the **OMDb API**, built with React, TypeScript, Tailwind CSS, and an Express caching proxy.
</div>

---

## ✨ Features

- 🏠 **Curated Home & Browse Experience** — Hero banner featuring a blurred, dark-scrimmed backdrop paired with a crisp `2:3` foreground poster card, followed by lean curated shelves for **Popular Movies** and **Acclaimed Series**.
- 🔎 **Debounced Search & Filtering** — Search movies and TV series using the OMDb `s` parameter with `400ms` debouncing, type filters (`All`, `Movies`, `Series`), release year filtering (`y` parameter with quick presets), and full pagination (`page` parameter).
- 📖 **Dedicated Title Detail Page** — Hash-routed detail view (`#/title/{imdbID}`) with full plot, ratings (**IMDb**, **Rotten Tomatoes**, **Metacritic**), cast, director, writers, awards, box office, runtime, language, and country.
- ▶️ **Embedded Video Player** — Responsive `16:9` `<iframe>` embed (`player.imdb.su`) generated from validated IMDb IDs, complete with loading notice, **Reload**, and **Close Player** (`Esc` supported).
- 📺 **TV Season & Episode Picker** — Automatically fetches episode titles, release dates, and IMDb ratings per season from OMDb for series titles and updates the embedded player URL seamlessly.
- ❤️ **Watchlist & Continue Watching** — Client-side persistence via `localStorage` for saving favorites (with type filtering) and resuming movies or the last watched TV episode.
- 🖼️ **Smart Poster Upgrades & Fallbacks** — Attempts to upgrade OMDb's default `SX300` poster URLs to `SX1000`, falling back gracefully to the original URL and finally custom cinema artwork when unavailable.
- ⚡ **Quota-Friendly Caching** — Dual-layer caching (server in-memory TTL cache + bounded browser `localStorage` cache) plus a lean 12-title initial seed list to conserve OMDb's 1,000 daily free-tier requests.
- 🔑 **OMDb API Key Rotation & Fallback** — Supports comma-separated `OMDB_API_KEYS` (merged & deduplicated with single `OMDB_API_KEY` for backward compatibility) in `/api/omdb`. Exhausted or invalid keys enter a 6-hour cooldown and seamlessly fail over to the next available key, returning a clean `429` if all keys are spent without ever exposing key values.
- 🛡️ **DevTools Deterrent Guard (`DevToolsGuard`)** — Blocks common DevTools/View Source shortcuts (`F12`, `Ctrl+Shift+I/J/C`, `Ctrl+U`, `Cmd+Option+I/J/C`) and right-click context menus, with mobile- and iframe-safe desktop checks that unmount any active player and display a full-screen Cinephile lockout overlay with a verified **Reload Page** button.
- 🌐 **Social Share Metadata** — Pre-configured Open Graph and Twitter Card meta tags with a `1200×630` preview banner (`public/og-image.png`).

---

## 🧰 Tech Stack

- ⚛️ **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- ✍️ **Typography:** Playfair Display, Plus Jakarta Sans, JetBrains Mono (`tabular-nums`)
- 🖥️ **Backend:** Express 4 (serves Vite middleware in development, static `dist/` bundle in production, and the `/api/omdb` caching proxy)
- 🔌 **External APIs:** [OMDb API](https://www.omdbapi.com/) for metadata, `player.imdb.su` for embedded playback

---

## 🗂️ Project Structure

```text
├── public/
│   ├── favicon.ico
│   └── og-image.png           # 1200×630 Open Graph / Twitter Card banner
├── src/
│   ├── assets/images/         # Generated cinema backdrop & fallback artwork
│   ├── components/
│   │   ├── ApiSetupNotice.tsx # Missing API key setup guide
│   │   ├── BrowseView.tsx     # Home shelves, search grid, filters, pagination
│   │   ├── DetailView.tsx     # Full title metadata, ratings, player & episodes
│   │   ├── DevToolsGuard.tsx  # Client-side DevTools deterrent & lockout screen
│   │   ├── HeroBanner.tsx     # Blurred backdrop + sharp foreground poster hero
│   │   ├── MovieCard.tsx      # 2:3 poster card with hover quick actions
│   │   ├── Navbar.tsx         # 3-zone sticky top navigation bar
│   │   ├── SeasonEpisodePicker.tsx
│   │   ├── SmartPoster.tsx    # SX1000 upgrade & cinema fallback poster component
│   │   ├── VideoPlayer.tsx    # Responsive 16:9 embed player controls
│   │   └── WatchlistView.tsx  # Saved titles view with type filtering
│   ├── lib/
│   │   ├── catalog.ts         # Curated seed IDs, year & search presets
│   │   ├── hooks.ts           # Watchlist, Continue Watching, and debounce hooks
│   │   ├── media.ts           # Poster URL upgrade & safe embed URL builders
│   │   └── omdb.ts            # Proxy-first OMDb client with localStorage cache
│   ├── types/omdb.ts          # Shared TypeScript interfaces
│   ├── App.tsx                # Hash routing & top-level state orchestration
│   ├── index.css              # Tailwind v4 theme tokens & utilities
│   └── main.tsx               # App entry point
├── index.html                 # Fonts & Open Graph / Twitter Card meta tags
├── server.ts                  # Express server, cached /api/omdb proxy & key rotation
└── vite.config.ts             # Vite build config & static asset copy hook
```

---

## 📄 License

📚 This project is open source and available for personal and educational use. Movie and TV metadata is provided by the [OMDb API](https://www.omdbapi.com/).
