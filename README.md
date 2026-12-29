# Project GTA-6 — Vice City Interactive Web Experience

An interactive Vice City–themed web experience built with vanilla HTML, CSS, JavaScript, Web Audio API procedural synthesis, and a zero-dependency Node.js HTTP server.

## Features

- **Procedural Web Audio Engine** (`js/audio.js`) — Synthesized retro radio stations (Flash FM, Fever 105, Nightride Wave, V-Rock) and UI sound effects with zero external audio assets.
- **Interactive Cheat Terminal** (`js/cheats.js`) — Press `` ` `` / `~` (or click the HUD button) to activate classic codes (`BIGBANG`, `ASPIRINE`, `MONEYRAIN`, `PANZER`, `TURNINGUPTHEHEAT`, `LEAVEMEALONE`, `VICEVIBES`).
- **5-Star Wanted System** (`js/wanted.js`) — Interactive wanted stars with sirens, helicopter searchlight, and SWAT strobe at 5 stars.
- **Vehicle Showroom & Character Dossier** (`js/app.js`) — Animated stat bars, 3D card tilt, SVG offline fallbacks, and atmosphere theme switcher.
- **Trailer & Pre-Order Portal** — Keyboard-accessible modals (`Escape` to close) with HTML-escaped receipt generation.
- **Hardened Static Server** (`server.js`) — Path traversal protection, malformed URI handling, security headers, `/health` endpoint, `HEAD` support, and automatic port fallback.

## Getting Started

Requires **Node.js 18+**.

```bash
npm start
```

Open `http://localhost:3000` in your browser.

## Running Tests

```bash
npm test
```

## Project Structure

```text
├── index.html          # Main Vice City UI markup
├── server.js           # Zero-dependency hardened HTTP static server
├── css/                # Theme, component, and animation stylesheets
├── js/                 # App coordinator, audio, cheats, map, social, wanted modules
└── tests/server.test.js # Automated HTTP server & security tests
```
