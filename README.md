# Weather App

A weather application with dynamic canvas-rendered weather scenes, smooth cinematic transitions, and a glassmorphism UI. Zero dependencies, no API keys required.

![Tech](https://img.shields.io/badge/tech-vanilla_JS_·_ES_Modules_·_Canvas_2D-blue)
![API](https://img.shields.io/badge/data-Open--Meteo_free_API-green)

## Features

### Weather Query
- Search by city name with **autocomplete suggestions** (debounced, keyboard-navigable)
- Supports both **English and Chinese** city names with a built-in translation fallback
- Displays temperature, feels-like, condition, category, wind speed, and day/night status
- **°C / °F toggle** with localStorage persistence

### Dynamic Weather Scenes
- **Canvas-rendered sky** with smooth color transitions between weather states
- **Sun** with glow and rotating rays, **moon** with craters and soft halo
- **Clouds** that drift in and out from screen edges when weather changes
- **Particle effects**: rain drops, snowflakes, twinkling stars, fog banks, sun sparkles
- **Thunderstorm**: dark cloud buildup with lightning flicker and sky pulse
- **Day / night cycle**: sun sets below the horizon, moon rises — ~3 second cinematic animation
- All transitions use **continuous lerp interpolation** at different speeds for natural layering

### User Experience
- **Search suggestions** via geocoding API (↑↓ navigation, Tab autocomplete, Enter search)
- **Recent searches** (last 5, stored in localStorage)
- **Favorite cities** (persisted across sessions, one-click re-query)
- **Readable weather summary** in natural language
- **Glassmorphism UI** with frosted glass cards and responsive layout
- Full **Chinese / English** internationalization (i18n)

### Stability & Performance
- All `fetch` requests check `response.ok` with **8-second timeout**
- **AbortController** cancels stale requests on rapid re-search
- Button disabled during queries, **in-page error messages** instead of `alert()`
- **Particle count scales down** on mobile devices
- **`prefers-reduced-motion`** support: instant transitions, minimal particles
- Animation **pauses when tab is hidden**, resumes on return
- Resize events **throttled to 200ms**

### Security
- All API data rendered via `textContent` / `createTextNode` — no user data in `innerHTML`
- Suggestion dropdown built with `createElement` + `textContent` — no HTML parsing of external data

## Quick Start

The project uses ES Modules, which require a local HTTP server (not `file://`). Choose one:

**Python (built-in)**
```bash
python -m http.server 5500
# Open http://localhost:5500
```

**VS Code Live Server**
Install the Live Server extension, right-click `index.html` → "Open with Live Server".

No build step, no dependencies, no API keys.

## Project Structure

```
weather-app/
  index.html              — Page structure (glassmorphism cards, search, results)
  style.css               — All styling (themes, glass effects, responsive)
  README.md
  js/
    main.js               — Entry point, DOMContentLoaded → initApp()
    dom.js                — Search orchestration, DOM updates, event binding,
                            °C/°F toggle, recent/favorites, weather summary
    i18n.js               — English/Chinese translations, t() helper,
                            city name mapping (zh → en fallback)
    weatherCodes.js       — WMO weather code → human-readable description + emoji
    api.js                — Geocoding API + forecast API with timeout and abort
    suggestions.js        — Autocomplete dropdown with keyboard navigation
    effects.js            — Canvas weather scene engine:
                            sky gradient, sun, moon, clouds, particles (rain/snow/
                            stars/fog/mist), lightning, lerp-based scene transitions
    storage.js            — localStorage helpers for recent searches, favorites, temp unit
```

### Module Dependency Graph

```
main.js → dom.js → i18n.js, weatherCodes.js, api.js, suggestions.js, effects.js, storage.js
weatherCodes.js → i18n.js
api.js → i18n.js
suggestions.js → i18n.js
effects.js → (self-contained)
storage.js → (self-contained)
```

No circular dependencies. All event handlers use `addEventListener` (no inline `onclick`/`onchange`).

## Git Exclusions

When committing this project to version control, exclude these directories:

```gitignore
.git/
.claude/
legacy/
```

- `.git/` — repository metadata, not part of the deliverable
- `.claude/` — Claude Code workspace settings, not part of the deliverable
- `legacy/` — old monolithic `script.js` kept for reference during development; exclude when zipping or deploying

The live application entry point is `index.html` → `js/main.js`. The `legacy/` directory is not loaded by the browser.

## APIs Used

Both provided by [Open-Meteo](https://open-meteo.com/), free and open, no API key required.

| API | Endpoint | Parameters |
|-----|----------|------------|
| Geocoding | `geocoding-api.open-meteo.com/v1/search` | `name`, `count`, `language` |
| Forecast | `api.open-meteo.com/v1/forecast` | `latitude`, `longitude`, `current`, `timezone` |

## Keyboard Shortcuts

| Key | Context | Action |
|-----|---------|--------|
| `Enter` | Search input | Trigger search (with selection if dropdown open) |
| `↑` `↓` | Dropdown open | Navigate suggestions |
| `Tab` | Dropdown open | Autocomplete with selected suggestion |
| `Escape` | Dropdown open | Close suggestions |

## Browser Support

All modern browsers that support ES Modules and Canvas 2D. Requires:
- `backdrop-filter` (CSS) for glassmorphism effect — degrades gracefully
- `AbortController` for request cancellation
- `prefers-reduced-motion` media query for accessibility

## Future Improvements

- **Multi-day forecast**: The Open-Meteo API supports daily and hourly forecasts — extend to show 7-day weather cards
- **Geolocation auto-detect**: Use the browser Geolocation API to find the user's city automatically on first load
- **Offline support**: Cache the last successful query and display it when offline using a Service Worker
- **PWA**: Add a web manifest and service worker for installable app experience
- **Custom themes**: Let users choose between glassmorphism, dark mode, or light mode
- **Weather radar / map**: Integrate a map view with weather overlay tiles (requires a different API provider)
- **Push notifications**: Alert users of severe weather changes via the Notifications API
- **Unit preferences**: Extend the °C/°F toggle to include wind speed units (km/h, mph, m/s)
- **Accessibility audit**: Full keyboard navigation, screen reader labels, ARIA attributes

## License

MIT
