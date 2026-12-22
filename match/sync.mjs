// Takes FC Bunyodkor's last finished match from TheSportsDB and writes it to src/content/match.json, from which the
// build puts it on the first page; the crests of both clubs are kept in public/crests/ (a club's crest is fetched
// only the first time it plays, and the match is shown without it if TheSportsDB has none). It runs once a day before the build (.github/workflows/dev.yml). When the
// source does not answer or has no such match, the file is left as it was and the script fails, so that the site
// keeps showing what it showed.
//
//   node match/sync.mjs
import { access, mkdir, writeFile } from 'node:fs/promises';

const OUT = new URL('../src/content/match.json', import.meta.url);
const CRESTS = new URL('../public/crests/', import.meta.url);
const API = 'https://www.thesportsdb.com/api/v1/json/123'; // 123 is TheSportsDB's free public key
const CLUB = '139386'; // FC Bunyodkor at TheSportsDB
const LEAGUE = '4794'; // Uzbekistan Super League at TheSportsDB

async function get(url) {
	const response = await fetch(url, { headers: { 'User-Agent': 'ivanboskovic.com last match (once a day)' } });
	if (!response.ok) throw new Error(`${url}: ${response.status}`);
	return response.json();
}

// TheSportsDB's list of the club's last matches is sometimes behind its list of the league's last matches,
// so the later of the two is taken
const [club, league] = await Promise.all([
	get(`${API}/eventslast.php?id=${CLUB}`).then((d) => d.results ?? []),
	get(`${API}/eventspastleague.php?id=${LEAGUE}`).then((d) => d.events ?? []),
]);
const e = [...club, ...league]
	.filter((m) => [m.idHomeTeam, m.idAwayTeam].includes(CLUB))
	.filter((m) => /^\d{4}-\d\d-\d\d$/.test(m.dateEvent ?? '') && /^\d+$/.test(m.intHomeScore ?? '') && /^\d+$/.test(m.intAwayScore ?? ''))
	.sort((a, b) => `${a.dateEvent} ${a.strTime ?? ''}`.localeCompare(`${b.dateEvent} ${b.strTime ?? ''}`))
	.at(-1);
if (!e) throw new Error('TheSportsDB: no finished match of the club');

// a crest as TheSportsDB's 100-pixel picture, saved under the club's number; only a real PNG of sensible size is kept
async function crest(id, url) {
	if (!/^\d+$/.test(id ?? '') || !/^https:\/\/[a-z0-9.-]+\.thesportsdb\.com\/[\w./-]+\.png$/.test(url ?? '')) return null;
	const file = new URL(`${id}.png`, CRESTS);
	const path = `/crests/${id}.png`;
	if (await access(file).then(() => true, () => false)) return path;
	try {
		const response = await fetch(`${url}/tiny`, { headers: { 'User-Agent': 'ivanboskovic.com last match (once a day)' } });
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
	home: { name: e.strHomeTeam, goals: Number(e.intHomeScore), club: e.idHomeTeam === CLUB, crest: await crest(e.idHomeTeam, e.strHomeTeamBadge) },
	away: { name: e.strAwayTeam, goals: Number(e.intAwayScore), club: e.idAwayTeam === CLUB, crest: await crest(e.idAwayTeam, e.strAwayTeamBadge) },
};
await writeFile(OUT, `${JSON.stringify(match, null, '\t')}\n`);
console.log(`match.json: ${match.date} ${match.home.name} ${match.home.goals}:${match.away.goals} ${match.away.name}`);
