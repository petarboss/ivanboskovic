// The dark site or the light one. The site is dark unless the visitor has chosen the light one with the switch beside
// the languages; the choice is kept in the browser, so it holds on every page and at the next visit. This file is asked
// for in <head> as a plain script (src/layouts/Base.astro), which a browser runs before it draws anything: a visitor
// of the light site never sees the dark one first. The colours of both are in src/styles/site.css.
(() => {
	const KEY = 'theme';
	const root = document.documentElement;
	// what the browser colours itself by: its own bars (theme-color) and its form controls and scrollbars (color-scheme)
	const bar = document.querySelector('meta[name="theme-color"]');
	const scheme = document.querySelector('meta[name="color-scheme"]');
	const dark = bar.content;

	const chosen = () => {
		try {
			return localStorage.getItem(KEY) === 'light';
		} catch {
			return false; // a browser that keeps nothing for the page: the dark site
		}
	};
	const show = (light) => {
		if (light) root.dataset.theme = 'light';
		else delete root.dataset.theme;
		bar.content = light ? bar.dataset.light : dark;
		scheme.content = light ? 'light' : 'dark';
		for (const button of document.querySelectorAll('.theme-btn')) button.setAttribute('aria-pressed', String(light));
	};

	show(chosen());
	// the switch is not on the page yet when this file runs, so it is told its state once the page has been read
	document.addEventListener('DOMContentLoaded', () => show(chosen()));
	// a page the browser brings back as it was left (Back) takes the choice made since
	addEventListener('pageshow', (event) => event.persisted && show(chosen()));

	document.addEventListener('click', (event) => {
		if (!event.target.closest('.theme-btn')) return;
		const light = root.dataset.theme !== 'light';
		try {
			if (light) localStorage.setItem(KEY, 'light');
			else localStorage.removeItem(KEY);
		} catch {
			// not kept: the choice holds on this page only
		}
		// every colour changes at once, none on a movement of its own (html.switching, src/styles/site.css)
		root.classList.add('switching');
		show(light);
		void root.offsetWidth;
		requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('switching')));
	});
})();
