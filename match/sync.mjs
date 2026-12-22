// Takes FC Bunyodkor's last finished match from TheSportsDB and writes it to src/content/match.json, from which the
// build puts it on the first page; the crests of both clubs are kept in public/crests/ (a crest already in the folder
// is not fetched again, and the match is shown without one if TheSportsDB has none). It runs before every build on
// GitHub (.github/workflows/dev.yml): on every push and once a day. When the source does not answer, or gives
// nothing that passes the checks below, the file is left as it was and the script fails, so that the site keeps
// showing what it showed; a match older than the one in the file never replaces it.
//
//   node match/sync.mjs
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../src/content/match.json', import.meta.url);
const CRESTS = new URL('../public/crests/', import.meta.url);
const API = 'https://www.thesportsdb.com/api/v1/json/123'; // 123 is TheSportsDB's free public key
const CLUB = '139386'; // FC Bunyodkor at TheSportsDB
const LEAGUE = '4794'; // Uzbekistan Super League at TheSportsDB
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

// a match that counts: the club plays in it, it has been played (a date not after today, both scores, and if the
// source gives a status, a finished one), and both clubs have a sensible name
const today = new Date().toISOString().slice(0, 10);
const played = (m) =>
	[m.idHomeTeam, m.idAwayTeam].includes(CLUB) &&
	/^\d{4}-\d\d-\d\d$/.test(m.dateEvent ?? '') &&
	m.dateEvent <= today &&
	/^\d{1,2}$/.test(m.intHomeScore ?? '') &&
	/^\d{1,2}$/.test(m.intAwayScore ?? '') &&
	(!m.strStatus || /^(FT|AET|PEN|Match Finished)$/i.test(m.strStatus)) &&
	named(m.strHomeTeam) &&
	named(m.strAwayTeam);

// TheSportsDB's free key gives one match per list: the club's list is sometimes behind the league's, so the later
// of the two is taken
const [club, league] = await Promise.all([
	get(`${API}/eventslast.php?id=${CLUB}`).then((d) => d.results ?? []),
	get(`${API}/eventspastleague.php?id=${LEAGUE}`).then((d) => d.events ?? []),
]);
const e = [...club, ...league]
	.filter(played)
	.sort((a, b) => `${a.dateEvent} ${a.strTime ?? ''}`.localeCompare(`${b.dateEvent} ${b.strTime ?? ''}`))
	.at(-1);
if (!e) throw new Error('TheSportsDB: no finished match of the club');

const shown = await readFile(OUT, 'utf8').then(JSON.parse, () => null);
if (shown?.date > e.dateEvent) {
	console.log(`match.json: kept ${shown.date}, TheSportsDB gave the older ${e.dateEvent}`);
	process.exit(0);
}

// a crest as TheSportsDB's 100-pixel picture, saved under the club's number; only a real PNG of sensible size is kept
async function crest(id, url) {
	if (!/^\d+$/.test(id ?? '') || !/^https:\/\/[a-z0-9.-]+\.thesportsdb\.com\/[\w./-]+\.png$/.test(url ?? '')) return null;
	const file = new URL(`${id}.png`, CRESTS);
	const path = `/crests/${id}.png`;
	if (await access(file).then(() => true, () => false)) return path;
	try {
		const response = await fetch(`${url}/tiny`, { headers: HEADERS, signal: AbortSignal.timeout(WAIT) });
		const png = Buffer.from(await response.arrayBuffer());
		if (!response.ok || png.length > 200_000 || !png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return null;
		await mkdir(CRESTS, { recursive: true });
		await writeFile(file, png);
		return path;
	} catch {
		return null;
	}
}

const match = {
	date: e.dateEvent,
	home: { name: text(e.strHomeTeam), goals: Number(e.intHomeScore), club: e.idHomeTeam === CLUB, crest: await crest(e.idHomeTeam, e.strHomeTeamBadge) },
	away: { name: text(e.strAwayTeam), goals: Number(e.intAwayScore), club: e.idAwayTeam === CLUB, crest: await crest(e.idAwayTeam, e.strAwayTeamBadge) },
};
await writeFile(OUT, `${JSON.stringify(match, null, '\t')}\n`);
console.log(`match.json: ${match.date} ${match.home.name} ${match.home.goals}:${match.away.goals} ${match.away.name}`);
