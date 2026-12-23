// Behaviour of the site. Everything here is an enhancement: without it the pages still scroll and every link works.
//
// Two ways of moving between the pages:
// - paged: one page is shown at a time. Wheel, trackpad, keys, the menu and the dots move one step at a
//   time; under a finger the pages follow it and settle on a page when it is lifted.
//   Wide screens are paged when every page fits the window: the next page slides up over the current one,
//   which sinks back a little and dims. Phones are always paged, and there the pages move as one strip, the
//   next page directly under the current one. A page taller than the phone screen is first squeezed
//   (--squeeze in the styles), and what still does not fit is reached by moving the page itself up (--y)
//   before the next page comes.
// - plain: in a very low window, and on a wide screen when some page does not fit, the pages are an ordinary
//   column that the browser scrolls.

const root = document.documentElement;
const scroller = document.getElementById('pages');
const pages = [...document.querySelectorAll('.page')];
const marks = [...document.querySelectorAll('[data-to],[data-dot]')];
const langLinks = [...document.querySelectorAll('[data-lang]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width:860px)');
const low = matchMedia('(max-height:540px)');
let current = 0;
let paged = false;
let change = null; // a change of language under way (see pagereveal below)
// Work that can wait (laying out again for letters that arrived, fetching the photos of the other pages) waits for a
// change of language to end: done in the middle of it, it would hold up its frames, and the change would stop and jump.
const unhurried = (work) => () => requestAnimationFrame(() => (change ? change.finished.finally(work) : work()));

// highlight the section link and the page dot of the page on screen; keep that page in the language links; the
// button back to the first page shows on every other page
function mark(i) {
	current = i;
	const page = pages[i];
	root.classList.toggle('away', i > 0);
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

// The height a page is fitted to. In a low window the pages are an ordinary column that the finger scrolls, and a phone
// shows and hides its address bar while it is scrolled: there a page is fitted to the screen with the bars shown (svh,
// read from an empty element of that height), which does not change, so that nothing is squeezed and let out again
// while scrolling. Elsewhere it is the screen as it is.
const small = document.createElement('div');
Object.assign(small.style, { position: 'fixed', top: '0', width: '0', height: '100svh', visibility: 'hidden', pointerEvents: 'none' });
small.setAttribute('aria-hidden', 'true');
document.body.append(small);
const screenHeight = () => (low.matches && small.offsetHeight) || scroller.clientHeight;

// paged: a page taller than the screen is moved up inside the screen by --y pixels, never past its foot
const over = (page) => Math.max(0, page.offsetHeight - screenHeight());
const lifted = (page) => parseFloat(page.style.getPropertyValue('--y')) || 0;
function lift(page, y) {
	y = Math.max(0, Math.min(over(page), y));
	if (y) page.style.setProperty('--y', `${y}px`);
	else page.style.removeProperty('--y');
	return y;
}

// paged: how long a movement takes; a finger that has taken the pages part of the way leaves a shorter one
const pace = (ms) => (ms ? root.style.setProperty('--dur', `${ms}ms`) : root.style.removeProperty('--dur'));

// paged: put page i on screen. Only the page that leaves and the page that arrives are animated; pages that
// merely change sides do so at once. Pages already passed rest at their foot and pages to come at their top,
// so a tall page is met at the end it is entered from.
function show(i, instant, top) {
	const from = current;
	pages.forEach((p, n) => {
		if (instant || (n !== i && n !== from)) p.style.transition = 'none';
		p.classList.toggle('is-current', n === i);
		p.classList.toggle('is-before', n < i);
		lift(p, n < i ? Infinity : n > i || top ? 0 : lifted(p));
	});
	void scroller.offsetHeight;
	pages.forEach((p) => p.style.removeProperty('transition'));
	mark(i);
}

// go to page i. `top`: a link was followed, so the page is shown from its top; `ms`: see pace()
function go(i, { instant = false, top = false, ms = 0 } = {}) {
	i = Math.max(0, Math.min(pages.length - 1, i));
	if (!paged) {
		pages[i].scrollIntoView();
		return;
	}
	pace(ms);
	if (i === current && !instant) {
		if (top) lift(pages[i], 0);
		return;
	}
	show(i, instant || calm.matches, top);
	const id = pages[i].id;
	history.replaceState(null, '', id && id !== 'top' ? `#${id}` : location.pathname + location.search);
}

// one step forward or back (wheel, keys): first to the rest of a page taller than the screen, then to the next page
function step(dir) {
	const page = pages[current];
	const room = !paged ? 0 : dir > 0 ? over(page) - lifted(page) : lifted(page);
	if (room < 2) return go(current + dir);
	pace();
	lift(page, lifted(page) + dir * Math.min(room, scroller.clientHeight * 0.8));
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
	// while the menu is open, the page behind it can be neither reached with the keyboard nor read out
	document.querySelectorAll('#pages, .home-btn, .dots').forEach((el) => (el.inert = open));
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
	go(i, { top: true });
});
addEventListener('hashchange', () => {
	const i = indexOfHash(location.hash);
	if (paged && i >= 0 && i !== current) go(i, { top: true });
});

// keyboard: arrows and Page Up/Down move one step, Home/End go to the first/last page
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
		menu(false);
		return menuButton.focus();
	}
	if (e.target.closest('input,textarea,select') || e.altKey || e.ctrlKey || e.metaKey) return;
	if (pages.length < 2) return;
	if (e.key === 'ArrowDown' || e.key === 'PageDown') step(1);
	else if (e.key === 'ArrowUp' || e.key === 'PageUp') step(-1);
	else if (e.key === 'Home') go(0, { top: true });
	else if (e.key === 'End') go(pages.length - 1, { top: true });
	else return;
	e.preventDefault();
});

// Wheel and trackpad: one step per push. A trackpad sends a push as a run of small moves that grow while the
// fingers travel and then fade for a second or so after they have left. The moves of a run are added up and
// the step is taken once they come to a few pixels, so a push that starts gently is not lost and a brush of
// the pad does nothing; the rest of the run is ignored. A new push is a run that begins after a pause, moves
// that turn the other way, or moves that grow again while the old run is still fading.
const push = { at: 0, sum: 0, spent: 0, sizes: [] };
addEventListener(
	'wheel',
	(e) => {
		if (!paged || e.ctrlKey || document.body.classList.contains('menu-open')) return;
		const area = e.target.closest && e.target.closest('textarea');
		if (area && area.scrollHeight > area.clientHeight + 1) return;
		e.preventDefault();
		const now = performance.now();
		const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
		const size = Math.abs(dy);
		const paused = now - push.at > 140;
		const growing = push.sizes.length > 2 && size > Math.min(...push.sizes) * 1.5 + 6;
		if (paused || dy * push.sum < 0 || (push.spent && now - push.spent > 380 && growing)) {
			push.sum = 0;
			push.spent = 0;
			if (paused) push.sizes.length = 0;
		}
		push.at = now;
		push.sizes.push(size);
		if (push.sizes.length > 5) push.sizes.shift();
		if (push.spent) return;
		push.sum += dy;
		if (Math.abs(push.sum) < 12) return;
		push.spent = now;
		step(push.sum > 0 ? 1 : -1);
	},
	{ passive: false },
);

// Touch (paged): the pages follow the finger. Moving up brings the next page, moving down brings the
// previous one back, exactly as far as the finger has gone, so a page can be held half way. When the finger is lifted the pages settle on the page that was flicked towards, or on the
// nearer one. A page taller than the screen moves inside the screen first. Sideways moves are left to the
// browser. A pull down at the very top of the site reloads it (see pull() below).
const typing = () => Boolean(document.activeElement && document.activeElement.matches('input,textarea,select'));
const zoomed = () => Boolean(window.visualViewport && window.visualViewport.scale > 1.01);
const placed = new Set();
let touch = null;

// Pull to reload. Browsers offer their own reload on a pull down only where the document itself scrolls, and
// here it does not: the pages are moved by this script, or scroll inside their own container. So the gesture
// is done here: a ring comes down with the finger (.pull in the styles), and the page is reloaded when the
// finger is lifted after it has gone `far` enough down.
const ring = document.createElement('div');
ring.className = 'pull';
document.body.append(ring);
const far = 96;
const atTop = () => (paged ? !current && !lifted(pages[0]) : scroller.scrollTop <= 0);
function pull(down) {
	ring.style.setProperty('--pull', Math.min(1, down / far).toFixed(3));
	ring.classList.toggle('is-ready', down >= far);
}

function place(page, y, opacity) {
	page.style.translate = 'none';
	page.style.transform = `translate3d(0,${y}px,0)`;
	page.style.opacity = opacity;
	placed.add(page);
}
function unplace() {
	placed.forEach((page) => ['translate', 'transform', 'opacity'].forEach((name) => page.style.removeProperty(name)));
	placed.clear();
}
// the turn as far as the finger has taken it: `upper` has come `part` of the way up the screen (0 to 1).
// Phones move the two pages as one strip; on wide screens `upper` covers `lower`, which sinks back and dims.
function turning(lower, upper, part) {
	const h = scroller.clientHeight;
	const strip = phone.matches;
	place(upper, (1 - part) * h, 1);
	place(lower, -lifted(lower) - part * (strip ? h : 0.18 * lower.offsetHeight), strip ? 1 : 1 - 0.7 * part);
}
// the finger has moved by `by` pixels (up is positive)
function drag(by) {
	const page = pages[current];
	const h = scroller.clientHeight;
	if (!touch.turn) {
		const want = lifted(page) + by;
		by = want - lift(page, want); // what the page could not take inside the screen
		if (!by) return;
	}
	const turn = Math.max(current ? -h : 0, Math.min(current < pages.length - 1 ? h : 0, touch.turn + by));
	touch.turn = turn * touch.turn < 0 ? 0 : turn; // back through the start: the page rests before it turns the other way
	touch.side = touch.side || Math.sign(touch.turn); // the way the pages first went under this finger
	if (touch.turn > 0) turning(page, pages[current + 1], touch.turn / h);
	else if (touch.turn < 0) turning(pages[current - 1], page, 1 + touch.turn / h);
	else unplace();
}
function release(e) {
	if (!touch) return;
	const { mine, turn, side, track, down } = touch;
	touch = null;
	if (!mine) return;
	if (down !== null) {
		root.classList.remove('held');
		if (down < far || e.type === 'touchcancel') return pull(0);
		ring.classList.add('is-loading');
		return location.reload();
	}
	// speed of the finger over its last moves, in pixels per millisecond, up is positive; a finger that has stopped has none
	const [a, b] = [track[0], track[track.length - 1]];
	const speed = track.length > 1 && performance.now() - b.at < 80 ? (a.y - b.y) / Math.max(1, b.at - a.at) : 0;
	root.classList.remove('held');
	unplace(); // the pages move on from where the finger left them
	if (!turn) {
		if (Math.abs(speed) < 0.3) return;
		pace(420); // inside a tall page: it runs on a little
		lift(pages[current], lifted(pages[current]) + speed * 240);
		return;
	}
	const dir = Math.sign(turn);
	const part = Math.abs(turn) / scroller.clientHeight;
	// a flick turns the page only the way the pages first went: a finger coming back from a look at the other
	// page must not send the pages on past the one it started from
	const through = (side === dir && speed * dir > 0.3 && Math.abs(turn) > 16) || (part > 0.35 && speed * dir > -0.3);
	go(current + (through ? dir : 0), { ms: Math.round(300 + 480 * (through ? 1 - part : part)) });
}
scroller.addEventListener(
	'touchstart',
	(e) => {
		const t = e.touches[0];
		// in the plain column the browser scrolls, and only a pull at the top is this script's
		const ours = e.touches.length === 1 && !typing() && !zoomed() && (paged || atTop());
		touch = ours ? { x: t.clientX, y: t.clientY, turn: 0, side: 0, down: null, mine: false, track: [] } : null;
	},
	{ passive: true },
);
scroller.addEventListener(
	'touchmove',
	(e) => {
		if (!touch) return;
		const t = e.touches[0];
		if (!touch.mine) {
			const dx = t.clientX - touch.x;
			const dy = t.clientY - touch.y;
			if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
			const pulling = dy > 0 && atTop();
			if (Math.abs(dx) > Math.abs(dy) || (!paged && !(pulling && e.cancelable))) {
				touch = null;
				return;
			}
			touch.mine = true;
			touch.down = pulling ? 0 : null;
			touch.y = t.clientY;
			root.classList.add('held');
		}
		if (e.cancelable) e.preventDefault();
		if (touch.down === null) drag(touch.y - t.clientY);
		else pull((touch.down = Math.max(0, touch.down + t.clientY - touch.y)));
		touch.y = t.clientY;
		touch.track.push({ at: performance.now(), y: t.clientY });
		if (touch.track.length > 4) touch.track.shift();
	},
	{ passive: false },
);
scroller.addEventListener('touchend', release);
scroller.addEventListener('touchcancel', release);

// paged: Tab can land on a link of another page: go to that page. The browser may also move the page
// container on its own while doing so; that is undone. While a form field is being typed in, the
// on-screen keyboard is in charge and nothing is corrected.
scroller.addEventListener('focusin', (e) => {
	const i = pages.indexOf(e.target.closest('.page'));
	if (paged && i >= 0 && i !== current) go(i, { instant: true });
});
scroller.addEventListener('scroll', () => {
	if (!paged || !scroller.scrollTop) return;
	if (typing()) return;
	scroller.scrollTop = 0;
});
scroller.addEventListener('focusout', () => {
	if (paged) scroller.scrollTop = 0;
});

// A note on measuring: a measure taken after a change lays the whole page out again, which on a phone costs
// tens of milliseconds. So everything is measured first and changed after, never one after the other.

// text blocks are set justified once they run to three lines or more on the screen; shorter ones stay left-aligned
const blocks = [...document.querySelectorAll('.tx')];
function justify() {
	const lines = blocks.map((el) => el.getBoundingClientRect().height / (parseFloat(getComputedStyle(el).lineHeight) || 24));
	blocks.forEach((el, i) => el.classList.toggle('j', lines[i] > 2.5));
}

// Phones: a page that would be taller than the screen is squeezed by the fewest of 20 small steps that make it
// fit (tighter rows, slightly smaller type; see --squeeze in the styles). If even the last step does not, it is
// left as designed and is moved inside the screen instead. The step is found for all pages together, by halving
// the steps that are left (five measures of all pages, each page being of its own height).
const STEPS = 20;
function squeeze() {
	const set = (page, n) =>
		n > 0 && n <= STEPS ? page.style.setProperty('--squeeze', (n / STEPS).toFixed(2)) : page.style.removeProperty('--squeeze');
	if (!phone.matches) return;
	// for each page [the fewest steps that may make it fit, the fewest known to]; STEPS + 1: none does
	const range = pages.map((page) => (over(page) > 1 ? [1, STEPS + 1] : [0, 0]));
	while (range.some(([a, b]) => a < b)) {
		const half = range.map(([a, b]) => Math.floor((a + b) / 2));
		range.forEach(([a, b], i) => a < b && set(pages[i], half[i]));
		range.forEach((r, i) => r[0] < r[1] && (over(pages[i]) > 1 ? (r[0] = half[i] + 1) : (r[1] = half[i])));
	}
	range.forEach(([n], i) => set(pages[i], n));
}

// Phones: the match card stands under the Menu button, and the photo of the first page reaches at least 8px under it
// (--card-foot in the styles), so that the text below the photo never runs under the card. Where the first page would
// then no longer fit the screen, the card is left out: the text of the page comes first and is never squeezed for it.
function roomForCard() {
	const last = document.querySelector('.last');
	const first = document.getElementById('top');
	if (!last || !first) return;
	first.style.removeProperty('--card-foot');
	root.classList.remove('card-off');
	if (!phone.matches || getComputedStyle(last).position !== 'absolute') return;
	const foot = last.getBoundingClientRect().bottom - first.getBoundingClientRect().top + 8;
	first.style.setProperty('--card-foot', `${Math.ceil(foot)}px`);
	if (over(first) <= 1) return;
	first.style.removeProperty('--card-foot');
	root.classList.add('card-off');
}

// Lay the pages out. Everything is measured in the plain layout first (pages in a column at their natural
// height). In the plain column the place the reader has reached is kept.
let queued = false;
function layout() {
	queued = false;
	if (typing()) return; // the on-screen keyboard changes the window: leave things as they are
	const into = root.classList.contains('plain') ? scroller.scrollTop - pages[current].offsetTop : 0;
	root.classList.remove('paged');
	pages.forEach((page) => page.style.removeProperty('--squeeze')); // at their natural height, whatever an earlier layout did
	roomForCard();
	squeeze();
	justify(); // the lines as they are shown, squeezed or not (justifying does not change them)
	paged = pages.length > 1 && !low.matches && (phone.matches || pages.every((p) => over(p) < 2));
	root.classList.toggle('paged', paged);
	root.classList.toggle('plain', !paged);
	if (paged) {
		scroller.scrollTop = 0;
		show(current, true);
	} else if (pages.length > 1) {
		scroller.style.scrollBehavior = 'auto'; // at once: a smooth movement would still be under way at the next layout
		scroller.scrollTop = pages[current].offsetTop + into;
		scroller.style.removeProperty('scroll-behavior');
	}
}
const later = unhurried(layout);
function queue() {
	if (queued) return;
	queued = true;
	later();
}
const first = indexOfHash(location.hash);
if (first > 0) current = first;
layout();
addEventListener('resize', queue);
// Once the first page is up, fetch and decode the photos of the other pages, so that no photo has to be
// decoded while its page is sliding in (that is what makes a first pass through the pages stutter).
addEventListener(
	'load',
	unhurried(() =>
		document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
			img.loading = 'eager';
			if (img.decode) img.decode().catch(() => {});
		}),
	),
);
// letters that arrive later (a font still on its way when the page was laid out) change the size of the text
document.fonts?.addEventListener('loadingdone', queue);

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

// The last match card stands in the free space over the text of the first page. A phone makes room for it or leaves
// it out (roomForCard). Where a short window leaves too little of it, a desktop moves the card to the right edge of the
// text column, beside the role line, and drops it only if it is not clear there either.
const card = document.querySelector('.last');
// clear of the text of the first page: of its letters and the button, not of the full width of their lines
function cardClear() {
	const a = card.getBoundingClientRect();
	const range = document.createRange();
	return [...card.parentElement.children].every((el) => {
		if (el === card) return true;
		range.selectNodeContents(el);
		const boxes = el.matches('.btn') ? [el.getBoundingClientRect()] : [...range.getClientRects()];
		return boxes.every((b) => !b.width || a.bottom + 8 <= b.top || a.top >= b.bottom + 8 || a.right + 16 <= b.left || a.left >= b.right + 16);
	});
}
function fitCard() {
	root.classList.remove('card-aside');
	if (phone.matches) return; // a phone makes room for the card or leaves it out
	root.classList.remove('card-off');
	if (getComputedStyle(card).position !== 'absolute') return;
	for (const fit of ['card-aside', 'card-off']) {
		if (cardClear()) return;
		root.classList.add(fit);
	}
}
if (card) {
	let waiting = false;
	const fit = unhurried(() => {
		waiting = false;
		fitCard();
	});
	const refit = () => waiting || ((waiting = true), fit());
	fitCard();
	root.classList.add('card-ready');
	document.fonts?.addEventListener('loadingdone', refit);
	addEventListener('resize', refit);
}

// Changing language the way an iPhone changes a screen (see @view-transition in the styles): each text on the screen,
// and each thing drawn of its own (a frame, a background, a dot of the career line), gets a name from its place in the
// page, which is the same in every language, so the browser pairs the old one with the new one and moves it to its
// new place; a photo whose place depends on the text glides there whole ("pic"). The text of a frame or a button is
// wrapped once in an element of its own (vt-text), so that the frame and the text change each in their own way. On
// the new page what has kept its text (a frame or a dot: its look) and its size is marked "same" (it is simply
// there), what has kept them but not its size "box" (it grows or shrinks to it), any other text "tx" (it softens away
// and the new one comes up). Only what is wholly on the screen is named (a named thing is drawn over everything).
const SAID = 'vt-texts';
let named = [];
const own = (s) => parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderBottomWidth) > 0 || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none';
const drawn = (el, s) =>
	own(s) || ['::before', '::after'].some((p) => !['none', 'normal'].includes(getComputedStyle(el, p).content));
function unname() {
	named.forEach((el) => {
		el.style.removeProperty('view-transition-name');
		el.style.removeProperty('view-transition-class');
	});
	named = [];
}
function nameTexts(old) {
	unname();
	let before = {};
	if (!old) {
		try {
			before = JSON.parse(sessionStorage.getItem(SAID) || '{}');
			sessionStorage.removeItem(SAID);
		} catch {}
	}
	// (a picture has no box of its own, so it does not count as shown; its photo is looked at instead)
	const shown = (el) => el.localName === 'picture' || !el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
	const head = document.querySelector('.top')?.getBoundingClientRect().bottom || 0;
	// a photo is named only where nothing between it and its page cuts it off or masks it (it is drawn whole); a frame
	// that hides what runs over its edges cuts nothing off a photo lying wholly inside it
	const cut = (el, box) => {
		const r = el.getBoundingClientRect();
		for (let a = el.parentElement; a && a !== box; a = a.parentElement) {
			const s = getComputedStyle(a);
			if (s.clipPath !== 'none' || s.maskImage !== 'none') return true;
			if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
			const f = a.getBoundingClientRect();
			if (r.left < f.left - 1 || r.top < f.top - 1 || r.right > f.right + 1 || r.bottom > f.bottom + 1) return true;
		}
		return false;
	};
	// what is drawn over the pages (the header with its shade, the dots, the up arrow) as a whole, so that it stays over
	// them; it crossfades (its marks of the languages change)
	const found = [...document.querySelectorAll('.top, .dots, .home-btn')].filter(shown).map((el, i) => [el, `vt-over-${i}`, '', 'box']);
	// the letters of the languages stay in place over the sliding white mark and change colour as it passes
	document.querySelectorAll('.lang a').forEach((el, i) => shown(el) && found.push([el, `vt-lang-${i}`, '', 'box']));
	const pick = (el, name, box) => {
		if (el.matches('.lang, svg, script, style') || !shown(el)) return;
		if (el.localName === 'img') return cut(el, box) || found.push([el, name, '', 'pic']);
		const text = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
		const s = getComputedStyle(el);
		if (text.length && own(s)) {
			text.forEach((n) => {
				const wrap = document.createElement('vt-text');
				n.replaceWith(wrap);
				wrap.append(n);
			});
		} else if (text.length) return found.push([el, name, el.textContent.trim()]);
		if (drawn(el, s)) found.push([el, name, '']);
		[...el.children].forEach((child, i) => pick(child, `${name}-${i}`, box));
	};
	document.querySelectorAll('.top, #pages > .page').forEach((box) => {
		const b = box.getBoundingClientRect();
		if (b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth) return; // a page off the screen
		const from = found.length;
		[...box.children].forEach((child, i) => pick(child, `vt-${box.id || 'head'}-${i}`, box));
		const top = box.style.getPropertyValue('--y') ? head : 0; // a page moved up runs under the header
		found.splice(from, found.length - from, ...found.slice(from).filter(([el, , , pic]) => {
			const r = el.getBoundingClientRect();
			if (!r.width || !r.height) return false;
			// a photo may reach past the screen; anything else is named only when wholly on it
			if (pic === 'pic') return r.bottom > 0 && r.top < innerHeight && (!top || r.top >= top);
			return r.top >= top && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
		}));
	});
	const now = {};
	const sizes = found.map(([el]) => el.getBoundingClientRect()); // all read before anything is written
	// the size of the letters, for how much a changing text blurs and rises (t1 to t6 in the styles)
	const tiers = found.map(([el]) => {
		const f = parseFloat(getComputedStyle(el).fontSize) || 16;
		return f < 20 ? 't1' : f < 30 ? 't2' : f < 45 ? 't3' : f < 70 ? 't4' : f < 110 ? 't5' : 't6';
	});
	found.forEach(([el, name, text, pic], i) => {
		const r = sizes[i];
		const was = before[name];
		const kept = was && was[0] === text;
		now[name] = [text, r.width, r.height];
		el.style.setProperty('view-transition-name', name);
		el.style.setProperty(
			'view-transition-class',
			pic || (kept && Math.abs(was[1] - r.width) < 0.5 && Math.abs(was[2] - r.height) < 0.5 ? 'same' : kept ? 'box' : `tx ${tiers[i]}`),
		);
		named.push(el);
	});
	if (old) {
		try {
			sessionStorage.setItem(SAID, JSON.stringify(now));
		} catch {}
	}
}
addEventListener('pageswap', (e) => e.viewTransition && nameTexts(true));

// While a change is under way the browser lays it over the whole page: a finger lands on it, not on what is under it,
// and Safari makes no click of such a tap at all. So the tap is read from the finger itself: one that goes down and up
// on the same link or button (another language, Menu) ends the change at once and goes there (a page can change again
// only once its change is over), and the browser's own click of that tap, where it makes one, is let go. Any other
// tap (the language just chosen, an empty spot) leaves the change alone.
let pressed = null; // the link or button a finger went down on while it was under way
let taken = false; // that tap has been acted on
const under = (x, y) =>
	[...document.querySelectorAll('a[href],button')].find((el) => {
		const r = el.getBoundingClientRect();
		return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && getComputedStyle(el).pointerEvents !== 'none' && el.checkVisibility();
	});
addEventListener(
	'pointerdown',
	(e) => {
		taken = false;
		pressed = change && under(e.clientX, e.clientY);
	},
	true,
);
addEventListener(
	'pointerup',
	(e) => {
		const target = pressed;
		pressed = null;
		if (!target || under(e.clientX, e.clientY) !== target) return;
		taken = true;
		if (!change) return target.click(); // the change ended while the finger was down
		change.skipTransition();
		// the browser takes the change down only at its next frame, and a page left before that comes up without a change
		change.finished.finally(() => requestAnimationFrame(() => requestAnimationFrame(() => target.click())));
	},
	true,
);
// (a click from the keyboard has no count of presses: it is never the click of a tap)
addEventListener('click', (e) => taken && e.isTrusted && e.detail && (e.preventDefault(), e.stopPropagation()), true);
addEventListener('pagereveal', (e) => {
	change = e.viewTransition;
	if (!change) return;
	nameTexts(false);
	change.finished.finally(() => {
		change = null;
		unname();
	});
});
