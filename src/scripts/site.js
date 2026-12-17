// Behaviour of the site. Everything here is an enhancement: without it the pages still scroll and every link works.
//
// Two ways of moving between the pages:
// - paged: when every page fits the screen, the pages lie on top of each other and one is shown at a time.
//   The next page slides up over the current one, which sinks back a little and dims. Wheel, keys, swipes
//   and the menu all go through go().
// - plain: when some page is taller than the screen (very small phones, very low windows), the pages are an
//   ordinary column that scrolls freely.

const root = document.documentElement;
const scroller = document.getElementById('pages');
const pages = [...document.querySelectorAll('.page')];
const marks = [...document.querySelectorAll('[data-to],[data-dot]')];
const langLinks = [...document.querySelectorAll('[data-lang]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let paged = false;
let lockUntil = 0;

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

// paged: put page i on screen. Only the page that leaves and the page that arrives are animated;
// pages that merely change sides do so at once.
function show(i, instant) {
	const from = current;
	pages.forEach((p, n) => {
		if (instant || (n !== i && n !== from)) p.style.transition = 'none';
		p.classList.toggle('is-current', n === i);
		p.classList.toggle('is-before', n < i);
	});
	void scroller.offsetHeight;
	pages.forEach((p) => p.style.removeProperty('transition'));
	mark(i);
}

function go(i, instant) {
	i = Math.max(0, Math.min(pages.length - 1, i));
	if (!paged) {
		pages[i].scrollIntoView();
		return;
	}
	if (i === current && !instant) return;
	show(i, instant || calm.matches);
	lockUntil = performance.now() + 620;
	const id = pages[i].id;
	history.replaceState(null, '', id && id !== 'top' ? `#${id}` : location.pathname + location.search);
}

// plain mode: follow the page on screen
if ('IntersectionObserver' in window && pages.length > 1) {
	const io = new IntersectionObserver(
		(entries) => entries.forEach((e) => !paged && e.isIntersecting && mark(pages.indexOf(e.target))),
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

// links to a section of this page (menu, dots, the button on the first page)
const indexOfHash = (hash) => pages.findIndex((p) => p.id && `#${p.id}` === hash);
document.addEventListener('click', (e) => {
	const a = e.target.closest('a[href^="#"]');
	if (!a || !paged) return;
	const i = indexOfHash(a.getAttribute('href'));
	if (i < 0) return;
	e.preventDefault();
	go(i);
});
addEventListener('hashchange', () => {
	const i = indexOfHash(location.hash);
	if (paged && i >= 0 && i !== current) go(i);
});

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
	go(to);
});

// wheel and trackpad: one page per push. A trackpad keeps sending smaller and smaller steps after the
// fingers have left; those are the tail of the same push and are ignored.
let lastWheel = 0;
let lastDelta = 0;
addEventListener(
	'wheel',
	(e) => {
		if (!paged || e.ctrlKey || document.body.classList.contains('menu-open')) return;
		const area = e.target.closest && e.target.closest('textarea');
		if (area && area.scrollHeight > area.clientHeight + 1) return;
		e.preventDefault();
		const now = performance.now();
		const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
		const fresh = now - lastWheel > 160 || Math.abs(dy) > Math.abs(lastDelta) * 1.6 + 8;
		lastWheel = now;
		lastDelta = dy;
		if (!fresh || now < lockUntil || Math.abs(dy) < 4) return;
		go(current + (dy > 0 ? 1 : -1));
	},
	{ passive: false },
);

// touch: the page follows the finger; on release it settles on the next page or returns
const zoomed = () => window.visualViewport && window.visualViewport.scale > 1.01;
const moved = new Set();
let touch = null;
function place(el, transform, opacity) {
	el.style.transition = 'none';
	el.style.translate = 'none';
	el.style.transform = transform;
	el.style.opacity = opacity;
	moved.add(el);
}
function drag(dy) {
	const h = scroller.clientHeight;
	const part = Math.min(1, Math.abs(dy) / h);
	const here = pages[current];
	const next = pages[current + 1];
	const prev = pages[current - 1];
	if (dy < 0 && next) {
		place(next, `translate3d(0,${h + dy}px,0)`, 1);
		place(here, `translate3d(0,${-18 * part}%,0)`, 1 - 0.7 * part);
		if (prev) place(prev, 'translate3d(0,-100%,0)', 0.3);
	} else if (dy > 0 && prev) {
		place(here, `translate3d(0,${dy}px,0)`, 1);
		place(prev, `translate3d(0,${-18 * (1 - part)}%,0)`, 0.3 + 0.7 * part);
		if (next) place(next, 'translate3d(0,100%,0)', 1);
	} else {
		place(here, `translate3d(0,${dy * 0.22}px,0)`, 1);
	}
}
function release(dy, ms) {
	const h = scroller.clientHeight;
	const flick = Math.abs(dy) / Math.max(ms, 1) > 0.45 && Math.abs(dy) > 24;
	let to = current;
	if (dy < 0 && (-dy > h * 0.16 || flick)) to = current + 1;
	else if (dy > 0 && (dy > h * 0.16 || flick)) to = current - 1;
	to = Math.max(0, Math.min(pages.length - 1, to));
	root.style.setProperty('--dur', '520ms');
	moved.forEach((el) => ['transition', 'translate', 'transform', 'opacity'].forEach((p) => el.style.removeProperty(p)));
	moved.clear();
	if (to === current) {
		void scroller.offsetHeight;
	} else {
		pages.forEach((p, n) => {
			p.classList.toggle('is-current', n === to);
			p.classList.toggle('is-before', n < to);
		});
		mark(to);
		const id = pages[to].id;
		history.replaceState(null, '', id && id !== 'top' ? `#${id}` : location.pathname + location.search);
	}
	lockUntil = performance.now() + 400;
	setTimeout(() => root.style.removeProperty('--dur'), 560);
}
scroller.addEventListener(
	'touchstart',
	(e) => {
		const typing = document.activeElement && document.activeElement.matches('input,textarea,select');
		touch = !paged || zoomed() || typing || e.touches.length !== 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), dy: 0, on: false };
	},
	{ passive: true },
);
scroller.addEventListener(
	'touchmove',
	(e) => {
		if (!touch) return;
		const dx = e.touches[0].clientX - touch.x;
		const dy = e.touches[0].clientY - touch.y;
		if (!touch.on) {
			if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(dx)) return;
			touch.on = true;
		}
		if (e.cancelable) e.preventDefault();
		touch.dy = dy;
		drag(dy);
	},
	{ passive: false },
);
function lift() {
	if (!touch) return;
	const { dy, on, t } = touch;
	touch = null;
	if (on) release(dy, performance.now() - t);
}
scroller.addEventListener('touchend', lift);
scroller.addEventListener('touchcancel', lift);
if (window.visualViewport) {
	window.visualViewport.addEventListener('resize', () => root.classList.toggle('zoomed', zoomed()));
}

// paged: Tab can land on a link of another page: go to that page. The browser may also move the page
// container on its own while doing so; that is undone. While a form field is being typed in, the
// on-screen keyboard is in charge and nothing is corrected.
scroller.addEventListener('focusin', (e) => {
	const i = pages.indexOf(e.target.closest('.page'));
	if (paged && i >= 0 && i !== current) go(i, true);
});
scroller.addEventListener('scroll', () => {
	if (!paged || !scroller.scrollTop) return;
	if (document.activeElement && document.activeElement.matches('input,textarea,select')) return;
	scroller.scrollTop = 0;
});
scroller.addEventListener('focusout', () => {
	if (paged) scroller.scrollTop = 0;
});

// Phones: the Career path page has to fit one screen. With the portrait: the text is stepped down to 14.5px,
// then the portrait down to 60% of its size, then the text to 13px. If the page is still too tall
// the portrait goes and the text is fitted again, down to 12.5px. Desktop is untouched.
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
	text(13);
	if (over()) {
		path.classList.add('tight');
		path.style.removeProperty('--bio');
		size = start;
		text(12.5);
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
function justify() {
	blocks.forEach((el) => {
		const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 24;
		el.classList.toggle('j', el.getBoundingClientRect().height / lineHeight > 2.5);
	});
}

// Lay the pages out. Everything is measured in the plain layout first (pages in a column at their natural
// height); if every page then fits the screen, paging is switched on.
let queued = false;
function layout() {
	queued = false;
	const typing = document.activeElement && document.activeElement.matches('input,textarea,select');
	if (typing && paged) return; // the on-screen keyboard changes the window: leave things as they are
	root.classList.remove('paged');
	fitPages();
	fitPath();
	justify();
	const max = scroller.clientHeight + 1;
	paged = pages.length > 1 && !matchMedia('(max-height:540px)').matches && pages.every((p) => p.offsetHeight <= max);
	root.classList.toggle('paged', paged);
	root.classList.toggle('plain', !paged);
	if (paged) {
		scroller.scrollTop = 0;
		show(current, true);
	} else if (pages.length > 1) {
		scroller.scrollTop = pages[current].offsetTop;
	}
}
function queue() {
	if (queued) return;
	queued = true;
	requestAnimationFrame(layout);
}
const first = indexOfHash(location.hash);
if (first > 0) current = first;
layout();
addEventListener('resize', queue);
addEventListener('load', queue);
// Once the first page is up, fetch and decode the photos of the other pages, so that no photo has to be
// decoded while its page is sliding in (that is what makes a first pass through the pages stutter).
addEventListener('load', () => {
	document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
		img.loading = 'eager';
		if (img.decode) img.decode().catch(() => {});
	});
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);

// Contact form (present only when shared.contactEndpoint is set):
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
