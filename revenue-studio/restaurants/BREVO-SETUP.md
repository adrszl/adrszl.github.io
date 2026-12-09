# Brevo — restaurant offer signup

The restaurant page is hosted on GitHub Pages, so the Brevo API key must never be placed in browser code. The included `worker.js` is a Cloudflare Worker endpoint. It validates the signup, adds/updates the contact in the existing list, stores the configurator selections, and sends a personalized transactional email.

## Existing Brevo list

Use the existing **Revenue Studio Newsletter** list. Do not create a duplicate list.

## Create contact attributes

In Brevo open Settings → Contacts → Contact attributes. Create the following Normal attributes with type Text (use the exact uppercase names):

- `RS_PACKAGE`
- `RS_PRICE`
- `RS_VENUE`
- `RS_GOAL`
- `RS_FULFILMENT`
- `RS_OPERATIONS`
- `RS_MATERIALS`
- `RS_MENU_SIZE`
- `RS_SELECTION_SUMMARY`
- `RS_RECOMMENDATIONS`

The configurator summary and optional recommendations are stored as text, while the separate fields allow filtering and segmentation.

## Deploy the Cloudflare Worker

Deploy `worker.js` as a Cloudflare Worker and configure:

- `BREVO_LIST_ID` — `3` (Revenue Studio Newsletter).
- `BREVO_SENDER_EMAIL` — `adrian.szlegel@hotmail.com` (the address supplied for the current sender; use only after Brevo shows it as verified).

### Where to find these values

1. **List ID:** open Brevo → **Contacts → Lists** and find **Revenue Studio Newsletter**. The screenshot confirms the list ID is **3**.
2. **Sender email:** open **Settings → Senders, Domains & IPs → Senders**. Use `adrian.szlegel@hotmail.com`, which you supplied as the replacement sender. Confirm Brevo marks it verified before sending production mail. This is the address recipients will see as the sender of the personalized offer.
3. Do not send or commit your Brevo API key. It must be added only as the Cloudflare Worker secret `BREVO_API_KEY`.

Add `BREVO_API_KEY` as a Worker secret. Never commit the key to Git or put it in frontend JavaScript.

Then set the Worker URL immediately before `script.js` in `index.html`:

```html
<script>window.RESTAURANT_LEAD_ENDPOINT = 'https://YOUR-WORKER.workers.dev';</script>
<script src="script.js"></script>
```

The Worker currently accepts requests only from `https://adrszl.github.io`. If the site is moved to a custom domain, update the origin allowlist in `worker.js`.

## Email content

The email is bilingual (Polish/English) and includes the recommended package, its net starting price, VAT note, every configurator choice, and optional recommendations based on the answers:

- Website: **4,900 PLN net**
- Online ordering: **9,900 PLN net**
- Custom restaurant platform: **from 29,900 PLN net**

Package and standard add-on prices are displayed publicly on the restaurant page and in the configurator. The signup form remains an optional way to receive the personalized offer by email and requires explicit consent for the Revenue Studio newsletter and personalized offer.

## Production verification

1. Create the attributes above.
2. Confirm the numeric list ID and verified sender in Brevo.
3. Deploy the Worker and set `RESTAURANT_LEAD_ENDPOINT`.
4. Test a new address and an address already present in the list.
5. Verify list membership, all attributes, Polish and English email rendering, and inbox/spam delivery.

## Restaurant add-on pricing

The internal source of truth for add-ons and out-of-package work is [ADDON-PRICING.md](./ADDON-PRICING.md). The public page and configurator display the approved standard prices. The Cloudflare Worker independently resolves recommendations from its own allowlisted catalogue and includes the relevant price or range in the personalized email; it does not trust browser-supplied prices.

The current standard out-of-scope development rate is **180 PLN net/hour**, with a one-hour minimum. Maintenance, monitoring, SLA and general technical support are scoped and priced separately.
