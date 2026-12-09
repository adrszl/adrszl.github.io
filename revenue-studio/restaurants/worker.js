const allowedOrigin = 'https://adrszl.github.io';
const packages = {
  website: { name: 'Strona internetowa restauracji', price: '4 900 zł netto' },
  ordering: { name: 'System zamówień online', price: '9 900 zł netto' },
  platform: { name: 'Dedykowana platforma restauracyjna', price: 'od 29 900 zł netto' }
};
const addonCatalog = {
  copy: { pl: 'Przygotowanie treści strony', en: 'Website copywriting', price: 'od 350 zł netto / strona', priceEn: 'from 350 PLN net / page' },
  brand: { pl: 'Mini identyfikacja wizualna', en: 'Mini visual identity', price: '1 200–2 500 zł netto', priceEn: '1,200–2,500 PLN net' },
  menu: { pl: 'Rozszerzenie menu ponad limit pakietu', en: 'Menu expansion beyond package allowance', price: 'od 180 zł netto / każde 20 prostych pozycji; pozycje z wariantami od 300 zł', priceEn: 'from 180 PLN net / each 20 simple items; items with modifiers from 300 PLN' },
  table: { pl: 'Zamawianie przy stoliku przez QR', en: 'Table QR ordering', price: '1 800–3 500 zł netto', priceEn: '1,800–3,500 PLN net' },
  reservations: { pl: 'Moduł rezerwacji stolików', en: 'Table reservation module', price: '900–1 800 zł netto', priceEn: '900–1,800 PLN net' },
  pos: { pl: 'Audyt kompatybilności POS + możliwa integracja', en: 'POS compatibility audit + possible integration', price: 'audyt 600–900 zł; wdrożenie od 2 500 zł netto po potwierdzeniu API', priceEn: 'audit 600–900 PLN; implementation from 2,500 PLN net after API validation' },
  locations: { pl: 'Dodatkowa lokalizacja', en: 'Additional venue/location', price: 'od 1 800 zł netto / lokalizacja', priceEn: 'from 1,800 PLN net / location' },
  reports: { pl: 'Rozszerzone raporty operacyjne', en: 'Advanced operational reports', price: '900–1 800 zł netto', priceEn: '900–1,800 PLN net' }
};
function buildRecommendations(selection, pl) {
  const result = [];
  const add = (key, note = '') => {
    const item = addonCatalog[key];
    if (item) result.push({ label: pl ? item.pl : item.en, price: pl ? item.price : item.priceEn, note });
  };
  if (selection.materials === 'some' || selection.materials === 'help') add('copy');
  if (selection.materials === 'help') add('brand');
  const packageKey = selection.recommendedPackage;
  const menu = String(selection.menu || '');
  if (menu === '41-100' && packageKey === 'website') add('menu', pl ? 'Pakiet Website obejmuje 40 pozycji; dopłata dotyczy kolejnych.' : 'The Website package includes 40 items; the add-on applies to items above that limit.');
  if (menu === '41-100' && packageKey === 'ordering') add('menu', pl ? 'Pakiet Online Ordering obejmuje 60 pozycji; dopłata dotyczy pozycji powyżej 60 — potwierdzimy dokładną liczbę przed wyceną.' : 'Online Ordering includes 60 items; the add-on applies above 60 — we will confirm the exact quantity before quoting.');
  if (menu === 'over-100') add('menu', pl ? 'Przy menu powyżej 100 pozycji przygotujemy dokładną wycenę po sprawdzeniu struktury i wariantów.' : 'For menus above 100 items, we will quote after reviewing the structure and modifiers.');
  const fulfilment = Array.isArray(selection.fulfilment) ? selection.fulfilment : [];
  if (fulfilment.includes('tableorder') && packageKey !== 'platform') add('table');
  if (fulfilment.includes('reservation') && packageKey !== 'platform') add('reservations');
  const operations = Array.isArray(selection.operations) ? selection.operations : [];
  if (operations.includes('pos')) add('pos');
  if (selection.venue === 'multiple' || operations.includes('staff')) add('locations');
  if (operations.includes('reports')) add('reports');
  return result;
}
const escapeHtml = value => String(value || '').replace(/[&<>\"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
function emailContent(selection, language) {
  const item = packages[selection.recommendedPackage];
  const pl = language === 'pl';
  const summary = String(selection.summaryText || '');
  const recommendations = buildRecommendations(selection, pl);
  const rows = summary.split('\n').filter(Boolean).map(x => '<li>' + escapeHtml(x) + '</li>').join('');
  const extras = recommendations.length ? '<h3>' + (pl ? 'Opcje warte rozważenia' : 'Optional additions to consider') + '</h3><ul>' + recommendations.map(x => '<li><strong>' + escapeHtml(x.label) + '</strong> — ' + escapeHtml(x.price) + (x.note ? '<br><small>' + escapeHtml(x.note) + '</small>' : '') + '</li>').join('') + '</ul>' : '';
  const title = pl ? 'Twoja oferta dla restauracji' : 'Your restaurant offer';
  const intro = pl ? 'Dziękujemy za zapis do newslettera Revenue Studio. Na podstawie Twoich odpowiedzi przygotowaliśmy rekomendowany punkt wyjścia.' : 'Thanks for joining the Revenue Studio newsletter. Based on your answers, here is the recommended starting point.';
  const note = pl ? 'To cena netto za bazowy zakres pakietu. Podane dodatki są orientacyjnymi cenami netto dla standardowych wdrożeń. Ostateczny zakres, kompatybilność i wycena wymagają potwierdzenia. Prace poza pakietem: 180 zł netto/h (minimum 1 godzina). Koszty hostingu, licencji, operatorów i usług zewnętrznych są osobne. VAT doliczany zgodnie z przepisami.' : 'This is the net price for the base package scope. Add-ons are indicative net prices for standard implementations; final scope, compatibility and quote must be confirmed. Out-of-scope work: 180 PLN net/hour (1-hour minimum). Hosting, licences, payment-provider and third-party costs are separate. VAT added as applicable.';
  return {
    subject: (pl ? 'Revenue Studio — Twoja oferta: ' : 'Revenue Studio — Your offer: ') + item.name,
    html: '<!doctype html><html><body style="margin:0;background:#f5f2f8;font-family:Arial,sans-serif;color:#21152c"><div style="max-width:640px;margin:24px auto;padding:32px;background:#fff;border-radius:12px"><p style="color:#8237ad;font-weight:bold;letter-spacing:2px">REVENUE STUDIO</p><h1>' + title + '</h1><p>' + intro + '</p><div style="padding:20px;background:#f7f1fb;border-radius:8px"><p>' + (pl ? 'Rekomendowany pakiet' : 'Recommended package') + '</p><h2>' + escapeHtml(item.name) + '</h2><p>' + (pl ? 'Cena wdrożenia' : 'Implementation price') + '</p><strong style="font-size:28px">' + item.price + '</strong></div><h3>' + (pl ? 'Twoja konfiguracja' : 'Your configuration') + '</h3><ul>' + rows + '</ul>' + extras + '<p style="font-size:12px;color:#766b80;line-height:1.6">' + note + '</p><p>Revenue Studio</p></div></body></html>'
  };
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = { 'Access-Control-Allow-Origin': origin === allowedOrigin ? allowedOrigin : 'null', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    if (request.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405, headers });
    if (origin !== allowedOrigin) return Response.json({ error: 'Origin not allowed' }, { status: 403, headers });
    try {
      const body = await request.json();
      const email = String(body.email || '').trim().toLowerCase();
      const selection = body.selection || {};
      const item = packages[selection.recommendedPackage];
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: 'Invalid email' }, { status: 400, headers });
      if (body.consent !== true) return Response.json({ error: 'Consent is required' }, { status: 400, headers });
      if (!item) return Response.json({ error: 'Invalid package selection' }, { status: 400, headers });
      if (!env.BREVO_API_KEY || !env.BREVO_LIST_ID || !env.BREVO_SENDER_EMAIL) return Response.json({ error: 'Brevo worker is not configured' }, { status: 503, headers });
      const attributes = {
        RS_PACKAGE: item.name, RS_PRICE: item.price, RS_VENUE: String(selection.venue || ''),
        RS_GOAL: String(selection.goal || ''), RS_FULFILMENT: (selection.fulfilment || []).join(', '),
        RS_OPERATIONS: (selection.operations || []).join(', '), RS_MATERIALS: String(selection.materials || ''),
        RS_MENU_SIZE: String(selection.menu || ''), RS_SELECTION_SUMMARY: String(selection.summaryText || '').slice(0, 5000),
        RS_RECOMMENDATIONS: buildRecommendations(selection, true).map(x => x.label + ' — ' + x.price).join('; ').slice(0, 2000)
      };
      const contact = await fetch('https://api.brevo.com/v3/contacts', { method: 'POST', headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, attributes, listIds: [Number(env.BREVO_LIST_ID)], updateEnabled: true }) });
      if (!contact.ok) return Response.json({ error: 'Brevo contact update failed', detail: (await contact.text()).slice(0, 400) }, { status: 502, headers });
      const message = emailContent(selection, body.language === 'pl' ? 'pl' : 'en');
      const sent = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ sender: { name: 'Revenue Studio', email: env.BREVO_SENDER_EMAIL }, to: [{ email }], subject: message.subject, htmlContent: message.html, tags: ['restaurant-offer'] }) });
      if (!sent.ok) return Response.json({ error: 'Brevo email send failed', detail: (await sent.text()).slice(0, 400) }, { status: 502, headers });
      return Response.json({ ok: true }, { headers });
    } catch (error) { return Response.json({ error: 'Invalid request' }, { status: 400, headers }); }
  }
};