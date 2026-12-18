// The contact form's mail service, run by Cloudflare at /api/contact of the site's addresses (see wrangler.jsonc).
// It takes the fields the form sends as JSON and passes them on as one e-mail to the site's owner. The visitor's
// address goes into Reply-To, so that the answer to the e-mail goes to the visitor. Nothing is stored or logged.
//
// Answers: 200 sent (or dropped: the hidden field shows that a robot filled in the form), 403 not sent from
// the site's own page, 422 a field is missing or the address is not an address, 429 too many messages from
// one place, 502 the mail service refused the message (the answer then names its reason).

const MAX = { name: 120, email: 200, message: 4000, body: 16384 };
const ADDRESS = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/;

const answer = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const field = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export default {
	async fetch(request, env) {
		const { origin, hostname } = new URL(request.url);
		if (request.method !== 'POST') return answer(405, { ok: false });
		if (request.headers.get('Origin') !== origin) return answer(403, { ok: false });
		if (Number(request.headers.get('Content-Length')) > MAX.body) return answer(413, { ok: false });

		let data;
		try {
			data = JSON.parse((await request.text()).slice(0, MAX.body));
		} catch {
			return answer(400, { ok: false });
		}
		if (data === null || typeof data !== 'object') return answer(400, { ok: false });

		// people never see the field `website`: whatever fills it in is told that all went well
		if (data.website) return answer(200, { ok: true });

		const name = field(data.name, MAX.name).replace(/\s+/g, ' ');
		const email = field(data.email, MAX.email);
		const message = field(data.message, MAX.message);
		if (!name || !message || !ADDRESS.test(email)) return answer(422, { ok: false });

		const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || '' });
		if (!success) return answer(429, { ok: false });

		try {
			await env.EMAIL.send({
				from: { email: env.CONTACT_FROM, name: hostname },
				to: env.CONTACT_TO,
				replyTo: { email, name },
				subject: `Poruka sa sajta: ${name}`,
				text: `${message}\n\n${name} <${email}>\nJezik stranice: ${field(data.lang, 12).replace(/[^a-zA-Z-]/g, '') || '?'}`,
			});
		} catch (error) {
			return answer(502, { ok: false, error: error.code || 'send' });
		}
		return answer(200, { ok: true });
	},
};
