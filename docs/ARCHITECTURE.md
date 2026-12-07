# Architecture notes

- `client/` performs Spotify Authorization Code with PKCE and renders the music workspace.
- `server/` verifies the Spotify access token against `/v1/me`, then issues a signed HTTP-only app cookie.
- The API proxies selected Spotify read endpoints so the Spotify access token is not exposed to application components after session creation.
- `server/prisma/schema.prisma` defines future persistence for users, custom playlist ordering and app-recorded listening events.

## Important production limitations

The initial session JWT contains the Spotify access token and is signed, not encrypted. Because it is stored in an HTTP-only cookie, it is not directly readable by browser JavaScript, but it is still a bearer credential in the browser cookie jar. For production, move Spotify tokens to a server-side Redis/session store and put only an opaque session ID in the cookie. Add refresh-token rotation, CSRF protection and session revocation. The current app's playlist reorder is UI-local and stats are a scaffold, not persisted features.
