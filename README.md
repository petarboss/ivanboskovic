# Sajt Ivana Boškovića (ivanboskovic.com)

Lični sajt fudbalskog trenera Ivana Boškovića. Jedna stranica od šest ekrana koji se smjenjuju jedan po jedan, na tri jezika (engleski, ruski, crnogorski), uz kratku stranicu o privatnosti za svaki jezik.

Sajt je statički: pri izgradnji nastaju gotovi HTML, CSS i JS fajlovi. Na serveru rade **dva mala kontejnera**:

| Kontejner | Šta radi | Mreža |
|---|---|---|
| `ivanboskovic-web` | nginx, služi gotove fajlove | samo `ivanboskovic_inside`, zatvorena mreža bez izlaza |
| `ivanboskovic-tunnel` | cloudflared, sopstveni Cloudflare tunel sajta | `ivanboskovic_inside` i `ivanboskovic_outside` (izlaz ka Cloudflare-u) |

Oba su odvojena od ostalih kontejnera na serveru: nisu ni na jednoj tuđoj mreži, ne objavljuju nijedan port i ne dijele nijedan folder. Do sajta se dolazi isključivo preko https-a, kroz Cloudflare. Node se koristi samo tokom izgradnje i nije dio gotove slike.

## Adrese

| Adresa | Sadržaj |
|---|---|
| `/` | engleski |
| `/ru/` | ruski |
| `/mne/` | crnogorski |
| `/privacy/`, `/ru/privacy/`, `/mne/privacy/` | stranica o privatnosti |

Stare adrese GoDaddy sajta (`/about`, `/contact`, `/privacy-policy`) preusmjeravaju se na odgovarajuće mjesto na novom sajtu.

## Gdje je šta

| Putanja | Šta je tu |
|---|---|
| `src/content/site.js` | **svi tekstovi** na sva tri jezika, linkovi, prekidač kontakt forme |
| `src/assets/img/` | fotografije (izvorni fajlovi; izgradnja pravi AVIF, WebP i JPEG u više veličina) |
| `src/components/` | po jedna komponenta za svaki ekran, zaglavlje, stranica o privatnosti |
| `src/layouts/Base.astro` | zajednički okvir stranice (`<head>`, jezici, fontovi) |
| `src/styles/site.css` | sav izgled |
| `src/scripts/site.js` | ponašanje (označavanje aktivne sekcije, meni na telefonu, poravnanje teksta, uklapanje stranica na telefonu) |
| `src/lib/typo.js` | obrada teksta: nazivi koji se ne lome, dijeljenje riječi na kraju reda |
| `public/fonts/` | fontovi (Sofia Sans Extra Condensed, Golos Text; promjenljive verzije sa Fontsource-a, licenca OFL 1.1: jedan fajl po pismu nosi sve debljine), služe se sa samog sajta |
| `deploy/` | Dockerfile, nginx konfiguracija, skripta za provjeru |
| `worker/` | slanje poruka iz kontakt forme (Cloudflare Worker; ne ulazi u sliku sajta) |
| `match/` | posljednja utakmica kluba za prvu stranicu (vidi „Posljednja utakmica“) |
| `cloudflare/` | isti sajt kako ga servira Cloudflare (Worker sa statičkim fajlovima), vidi „Cloudflare“ |
| `docker-compose.yml` | oba kontejnera i njihove mreže |
| `.env` | token tunela (pravi se na serveru, nije u gitu ni u slici); uzorak je `.env.example` |

## Izmjena tekstova

Svi tekstovi su u `src/content/site.js`. Engleski je odobreni izvornik; ruski i crnogorski su njegovi prevodi.

U tekstu se koriste tri oznake:

- `[[FC Sutjeska]]` je naziv koji se nikad ne lomi u dva reda;
- `(( ... ))` je duži naziv koji na računaru ostaje cio, a na telefonu smije da pređe u novi red, npr. `(([[FC Sutjeska]] Nikšić))`;
- `~` je razmak na kojem se red ne lomi, npr. `in~2010`.

Dijeljenje riječi na kraju reda radi se pri izgradnji (u tekst se ubacuju meke crtice), pa je isto u svakom pregledaču i na sva tri jezika. Dijele se samo obične riječi od najmanje 8 slova; nazivi i riječi sa velikim početnim slovom se ne dijele.

Poslije izmjene: izgraditi sliku ponovo i pokrenuti kontejner (vidi dolje).

## Izmjena fotografija

Fotografije se mijenjaju tako što se u `src/assets/img/` stavi novi fajl **pod istim imenom**:

| Fajl | Gdje se vidi | Preporuka |
|---|---|---|
| `hero.jpg` | prvi ekran, desno od teksta | položena 3:2, najmanje 2400 px široka; lice između 46% i 74% širine i između 11% i 75% visine, pogled ulijevo |
| `honours-1.jpg` | Honours, lijevo od teksta (na telefonu iznad teksta) | položena 3:2, najmanje 1600 px široka; osoba u sredini kadra ili malo desno od nje |
| `honours-2.jpg` | Honours, desno od teksta (na telefonu ispod teksta) | isto; osoba u sredini kadra |
| `contact.jpg` | posljednji ekran (Contact), desno od teksta (na telefonu iznad teksta) | položena, najmanje 2400 px široka, osoba u lijevoj trećini kadra |
| `portrait.jpg` | Career path | kvadrat ili 4:5, najmanje 1200 px: glava i ramena na ravnoj tamnoj pozadini. Bez okvira, blago zaobljenih uglova, visok koliko i tekst pored njega |

Fotografije sa terena nemaju okvir: osoba ostaje osvijetljena, a sve oko nje prelazi u boju stranice. To rade dva sloja u `src/styles/site.css` (odjeljak „Photos“), a svaka fotografija ima svojih nekoliko brojeva (klase `.pa` i `.pb` na ekranu Honours, `.end-pic` na posljednjem ekranu): `object-position` određuje koji dio fotografije ostaje u kadru, `--cx` i `--cy` gdje pada svjetlo (tu treba da je osoba), `--rx` i `--ry` dokle svjetlo seže, a `--l`, `--r`, `--t` i `--b` koliko se široko gubi svaka ivica. Za nove fotografije te vrijednosti najčešće treba podesiti. Portret (`.portrait`) zadržava svoju pozadinu; nema okvir, samo blago zaobljene uglove.

**Prvi ekran i lice.** Fotografija prvog ekrana je postavljena tako da nijedan tekst ne pada preko lica. Na računaru stoji uz desnu ivicu i nikad nije šira od tri četvrtine ekrana, pa lice počinje desno od kolone teksta. Na telefonu lice stoji desno od funkcije i prvog reda imena, od zaglavlja do pred dno prvog reda imena. Račun u stilovima (`.hero-img`) polazi od toga gdje je lice u kadru: od 46% do 74% širine, kosa na 11%, brada na 75% visine. Nova fotografija sa drugačijim kadrom traži da se ti brojevi u stilovima promijene.

**Kako su sadašnje fotografije obrađene** (izvornici nijesu u projektu): sve su uvećane dva puta i izoštrene. Na `hero.jpg` je zid sa logotipima iza Ivana potamnjen i približen boji sajta, a on sam nije diran. Na `portrait.jpg` je crveni dres prebojen u plavo, a bijela pozadina zamijenjena tamnom. `contact.jpg` i `honours-1.jpg` su produženi preko ivice izvornog kadra (trava dolje, tama gore), da kadar ne završava uz samu osobu. Na `contact.jpg` su popravljeni kontrast i boje. `honours-1.jpg` nosi oznaku championat.asia u donjem desnom uglu; oznaka nije uklanjana. Na računaru se vidi, a na telefonu je kadar uži pa ostaje van njega.

**Znakovi profila** na posljednjem ekranu su u `src/assets/icons/`: `transfermarkt.svg` je zvanični logo Transfermarkta sveden na jednu boju (natpis bez okvira), a `instagram.svg` je znak Instagrama iz zbirke Simple Icons. Oba su zaštićeni znakovi svojih vlasnika i ovdje služe samo kao veze ka profilima. Boju uzimaju od teksta (`fill:currentColor`).

## Posljednja utakmica

Na prvoj stranici stoji kartica sa posljednjom odigranom utakmicom Bunyodkora: datum, pa oba kluba jedan ispod drugog, svaki sa grbom i golovima; Bunyodkor u žutoj boji, golovi strane koja je izgubila prigušeni. Stoji gore, ispod menija, providna i uokvirena kao dugme Menu: na računaru poravnata sa tekstom po lijevoj ivici, datum lijevo od klubova; na telefonu iste širine kao dugme Menu, sa kratkim datumom (9 Dec) i klubovima po prva tri slova (SUR, BUN), pored lica, ne preko njega. Na ruskoj stranici klubovi su ćirilicom (spisak klubova lige u `src/content/site.js`, `hero.clubs`). Ne pomjera ostatak stranice. Gdje nizak prozor ne ostavlja dovoljno mjesta iznad teksta, skripta (`src/scripts/site.js`) na telefonu prvo skloni datum pa karticu, a na računaru karticu pomjeri na desnu ivicu kolone teksta, pored reda „Head coach“. Podatak se uzima sa TheSportsDB-a (besplatni javni ključ) skriptom `match/sync.mjs`, koja ga upisuje u `src/content/match.json`, a grbove čuva u `public/crests/` (grb koji već postoji u folderu ne preuzima se ponovo; ako ga TheSportsDB nema, kartica je bez njega); izgradnja ga stavlja u samu stranicu, pa ga svi posjetioci vide isto i niko od njih ništa ne pokreće. Na GitHub-u se to radi pri svakoj objavi i jednom dnevno, u 05:00 UTC (6 ujutru po podgoričkom vremenu zimi, 7 ljeti; raspored GitHub pokreće sa podrazumijevane grane, `main`). Skripta prihvata samo završenu utakmicu sa datumom do danas i imenima klubova od 1 do 40 znakova, a starija utakmica nikad ne zamjenjuje noviju. Ako TheSportsDB ne odgovori, ostaje utakmica upisana u repozitorijumu, a ostatak sajta se svejedno objavljuje. Besplatni ključ daje po jednu utakmicu po listi (lista kluba i lista lige), pa poslije gostovanja koje nije posljednja utakmica kola kartica može pokazivati raniju utakmicu; pouzdano rješenje je plaćeni ključ. Za drugi klub mijenjaju se brojevi kluba i lige na vrhu skripte.

## Ikonica sajta

Ikonica je monogram IB u slovima naslova (Sofia Sans Extra Condensed), tamna slova na žutom zaobljenom kvadratu. Fajlovi su u `public/`: `icon.svg` (slova su pretvorena u putanje, pa ne zavise od fonta), `favicon.ico` (16, 32 i 48 px) i `apple-touch-icon.png` (180 px, za početni ekran telefona). Pregledači ikonicu dugo pamte: ako se ikada mijenja, novom fajlu treba dati novo ime (i upisati ga u `src/layouts/Base.astro`), inače se stara vidi još danima.

## Kontakt forma

Poruke iz forme šalje mali program kod Cloudflare-a (Worker `ivanboskovic-contact`, kod je u `worker/`). On radi na adresi `/api/contact` ispred sajta, pa ti zahtjevi do kontejnera i ne dolaze. Poruku prosljeđuje kao e-mail preko usluge Cloudflare Email Sending na adresu vlasnika; adresa posjetioca ide u „Reply-To“, pa odgovor na pismo ide posjetiocu. Ništa se ne čuva i ništa se ne zapisuje.

Forma šalje polja `name`, `email`, `message`, `website` (zamka za automatske prijave, ljudi je ne vide) i `lang` kao JSON, metodom POST, na adresu iz `contactEndpoint`. Odgovor sa statusom 2xx forma prikazuje kao uspjeh, sve ostalo kao grešku. Dok je forma prikazana, stranica o privatnosti ima i dva pasusa o podacima iz forme.

Worker odbija sve što ne dolazi sa stranice samog sajta (403), nepotpuna polja i neispravnu adresu (422) i više od tri poruke u minuti od istog posjetioca (429). Kad pošta odbije poruku, odgovara sa 502 i u odgovoru navodi razlog (oznaku greške Cloudflare-a).

### Postavljanje

Radi se jednom, na Cloudflare nalogu na kojem je domen:

1. **Compute → Email Service → Email Sending → Onboard Domain**, izabrati `ivanboskovic.com`, pa **Done**. Cloudflare sam dodaje DNS zapise na poddomenu `cf-bounce`; zapisi pošte samog domena (MX) se ne diraju. Ako domen nema DMARC zapis, dodaje se `v=DMARC1; p=reject;`: ako sa domena pošta ide i sa nekog drugog mjesta, taj zapis prvo postaviti na `p=none`.
2. **Compute → Email Service → Email Routing → Destination Addresses**: upisati adresu na koju poruke treba da stižu i potvrditi je linkom iz pisma koje Cloudflare pošalje. Na besplatnom planu slanje ide samo na potvrđene adrese.
3. Na računaru sa Node.js-om, iz foldera `worker/`:

```bash
npx wrangler login
npx wrangler deploy
printf '%s' 'ADRESA' | npx wrangler secret put CONTACT_TO   # ADRESA = adresa iz koraka 2, isto napisana; ne upisuje se ni u jedan fajl
```

Ako forma javlja grešku, a Worker odgovara sa 502 i oznakom `E_RECIPIENT_PLAN_RESTRICTED`, adresa u `CONTACT_TO` nije među potvrđenim adresama (korak 2) ili nije isto napisana.

Poslije izmjene `worker/contact.js` dovoljno je ponoviti `npx wrangler deploy`. Adrese na kojima Worker radi (`dev.ivanboskovic.com/api/contact` i `ivanboskovic.com/api/contact`) i adresa pošiljaoca (`form@ivanboskovic.com`) stoje u `worker/wrangler.jsonc`.

### Sakrivanje forme

U `src/content/site.js` postaviti `contactEndpoint: ''` i izgraditi sliku ponovo. Tada na ekranu Contact ostaju naslov, rečenica i dva velika dugmeta, a stranica o privatnosti ne pominje formu.

## Izgradnja i pokretanje

Potrebno: Docker sa Compose dodatkom.

```bash
docker compose build          # gradi sliku sajta
docker compose up -d web      # samo sajt, bez tunela
docker compose up -d          # sajt i tunel (traži token u .env)
docker compose ps
```

Na serveru na kojem radi i neki drugi compose projekat koristiti puni oblik, koji ne zavisi od trenutnog foldera ni od promjenljivih `COMPOSE_FILE` i `COMPOSE_PROJECT_NAME`:

```bash
docker compose -p ivanboskovic -f /opt/ivanboskovic/docker-compose.yml up -d web
```

Oba kontejnera rade kao obični korisnici, sa fajl sistemom samo za čitanje i bez ijedne Linux privilegije (`cap_drop: ALL`). Slika sajta se pravi na zvaničnoj `nginx/nginx-unprivileged:stable-alpine-slim`; nginx u njoj radi sa dva radna procesa, bez obzira na broj jezgara servera.

### Mreže

- `ivanboskovic_inside` je `internal`: Docker joj ne daje put ni do jedne druge mreže ni do interneta. Na njoj su samo `web` i `tunnel`.
- `ivanboskovic_outside` je obična mreža na kojoj je samo `tunnel`; preko nje cloudflared izlazi ka Cloudflare-u.

Posljedica: nginx kontejner ne može ni do interneta ni do drugih kontejnera, a od svih kontejnera do njega može samo tunel. Token tunela ima samo `tunnel` kontejner. Sa samog servera kontejneri su dostupni po svojoj adresi (tako radi provjera ispod); spolja nisu.

### Tunel

Sajt ima svoj Cloudflare tunel, nezavisan od ostalih tunela na serveru. Token tunela stoji u fajlu `.env` pored `docker-compose.yml`:

```bash
install -m 600 /dev/null .env
nano .env          # jedna linija: TUNNEL_TOKEN=<token>
docker compose up -d
```

- Rute tunela u Cloudflare-u pokazuju na `http://ivanboskovic-web:8080`.
- `tunnel` se pokreće tek kad je `web` zdrav, a sam je `healthy` kad je povezan sa Cloudflare-om.
- Bez tokena se pokreće samo `web` (`docker compose up -d web`); `tunnel` bez tokena ne može da radi.

Token se nikad ne ispisuje. Zato ne pokretati `docker compose config`, `docker inspect ivanboskovic-tunnel` bez `--format` ni `cat .env` tamo gdje izlaz neko vidi.

### Provjera

Sa servera, direktno prema kontejneru:

```bash
IP=$(docker inspect ivanboskovic-web --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}')
sh deploy/smoke-test.sh http://$IP:8080 https://ivanboskovic.com
```

Skripta ispisuje PASS ili FAIL za svaku provjeru i na kraju `ALL CHECKS PASSED`. Druga adresa je javna adresa sajta: na njoj se provjerava da slanje poruka iz forme odgovara (Worker radi ispred kontejnera, pa se kroz sam kontejner ne vidi). Bez nje se ta jedna provjera preskače, uz liniju `SKIP`.

Sa samo javnom adresom (`sh deploy/smoke-test.sh https://dev.ivanboskovic.com`) sajt se provjerava onako kako ga posjetioci tamo dobijaju; izostaju provjere na koje odgovara samo kontejner.

Izmjereno na 2 vCPU, bez preuzimanja paketa i slika: `npm ci` 4 s, izgradnja 12 s, najviše oko 550 MB memorije. Prva izgradnja na serveru traje duže, jer preuzima pakete (oko 285 MB) i osnovne slike. Gotov sajt ima oko 1,5 MB.

### Rad bez Dockera (samo za razvoj)

Potreban je Node 22.23.4 ili noviji.

```bash
npm ci
npm run dev      # lokalni pregled na http://localhost:4321
npm run build    # gotovi fajlovi u dist/
```

## Cloudflare

Sajt služi Cloudflare, bez servera, u dvije kopije, svaka kao Worker samo sa statičkim fajlovima (takvi zahtjevi su besplatni i bez ograničenja): `ivanboskovic-site` na `dev.ivanboskovic.com`, sa grane `dev`, i `ivanboskovic-site-prod` na `ivanboskovic.com`, sa grane `main` (od 22.12.2026; do tada je `ivanboskovic.com` služio server). Izmjene se rade i gledaju na dev-u; na `ivanboskovic.com` idu tek kad ih vlasnik odobri (spajanje `dev` u `main`).

| Fajl | Šta je tu |
|---|---|
| `cloudflare/wrangler.jsonc` | oba Workera i adrese na kojima rade (`prod` je okruženje `--env prod`) |
| `cloudflare/_headers` | ista zaglavlja kao iz nginx-a (CSP, keš, HSTS, `noindex` na dev-u); izmjenu unijeti i u `deploy/nginx/`, smoke-test provjerava oba mjesta |
| `cloudflare/_redirects` | stare adrese GoDaddy sajta |
| `cloudflare/prepare.sh` | stavlja u `cloudflare/dist/` fajlove iz slike koju server servira, pa Cloudflare dobija tačno iste fajlove |

**Objava je automatska.** Kod je i na GitHub-u (`petarboss/ivanboskovic`, privatan). Svako guranje na granu `dev` objavljuje dev, svako guranje na `main` objavljuje `ivanboskovic.com`, a jednom dnevno (zbog posljednje utakmice) objavljuju se obje kopije, svaka sa svoje grane. Sve to radi `.github/workflows/publish.yml` na GitHub-ovim računarima: izgradi sliku istim Dockerfile-om kao server, pokrene je i provjeri (`deploy/smoke-test.sh`), pa tek ako sve provjere prođu uzme njene fajlove (`cloudflare/prepare.sh`), objavi ih komandom `wrangler deploy` (tačna verzija, zapisana u workflow-u) i još jednom provjeri sajt na javnoj adresi. Za to repo ima dvije tajne: `CLOUDFLARE_API_TOKEN` (token sa predloškom „Edit Cloudflare Workers“, samo za ovaj nalog i zonu) i `CLOUDFLARE_ACCOUNT_ID`. Server gura na GitHub ključem koji važi samo za ovaj repo (`~/.ssh/ivanboskovic_deploy`, ime `github-ivanboskovic` u `~/.ssh/config`). Grana `main` je odobreno stanje: na nju ide samo ono što je vlasnik odobrio.

Ručna objava, ako GitHub nije dostupan (računar sa Node.js-om i nalogom na kojem je domen):

```bash
sh cloudflare/prepare.sh                                                          # na serveru
rm -rf ~/Desktop/ivanboskovic-cloudflare      # stara kopija; inače scp nove fajlove stavi u podfolder
scp -P 9229 -r oldguard@SERVER:/opt/ivanboskovic/cloudflare ~/Desktop/ivanboskovic-cloudflare
cd ~/Desktop/ivanboskovic-cloudflare && npx wrangler deploy                      # dev; za ivanboskovic.com: npx wrangler deploy --env prod
```

Prvi `deploy` sam pravi DNS zapis i sertifikat za `dev.ivanboskovic.com`; zapis za to ime ne smije već postojati. `ivanboskovic.com` ima rutu `ivanboskovic.com/*` na postojećem DNS zapisu domena: Worker odgovara prije adrese na koju zapis pokazuje, pa zapis mora ostati (proxied). `www.ivanboskovic.com` preusmjerava na `ivanboskovic.com` pravilo u Cloudflare-u (Rules → Redirect Rules, „www na ivanboskovic.com“), pravo na https adresu. Kontejneri sajta na serveru (`ivanboskovic-web`, `ivanboskovic-tunnel`) zaustavljeni su 22.12.2026, kad je Cloudflare preuzeo obje adrese; server služi još samo za izgradnju i provjeru (dolje), a `docker compose -p ivanboskovic -f /opt/ivanboskovic/docker-compose.yml up -d` ih vraća. Poruke iz forme na obje adrese obrađuje Worker `ivanboskovic-contact`, jer njegove rute na `/api/contact` imaju prednost. Jedina razlika od nginx-a: `/ru` šalje na `/ru/` sa 307 umjesto 301.

## Bezbjednost

- **Samo https.** Posjetilac koji dođe preko http-a preusmjerava se na https (nginx, prema zaglavlju `X-Forwarded-Proto` koje šalje Cloudflare), a zaglavlje `Strict-Transport-Security` (godinu dana, bez poddomena) kaže pregledaču da ubuduće koristi samo https.
- **Izolacija.** Nijedan od dva kontejnera nije na mreži nekog drugog kontejnera i nijedan ne objavljuje port, pa nema puta ni od njih ka ostalim kontejnerima ni spolja ka njima. nginx kontejner nema ni izlaz na internet. Jedini saobraćaj ka spolja je od cloudflared-a ka Cloudflare-u. Ostaje ono što važi za svaki Docker kontejner: može da otvori vezu ka portovima koje sam server sluša na svim adresama (npr. SSH). Ako i to treba zatvoriti, rješava se firewall pravilom na mrežnim mostovima ova dva kontejnera.
- nginx šalje strogu `Content-Security-Policy`: sve što stranice koriste dolazi sa samog sajta, bez inline skripti i stilova i bez drugih hostova. Fajl: `deploy/nginx/security-headers.conf`.
- Ako se kasnije doda nešto što se učitava sa drugog hosta, taj host mora da se dozvoli u CSP-u, inače će ga pregledač blokirati. To važi i za Cloudflare opcije koje ubacuju skripte u stranicu (Rocket Loader, automatski ubačen Web Analytics). Preporuka je da ostanu isključene za ovaj host.
- Adresa koja nije `ivanboskovic.com` (npr. `dev.ivanboskovic.com`) dobija zaglavlje `X-Robots-Tag: noindex, nofollow`, pa je pretraživači ne indeksiraju.
- Verzija cloudflared-a je zadata u `docker-compose.yml` (`image: cloudflare/cloudflared:...`). Nova verzija se uzima izmjenom te linije i komandom `docker compose up -d tunnel`.
- `npm audit` prijavljuje umjerene nalaze u paketu `css-what` (dolazi preko `svgo`, zavisnosti Astra). Ti paketi rade samo tokom izgradnje, nad fajlovima ovog projekta; u gotovoj slici ih nema.

## Napomene o izgledu

- Tekst koji pređe dva reda poravnava se obostrano; kraći ostaje lijevo. To radi skripta, pri učitavanju i pri promjeni veličine prozora.
- Na telefonu se lista stranica po stranica, a stranice prate prst kao jedna traka: sljedeća je odmah ispod trenutne, ništa se ne prekriva i ne tamni. Može se stati na pola, a kad se prst digne, stranice sjedaju na bližu, ili na onu ka kojoj je prst zamahnuo. Stranica koja bi bila viša od ekrana zbija se u sitnim koracima dok ne stane (`--squeeze` u stilovima: gušći redovi, sitnija slova; na Career path se smanjuju slog teksta, portret i naslov). Ako ni sasvim zbijena ne stane (vrlo mali telefoni), ostaje kako je crtana i pomjera se unutar ekrana prije nego što dođe sljedeća. Povlačenje nadolje na samom vrhu sajta osvježava stranicu: sa prstom se spušta krug, a kad se prst digne pošto je prešao oko 100 tačaka, stranica se učitava ponovo. To radi skripta sajta (`pull()` u `src/scripts/site.js`), jer pregledači svoje osvježavanje povlačenjem nude samo tamo gdje se skroluje sam dokument, a ovdje stranice pomjera skripta.
- Linije na ekranu Honours su kazneni prostor u stvarnim mjerama, okrenut za 45 stepeni i razvučen na stranicu. Na tom ekranu su i dvije fotografije: na računaru jedna izlazi sa lijeve, a druga sa desne ivice ekrana, sa tekstom između njih; na telefonu je jedna iznad, a druga ispod teksta.
- Listanje. Prikazuje se jedna stranica. Na širokom ekranu sljedeća klizi odozdo preko trenutne, koja pri tome tone i tamni; na telefonu se stranice pomjeraju kao jedna traka. Mijenjaju se samo `transform` i `opacity`, pa pokret ide preko grafičke kartice. Na svakoj stranici osim prve, na dnu ekrana po sredini stoji poluprovidno dugme sa strelicom koje vraća na prvu stranicu; meni na vrhu počinje stavkom „Home“. Točkić, trackpad, tastatura, meni i tačke sa strane idu korak po korak (`step()` i `go()` u `src/scripts/site.js`); jedan zamah na trackpadu je jedan korak, ma koliko dugo trajao njegov rep. Na širokom ekranu to važi kad svaka stranica staje u prozor; ako neka ne staje, i u vrlo niskom prozoru, sajt je obična kolona koja se slobodno skroluje. Trajanje i kriva pokreta su `--dur` i `--ease` u stilovima.
- Crnogorska verzija nosi oznaku jezika `cnr`. Google u `hreflang` oznakama prepoznaje samo dvoslovne kodove jezika, a crnogorski takav kod nema, pa tu jednu oznaku zanemaruje. Stranica se i dalje indeksira kao i ostale.
