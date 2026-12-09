# Alicja — birthday passkey gate

The static birthday page is at `/alicja-20/`; the Cloudflare Worker protects the birthday message. The separate emergency administrator page is at `/alicja-20/admin.html`.

## Deploy
1. From this directory run `npm install`.
2. Create KV: `npx wrangler kv namespace create ALICJA_KV`.
3. Put the returned namespace ID in `wrangler.toml`.
4. Deploy: `npx wrangler deploy`.
5. Set the recipient invitation secret: `npx wrangler secret put INVITE_TOKEN`.
6. Set an independent administrator password: `npx wrangler secret put ADMIN_PASSWORD`.
7. Generate a unique Base32 TOTP secret (at least 160 random bits) offline, then set it with `npx wrangler secret put ADMIN_TOTP_SECRET`. Do not commit either admin secret to Git.
8. Add the TOTP secret to an authenticator app on your own phone (e.g. Aegis, 2FAS or Google Authenticator), account label `Alicja Birthday Admin`. Store recovery material securely.
9. Copy the deployed `workers.dev` URL into the `API` constant in both `../../alicja-20/app.js` and `../../alicja-20/admin.js`, then publish the site.
10. Make the QR point to `https://adrszl.github.io/alicja-20/#invite=YOUR_INVITE_TOKEN`. Give it directly to Alicja. On her iPhone, open in Safari and activate passkey. Rotate/remove `INVITE_TOKEN` immediately after activation.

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
- The Worker is not deployed by a GitHub change. Configure KV, secrets and deploy separately. Test both iPhone passkey and admin TOTP flows after deployment.

## Cloudflare Git integration
The Worker source lives in this directory. For a Cloudflare Workers Git build from the repository root, use:
- Root directory: `/`
- Build command: `cd workers/alicja-birthday && npm install`
- Deploy command: `cd workers/alicja-birthday && npx wrangler deploy`

A new commit on the configured production branch is required to trigger the first Git-connected build after connecting the repository. Runtime KV bindings and secrets must already exist in the Worker environment.
