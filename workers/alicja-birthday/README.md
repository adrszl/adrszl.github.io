# Alicja — birthday passkey gate

The static birthday page is at `/alicja-20/`; the Cloudflare Worker protects the birthday message. The separate emergency administrator page is at `/alicja-20/admin.html`.

## Cloudflare Git build

The Cloudflare Worker is connected to this repository. Its build configuration should be:

- Production branch: `master`
- Root directory: `workers/alicja-birthday`
- Build command: leave empty (this Worker has no separate framework build step)
- Deploy command: `npx wrangler deploy`
- Preview command: `npx wrangler preview`

Do not set the root directory to `/` while using these commands, and do not add a second `cd workers/alicja-birthday`. Workers Builds runs the optional build command, then the deploy command; pull requests to non-production branches use the Preview command and Preview settings.

Worker Previews require Wrangler `4.135.0` or later. This package pins that minimum version in `devDependencies`; the build uses the version installed from this package. Keep it at or above that version. A successful GitHub Actions run does not prove that the Cloudflare Worker deployed: verify the Cloudflare build and deployment status separately.

After changing Cloudflare build settings, save them and trigger a new build. Cloudflare applies updated settings to the next build; retrying a build also uses the settings that exist when the retry starts. Confirm the root directory, deploy/preview commands, build API token and final deployment status in Cloudflare before merging.

## Manual deploy (alternative)

If Git integration is unavailable, run these commands from this directory:

1. `npm install`
2. `npx wrangler deploy`

Do not use a manual Dashboard Hello World deployment as a substitute for deploying this Worker source.

## Runtime configuration

1. Create KV: `npx wrangler kv namespace create ALICJA_KV`.
2. Put the returned namespace ID in `wrangler.toml`.
3. Configure the `ALICJA_KV` binding in the Worker environment.
4. Set the recipient invitation secret: `npx wrangler secret put INVITE_TOKEN`.
5. Set an independent administrator password: `npx wrangler secret put ADMIN_PASSWORD`.
6. Generate a unique Base32 TOTP secret (at least 160 random bits) offline, then set it with `npx wrangler secret put ADMIN_TOTP_SECRET`. Do not commit any secret to Git.
7. Add the TOTP secret to an authenticator app on your own phone (e.g. Aegis, 2FAS or Google Authenticator), account label `Alicja Birthday Admin`. Store recovery material securely.
8. Copy the deployed `workers.dev` URL into the `API` constant in both `../../alicja-20/app.js` and `../../alicja-20/admin.js`, then publish the static site.
9. Make the QR point to `https://adrszl.github.io/alicja-20/#invite=YOUR_INVITE_TOKEN`. Give it directly to Alicja. On her iPhone, open in Safari and activate passkey. Rotate/remove `INVITE_TOKEN` immediately after activation.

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
