<div align="center">

# 3DECK

### Your music. Your momentum.

A Spotify-connected music player with secure PKCE sign-in, reorderable playlists and personal listening insights.

[![CI](https://github.com/YOUR_USERNAME/3deck/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/3deck/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-green.svg)

</div>

> **Portfolio project:** 3DECK is an independent client for Spotify. It is not affiliated with, endorsed by, or sponsored by Spotify.

## Overview

3DECK is a full-stack music-player starter built around the Spotify Web API. It demonstrates OAuth 2.0 Authorization Code with PKCE, a React/TypeScript interface, a Node/Express API, PostgreSQL persistence, playlist ordering and a foundation for listening analytics.

## Features

- Spotify sign-in using Authorization Code with PKCE.
- Responsive dark music-player interface.
- Spotify profile and recently played track integration.
- Playlist listing and drag-to-reorder interaction (local ordering scaffold).
- Listening activity endpoint and stats dashboard foundation.
- Server-side session cookie; Spotify access tokens are not written to local storage.
- Typed API, request validation, security headers and rate limiting.
- Docker-based local PostgreSQL and production container.
- GitHub Actions checks, linting and tests.

### Screenshots

Add real screenshots after running the app:

| Dashboard | Playlist |
|---|---|
| `docs/screenshots/dashboard.png` | `docs/screenshots/playlist.png` |

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, React Router |
| Styling | CSS variables and responsive CSS |
| API | Node.js, Express, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| Authentication | Spotify OAuth 2.0 Authorization Code with PKCE; signed HTTP-only app session |
| Validation/security | Zod, Helmet, express-rate-limit, cookie-parser |
| Quality | ESLint, Prettier, Vitest, Supertest |
| Delivery | Docker, Docker Compose, GitHub Actions |

## Prerequisites

- Node.js 20.19+ or 22.12+
- npm 10+
- Docker Desktop (recommended) or PostgreSQL 16+
- A Spotify account and an app created in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)

Spotify API access, scopes, playback capabilities and development-mode user limits are controlled by Spotify and can change. Review its current developer documentation before deployment. Playback control may require Spotify Premium and a compatible active device.

## Installation

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/YOUR_USERNAME/3deck.git
   cd 3deck
   npm install
   ```

2. Configure Spotify. Create an app in the Spotify Developer Dashboard and add this exact Redirect URI:

   `http://localhost:5173/auth/callback`

3. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

   Set `SPOTIFY_CLIENT_ID`, `SESSION_SECRET` (use a long random value), and `DATABASE_URL`. Never put a Spotify client secret in this PKCE application.

4. Start PostgreSQL:

   ```bash
   docker compose up -d db
   ```

5. Generate Prisma Client and apply migrations:

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

6. Start both apps:

   ```bash
   npm run dev
   ```

   Frontend: `http://localhost:5173`  
   API health: `http://localhost:4000/api/health`

## Environment variables

| Variable | Required | Description |
|---|---:|---|
| `NODE_ENV` | No | `development` or `production` |
| `PORT` | No | API port; defaults to `4000` |
| `CLIENT_ORIGIN` | Yes | Exact frontend origin allowed by CORS |
| `APP_ORIGIN` | Yes | Public origin used for OAuth/session configuration |
| `SESSION_SECRET` | Yes | Random secret, at least 32 characters |
| `COOKIE_SECURE` | Production | Set `true` behind HTTPS |
| `SPOTIFY_CLIENT_ID` | Yes | Spotify application client ID |
| `SPOTIFY_REDIRECT_URI` | Yes | Must exactly match the Spotify dashboard URI |
| `DATABASE_URL` | Yes | PostgreSQL connection string |

Only `VITE_` variables are exposed to browser code. Do not put secrets in them.

## Usage

1. Open the frontend and choose **Connect Spotify**.
2. Approve the requested Spotify permissions.
3. Browse your profile, playlists and recently played tracks.
4. Use the playlist screen to change the displayed order. The current scaffold keeps this ordering in client state; connect it to a persisted playlist-order model before claiming cross-device sync.
5. The listening insights page is a foundation for events recorded by the app. Spotify does not expose unrestricted historical listening data; explain the source and limits of any analytics you add.

## API endpoints

All application endpoints are prefixed with `/api`. Authenticated routes use the signed HTTP-only session cookie.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Liveness check |
| POST | `/api/auth/session` | Exchange a Spotify access token for an app session after Spotify profile verification |
| GET | `/api/auth/me` | Current app session |
| POST | `/api/auth/logout` | Clear app session |
| GET | `/api/spotify/me` | Current Spotify profile |
| GET | `/api/spotify/playlists` | Current user's playlists |
| GET | `/api/spotify/recently-played` | Recently played tracks |
| GET | `/api/stats` | App-recorded listening stats scaffold |

Spotify endpoints require a valid Spotify session. The API validates request bodies with Zod and applies rate limits. See `server/src/routes` for implementation details.

## Project structure

```text
3deck/
├── .github/                 # CI, issue and PR templates, Dependabot
├── client/                  # React + Vite frontend
│   └── src/
│       ├── components/
│       ├── features/
│       ├── pages/
│       ├── services/
│       └── styles/
├── server/                  # Express API
│   ├── prisma/              # Database schema and migrations
│   └── src/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       └── app.ts
├── docs/                    # Screenshots and architecture notes
├── Dockerfile
└── docker-compose.yml
```

## Development and testing

```bash
npm run lint
npm run format:check
npm test
npm run build
```

Add tests for every new authorization path, API route, validation rule and playlist operation. Use a dedicated test database; never run destructive tests against production data.

## Deployment

1. Provision PostgreSQL and a Node.js 20+ hosting environment.
2. Set all required environment variables in the hosting provider's secret manager.
3. Set `CLIENT_ORIGIN` and `APP_ORIGIN` to the deployed HTTPS origin.
4. Set `COOKIE_SECURE=true` and configure TLS.
5. Register the production callback URL in the Spotify Developer Dashboard.
6. Run Prisma migrations as a release step: `npx prisma migrate deploy`.
7. Build and deploy the frontend and API. Configure the frontend API base URL if hosting them on separate origins.
8. Verify health checks, cookie behavior, Spotify redirect URI and allowed origins.

The included Docker Compose file is intended for local development, not as a complete production orchestration platform.

## Roadmap

- [ ] Persist custom playlist ordering per user.
- [ ] Add comprehensive API and component tests.
- [ ] Add Spotify Web Playback SDK integration with device/plan checks.
- [ ] Build listening trends from explicitly recorded app events.
- [ ] Add keyboard-accessible drag-and-drop and reduced-motion support.
- [ ] Add end-to-end tests and deployment workflow.
- [ ] Add observability, structured logs and operational dashboards.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md), open an issue before large changes, and use the pull request template. By contributing, you agree that your contributions are provided under the repository's MIT license.

## Security

Please do not report vulnerabilities in public issues. Read [SECURITY.md](SECURITY.md) for the responsible disclosure process.

## License

Distributed under the MIT License. See [LICENSE](LICENSE).

## Contact

Maintainer: **YOUR NAME**  
GitHub: `https://github.com/YOUR_USERNAME`  
Replace these placeholders before publishing.
