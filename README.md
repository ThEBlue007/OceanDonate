# OceanDonate

**Real-time streamer donation platform with OBS overlays, durable alert queuing, slip verification, and an interactive Live Demo Sandbox.**

Built as a Computer Engineering university admission portfolio project by **Sontod Phapasert (นายสันต์ทศน์ พาประเสริฐ)**.

> **Try it in 10 seconds (no OBS required):** Open `/demo.html` on the running app (or click **“ทดลอง Live Demo Sandbox”** on the homepage) to test simulated donations, fixed-price gifts, particle effects, live Goal progress, stream Timer adjustments, Leaderboard ranking, and Alert Queue controls (`Pause` / `Resume` / `Skip`).

---

## Features

- **Real-time OBS Overlays** (`widget.html`, `goal.html`, `timer.html`, `top-donator.html`) synchronized over Socket.IO with per-channel token authentication.
- **Durable `AlertQueue`**: MongoDB-backed queue with `queued → playing → played / skipped` states, playback leases, and a partial unique index ensuring only one active alert plays per streamer at a time.
- **Portfolio Demo Mode** (`PORTFOLIO_DEMO_MODE`, enabled by default): Simulates PromptPay and Bank Transfer flows cleanly with isolated `demoStats` and `demoTimerState`, never mixing demo activity with real-money data.
- **Real Slip Verification Flow** (when Demo Mode is disabled): Generates PromptPay QR orders (`pending`, 30-min TTL) and verifies uploaded slips against **EasySlip API v2** (`matchAccount`, `matchAmount`, `checkDuplicate`) inside a **MongoDB transaction** with a unique `providerRef` index to prevent double-spending / replay attacks.
- **Server-Authoritative Stream Timer**: Computes remaining time from server-side `endsAt` timestamps (preventing client clock drift) and carries stopped-time donations as banked bonus seconds for the next stream.
- **Fixed-Price Gift Catalog & Page Customization**: Server-enforced pricing with snapshot preservation on each donation order, plus 3 Donate layouts/themes and live desktop/mobile preview in the Dashboard.
- **Authentication & Recovery**: bcrypt password hashing, JWT with `authVersion` session revocation, Google & Discord OAuth2 (state/CSRF-protected, one-use handoff tokens, no blind email auto-linking), and one-use password reset tokens via SMTP.

---

## System Architecture

```mermaid
flowchart LR
    Donor["Donor Browser\n(donate.html)"] -->|REST POST| API["Express 5 API\n(Backend/server.js)"]
    Streamer["Streamer Dashboard\n(dashboard.html)"] <-->|Socket.IO owner room| API
    OBS["OBS Overlays\n(widget / goal / timer / top-donator)"] <-->|Socket.IO widget & alert rooms| API

    API -->|Verify Slip v2| EasySlip["EasySlip API\n(optional, real mode)"]
    API -->|OAuth2 / SMTP| AuthExt["Google / Discord / SMTP"]
    API <-->|Transactions + Indexes| DB[("MongoDB\nUser, Donation, AlertQueue,\nGiftCatalogItem, Auth*")]
```

### Socket.IO Room Isolation (Least Privilege)
| Room | Auth Requirement | Events Delivered |
|---|---|---|
| `owner:<username>` | Valid JWT matching `username` & `authVersion` | Stats, full history, private settings, alert control acks |
| `widget:<username>` | Random `widgetToken` | Goal, timer, top donor, leaderboard |
| `alert-widget:<username>` | Random `widgetToken` (`kind: 'alert'`) | `show_alert`, `stop_alert` |
| `public:<username>` | Public | Public profile, active gifts, leaderboard only |

---

## Security Highlights

- **Fail-fast secrets**: Server refuses to start if `JWT_SECRET` is missing; MongoDB connection strings are never logged to stdout.
- **No client JWT leakage**: All saved widget settings pass through explicit field/value allowlists before persistence and broadcast.
- **XSS prevention**: Donor names, messages, and leaderboard entries are rendered with DOM APIs (`textContent`); external URLs are restricted to `https:`; `target="_blank"` links include `rel="noopener noreferrer"`.
- **Rate limiting & payload scoping**: Dedicated rate limiters on auth (`/api/register`, `/api/login`) and donation endpoints; 6 MB JSON body limit applies only to `/api/donations/:id/slip` (100 KB everywhere else).
- **Security headers & CORS allowlist**: Sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, and restricts CORS origins via `APP_BASE_URL`.
- **Graceful shutdown & health check**: Exposes `GET /api/health` and drains HTTP/Socket.IO/MongoDB connections on `SIGTERM` / `SIGINT`.

---

## Tech Stack

- **Backend:** Node.js, Express 5, Socket.IO 4, Mongoose 9 / MongoDB, bcryptjs, jsonwebtoken, Nodemailer
- **Frontend:** Vanilla HTML5, CSS3, JavaScript (ES6+), Web Audio API, Web Speech API (Thai TTS)
- **Testing:** Node.js built-in test runner (`node --test`), `mongodb-memory-server` (replica set), `socket.io-client`, `supertest`, `jsdom`

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas URI)

### Run Locally
```bash
git clone https://github.com/ThEBlue007/OceanDonate.git
cd OceanDonate
npm install --prefix Backend

# Required environment variables (PowerShell example)
$env:JWT_SECRET="replace-with-a-long-random-secret"
$env:MONGODB_URI="mongodb://127.0.0.1:27017/ocean_donate"
$env:PORTFOLIO_DEMO_MODE="true"

npm start
```

Open:
- Homepage: `http://localhost:3000/`
- Live Demo Sandbox: `http://localhost:3000/demo.html`
- Login / Register: `http://localhost:3000/auth.html`
- Health Check: `http://localhost:3000/api/health`

### Run Automated Tests
```bash
npm test
```
Runs both:
- `Backend/test/security.test.js` — 31 integration, concurrency, OAuth, transaction, and security tests
- `Backend/test/ui.test.js` — 13 DOM/UI regression tests

---

## Key Design Decisions & Known Limitations

- **Why `localStorage` for JWT?** Kept simple for the initial single-origin SPA prototype; paired with `authVersion` server-side revocation and short-lived OAuth handoff cookies. Moving to `HttpOnly; SameSite=Lax` cookies is planned for production hardening.
- **Why EasySlip instead of bank webhooks?** Individual creators in Thailand generally do not have access to direct bank webhook APIs. PromptPay QR + slip verification is the practical trade-off, acknowledging slightly higher verification latency.
- **Known Limitations (Planned Refactor):**
  1. `User.history` still mirrors confirmed donations as an embedded array alongside the `Donation` collection; a pagination migration is tracked in `Issue.md`.
  2. `stats.today` does not yet reset automatically across day boundaries in `Asia/Bangkok` (unlike `demoStats`, which already tracks `todayDate`).
  3. `Backend/server.js` and `Frontendd/dashboard.html` are currently monolithic files planned to be split into modular components.

---

## Project Structure

```text
OceanDonate/
├── Backend/
│   ├── server.js                    # Express API, Mongoose schemas, Socket.IO handlers
│   ├── alert-resume-scheduler.js    # Auto-resume scheduler for paused alert queues
│   └── test/
│       ├── security.test.js         # Integration & security test suite (31 tests)
│       └── ui.test.js               # Dashboard & overlay UI regression tests (13 tests)
├── Frontendd/
│   ├── index.html                   # Landing page + live Discovery loader
│   ├── demo.html                    # Interactive Live Demo Sandbox (no OBS needed)
│   ├── auth.html                    # Email/password, OAuth2, password reset
│   ├── dashboard.html               # Streamer analytics, controls, widgets, settings
│   ├── donate.html                  # Public donation page + gift picker + preview mode
│   ├── widget.html                  # OBS Alert overlay with gift particle effects
│   ├── goal.html                    # OBS Goal progress bar overlay
│   ├── timer.html                   # OBS Live timer overlay
│   ├── top-donator.html             # OBS Leaderboard overlay
│   └── mainstyle.css                # Shared landing page styles
├── scripts/
│   └── scrub-legacy-setting-tokens.js
└── package.json
```

---

## Contact

- **Author:** Sontod Phapasert (นายสันต์ทศน์ พาประเสริฐ)
- **GitHub:** [github.com/ThEBlue007](https://github.com/ThEBlue007)
