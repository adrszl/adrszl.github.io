# Alicja — birthday passkey gate

This Worker is the authentication/API layer for the static page at /alicja-20/. The birthday message is returned only after a WebAuthn assertion has been verified. GitHub Pages is static; a client-side-only lock would not protect content.

## Deploy
1. From this directory run npm install.
2. Create KV: npx wrangler kv namespace create ALICJA_KV.
3. Put the returned namespace ID in wrangler.toml.
4. Deploy: npx wrangler deploy.
5. Set the one-time registration secret: npx wrangler secret put INVITE_TOKEN (use a long random value).
6. Copy the deployed workers.dev URL into API in ../../alicja-20/app.js, then commit and publish the site.
7. Make the QR point to https://adrszl.github.io/alicja-20/#invite=YOUR_INVITE_TOKEN. The fragment is not sent in the HTTP request; page JS submits it to the Worker over HTTPS.
8. Give the QR to Alicja in person. On her iPhone, open it in Safari and tap “Aktywuj Face ID”. iOS may use Face ID or the device passcode.
9. Rotate/remove INVITE_TOKEN immediately after activation. Further registrations are blocked after the first credential is saved.

## Security
- Server verifies WebAuthn challenge, origin, RP ID and user verification.
- First registration is first-come-first-served; keep the QR private and hand it directly to Alicja.
- API accepts requests only from the portfolio origin. Use HTTPS.
- The API session is a short-lived bearer token (8 hours); the private passkey key remains on the iPhone.
- KV is configured for one recipient and one passkey. Multi-device recovery and rate limiting are not included.
- Static page/source are public. Only the birthday message API response is gated. Do not put private photos or sensitive content in the static directory.
- Worker is not deployed by this PR; final QR requires the live Worker URL.
