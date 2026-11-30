// Cloudflare Pages Function: GET /api/verify?session_id=... -> { paid: true|false, package }
// Confirmă la Stripe că plata a fost făcută, ca raportul să nu se deblocheze doar adăugând ?session_id= în adresă.
export async function onRequestGet({ request, env }) {
  const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (!env.STRIPE_SECRET_KEY) return J({ error: 'not_configured' }, 503);
  const sid = new URL(request.url).searchParams.get('session_id') || '';
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(sid)) return J({ paid: false }, 400);
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions/' + encodeURIComponent(sid), { headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY } });
  if (!r.ok) return J({ paid: false }, 404);
  const d = await r.json();
  return J({ paid: d.payment_status === 'paid', package: d.metadata && d.metadata.package || null });
}
