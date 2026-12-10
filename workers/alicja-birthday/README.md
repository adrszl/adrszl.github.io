# Alicja — birthday passkey gate

The static birthday page is at `/alicja-20/`; the Cloudflare Worker protects the birthday message. The separate emergency administrator page is at `/alicja-20/admin.html`.

## Cloudflare Git build

The Cloudflare Worker is connected to this repository. Its build configuration should be:

- Production branch: `master`
- Root directory: `workers/alicja-birthday`
- Build command: `npm install` (the Builds variable `SKIP_DEPENDENCY_INSTALL=1` disables Cloudflare's automatic dependency installation)
- Deploy command: `npx wrangler deploy`
- Preview command: `npx wrangler preview`

Do not set the root directory to `/` while using these commands, and do not add a second `cd workers/alicja-birthday`. Pull requests use the Preview command and Preview settings; production deploys use the Deploy command and Production settings.

Worker Previews require Wrangler `4.135.0` or later. This package pins that minimum version in `devDependencies`. `preview_urls = true` is set in `wrangler.toml`; keep it enabled. Preview URLs must also be enabled in the Cloudflare dashboard.

## Isolate Preview data before testing API routes

Production KV namespace is intentionally bound only to the production Worker. Do not copy its ID into the `[previews]` section.

Create a separate Preview KV namespace:

```sh
npx wrangler kv namespace create ALICJA_KV_PREVIEW
```

Copy the returned ID into `workers/alicja-birthday/wrangler.toml`:

```toml
[previews]
[[previews.kv_namespaces]]
binding = "ALICJA_KV"
id = "PASTE_THE_NEW_PREVIEW_NAMESPACE_ID_HERE"
```

Commit the real namespace ID (it is an identifier, not a secret). Do not use the production KV ID for Preview. Until this separate namespace is configured, Preview deployments may build, but API routes requiring `ALICJA_KV` are not ready for functional testing.

## Manual deploy (alternative)

If Git integration is unavailable, run these commands from this directory:

1. `npm install`
2. `npx wrangler deploy`

Do not use a manual Dashboard Hello World deployment as a substitute for deploying this Worker source.

## Production runtime configuration

1. Create production KV: `npx wrangler kv namespace create ALICJA_KV`.
2. Put the returned production namespace ID in the top-level `[[kv_namespaces]]` block in `wrangler.toml`.
3. Set the recipient invitation secret: `npx wrangler secret put INVITE_TOKEN`.
4. Set an independent administrator password: `npx wrangler secret put ADMIN_PASSWORD`.
5. Generate a unique Base32 TOTP secret (at least 160 random bits) offline, then set it with `npx wrangler secret put ADMIN_TOTP_SECRET`. Do not commit any secret to Git.
6. Add the TOTP secret to an authenticator app on your own phone (e.g. Aegis, 2FAS or Google Authenticator), account label `Alicja Birthday Admin`. Store recovery material securely.
7. Copy the deployed `workers.dev` URL into the `API` constant in both `../../alicja-20/app.js` and `../../alicja-20/admin.js`, then publish the static site.
8. Make the QR point to `https://adrszl.github.io/alicja-20/#invite=YOUR_INVITE_TOKEN`. Give it directly to Alicja. On her iPhone, open in Safari and activate passkey. Rotate/remove `INVITE_TOKEN` immediately after activation.

## Admin 2FA

- Open `https://adrszl.github.io/alicja-20/admin.html`.
- Login requires the server-side `ADMIN_PASSWORD` and a current six-digit TOTP code from the authenticator app provisioned with `ADMIN_TOTP_SECRET`.
- Admin session lasts 60 minutes and is stored in sessionStorage; it is separate from Alicja's passkey session.
- After successful 2FA, the admin panel embeds the same `/alicja-20/` page in a dedicated preview mode, including its gallery, animations and birthday wishes. The embedded page retrieves its message through the existing protected `/api/admin/content` endpoint using the admin session.
- The preview does not create, reuse or modify Alicja's passkey session. Opening the preview URL directly without a valid admin session displays an access-denied state.
- Five failed attempts per IP are rate-limited for 15 minutes. A TOTP time step cannot be reused.
- The admin panel is an emergency way to view the protected birthday message if the recipient passkey flow is unavailable. It does not expose admin secrets or change Alicja's registered passkey.
- TOTP is tied to possession of the authenticator secret, not cryptographically to one physical phone. Keep the authenticator account/device secured and do not export/share the secret.

## Security notes

- Worker verifies WebAuthn challenge, origin, RP ID and user verification for Alicja.
- Admin requires two independent factors: a password and TOTP. All secrets are Cloudflare Worker secrets, never frontend values.
- Static files and page source are public. Only the birthday message API response is gated. Do not put private photos or secrets in the static directory.
- Test both iPhone passkey and admin TOTP flows after deployment.
