# Alicja — birthday passkey gate

The static birthday page is at `/alicja-20/`; the Cloudflare Worker protects the birthday message. The separate emergency administrator page is at `/alicja-20/admin.html`.

## Cloudflare Git build

The Cloudflare Worker is connected to this repository. Its production build configuration must be:

- Production branch: `master`
- Root directory: `workers/alicja-birthday`
- Install command: `npm install`
- Deploy command: `npx wrangler deploy`
- Build variable: `SKIP_DEPENDENCY_INSTALL=1` (set for both Preview and Production builds)

**Important for this monorepo:** Workers Builds automatically runs `npm clean-install` before the configured build command. The latest Preview log shows that automatic install running against the repository-root lockfile, which is out of sync with the root `package.json`; the build therefore fails before the Worker commands run. Set the build variable `SKIP_DEPENDENCY_INSTALL=1` in Cloudflare under Settings → Builds → Variables and secrets, separately for **Previews Base** and **Production**. This disables only Cloudflare's automatic dependency installation. The configured Build command `npm install` must remain in place; it will then run from the Worker root directory and install this Worker's dependencies. Do not add this variable as a Worker runtime variable or secret.

The Worker package is self-contained in this directory. Do not set the root directory to `/` while using the commands above, and do not add a second `cd workers/alicja-birthday` to either command. A commit to the configured production branch triggers a production build; a pull request triggers a preview build. A successful GitHub Actions run does not prove that the Cloudflare Worker deployed: verify the Cloudflare build and deployment status separately.

After changing Cloudflare Preview build settings, push a new commit to this pull request branch to request a fresh Preview build. The previous build result is not retroactively rerun with the updated settings. Confirm the new build's root directory, install/deploy commands and final deployment status in Cloudflare before merging.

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
- Five failed attempts per IP are rate-limited for 15 minutes. A TOTP time step cannot be reused.
- The admin panel is an emergency way to view the protected birthday message if the recipient passkey flow is unavailable. It does not expose admin secrets or change Alicja's registered passkey.
- TOTP is tied to possession of the authenticator secret, not cryptographically to one physical phone. Keep the authenticator account/device secured and do not export/share the secret.

## Security notes

- Worker verifies WebAuthn challenge, origin, RP ID and user verification for Alicja.
- Admin requires two independent factors: a password and TOTP. All secrets are Cloudflare Worker secrets, never frontend values.
- Static files and page source are public. Only the birthday message API response is gated. Do not put private photos or secrets in the static directory.
- Test both iPhone passkey and admin TOTP flows after deployment.
