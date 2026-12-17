// Behaviour of the site. Everything here is an enhancement: without it the pages still scroll and every link works.

const scroller = document.getElementById('pages');
const pages = [...document.querySelectorAll('.page')];
const marks = [...document.querySelectorAll('[data-to],[data-dot]')];
const langLinks = [...document.querySelectorAll('[data-lang]')];
let current = 0;

// highlight the section link and the page dot of the page on screen; keep that page in the language links
function mark(i) {
	current = i;
	const page = pages[i];
	marks.forEach((a) => {
		const on = a.dataset.dot ? a.dataset.dot === page.id : a.dataset.to === page.dataset.nav;
		if (on) a.setAttribute('aria-current', 'true');
		else a.removeAttribute('aria-current');
	});
	langLinks.forEach((a) => {
		const base = a.getAttribute('href').split('#')[0];
		a.setAttribute('href', page.id && page.id !== 'top' ? `${base}#${page.id}` : base);
	});
}
if ('IntersectionObserver' in window && pages.length > 1) {
	const io = new IntersectionObserver(
		(entries) => entries.forEach((e) => e.isIntersecting && mark(pages.indexOf(e.target))),
		{ root: scroller, threshold: 0.55 },
	);
	pages.forEach((p) => io.observe(p));
}
if (pages.length) mark(0);

// phone menu
const menuButton = document.getElementById('menu-btn');
function menu(open) {
	if (!menuButton) return;
	document.body.classList.toggle('menu-open', open);
	menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
	menuButton.querySelector('span').textContent = open ? menuButton.dataset.close : menuButton.dataset.open;
}
if (menuButton) {
	menuButton.addEventListener('click', () => menu(!document.body.classList.contains('menu-open')));
	document.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => menu(false)));
}

// keyboard: arrows and Page Up/Down move one page, Home/End go to the first/last
document.addEventListener('keydown', (e) => {
	if (e.target.closest('input,textarea,select') || e.altKey || e.ctrlKey || e.metaKey) return;
	if (e.key === 'Escape') return menu(false);
	if (pages.length < 2) return;
	let to = null;
	if (e.key === 'ArrowDown' || e.key === 'PageDown') to = Math.min(current + 1, pages.length - 1);
	else if (e.key === 'ArrowUp' || e.key === 'PageUp') to = Math.max(current - 1, 0);
	else if (e.key === 'Home') to = 0;
	else if (e.key === 'End') to = pages.length - 1;
	if (to === null) return;
	e.preventDefault();
	pages[to].scrollIntoView();
});

// Phones: the Career path page has to fit one screen. With the portrait: the text is stepped down to 14.5px,
// then the portrait down to 60% of its size, then the text to 13.5px. If the page is still too tall
// the portrait goes and the text is fitted again. Desktop is untouched.
const path = document.getElementById('path');
function fitPath() {
	if (!path) return;
	path.style.removeProperty('--bio');
	path.style.removeProperty('--pic');
	path.classList.remove('tight');
	if (!matchMedia('(max-width:860px)').matches) return;
	const max = scroller.clientHeight + 1;
	const start = parseFloat(getComputedStyle(path.querySelector('.story p')).fontSize);
	let size = start;
	let pic = 1;
	const over = () => path.offsetHeight > max;
	const text = (to) => {
		while (over() && size > to) {
			size = Math.max(to, size - 0.25);
			path.style.setProperty('--bio', `${size}px`);
		}
	};
	text(14.5);
	while (over() && pic > 0.6) {
		pic = Math.max(0.6, pic - 0.05);
		path.style.setProperty('--pic', pic.toFixed(2));
	}
	text(13.5);
	if (over()) {
		path.classList.add('tight');
		path.style.removeProperty('--bio');
		size = start;
		text(13.5);
	}
}

// Phones: a page that would be taller than the screen is squeezed in small steps (tighter rows, slightly
// smaller type; see --squeeze in the styles) until it fits. Pages that fit are left exactly as designed.
const squeezable = ['career', 'playing'].map((id) => document.getElementById(id)).filter(Boolean);
function fitPages() {
	const phone = matchMedia('(max-width:860px)').matches;
	const max = scroller.clientHeight + 1;
	squeezable.forEach((page) => {
		page.style.removeProperty('--squeeze');
		if (!phone) return;
		for (let step = 1; step <= 10 && page.offsetHeight > max; step++) {
			page.style.setProperty('--squeeze', (step / 10).toFixed(1));
		}
	});
}

// text blocks are set justified once they run to three lines or more; shorter ones stay left-aligned
const blocks = [...document.querySelectorAll('.tx')];
let queued = false;
function justify() {
	queued = false;
	fitPages();
	fitPath();
	blocks.forEach((el) => {
		const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 24;
		el.classList.toggle('j', el.getBoundingClientRect().height / lineHeight > 2.5);
	});
}
function queue() {
	if (queued) return;
	queued = true;
	requestAnimationFrame(justify);
}
justify();
addEventListener('resize', queue);
addEventListener('load', queue);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);

// Contact form (present only when a mail service is connected, see shared.contactEndpoint):
// sends the fields as JSON to the form's address and reports the result in the visitor's language.
const form = document.getElementById('contact-form');
if (form) {
	const note = document.getElementById('form-note');
	const button = form.querySelector('button[type="submit"]');
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		const data = Object.fromEntries(new FormData(form));
		data.lang = document.documentElement.lang;
		button.disabled = true;
		note.dataset.state = 'sending';
		note.textContent = form.dataset.sending;
		try {
			const response = await fetch(form.action, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(data),
			});
			if (!response.ok) throw new Error(String(response.status));
			form.reset();
			note.dataset.state = 'sent';
			note.textContent = form.dataset.sent;
		} catch {
			note.dataset.state = 'failed';
			note.textContent = form.dataset.failed;
		} finally {
			button.disabled = false;
		}
	});
}
