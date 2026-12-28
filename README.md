# Sajt Ivana Boškovića (ivanboskovic.com)

Lični sajt fudbalskog trenera Ivana Boškovića. Jedna stranica od šest ekrana koji se smjenjuju jedan po jedan, na tri jezika (engleski, ruski, crnogorski), uz kratku stranicu o privatnosti za svaki jezik.

Sajt je statički: pri izgradnji nastaju gotovi HTML, CSS i JS fajlovi, a posjetiocima ih služi Cloudflare (vidi „Cloudflare“). Servera nema: izgradnju, provjeru i objavu radi GitHub pri svakom guranju koda. Node se koristi samo tokom izgradnje.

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
| `src/scripts/site.js` | ponašanje (listanje stranica, meni na telefonu, poravnanje teksta, uklapanje stranica u ekran, slanje forme); izgradnja je umanjuje (`astro.config.mjs`) |
| `src/scripts/theme.js` | tamni i svijetli sajt: prekidač pored jezika i pamćenje izbora (v. „Tamni i svijetli sajt“); izgradnja je umanjuje |
| `src/lib/typo.js` | obrada teksta: nazivi koji se ne lome, dijeljenje riječi na kraju reda |
| `public/fonts/` | fontovi sa Fontsource-a, služe se sa samog sajta, licenca OFL 1.1: Sofia Sans Extra Condensed za naslove (promjenljiva verzija, jedan fajl po pismu nosi sve debljine) i Manrope za tekst (promjenljiva verzija, isto jedan fajl po pismu) |
| `deploy/` | izgradnja (Dockerfile), mali nginx koji gotove fajlove služi samo za provjeru prije objave, skripta za provjeru |
| `worker/` | slanje poruka iz kontakt forme (Cloudflare Worker; ne ulazi u sliku sajta) |
| `match/` | posljednja utakmica kluba za prvu stranicu (vidi „Posljednja utakmica“) |
| `cloudflare/` | sve što određuje kako Cloudflare služi sajt: zaglavlja, preusmjerenja, podešavanje Workera, alat za objavu (vidi „Cloudflare“) |
| `.github/workflows/publish.yml` | automatska objava |

## Izmjena tekstova

Svi tekstovi su u `src/content/site.js`. Engleski je odobreni izvornik; ruski i crnogorski su njegovi prevodi.

U tekstu se koriste tri oznake:

- `[[FC Sutjeska]]` je naziv koji se nikad ne lomi u dva reda;
- `(( ... ))` je duži naziv koji na računaru ostaje cio, a na telefonu smije da pređe u novi red, npr. `(([[FC Sutjeska]] Nikšić))`;
- `~` je razmak na kojem se red ne lomi, npr. `in~2010`.

Dijeljenje riječi na kraju reda radi se pri izgradnji (u tekst se ubacuju meke crtice), pa je isto u svakom pregledaču i na sva tri jezika. Dijele se samo obične riječi od najmanje 8 slova; nazivi i riječi sa velikim početnim slovom se ne dijele.

Poslije izmjene: gurnuti je na granu `dev`; za nekoliko minuta je na `dev.ivanboskovic.com` (vidi „Cloudflare“).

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

**Prvi ekran na svijetlom sajtu.** Zid iza Ivana je taman, pa bi na bijeloj stranici stajao kao tamno polje, a na telefonu bi pod njim ostao i tekst. Zato se na svijetlom sajtu ista fotografija prikazuje bez zida: preko nje ide maska sa njegovim obrisom, `src/assets/img/hero-mask.webp` (1600 px široka, crna i providna; neprovidno je ono što ostaje). Obris je izvučen iz same `hero.jpg`, pa **nova fotografija prvog ekrana traži i novi obris**, istog odnosa stranica kao fotografija. Tamni sajt masku ne učitava. Na telefonu tamna jakna na tamnom sajtu ide pod drugi red imena; na svijetlom su i slova tamna, pa fotografija ostaje cijela do brade, a jakna ispod nje blijedi u svijetao obris preko kojeg se drugi red imena čita.

**Kako su sadašnje fotografije obrađene** (izvornici nijesu u projektu): sve su uvećane dva puta i izoštrene. Na `hero.jpg` je zid sa logotipima iza Ivana potamnjen i približen boji sajta, a on sam nije diran. Na `portrait.jpg` je crveni dres prebojen u plavo, a bijela pozadina zamijenjena tamnom. `contact.jpg` i `honours-1.jpg` su produženi preko ivice izvornog kadra (trava dolje, tama gore), da kadar ne završava uz samu osobu. Na `contact.jpg` su popravljeni kontrast i boje. `honours-1.jpg` nosi oznaku championat.asia u donjem desnom uglu; oznaka nije uklanjana. Na računaru se vidi, a na telefonu je kadar uži pa ostaje van njega.

**Znakovi profila** na posljednjem ekranu su u `src/assets/icons/`: `transfermarkt.svg` je zvanični logo Transfermarkta sveden na jednu boju (natpis bez okvira), a `instagram.svg` je znak Instagrama iz zbirke Simple Icons. Oba su zaštićeni znakovi svojih vlasnika i ovdje služe samo kao veze ka profilima. Boju uzimaju od teksta (`fill:currentColor`).

## Posljednja utakmica

Na prvoj stranici stoji kartica sa posljednjom odigranom utakmicom Bunyodkora: datum, pa oba kluba jedan ispod drugog, svaki sa grbom i golovima; Bunyodkor u žutoj boji, golovi strane koja je izgubila prigušeni. Stoji gore, ispod menija, providna i uokvirena kao dugme Menu: na računaru poravnata sa tekstom po lijevoj ivici, datum lijevo od klubova; na telefonu iste širine kao dugme Menu, sa kratkim datumom (9 Dec) i klubovima po prva tri slova (SUR, BUN), pored lica, ne preko njega. Na ruskoj stranici klubovi su ćirilicom (spisak klubova lige u `src/content/site.js`, `hero.clubs`). Ne pomjera ostatak stranice. Gdje nizak prozor ne ostavlja dovoljno mjesta iznad teksta, skripta (`src/scripts/site.js`) na telefonu prvo skloni datum pa karticu, a na računaru karticu pomjeri na desnu ivicu kolone teksta, pored reda „Head coach“. Podatak se uzima sa TheSportsDB-a (besplatni javni ključ) skriptom `match/sync.mjs`, koja ga upisuje u `src/content/match.json`, a grbove čuva u `public/crests/` (grb koji već postoji u folderu ne preuzima se ponovo; ako ga TheSportsDB nema, kartica je bez njega); izgradnja ga stavlja u samu stranicu, pa ga svi posjetioci vide isto i niko od njih ništa ne pokreće. Na GitHub-u se to radi pri svakoj objavi i jednom dnevno, u 05:00 UTC (6 ujutru po podgoričkom vremenu zimi, 7 ljeti; raspored GitHub pokreće sa podrazumijevane grane, `main`). Skripta prihvata samo završenu utakmicu sa datumom do danas i imenima klubova od 1 do 40 znakova, a starija utakmica nikad ne zamjenjuje noviju. Fajl u repozitorijumu je samo polazna vrijednost: GitHub ga pri objavi ne upisuje nazad. Zato sajt posljednju utakmicu daje i kao podatak, na adresi `/match.json`: ako TheSportsDB ne odgovori ili ne da ispravan podatak, skripta uzima utakmicu (i grbove) koju sajt u tom trenutku prikazuje, pa objava nikad ne vraća stariju utakmicu od one koju posjetioci već vide. Tek ako ni to ne uspije, objavljuje se utakmica upisana u repozitorijumu; ostatak sajta se objavljuje u svakom slučaju. Besplatni ključ daje po jednu utakmicu po listi (lista kluba i lista lige), pa poslije gostovanja koje nije posljednja utakmica kola kartica može pokazivati raniju utakmicu; pouzdano rješenje je plaćeni ključ. Za drugi klub mijenjaju se brojevi kluba i lige na vrhu skripte.

## Ikonica sajta

Ikonica je monogram IB u slovima naslova (Sofia Sans Extra Condensed), tamna slova na žutom zaobljenom kvadratu. Fajlovi su u `public/`: `icon.svg` (slova su pretvorena u putanje, pa ne zavise od fonta), `favicon.ico` (16, 32 i 48 px) i `apple-touch-icon.png` (180 px, za početni ekran telefona). Pregledači ikonicu dugo pamte: ako se ikada mijenja, novom fajlu treba dati novo ime (i upisati ga u `src/layouts/Base.astro`), inače se stara vidi još danima.

## Kontakt forma

Poruke iz forme šalje mali program kod Cloudflare-a (Worker `ivanboskovic-contact`, kod je u `worker/`). On radi na adresi `/api/contact`, ispred Workera koji služi sajt. Poruku prosljeđuje kao e-mail preko usluge Cloudflare Email Sending na adresu vlasnika; adresa posjetioca ide u „Reply-To“, pa odgovor na pismo ide posjetiocu. Ništa se ne čuva i ništa se ne zapisuje.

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

U `src/content/site.js` postaviti `contactEndpoint: ''` i objaviti izmjenu. Tada na ekranu Contact ostaju naslov, rečenica i dva velika dugmeta, a stranica o privatnosti ne pominje formu.

## Izgradnja i provjera

GitHub ovo radi sam pri svakoj objavi (vidi „Cloudflare“). Na računaru sa Dockerom (Linux) isto se radi ovako, iz foldera projekta:

```bash
docker build -f deploy/Dockerfile -t ivanboskovic-site:local .
docker run -d --rm --name ivanboskovic-check ivanboskovic-site:local
IP=$(docker inspect ivanboskovic-check --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}')
sh deploy/smoke-test.sh http://$IP:8080 https://ivanboskovic.com
docker stop ivanboskovic-check
```

Slika se gradi u dva koraka: Node pravi fajlove sajta, a u gotovoj slici su samo ti fajlovi i mali nginx (radi kao običan korisnik, na portu 8080) koji ih služi za provjeru. Kontejner ne objavljuje nijedan port; skripta mu prilazi po njegovoj adresi. Obje osnovne slike su zapisane tačnom verzijom na vrhu `deploy/Dockerfile`, pa ista verzija koda uvijek daje istu izgradnju; novija se uzima izmjenom ta dva reda.

Skripta ispisuje PASS ili FAIL za svaku provjeru i na kraju `ALL CHECKS PASSED`. Na izgradnji provjerava ono što zavisi od koda: da su sve stranice, fajlovi i fotografije tu i da su ono što treba da budu. Druga adresa je javna adresa sajta: na njoj se provjerava da slanje poruka iz forme odgovara. Bez nje se ta jedna provjera preskače, uz liniju `SKIP`.

Sa samo javnom adresom (`sh deploy/smoke-test.sh https://dev.ivanboskovic.com`) sajt se provjerava onako kako ga posjetioci dobijaju: iste provjere, i uz njih zaglavlja, keš, preusmjerenja i https, koje postavlja Cloudflare.

Gotov sajt ima oko 4,6 MB u 90 fajlova; najviše zauzimaju fotografije, svaka u više veličina i tri formata.

### Rad bez Dockera (samo za razvoj)

Potreban je Node 22.23.4 ili noviji.

```bash
npm ci
npm run dev      # lokalni pregled na http://localhost:4321
npm run build    # gotovi fajlovi u dist/
```

## Cloudflare

Sajt služi Cloudflare, bez servera, u dvije kopije, svaka kao Worker sa statičkim fajlovima: `ivanboskovic-site` na `dev.ivanboskovic.com`, sa grane `dev`, i `ivanboskovic-site-prod` na `ivanboskovic.com`, sa grane `main`. Izmjene se rade i gledaju na dev-u; na `ivanboskovic.com` idu tek kad ih vlasnik odobri (spajanje `dev` u `main`). Zahtjevi za fajlove koji postoje su besplatni i ne broje se. Adresa bez fajla (404) pokreće mali program `not-found.js` i broji se u dnevnu kvotu Workera (besplatni plan: 100.000 zahtjeva dnevno).

| Fajl | Šta je tu |
|---|---|
| `cloudflare/wrangler.jsonc` | oba Workera i adrese na kojima rade (`prod` je okruženje `--env prod`) |
| `cloudflare/_headers` | zaglavlja uz svaki fajl (CSP, keš, HSTS, `noindex` na dev-u). Jedino mjesto gdje se postavljaju; `deploy/smoke-test.sh` ih provjerava na javnoj adresi poslije svake objave |
| `cloudflare/_redirects` | stare adrese GoDaddy sajta |
| `cloudflare/not-found.js` | odgovor na adresu bez fajla: stranica 404 samog sajta, označena da je pregledač ne pamti |
| `cloudflare/prepare.sh` | stavlja u `cloudflare/dist/` fajlove iz izgrađene slike, pa Cloudflare dobija tačno ono što je provjereno |
| `cloudflare/keep-live.sh` | dodaje im fajlove verzije koja je u tom trenutku uživo, da stranica otvorena tokom objave ne ostane bez stilova |
| `cloudflare/ahead.sh` | kad izdanje donosi nove stilove ili skriptu: prvo se objave ti fajlovi ispod stranica koje su uživo, pa tek onda nove stranice, da nova stranica nikad ne traži fajl koji još nije stigao na sva Cloudflare-ova mjesta |
| `cloudflare/package.json`, `package-lock.json` | tačna verzija Cloudflare-ovog alata `wrangler` i svih paketa ispod njega |

**Objava je automatska.** Kod je na GitHub-u (`petarboss/ivanboskovic`, privatan). Svako guranje na granu `dev` objavljuje dev, svako guranje na `main` objavljuje `ivanboskovic.com`, a jednom dnevno (zbog posljednje utakmice) objavljuju se obje kopije, svaka sa svoje grane. Sve to radi `.github/workflows/publish.yml` na GitHub-ovim računarima: uzme posljednju utakmicu, izgradi sliku (`deploy/Dockerfile`), pokrene je i provjeri (`deploy/smoke-test.sh`), pa tek ako sve provjere prođu uzme njene fajlove (`cloudflare/prepare.sh`), doda im fajlove verzije koja je uživo (`cloudflare/keep-live.sh`), objavi ih komandom `wrangler deploy` i još jednom provjeri sajt na javnoj adresi. Izdanje sa novim stilovima ili skriptom objavljuje se u dva koraka (`cloudflare/ahead.sh`): prvo novi fajlovi ispod stranica koje su uživo, a 45 sekundi kasnije i nove stranice; takva objava zato traje oko minut duže. Za to repo ima dvije tajne: `CLOUDFLARE_API_TOKEN` (token sa predloškom „Edit Cloudflare Workers“, samo za ovaj nalog i zonu) i `CLOUDFLARE_ACCOUNT_ID`. Radna kopija koda je u `/opt/ivanboskovic`; odatle se gura na GitHub ključem koji važi samo za ovaj repo (`~/.ssh/ivanboskovic_deploy`, ime `github-ivanboskovic` u `~/.ssh/config`). Grana `main` je odobreno stanje: na nju ide samo ono što je vlasnik odobrio.

Dnevnu objavu GitHub pokreće po koracima zapisanim na grani `main`, a kod uzima sa svake grane posebno. Zato se na grani `dev` imena skripti i njihovi argumenti ne mijenjaju tako da ih koraci sa `main` više ne mogu pokrenuti, sve dok se `dev` ne spoji u `main`.

Novija verzija alata `wrangler`: promijeniti broj u `cloudflare/package.json`, pa u tom folderu pokrenuti `npm install --package-lock-only --ignore-scripts` i oba fajla predati zajedno.

### Vraćanje prethodne verzije

Objava se ne poništava sama. Ako provjera poslije objave padne, ili se greška vidi tek uživo, nova verzija ostaje uživo dok se ne vrati prethodna:

1. Cloudflare → **Workers & Pages** → `ivanboskovic-site-prod` (za dev: `ivanboskovic-site`) → **Deployments** → kod prethodne verzije, na tri tačke, **Rollback**. Isto radi `npx wrangler rollback --env prod` (za dev bez `--env prod`) iz foldera `cloudflare/`.
2. Poništiti izmjenu i u kodu (`git revert`) i objaviti ponovo. Bez toga sljedeća objava, najkasnije jutarnja, opet objavljuje verziju sa greškom.

### Ručna objava

Ako GitHub nije dostupan. Izgradnja traži Docker, a objava računar sa Node.js-om i nalogom na kojem je domen. Ručna objava ide u jednom koraku: ako donosi nove stilove ili skriptu, stranica otvorena u prvih desetak sekundi može se jednom prikazati bez njih (ponovno učitavanje je ispravlja).

```bash
# tamo gdje je Docker, iz foldera projekta
docker build -f deploy/Dockerfile -t ivanboskovic-site:local .
sh cloudflare/prepare.sh
sh cloudflare/keep-live.sh https://dev.ivanboskovic.com     # za ivanboskovic.com: ta adresa

# na računaru sa Node.js-om
rm -rf ~/Desktop/ivanboskovic-cloudflare      # stara kopija; inače scp nove fajlove stavi u podfolder
scp -P 9229 -r oldguard@SERVER:/opt/ivanboskovic/cloudflare ~/Desktop/ivanboskovic-cloudflare
cd ~/Desktop/ivanboskovic-cloudflare && npm ci --ignore-scripts
npx wrangler login
npx wrangler deploy                           # dev; za ivanboskovic.com: npx wrangler deploy --env prod
```

### Domen

Oba imena su „custom domain“ svog Workera: Cloudflare sam drži njihov DNS zapis i sertifikat. Prvi `deploy` ih pravi sam; zapis za to ime ne smije već postojati. `www.ivanboskovic.com` preusmjerava na `ivanboskovic.com` pravilo u Cloudflare-u (Rules → Redirect Rules, „www na ivanboskovic.com“), pravo na https adresu; DNS zapis `www` postoji samo zato da bi pravilo radilo (`AAAA 100::`, proxied). Poruke iz forme na obje adrese obrađuje Worker `ivanboskovic-contact`, jer njegove rute na `/api/contact` imaju prednost. `wrangler deploy` ne briše rutu koja je uklonjena iz `wrangler.jsonc`: briše se ručno, u zoni domena pod **Workers Routes**.

`/robots.txt` uživo je duži od fajla `public/robots.txt`: Cloudflare ispred njega dopisuje svoj dio o AI botovima („Cloudflare Managed Content“, podešavanje zone u Cloudflare-u), a sadržaj fajla ostaje na kraju.

Do 22.12.2026 sajt je služio server, kroz sopstveni Cloudflare tunel; tunel i kontejneri sajta ukinuti su 23.12.2026.

## Bezbjednost

- **Samo https.** Posjetioca koji dođe preko http-a Cloudflare preusmjerava na https (podešavanje zone „Always Use HTTPS“), a zaglavlje `Strict-Transport-Security` (godinu dana, bez poddomena) kaže pregledaču da ubuduće koristi samo https.
- Uz svaki fajl ide stroga `Content-Security-Policy`: sve što stranice koriste dolazi sa samog sajta, bez inline skripti i stilova i bez drugih hostova. Fajl: `cloudflare/_headers`.
- Ako se kasnije doda nešto što se učitava sa drugog hosta, taj host mora da se dozvoli u CSP-u, inače će ga pregledač blokirati. To važi i za Cloudflare opcije koje ubacuju skripte u stranicu (Rocket Loader, automatski ubačen Web Analytics). Preporuka je da ostanu isključene za ovaj host.
- `dev.ivanboskovic.com` dobija zaglavlje `X-Robots-Tag: noindex, nofollow`, pa ga pretraživači ne indeksiraju.
- `npm audit` prijavljuje pet nalaza (tri umjerena, dva visoka) u paketima `css-what`, `css-select` i `domutils`, koji dolaze preko `svgo`, zavisnosti Astra; ispravka kroz noviji Astro još ne postoji. Svi se tiču sporog rada nad zlonamjerno složenim dokumentom. Ti paketi rade samo tokom izgradnje, nad fajlovima ovog projekta; u objavljenom sajtu ih nema.

## Tamni i svijetli sajt

Sajt je taman, a lijevo od jezika stoji prekidač (sunce dok je sajt taman, mjesec dok je svijetao) kojim posjetilac bira svijetli. Izbor se pamti u pregledaču posjetioca i važi na svim stranicama i jezicima i pri sljedećoj posjeti; ko ništa nije birao, uvijek dobija tamni. Podešavanje uređaja (tamni ili svijetli režim telefona) se ne gleda.

- **Boje** su na jednom mjestu, na vrhu `src/styles/site.css`, i nose ime po ulozi: stranica (`--page`), druga podloga (`--panel`), tekst (`--ink`), tiši tekst (`--muted`), linije (`--line`), okviri (`--edge`), istaknuta boja (`--accent`), popunjeno dugme (`--fill`) i slova na njemu (`--on-fill`). Tamni sajt ih postavlja u `:root`, a svijetli samo mijenja vrijednosti u bloku `:root[data-theme="light"]`; ostatak stilova ne zna koji je sajt na ekranu. Raspored, veličine i efekti su zato isti u oba.
- **Žuta.** Na bijeloj podlozi žuta tamnog sajta (`#F0B443`) je preblijeda za slova, pa je istaknuta boja svijetlog sajta njena tamnija, ćilibarna nijansa (`#D98000`). Popunjeno dugme ostaje žuto sa tamnim slovima u oba.
- **Fotografije sa terena** su noćne. Na tamnom sajtu ih u stranicu uvodi gust veo boje stranice; isti toliko gust bijeli veo bi ih samo isprao, pa je na svijetlom rjeđi i počinje dalje od osobe (`--veil`), a fotografija zadržava svoje boje do ivice koja se gubi. Prvi ekran: v. „Izmjena fotografija“.
- **Skripta** `src/scripts/theme.js` se učitava u `<head>` kao običan fajl koji pregledač izvrši prije nego što išta nacrta, pa posjetilac svijetlog sajta nikad prvo ne vidi tamni. Ona postavlja `data-theme` na `<html>`, boju trake pregledača (`theme-color`) i izgled polja forme (`color-scheme`). Pri promjeni se sve boje mijenjaju odjednom, bez prelaza.
- Boja trake pregledača za oba sajta je u `src/layouts/Base.astro` (`theme-color` i `data-light`) i treba da prati `--page`.

## Napomene o izgledu

- Tekst koji pređe dva reda poravnava se obostrano; kraći ostaje lijevo. To radi skripta, pri učitavanju i pri promjeni veličine prozora.
- Na telefonu se lista stranica po stranica, a stranice prate prst kao jedna traka: sljedeća je odmah ispod trenutne, ništa se ne prekriva i ne tamni. Može se stati na pola, a kad se prst digne, stranice sjedaju na bližu, ili na onu ka kojoj je prst zamahnuo. Stranica koja bi bila viša od ekrana zbija se u sitnim koracima dok ne stane (`--squeeze` u stilovima: gušći redovi, sitnija slova; na Career path se smanjuju slog teksta, portret i naslov). Ako ni sasvim zbijena ne stane (vrlo mali telefoni), ostaje kako je crtana i pomjera se unutar ekrana prije nego što dođe sljedeća. Ime koje se ne dijeli u dva reda (klub, država, riječ naslova, pločica pored profila), a šire je od svog mjesta na najužim telefonima, dobija sitnija slova, sva istoimena polja jednako, a redovi ostaju gdje su (`data-fit` i `fit()` u `src/scripts/site.js`, isto što polja prve stranice drži jednakim u svakom jeziku). Povlačenje nadolje na samom vrhu sajta osvježava stranicu: sa prstom se spušta krug, a kad se prst digne pošto je prešao oko 100 tačaka, stranica se učitava ponovo. To radi skripta sajta (`pull()` u `src/scripts/site.js`), jer pregledači svoje osvježavanje povlačenjem nude samo tamo gdje se skroluje sam dokument, a ovdje stranice pomjera skripta.
- Tablet držan uspravno (i svaki visok prozor širok od 600 do 1100 tačaka) ima raspored telefona, crtan krupnije u koraku sa ekranom: `--k` u stilovima je na telefonu jedna tačka, a na najvećim tabletima do jedne i po, i za njim idu razmaci, zaglavlje, dugmad i kartica utakmice; naslovi rastu sa ekranom dalje nego na telefonu, a tekst sporije. Tu se vidi i ono što telefon zbog širine izostavlja ili razvlači: obje rečenice uvoda, red ispod naslova trenerske karijere, dugmad široka koliko njihov natpis; svaki od tri broja igračke karijere ima svoja dva reda pored sebe, a portret na Career path je veći. Položen tablet ima široki raspored, kao računar. Granica između dva rasporeda upisana je na tri mjesta i mora biti ista: u stilovima (`src/styles/site.css`), u skripti (`phone` u `src/scripts/site.js`) i za fotografije (`src/lib/screens.js`).
- Linije na ekranu Honours su kazneni prostor u stvarnim mjerama, okrenut za 45 stepeni i razvučen na stranicu. Na tom ekranu su i dvije fotografije: na računaru jedna izlazi sa lijeve, a druga sa desne ivice ekrana, sa tekstom između njih; na telefonu je jedna iznad, a druga ispod teksta.
- Listanje. Prikazuje se jedna stranica. Na širokom ekranu sljedeća klizi odozdo preko trenutne, koja pri tome tone i tamni; na telefonu se stranice pomjeraju kao jedna traka. Mijenjaju se samo `transform` i `opacity`, pa pokret ide preko grafičke kartice. Na svakoj stranici osim prve, na dnu ekrana po sredini stoji poluprovidno dugme sa strelicom koje vraća na prvu stranicu; meni na vrhu počinje stavkom „Home“. Točkić, trackpad, tastatura, meni i tačke sa strane idu korak po korak (`step()` i `go()` u `src/scripts/site.js`); jedan zamah na trackpadu je jedan korak, ma koliko dugo trajao njegov rep. Na širokom ekranu tekst stranice stoji po sredini između zaglavlja i dna ekrana, ali nikad bliže od 10 tačaka zaglavlju ni strelici na dnu. Stranica koja u niskom prozoru tako ne bi stala zbija se kao na telefonu (`--squeeze`: gušći redovi, malo sitnija slova). Ako ni zbijena ne staje, i u vrlo niskom prozoru (do 540 tačaka), sajt je obična kolona koja se slobodno skroluje; strelice i Page Up/Down je tada pomjeraju kao svaki dokument. Trajanje i kriva pokreta su `--dur` i `--ease` u stilovima.
- Crnogorska verzija nosi oznaku jezika `cnr`. Google u `hreflang` oznakama prepoznaje samo dvoslovne kodove jezika, a crnogorski takav kod nema, pa tu jednu oznaku zanemaruje. Stranica se i dalje indeksira kao i ostale.
