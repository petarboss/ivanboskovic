// Typography helper used by every text on the site.
//
// Markup understood in the content strings (src/content/site.js):
//   [[FC Sutjeska]]   a name that must never be split across lines (one unbreakable unit;
//                     punctuation right after it is pulled inside, so it can never start a line)
//   (( ... ))         a longer name that stays whole on desktop but may wrap on phones,
//                     e.g. (([[FC Sutjeska]] Nikšić))
//   ~                 non-breaking space, e.g. in~2010
//
// Hyphenation is done here, at build time, by putting soft hyphens into ordinary words.
// The browser then breaks words only at those points (CSS: hyphens: manual), so the text
// wraps the same way in every browser and in every language, including Montenegrin,
// for which browsers ship no hyphenation dictionary.
import hyphenEn from 'hyphen/en-us/index.js';
import hyphenRu from 'hyphen/ru/index.js';
import hyphenHr from 'hyphen/hr/index.js';

const SHY = '\u00AD';
// Montenegrin uses the Croatian patterns: the same Latin script and ijekavian word forms
const HYPHENATE = { en: hyphenEn.hyphenateSync, ru: hyphenRu.hyphenateSync, cnr: hyphenHr.hyphenateSync };

// Only ordinary words of 6+ letters are hyphenated, with at least 3 letters left on each side (fewer break points
// left wide gaps between words in justified text, most of all in Russian on phones).
const MIN_WORD = 6;
const MIN_SIDE = 3;

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function softHyphens(text, lang) {
	const hyphenate = HYPHENATE[lang];
	if (!hyphenate) return text;
	// the last word of a block is never hyphenated, so a block cannot end on a word fragment
	const lastWordStart = text.search(/\p{L}+[^\p{L}]*$/u);
	return text.replace(new RegExp(`\\p{L}{${MIN_WORD},}`, 'gu'), (word, offset) => {
		if (offset === lastWordStart) return word;
		if (word[0] !== word[0].toLowerCase()) return word; // names and sentence openers stay whole
		const parts = hyphenate(word, { minWordLength: MIN_WORD }).split(SHY);
		let out = '';
		let done = 0;
		parts.forEach((part, i) => {
			if (i > 0) {
				const left = done;
				const right = word.length - done;
				out += left >= MIN_SIDE && right >= MIN_SIDE ? SHY : '';
			}
			out += part;
			done += part.length;
		});
		return out;
	});
}

/** Turns a content string into safe HTML with unbreakable names, non-breaking spaces and soft hyphens. */
export function t(source, lang) {
	const text = escapeHtml(String(source));
	// split into plain text and [[unbreakable]] units (with the punctuation that follows them)
	const pieces = text.split(/(\[\[.+?\]\][,.;:!?»“”)]*)/u);
	const lastPlain = pieces.reduce((last, p, i) => (i % 2 === 0 && /\p{L}/u.test(p) ? i : last), -1);
	return pieces
		.map((piece, i) => {
			if (i % 2 === 1) {
				const [, name, after] = piece.match(/^\[\[(.+?)\]\](.*)$/u);
				return `<span class="nb">${name}${after}</span>`;
			}
			// only the very last plain piece of the block ends the block
			const plain = i === lastPlain ? softHyphens(piece, lang) : softHyphens(piece + ' x', lang).slice(0, -2);
			return plain;
		})
		.join('')
		.replace(/\(\((.+?)\)\)/gu, '<span class="nbw">$1</span>')
		.replace(/~/g, '&nbsp;');
}

/** Plain text for attributes (alt, aria-label, meta): the same string without any markup. */
export function plain(source) {
	return String(source)
		.replace(/\(\((.+?)\)\)/gu, '$1')
		.replace(/\[\[(.+?)\]\]/gu, '$1')
		.replace(/~/g, ' ');
}
