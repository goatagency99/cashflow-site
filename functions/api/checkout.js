// Cloudflare Pages Function: POST /api/checkout -> creează o sesiune Stripe Checkout și întoarce { url }.
// Variabile (Cloudflare Pages > Settings > Variables): STRIPE_SECRET_KEY (secret).
// Opțional: PRICE_STARTER / PRICE_PRO / PRICE_ELITE (în RON întregi; implicit 89 / 149 / 349).
const NAMES = { starter: 'CashFlow Starter — Business Idea Report', pro: 'CashFlow Pro — Business Idea Report', elite: 'CashFlow Elite — Business Idea Report' };
export async function onRequestPost({ request, env }) {
  const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (!env.STRIPE_SECRET_KEY) return J({ error: 'not_configured' }, 503);
  let b; try { b = await request.json(); } catch (_) { return J({ error: 'Cerere invalidă.' }, 400); }
  const pkg = String(b.package || '').toLowerCase();
  if (!NAMES[pkg]) return J({ error: 'Pachet invalid.' }, 400);
  const email = String(b.email || '').trim();
  const ron = Number(env['PRICE_' + pkg.toUpperCase()] || { starter: 89, pro: 149, elite: 349 }[pkg]);
  const origin = new URL(request.url).origin;
  let ret = origin + '/';
  try { const u = new URL(String(b.returnUrl || ''), origin); if (u.origin === origin) ret = u.origin + u.pathname; } catch (_) { /* implicit */ }
  const p = new URLSearchParams();
  p.set('mode', 'payment');
  p.set('line_items[0][quantity]', '1');
  p.set('line_items[0][price_data][currency]', 'ron');
  p.set('line_items[0][price_data][unit_amount]', String(Math.round(ron * 100)));
  p.set('line_items[0][price_data][product_data][name]', NAMES[pkg]);
  p.set('metadata[package]', pkg);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254) p.set('customer_email', email);
  p.set('success_url', ret + '?session_id={CHECKOUT_SESSION_ID}');
  p.set('cancel_url', ret + '#questionnaire');
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: p.toString()
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.url) return J({ error: 'Plata nu a putut fi inițiată.' }, 502);
  return J({ url: d.url });
}
