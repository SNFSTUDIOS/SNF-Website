// Handles the enquiry form. Everything else is served from public/.
// Needs: secret RESEND_API_KEY, and vars ENQUIRY_TO and ENQUIRY_FROM (see README).
const CAP = { name: 100, email: 200, phone: 40, need: 60, date: 10, about: 5000, kit: 3000 };
const HEAD = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/enquiry') return env.ASSETS.fetch(request);
    const isJson = (request.headers.get('content-type') || '').includes('application/json');
    // The page's script gets JSON. A browser without scripts gets a page.
    const reply = (status, error) => isJson
      ? new Response(JSON.stringify(error ? { error } : { ok: true }), { status, headers: HEAD })
      : error ? new Response(`${error} Please go back and try again.`, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } })
      : Response.redirect(`${url.origin}/thanks/`, 303);

    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return reply(403, 'This form can only be sent from our website.');
    if (Number(request.headers.get('content-length')) > 40000) return reply(413, 'Your message is too long.');
    if (env.ENQUIRY_LIMIT) {
      const { success } = await env.ENQUIRY_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') || 'unknown' });
      if (!success) return reply(429, 'Too many messages were sent. Please wait a minute and try again.');
    }

    let raw;
    try { raw = isJson ? await request.json() : Object.fromEntries(await request.formData()); } catch { raw = null; }
    if (!raw || typeof raw !== 'object') return reply(400, 'We couldn’t read your message.');
    // Hidden field filled in, or sent faster than a person could type. Browsers can autofill hidden fields,
    // so these are still delivered, marked in the subject, and never thrown away.
    const suspect = Boolean(raw.hpx) || (isJson && Number(raw.elapsed) < 2000);

    const d = {};
    for (const k in CAP) {
      const v = typeof raw[k] === 'string' ? raw[k].replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim() : '';
      if (v.length > CAP[k]) return reply(400, 'One of your answers is too long.');
      d[k] = k === 'about' || k === 'kit' ? v : v.replace(/\n/g, ' ');
    }
    if (!d.name || !d.about) return reply(400, 'Please add your name and a few words about the project.');
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(d.email)) return reply(400, 'Please check your email address.');

    // Also add it to the CRM, if connected. An enquiry saved there counts as received even if the email fails.
    let saved = false;
    if (env.CRM && env.INTAKE_SECRET) {
      try {
        const r = await env.CRM.fetch('https://crm/api/intake', { method: 'POST', headers: { authorization: `Bearer ${env.INTAKE_SECRET}`, 'content-type': 'application/json' }, body: JSON.stringify(suspect ? { ...d, about: `[Possible spam] ${d.about}` } : d) });
        saved = r.ok; if (!r.ok) console.error('The CRM refused the enquiry', r.status);
      } catch (e) { console.error('Could not reach the CRM', e); }
    }
    if (!env.RESEND_API_KEY || !env.ENQUIRY_TO || !env.ENQUIRY_FROM) {
      console.error('Enquiry form is not set up: check RESEND_API_KEY, ENQUIRY_TO and ENQUIRY_FROM');
      return saved ? reply(200) : reply(503, 'Our form isn’t working right now.');
    }
    const date = d.date.split('-').reverse().join('/');
    const text = [`Name: ${d.name}`, `Email: ${d.email}`, d.phone && `Phone: ${d.phone}`, `Interested in: ${d.need || 'Not given'}`, date && `Date needed: ${date}`, '', d.about, d.kit && `\n${d.kit}`, '', 'Sent from the SNF website. Reply to this email to answer them.'].filter(x => x || x === '').join('\n');
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST', signal: AbortSignal.timeout(10000),
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: env.ENQUIRY_FROM, to: [env.ENQUIRY_TO], reply_to: d.email, subject: `${suspect ? '[Possible spam] ' : ''}Website enquiry: ${d.need || 'General'} from ${d.name}`, text }),
      });
      if (!r.ok) { console.error('Resend refused the message', r.status, await r.text()); return saved ? reply(200) : reply(502, 'Your enquiry wasn’t sent. Please try again.'); }
    } catch (e) { console.error('Could not reach Resend', e); return saved ? reply(200) : reply(502, 'Your enquiry wasn’t sent. Please try again.'); }
    return reply(200);
  },
};
