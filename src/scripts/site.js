// Behaviour of the site. Without it the pages are a column that scrolls and the links work; the Menu button of
// phones and the sending of the form need it.
//
// Two ways of moving between the pages:
// - paged: one page is shown at a time. Wheel, trackpad, keys, the menu and the dots move one step at a
//   time; under a finger the pages follow it and settle on a page when it is lifted.
//   On wide screens the next page slides up over the current one, which sinks back a little and dims. On phones
//   (and on tablets held upright, which share the layout of phones: `phone` below) the pages move as one strip, the next page directly under the current one; a page taller than the phone
//   screen is first squeezed and then drawn smaller as a whole (--squeeze and --zoom in the styles), each page by
//   what it needs; only a page that would have to be drawn too small is left as designed, and what does not fit of
//   it is reached by moving the page itself up (--y) before the next page comes.
// - plain: an ordinary column that the browser scrolls: in a very low window, and on a wide screen where some page
//   would not show whole (wide screens have no way of showing a page in parts).

const root = document.documentElement;
const scroller = document.getElementById('pages');
const pages = [...document.querySelectorAll('.page')];
const marks = [...document.querySelectorAll('[data-to]')];
const langLinks = [...document.querySelectorAll('[data-lang]')];
const card = document.querySelector('.last');
// the layout of phones: a narrow screen, or a tall one up to 1100px wide (a tablet held upright); the same boundary as
// in the styles (src/styles/site.css) and for the photos (src/lib/screens.js)
const phone = matchMedia('(max-width:860px),(max-width:1100px) and (orientation:portrait)');
const low = matchMedia('(max-height:540px)');
let current = 0;
let paged = false;

// highlight the section link and the page dot of the page on screen; keep that page in the language links; the
// button back to the first page shows on every other page
function mark(i) {
	current = i;
	const page = pages[i];
	root.classList.toggle('away', i > 0);
	marks.forEach((a) => {
		if (a.dataset.to === page.id) a.setAttribute('aria-current', 'true');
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
function lift(page, y, room = over(page)) {
	y = Math.max(0, Math.min(room, y));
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
	const room = pages.map(over); // measured once, before anything is changed
	pages.forEach((p, n) => {
		if (instant || (n !== i && n !== from)) p.style.transition = 'none';
		p.classList.toggle('is-current', n === i);
		p.classList.toggle('is-before', n < i);
		lift(p, n < i ? Infinity : n > i || top ? 0 : lifted(p), room[n]);
	});
	void scroller.offsetHeight;
	pages.forEach((p) => p.style.removeProperty('transition'));
	mark(i);
}

// paged: go to page i. `top`: a link was followed, so the page is shown from its top, and the keyboard goes on from
// that page; `ms`: see pace()
function go(i, { instant = false, top = false, ms = 0 } = {}) {
	i = Math.max(0, Math.min(pages.length - 1, i));
	pace(ms);
	if (i === current && !instant) {
		if (top) lift(pages[i], 0);
	} else {
		show(i, instant, top);
		const id = pages[i].id;
		history.replaceState(null, '', id && id !== 'top' ? `#${id}` : location.pathname + location.search);
	}
	// The next Tab must not land on a page that has been left (which would bring that page back): after a link, or
	// when the place the keyboard was at is on another page, it goes on from the page on screen.
	const at = document.activeElement;
	if (top || (scroller.contains(at) && !pages[i].contains(at))) pages[i].focus({ preventScroll: true });
}

// paged: one step forward or back (wheel, keys): first to the rest of a page taller than the screen, then to the next page
function step(dir) {
	const page = pages[current];
	const room = dir > 0 ? over(page) - lifted(page) : lifted(page);
	if (room < 2) return go(current + dir);
	pace();
	lift(page, lifted(page) + dir * Math.min(room, scroller.clientHeight * 0.8));
}

// plain: the page across the middle of the screen is the page on screen (a page taller than the screen too)
if (pages.length > 1) {
	const io = new IntersectionObserver((entries) => entries.forEach((e) => !paged && e.isIntersecting && mark(pages.indexOf(e.target))), {
		root: scroller,
		rootMargin: '-50% 0px',
	});
	pages.forEach((p) => io.observe(p));
}

// phone menu
const menuButton = document.getElementById('menu-btn');
function menu(open) {
	document.body.classList.toggle('menu-open', open);
	// while the menu is open, the page behind it can be neither reached with the keyboard nor read out
	document.querySelectorAll('#pages, .home-btn, .dots').forEach((el) => (el.inert = open));
	menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
	menuButton.querySelector('span').textContent = open ? menuButton.dataset.close : menuButton.dataset.open;
}
if (menuButton) {
	menuButton.addEventListener('click', () => menu(!document.body.classList.contains('menu-open')));
	document.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => menu(false)));
	// a phone turned on its side, or a window made wider, has no Menu button to close the menu with
	phone.addEventListener('change', () => menu(false));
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

// Keyboard. Paged: arrows and Page Up/Down move one step, Home/End go to the first/last page, and a key held down
// counts once. Plain (also the privacy page): the column moves as a document does in a browser, a few lines for an
// arrow and most of a screen for Page Up/Down. With the menu open, Escape closes it and the pages behind it stay
// where they are.
document.addEventListener('keydown', (e) => {
	if (document.body.classList.contains('menu-open')) {
		if (e.key !== 'Escape') return;
		menu(false);
		return menuButton.focus();
	}
	if (e.target.closest('input,textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
	const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
	const end = { Home: 0, End: pages.length - 1 }[e.key];
	if (!dir && end === undefined) return;
	e.preventDefault();
	if (!paged) {
		const top = dir ? dir * (e.key.startsWith('Arrow') ? 64 : scroller.clientHeight * 0.85) : end ? scroller.scrollHeight : -scroller.scrollHeight;
		scroller.scrollBy({ top, behavior: e.repeat ? 'instant' : 'auto' });
	} else if (e.repeat) return;
	else if (dir) step(dir);
	else go(end, { top: true });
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
		const area = e.target.closest('textarea');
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
const typing = () => Boolean(document.activeElement?.matches('input,textarea'));
const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;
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
	root.classList.remove('held');
	if (down !== null) {
		if (down < far || e.type === 'touchcancel') return pull(0);
		ring.classList.add('is-loading');
		return location.reload();
	}
	// speed of the finger over its last moves, in pixels per millisecond, up is positive; a finger that has stopped has none
	const [a, b] = [track[0], track[track.length - 1]];
	const speed = track.length > 1 && performance.now() - b.at < 80 ? (a.y - b.y) / Math.max(1, b.at - a.at) : 0;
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
		if (touch?.mine) release({ type: 'touchcancel' }); // a second finger: the pages settle as if the first had been lifted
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
	if (paged && scroller.scrollTop && !typing()) scroller.scrollTop = 0;
});
scroller.addEventListener('focusout', () => {
	if (paged) scroller.scrollTop = 0;
	if (waiting) queue();
});

// A note on measuring: a measure taken after a change lays the whole page out again, which on a phone costs
// tens of milliseconds. So each step below changes all it has to change and then measures all it has to measure,
// never element by element.

// text blocks are set justified once they run to three lines or more on the screen; shorter ones stay left-aligned
const blocks = [...document.querySelectorAll('.tx')];
function justify() {
	// offsetHeight, like the line height of the styles, is in the sizes of the element itself, also where a page is drawn smaller
	const lines = blocks.map((el) => el.offsetHeight / (parseFloat(getComputedStyle(el).lineHeight) || 24));
	blocks.forEach((el, i) => el.classList.toggle('j', lines[i] > 2.5));
}

// A page that would be taller than the screen is squeezed by the fewest of 20 small steps that make it fit (tighter
// rows, slightly smaller type; see --squeeze in the styles). On a phone that shows the pages one at a time, a page
// that the last step still leaves too tall is then drawn smaller as a whole, by the fewest hundredths that make it
// fit (--zoom in the styles). So the size of the letters is found page by page, and a page with much on it does not
// make the others smaller. Only a page that would have to be drawn smaller than SMALLEST is left as designed, and is
// moved inside the screen instead. A wide screen draws nothing smaller: there the pages become a plain column (see
// layout()).
const STEPS = 20;
const SMALLEST = 0.7;
const ZOOMS = Math.round((1 - SMALLEST) * 100);
// For each page the fewest of `most` steps that make it fit the screen (0: it fits as it is, most + 1: none does);
// set(page, n) puts a page at step n. The steps are found for all pages together, by halving the steps that are left
// (five measures of all pages, each page being of its own height).
function fewest(most, set) {
	// for each page [the fewest steps that may make it fit, the fewest known to]
	const range = pages.map((page) => (over(page) > 1 ? [1, most + 1] : [0, 0]));
	while (range.some(([a, b]) => a < b)) {
		const half = range.map(([a, b]) => Math.floor((a + b) / 2));
		range.forEach(([a, b], i) => a < b && set(pages[i], half[i]));
		range.forEach((r, i) => r[0] < r[1] && (over(pages[i]) > 1 ? (r[0] = half[i] + 1) : (r[1] = half[i])));
	}
	range.forEach(([n], i) => set(pages[i], n));
	return range.map(([n]) => n);
}
// a page as designed: neither squeezed nor drawn smaller
const unset = (page) => ['--squeeze', '--zoom'].forEach((name) => page.style.removeProperty(name));
function squeeze() {
	const tight = (page, n) =>
		n > 0 && n <= STEPS ? page.style.setProperty('--squeeze', (n / STEPS).toFixed(2)) : page.style.removeProperty('--squeeze');
	const small = (page, n) =>
		n > 0 && n <= ZOOMS ? page.style.setProperty('--zoom', (1 - n / 100).toFixed(2)) : page.style.removeProperty('--zoom');
	const tall = fewest(STEPS, tight).map((n) => n > STEPS); // the pages that the last step leaves too tall
	if (!tall.includes(true) || pages.length < 2 || !phone.matches || low.matches || !CSS.supports('zoom', '0.9')) return;
	tall.forEach((is, i) => is && tight(pages[i], STEPS));
	fewest(ZOOMS, small).forEach((n, i) => n > ZOOMS && unset(pages[i]));
}

// The last match card stands in the free space over the text of the first page.
// Phones: the card stands under the Menu button, and the photo of the first page reaches at least 8px under it
// (--card-foot in the styles), so that the text below the photo never runs under the card. Where the first page would
// then no longer fit the screen, the card is left out: the text of the page comes first and is never squeezed for it.
function roomForCard() {
	if (!card) return;
	const page = pages[0];
	page.style.removeProperty('--card-foot');
	root.classList.remove('card-off', 'card-aside');
	if (!phone.matches || getComputedStyle(card).position !== 'absolute') return;
	const foot = card.getBoundingClientRect().bottom - page.getBoundingClientRect().top + 8;
	page.style.setProperty('--card-foot', `${Math.ceil(foot)}px`);
	if (over(page) <= 1) return;
	page.style.removeProperty('--card-foot');
	root.classList.add('card-off');
}
// Wide screens, once the pages are laid out: where a short window leaves too little of the card clear of the text, the
// card moves to the right edge of the text column, beside the role line, and is dropped only if it is not clear there
// either. Clear of the text: of the boxes of its lines and of the button.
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
	if (!card || phone.matches || getComputedStyle(card).position !== 'absolute') return;
	for (const fit of ['card-aside', 'card-off']) {
		if (cardClear()) return;
		root.classList.add(fit);
	}
}

// Phones: the boxes of the text on the first page are of the same size in every language (data-fit and --fit in the
// styles), so that the photo and the facts under it stand where they stand in any language. The letters of a box they
// would run out of are made smaller, those of all boxes of the same name alike: a row (white-space:nowrap), or a
// name that is never split, too long by its width, a text that would take more lines than its box of a set height
// (data-fit-lines) holds by a few hundredths at a time. The same on the other pages for what must stay whole on the
// narrowest phones: a club, a country, a word of a heading, the plate beside the profiles.
const fitted = [...document.querySelectorAll('[data-fit]')];
function fit() {
	const scale = {};
	if (!phone.matches) return;
	for (let round = 0; round < 12; round++) {
		const need = {};
		fitted.forEach((el) => {
			const tall = 'fitLines' in el.dataset && el.scrollHeight > el.clientHeight + 1;
			const r = Math.min(el.clientWidth / el.scrollWidth, tall ? 0.96 : 1);
			need[el.dataset.fit] = Math.min(need[el.dataset.fit] ?? 1, r);
		});
		const short = Object.keys(need).filter((k) => need[k] < 1);
		if (!short.length) return;
		short.forEach((k) => (scale[k] = (scale[k] ?? 1) * need[k] - 0.003));
		fitted.forEach((el) => el.dataset.fit in scale && el.style.setProperty('--fit', scale[el.dataset.fit].toFixed(3)));
	}
}

// Lay the pages out. Everything is measured in the plain layout first (pages in a column at their natural
// height). In the plain column the place the reader has reached is kept. While a form field is being typed in, the
// on-screen keyboard changes the window: the layout waits until the field is left.
// Paged or plain: plain in a very low window, and on a wide screen where a page, even squeezed, would not show whole
// between the header and the foot of the screen (a phone moves such a page inside the screen instead).
let queued = false;
let waiting = false;
function layout() {
	queued = false;
	waiting = typing();
	if (waiting) return;
	const into = root.classList.contains('plain') ? scroller.scrollTop - pages[current].offsetTop : 0;
	root.classList.remove('paged');
	root.classList.add('plain');
	pages.forEach(unset); // at their natural height, whatever an earlier layout did
	fitted.forEach((el) => el.style.removeProperty('--fit')); // and their letters at their full size
	roomForCard();
	squeeze();
	paged = pages.length > 1 && !low.matches && (phone.matches || pages.every((page) => over(page) <= 1));
	// a wide screen that shows the pages as a column shows them as designed, not squeezed
	if (!phone.matches && !paged) pages.forEach(unset);
	fit();
	justify(); // the lines as they are shown, squeezed or not (justifying does not change them)
	root.classList.toggle('paged', paged);
	root.classList.toggle('plain', !paged);
	if (paged) {
		scroller.scrollTop = 0;
		show(current, true);
	} else if (pages.length > 1) {
		scroller.style.scrollBehavior = 'auto'; // at once: a smooth movement would still be under way at the next layout
		scroller.scrollTop = pages[current].offsetTop + into;
		scroller.style.removeProperty('scroll-behavior');
		mark(current);
	}
	fitCard();
}
function queue() {
	if (queued) return;
	queued = true;
	requestAnimationFrame(layout);
}
// a page can be given the place of the keyboard (see go()) without being a stop of the Tab key itself
pages.forEach((page) => (page.tabIndex = -1));
const opened = indexOfHash(location.hash);
if (opened > 0) current = opened;
layout();
if (card) root.classList.add('card-ready');
addEventListener('resize', queue);
// letters that arrive later (a font still on its way when the page was laid out) change the size of the text; Safari
// does not always tell of a font that has come, so the page is laid out again also once all fonts asked for are there
document.fonts?.addEventListener('loadingdone', queue);
document.fonts?.ready.then(queue);

// Changing language: only the letters change, so only they fade, all of them at the same pace: out on the old page
// while the new one is on its way, in on the new one. Each element fades from or to its own colour (one fading towards
// the colour of an element round it that is fading too would come out later than the rest); the icons keep theirs, and
// the photos, frames, lines and the background stay as they are. The letters fade in only if the new page is not on the
// screen yet: a browser that has shown it before this script ran keeps it as it is. A page the browser kept is shown
// again at once on Back. Less motion asked for: the page simply changes.
const CHANGE = 'lang-change';
const still = matchMedia('(prefers-reduced-motion: reduce)');
let fading = [];
function ink(out) {
	if (still.matches) return;
	// on the new page, a colour on its way (the mark of the page opened) is taken as it will be when it gets there
	if (!out && window.CSSTransition) document.getAnimations().forEach((a) => a instanceof CSSTransition && a.finish());
	const els = [...document.body.querySelectorAll('*:not(.box, .box *, svg *)'), document.body];
	const colours = els.map((el) => getComputedStyle(el).color);
	const timing = out ? { duration: 300, easing: 'ease-in', fill: 'forwards' } : { duration: 800, easing: 'ease' };
	fading = els.map((el, i) => {
		const steps = el instanceof SVGElement ? [colours[i], colours[i]] : out ? [colours[i], 'transparent'] : ['transparent', colours[i]];
		return el.animate({ color: steps }, timing);
	});
}
try {
	if (sessionStorage.getItem(CHANGE)) {
		sessionStorage.removeItem(CHANGE);
		if (!performance.getEntriesByType('paint').length) ink(false);
	}
} catch {}
langLinks.forEach((a) =>
	a.addEventListener('click', (e) => {
		if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.hasAttribute('aria-current')) return;
		try {
			sessionStorage.setItem(CHANGE, '1');
		} catch {}
		ink(true);
	}),
);
addEventListener('pageshow', (e) => e.persisted && fading.forEach((a) => a.cancel()));

// Contact form (present only when shared.contactEndpoint is set):
// sends the fields as JSON to the form's address and reports the result in the visitor's language.
const form = document.getElementById('contact-form');
if (form) {
	const note = document.getElementById('form-note');
	const button = form.querySelector('button[type="submit"]');
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		const data = Object.fromEntries(new FormData(form));
		data.lang = root.lang;
		button.disabled = true;
		// the note is one more line on the page: the page is laid out again, so that it still fits the screen
		const say = (state) => {
			note.dataset.state = state;
			note.textContent = form.dataset[state];
			queue();
		};
		say('sending');
		try {
			const response = await fetch(form.action, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(data),
				signal: AbortSignal.timeout?.(20000), // an answer that never comes is a failure, not an endless "Sending"
			});
			if (!response.ok) throw new Error(String(response.status));
			form.reset();
			say('sent');
		} catch {
			say('failed');
		} finally {
			button.disabled = false;
		}
	});
}
