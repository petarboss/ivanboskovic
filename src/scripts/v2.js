// Script of the home page, second design (src/components/v2): the page scrolls on its own; the script only marks
// things. It runs before the page is first drawn (the script is render-blocking, src/layouts/Base.astro).
const root = document.documentElement;
root.classList.add('js');
const sections = [...document.querySelectorAll('main > section[id]')];

// A change of language keeps the place on the page: the section at the top of the window and how far into it the
// window stands are remembered on the way out and found again on the way in. The page then opens as it stood: the
// first screen does not play its opening again (.swap), and what is in view is there at once (.still).
const KEY = 'place';
const place = () => {
	for (const section of sections) {
		const box = section.getBoundingClientRect();
		if (box.bottom > 1) return { id: section.id, into: Math.max(0, -box.top / box.height) };
	}
};
for (const link of document.querySelectorAll('[data-lang]')) {
	link.addEventListener('click', () => {
		try {
			sessionStorage.setItem(KEY, JSON.stringify(place()));
		} catch {}
	});
}
try {
	const kept = JSON.parse(sessionStorage.getItem(KEY));
	sessionStorage.removeItem(KEY);
	const section = kept && document.getElementById(kept.id);
	if (section) {
		root.classList.add('swap', 'still');
		const stand = () => {
			const box = section.getBoundingClientRect();
			scrollTo({ top: scrollY + box.top + kept.into * box.height, behavior: 'instant' });
			for (const block of document.querySelectorAll('.rv:not(.on)')) {
				const at = block.getBoundingClientRect();
				if (at.top < innerHeight && at.bottom > 0) block.classList.add('on');
			}
		};
		stand();
		// the fonts, once in, change the heights a little: the place is taken once more, unless the visitor has moved the page
		let own = true;
		for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, () => (own = false), { once: true, passive: true });
		document.fonts.ready.then(() => own && stand());
		requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('still')));
	}
} catch {}

// the bar gets its ground once the page has moved from its top
const moved = () => root.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', moved, { passive: true });
moved();

// the section in the middle of the window is the one marked in the bar and in the menu
const links = [...document.querySelectorAll('[data-to]')];
const mark = new IntersectionObserver(
	(entries) => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue;
			for (const link of links) {
				if (link.dataset.to === entry.target.id) link.setAttribute('aria-current', 'true');
				else link.removeAttribute('aria-current');
			}
		}
	},
	{ rootMargin: '-45% 0px -55% 0px' },
);
sections.forEach((section) => mark.observe(section));

// each block comes in once, when it is reached
const reveal = new IntersectionObserver(
	(entries) => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue;
			entry.target.classList.add('on');
			reveal.unobserve(entry.target);
		}
	},
	{ rootMargin: '0px 0px -3% 0px', threshold: 0.01 },
);
document.querySelectorAll('.rv').forEach((block) => reveal.observe(block));

// the menu of narrow screens: the button opens and closes it, a choice or Escape closes it
const button = document.getElementById('menu-btn');
const label = button.querySelector('span');
const menu = (open) => {
	root.classList.toggle('menu-open', open);
	button.setAttribute('aria-expanded', String(open));
	label.textContent = open ? button.dataset.close : button.dataset.open;
};
button.addEventListener('click', () => menu(!root.classList.contains('menu-open')));
document.querySelectorAll('.menu a').forEach((link) => link.addEventListener('click', () => menu(false)));
addEventListener('keydown', (e) => e.key === 'Escape' && menu(false));
// a window made wide enough for the row of sections has no menu to leave open
matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && menu(false));

// Contact form (present only when shared.contactEndpoint is set):
// sends the fields as JSON to the form's address and reports the result in the visitor's language.
const form = document.getElementById('contact-form');
if (form) {
	const note = document.getElementById('form-note');
	const send = form.querySelector('button[type="submit"]');
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		const data = Object.fromEntries(new FormData(form));
		data.lang = root.lang;
		send.disabled = true;
		const say = (state) => {
			note.dataset.state = state;
			note.textContent = form.dataset[state];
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
			send.disabled = false;
		}
	});
}
