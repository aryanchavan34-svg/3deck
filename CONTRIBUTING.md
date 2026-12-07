# Contributing to 3DECK

Thanks for considering a contribution!

## Before you start

- Search existing issues and pull requests.
- Open an issue to discuss substantial changes.
- Never include Spotify tokens, credentials, personal data or `.env` files.

## Development setup

```bash
npm install
cp .env.example .env
docker compose up -d db
npm run db:generate
npm run db:migrate
npm run dev
```

## Workflow

1. Create a focused branch from `main`.
2. Keep changes small and add tests for behavior changes.
3. Run `npm run lint`, `npm run format:check`, `npm test` and `npm run build`.
4. Update documentation and `.env.example` when configuration changes.
5. Open a pull request using the template.

## Commit messages

Use concise imperative messages, for example:

- `feat: add playlist sorting`
- `fix: validate OAuth state`
- `docs: clarify local setup`

## Code standards

- TypeScript strict mode; avoid `any`.
- Validate all untrusted input at API boundaries.
- Keep secrets and tokens out of logs and browser persistence.
- Prefer accessible controls, semantic HTML and responsive layouts.
- Do not add dependencies without explaining why.

By submitting a contribution, you agree it may be distributed under the project's MIT license.
