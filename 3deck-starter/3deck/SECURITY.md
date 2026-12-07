# Security Policy

## Supported versions

Security fixes are currently provided for the latest version on the default branch. Before a stable release, no formal support window is promised.

## Reporting a vulnerability

Do not open a public GitHub issue for a suspected vulnerability. Use GitHub's **Report a vulnerability** feature under the repository's Security tab, if enabled, or contact the maintainer privately at `SECURITY_CONTACT_EMAIL` (replace this placeholder before publishing).

Include:
- A concise description and potential impact.
- Affected version, component and configuration.
- Reproduction steps or a proof of concept that does not access other people's data.
- Any suggested mitigation.

Please allow the maintainer a reasonable period (target: 90 days) to investigate and coordinate a fix before public disclosure. We will acknowledge reports as soon as practical, keep the reporter informed, and credit the reporter if desired. Do not perform destructive testing, access data that is not yours, or disrupt Spotify or other services.

## Security controls

- OAuth Authorization Code with PKCE; validate `state` and use a one-time verifier.
- Do not ship a Spotify client secret to the browser.
- Exchange the verified Spotify identity for a short-lived, signed app session in an HTTP-only, SameSite cookie.
- Keep Spotify access tokens in server-side session state; this starter uses an in-memory session store and therefore requires a persistent session store before horizontal scaling.
- Use Helmet, exact-origin CORS, Zod validation and API rate limits.
- Use HTTPS and secure cookies in production.
- Keep dependencies updated and never commit `.env`, credentials, tokens, database dumps or private keys.

## Deployment hardening checklist

- Replace the in-memory session store with Redis or another shared, expiring store.
- Add CSRF protection for state-changing cookie-authenticated endpoints (SameSite is defense-in-depth, not a complete substitute).
- Restrict Content Security Policy to the exact origins required by the app and Spotify SDK.
- Set HSTS only after HTTPS is correctly deployed.
- Validate IDs, pagination, sort keys and payload sizes at every route boundary.
- Apply per-user and per-IP limits to OAuth/session creation and Spotify proxy endpoints.
- Redact authorization headers, cookies and tokens from logs.
- Rotate secrets and provide a documented incident-response procedure.
