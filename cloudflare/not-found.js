// Answers only the addresses that have no file (Cloudflare serves the files themselves, without this): the site's
// 404 page, as the static assets give it, marked never to be kept. Otherwise a missing file under /_astro/ would get
// the year-long caching of the build files (_headers), and a browser that asked for a new version's styles in the
// seconds before they were out everywhere would keep "not found" for a year and show the pages without styles.
export default {
	async fetch(request, env) {
		const page = await env.ASSETS.fetch(request);
		const answer = new Response(page.body, page);
		answer.headers.set('Cache-Control', 'no-store');
		return answer;
	},
};
