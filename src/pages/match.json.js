// The club's last match as data, at /match.json. The next build takes it from here when TheSportsDB cannot be had
// (match/sync.mjs), so that the site never goes back to an older match than the one it shows.
import match from '../content/match.json';

export const GET = () => new Response(JSON.stringify(match), { headers: { 'Content-Type': 'application/json' } });
