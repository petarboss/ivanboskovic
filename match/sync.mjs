// Takes FC Bunyodkor's last finished match from TheSportsDB and writes it to src/content/match.json, from which the
// build puts it on the first page. It runs once a day before the build (.github/workflows/dev.yml). When the
// source does not answer or has no such match, the file is left as it was and the script fails, so that the site
// keeps showing what it showed.
//
//   node match/sync.mjs
import { writeFile } from 'node:fs/promises';

const OUT = new URL('../src/content/match.json', import.meta.url);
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

const match = {
	date: e.dateEvent,
	home: { name: e.strHomeTeam, goals: Number(e.intHomeScore), club: e.idHomeTeam === CLUB },
	away: { name: e.strAwayTeam, goals: Number(e.intAwayScore), club: e.idAwayTeam === CLUB },
};
await writeFile(OUT, `${JSON.stringify(match, null, '\t')}\n`);
console.log(`match.json: ${match.date} ${match.home.name} ${match.home.goals}:${match.away.goals} ${match.away.name}`);
