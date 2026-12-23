// Takes FC Bunyodkor's last finished match from TheSportsDB and writes it to src/content/match.json, from which the
// build puts it on the first page and into the site's own /match.json (src/pages/match.json.js); the crests of both
// clubs are kept in public/crests/ (a crest already in the folder is not fetched again, and the match is shown
// without one if there is none to be had). It runs before every build on GitHub (.github/workflows/publish.yml): on
// every push and once a day. When TheSportsDB does not answer, or gives nothing that passes the checks below, the
// match the site shows now is taken instead (ADDRESS/match.json), so that a build never puts an older match back in
// place of the one visitors see. A match older than the one in the file never replaces it. The script fails only
// when neither gives a match, and the file is then left as it was.
//
//   [ADDRESS=https://ivanboskovic.com] node match/sync.mjs
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../src/content/match.json', import.meta.url);
const CRESTS = new URL('../public/crests/', import.meta.url);
const API = 'https://www.thesportsdb.com/api/v1/json/123'; // 123 is TheSportsDB's free public key
const CLUB = '139386'; // FC Bunyodkor at TheSportsDB
const LEAGUE = '4794'; // Uzbekistan Super League at TheSportsDB
// the site this build is for, as the workflow names it; without it only TheSportsDB is asked
const SITE = /^https:\/\/[a-z0-9.-]+$/.test(process.env.ADDRESS ?? '') ? process.env.ADDRESS : '';
const HEADERS = { 'User-Agent': 'ivanboskovic.com last match' };
const WAIT = 20_000; // the longest a request may take, in milliseconds

async function get(url) {
	const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(WAIT) });
	if (!response.ok) throw new Error(`${url}: ${response.status}`);
	return response.json();
}

// a club's name as text: the few HTML entities the source may send are read, spaces trimmed; one to 40 characters
const ENTITIES = { amp: '&', quot: '"', '#39': "'", apos: "'", lt: '<', gt: '>' };
const text = (s) => String(s ?? '').replace(/&(amp|quot|#39|apos|lt|gt);/g, (_, k) => ENTITIES[k]).replace(/\s+/g, ' ').trim();
const named = (s) => text(s).length >= 1 && text(s).length <= 40;
const today = new Date().toISOString().slice(0, 10);
const dated = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && d <= today;

// TheSportsDB. A match that counts: the club plays in it, it has been played (a date not after today, both scores,
// and if the source gives a status, a finished one), and both clubs have a sensible name. The free key gives one
// match per list: the club's list is sometimes behind the league's, so the later of the two is taken. A crest is
// TheSportsDB's 100-pixel picture.
const played = (m) =>
	[m.idHomeTeam, m.idAwayTeam].includes(CLUB) &&
	dated(m.dateEvent) &&
	/^\d{1,2}$/.test(m.intHomeScore ?? '') &&
	/^\d{1,2}$/.test(m.intAwayScore ?? '') &&
	(!m.strStatus || /^(FT|AET|PEN|Match Finished)$/i.test(m.strStatus)) &&
	named(m.strHomeTeam) &&
	named(m.strAwayTeam);
async function fromTheSportsDB() {
	const [club, league] = await Promise.all([
		get(`${API}/eventslast.php?id=${CLUB}`).then((d) => d.results ?? []),
		get(`${API}/eventspastleague.php?id=${LEAGUE}`).then((d) => d.events ?? []),
	]);
	const e = [...club, ...league]
		.filter(played)
		.sort((a, b) => `${a.dateEvent} ${a.strTime ?? ''}`.localeCompare(`${b.dateEvent} ${b.strTime ?? ''}`))
		.at(-1);
	if (!e) throw new Error('TheSportsDB: no finished match of the club');
	const picture = (url) => (/^https:\/\/[a-z0-9.-]+\.thesportsdb\.com\/[\w./-]+\.png$/.test(url ?? '') ? `${url}/tiny` : null);
	const side = (id, name, score, badge) => ({ id, name: text(name), goals: Number(score), club: id === CLUB, picture: picture(badge) });
	return {
		date: e.dateEvent,
		sides: [side(e.idHomeTeam, e.strHomeTeam, e.intHomeScore, e.strHomeTeamBadge), side(e.idAwayTeam, e.strAwayTeam, e.intAwayScore, e.strAwayTeamBadge)],
	};
}

// The match the site shows now, as an earlier run of this script wrote it; it is checked the same way.
async function fromTheSite() {
	const url = `${SITE}/match.json`;
	const m = await get(url);
	const side = (s) => {
		const crest = s?.crest ?? null;
		const sound = named(s?.name) && Number.isInteger(s.goals) && s.goals >= 0 && s.goals <= 99 && typeof s.club === 'boolean';
		if (!sound || (crest !== null && !/^\/crests\/\d+\.png$/.test(crest))) throw new Error(`${url}: not a match`);
		return { id: crest?.match(/\d+/)[0], name: text(s.name), goals: s.goals, club: s.club, picture: crest && `${SITE}${crest}` };
	};
	if (!dated(m?.date)) throw new Error(`${url}: not a match`);
	return { date: m.date, sides: [side(m.home), side(m.away)] };
}

const found = await fromTheSportsDB().catch((error) => {
	if (!SITE) throw error;
	console.log(`${error.message}; taking the match that ${SITE} shows`);
	return fromTheSite();
});

const shown = await readFile(OUT, 'utf8').then(JSON.parse, () => null);
if (shown?.date > found.date) {
	console.log(`match.json: kept ${shown.date}, the source gave the older ${found.date}`);
	process.exit(0);
}

// a crest is saved under the club's number; one already in the folder is used as it is, and of a fetched one only a
// real PNG of sensible size is kept
async function crest({ id, picture }) {
	if (!/^\d+$/.test(id ?? '')) return null;
	const file = new URL(`${id}.png`, CRESTS);
	const path = `/crests/${id}.png`;
	if (await access(file).then(() => true, () => false)) return path;
	if (!picture) return null;
	try {
		const response = await fetch(picture, { headers: HEADERS, signal: AbortSignal.timeout(WAIT) });
		const png = Buffer.from(await response.arrayBuffer());
		if (!response.ok || png.length > 200_000 || !png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return null;
		await mkdir(CRESTS, { recursive: true });
		await writeFile(file, png);
		return path;
	} catch {
		return null;
	}
}

const [home, away] = await Promise.all(found.sides.map(async (s) => ({ name: s.name, goals: s.goals, club: s.club, crest: await crest(s) })));
const match = { date: found.date, home, away };
await writeFile(OUT, `${JSON.stringify(match, null, '\t')}\n`);
console.log(`match.json: ${match.date} ${home.name} ${home.goals}:${away.goals} ${away.name}`);
