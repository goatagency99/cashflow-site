// Cloudflare Pages Function: POST /api/send  -> trimite raportul pe e-mail prin Resend.
// Variabile (Cloudflare Pages > Settings > Variables): RESEND_API_KEY (secret), MAIL_FROM (ex. "CashFlow <raport@domeniul-tau.ro>")
export async function onRequestPost({ request, env }) {
  const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (!env.RESEND_API_KEY) return J({ error: 'not_configured' }, 503);
  let b; try { b = await request.json(); } catch (_) { return J({ error: 'Cerere invalidă.' }, 400); }
  const to = String(b.to || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to) || to.length > 254) return J({ error: 'Adresă de e-mail invalidă.' }, 400);
  const html = String(b.html || '').slice(0, 900000), text = String(b.text || '').slice(0, 20000);
  if (!html && !text) return J({ error: 'Raport gol.' }, 400);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM || 'CashFlow <onboarding@resend.dev>', to: [to], subject: String(b.subject || 'Raportul tău CashFlow').slice(0, 200), html, text })
  });
  if (!r.ok) return J({ error: 'Trimiterea a eșuat. Încearcă din nou.' }, 502);
  return J({ ok: true });
}
