# Spec: Julekalender 2026 – Andreas & Sofie

Nov 30, 2026 · @Andreas

## 1. Formål og omfang

En liten nettside som er en treningsjulekalender med 24 luker, én for Andreas og én for Sofie. Hver luke gir en styrkeøvelse og et antall (Andreas 30–100, Sofie 10–30). Siden kjører statisk på Vercel og brukes mest på mobil.

**Med:**

- To kalendere: Andreas (kroppsvekt/kettlebell hjemme, skulderskånsomt, noen luker med løping i tillegg) og Sofie (gravidøvelser for 3. trimester).
- Animasjon når en luke åpnes.
- Åpne luker vises som åpne, og det er tydelig at de er åpnet.
- Gammeldags, håndtegnet julestil inspirert av referansebildene (papirtekstur, rød blekk-strek, kalenderrutenett).

**Ikke med:**

- Innlogging. (En liten backend for synk mellom enheter ble lagt til senere, se «Lagring».)
- Varsler/push.
- Redigering av innhold i appen (innhold ligger i JSON-filer i koden).

## 2. Beslutninger

| Tema | Beslutning |
| --- | --- |
| Sofie | 3. trimester gjennom hele desember. Øvelsene er valgt for det. |
| Når kan en luke åpnes | Fra og med sin dato (norsk tid). Glemte luker kan tas igjen senere. Fremtidige luker er låst. |
| Lagring | Synkes mellom enheter via `/api/state` (Vercel-funksjon + Upstash Redis), uten innlogging. localStorage er lokal cache, så appen virker offline. |
| Utstyr | Kettlebells 8–12 kg og 16 kg. Ellers kroppsvekt, stol, vegg og sofa. |
| Antall | Andreas: 30–100 totalt per luke. Sofie: 10–30, og alltid lavere enn Andreas samme dag. Kan deles opp i sett. |
| Skulder (Andreas) | Ingen overhead-løft, snatch, dips, burpees, håndstående eller kipping. Swing kun til brysthøyde. Push-ups kun skrått mot benk/sofa. |
| Språk | Norsk i hele appen. |

## 3. Teknologi og arkitektur

**Valg:** Vite + React + TypeScript, ren CSS med CSS-variabler, og **Motion** (motion.dev, tidligere Framer Motion) for animasjonene. Bygges som en statisk side og deployes på Vercel uten serverkode.

Hvorfor: React gir enkel komponentstruktur for 24 luker og to profiler, Motion gir fjærende, avbrytbare animasjoner uten mye egen kode, og Vite bygger en statisk side Vercel kan servere gratis. Ingen Next.js, fordi vi ikke trenger server, API eller SEO.

**Biblioteker:**

- `react`, `react-dom`, `react-router-dom` (to ruter)
- `motion` (animasjon)
- `@fontsource/...` for selvhostede fonter (ingen Google-kall)
- Ingen state-bibliotek. En liten `useOpenedDoors(profil)`-hook mot localStorage holder.

**Ruter:**

- `/` velg kalender (Andreas / Sofie). Husker sist valgte og sender rett videre.
- `/andreas` og `/sofie` kalendervisning.
- Vercel: `vercel.json` med rewrite av alle stier til `/index.html` (SPA).

**Filstruktur:**

```
src/
  main.tsx
  App.tsx                 // ruter
  data/
    andreas.json
    sofie.json
  components/
    ProfilePicker.tsx
    Calendar.tsx          // rutenett med 24 luker
    Door.tsx              // én luke, alle tilstander + animasjon
    DoorDetail.tsx        // ark som glir opp med øvelsen
    HandCircle.tsx        // håndtegnet rød sirkel (SVG)
    icons/                // 24 håndtegnede linje-ikoner (SVG)
  hooks/
    useOpenedDoors.ts
    useToday.ts           // dagens dato i Europe/Oslo
  styles/
    tokens.css
    paper.css
public/
  paper-texture.webp
vercel.json
```

**Dato:** "I dag" regnes alltid i `Europe/Oslo` (via `Intl.DateTimeFormat`). For testing: `?dato=2026-12-10` overstyrer dagens dato. Før 1. desember er alt låst, etter 24. desember kan alle åpnes.

## 4. Funksjonelle krav

### 4.1 Velg kalender

- Forsiden viser tre store kort: «Andreas», «Sofie» og «Julie», i samme papirstil.
- Valget lagres (`julekalender-2026:sist-profil`). Neste besøk går rett til den kalenderen.
- Liten lenke øverst i kalenderen for å bytte profil.

### 4.2 Kalendervisning

- Tittel i håndskrift: «Julekalender» + navn, og undertittel «Desember 2026».
- 24 luker i et rutenett med tynne blekkstreker, som et papirkalender-ark.
- Mobil: 4 kolonner × 6 rader. Nettbrett/PC: 6 kolonner × 4 rader.
- Lukene står i rekkefølge 1–24 (ikke stokket), så det er lett å se hva som er tatt.
- Under rutenettet: enkel teller, f.eks. «9 av 24 luker åpnet».

### 4.3 Tilstander for en luke

| Tilstand | Når | Slik ser den ut |
| --- | --- | --- |
| Låst | Dato er frem i tid | Lukket dør, nummer i gråblekk, dempet (60 % opasitet). Ved trykk: liten risting + tekst «Åpner 12. des». |
| Klar | Dato er passert, ikke åpnet | Lukket dør med full farge og en liten håndtegnet sløyfe/ikon. Diskret puls hvert 4. sekund. |
| I dag | Dagens luke, ikke åpnet | Som «klar», men med håndtegnet rød sirkel rundt (som i referansebildet). |
| Åpnet | Brukeren har åpnet den | Se 4.4. |

### 4.4 Åpnede luker (må være tydelig)

En åpnet luke skal kunne skilles fra en lukket på et halvt sekund, også uten farger:

- **Døren står oppe:** dørbladet vises svært smalt, svingt ut til venstre (permanent, ikke bare i animasjonen), med skygge innover.
- **Innholdet synes:** antallet stort i rødt + kort øvelsesnavn (maks 2 linjer, avkortet). Løpeikon hvis luka har løping.
- **Stempel:** lite rødt, skrått stempel «ÅPNET» i hjørnet.
- **Bakgrunn:** litt mørkere papirtone enn lukkede luker.
- Trykk på en åpnet luke åpner detaljarket igjen, uten åpningsanimasjonen.

### 4.5 Detaljark

Glir opp nedenfra (bottom sheet på mobil, sentrert kort på PC). Innhold:

- Dagnummer i stort, håndtegnet ikon for dagen.
- Øvelsesnavn og **antall** (f.eks. «60 – 4 × 15»).
- Utstyr (f.eks. «Kettlebell 16 kg»).
- Slik gjør du det: 2–4 korte punkter.
- Løping (kun Andreas, når det finnes): egen boks «Bonus: løping».
- Sofie: fast linje nederst om stoppsignaler (se seksjon 9), og at det alltid er lov å hoppe over.
- Knapp «Gjort!» (valgfri avkrysning). En luke som er gjort får et lite rødt håndtegnet hakemerke i tillegg til ÅPNET-stempelet.
- Lukkes med swipe ned, trykk utenfor eller lukkeknapp.

### 4.6 Lagring

- Nøkkel per profil: `julekalender-2026:{profil}` med verdi `{ "opened": { "3": "2026-12-03T07:12:00+01:00" }, "done": [3] }`.
- Pakk lesing/skriving i try/catch. Hvis lagring feiler, fungerer appen likevel i økten.
- Skjult tilbakestill: hold inne tittelen i 3 sekunder → bekreft «Nullstille alle luker?». Nyttig ved testing.

## 5. Design og stil

Retning: gammeldags, håndtegnet julepapir. Varmt papir, svart blekk og ett rødt blekk. Ingen glans, ingen gradienter, ingen emoji.

**Farger (CSS-variabler):**

| Token | Verdi | Bruk |
| --- | --- | --- |
| `--paper` | #EFE8DC | Bakgrunn |
| `--paper-dark` | #E3DACB | Åpnede luker, luke-innside |
| `--ink` | #2B2622 | Tekst, rutenettstreker, tall |
| `--ink-soft` | #8C847A | Låste luker, hjelpetekst |
| `--red` | #9B2A22 | Sirkel, ikoner, antall, stempel |
| `--red-light` | #C7564B | Hover/aktiv, små detaljer |

**Typografi:**

- Håndskrift for titler og øvelsesnavn i detaljarket: *Caveat* eller *Homemade Apple* (velg den som leses best på mobil; Caveat er tryggest).
- Kondensert grotesk for dagnummer og «DES.»-etiketter, som tallene i referansebildet: *Archivo Narrow* (fallback: Arial Narrow).
- Brødtekst: *Archivo* 16 px, linjehøyde 1,5.

**Papir og strek:**

- Bakgrunn med subtil papirtekstur (`paper-texture.webp`, flislagt, maks 60 kB) + litt støy.
- Rutenett med 1,5 px blekkstreker. Gjerne svakt skrått (rotate ca. −2°) på hele arket for å gi den «fotograferte» følelsen fra bilde 1. Innholdet i detaljarket skal ikke være skrått.
- Hver luke viser nummer + «DES.» under, som i referansen.

**Illustrasjoner:**

- 24 små håndtegnede linje-ikoner i rød strek (SVG, `stroke-linecap: round`, ingen fyll): sløyfe, julestrømpe, polkagris, gave, engel, kakaokopp, stjerne, juletre, lys, vott, bjelle, pepperkakehjerte, nisselue, kongle, snøfnugg, mistelein, kane, lykt, julekule, pakkelapp, kirke, ski, kettlebell, og stjerne med sløyfe for 24.
- Ikonene skal se håndtegnet ut (litt ujevn strek), ikke clipart.
- Den røde sirkelen rundt dagens luke er en SVG-sti med ujevn ellipse som ikke lukker seg helt (overlapp på slutten), som i referansebildene.

**Tilgjengelighet:**

- Kontrast for tekst minst 4,5:1 mot papir.
- Hver luke er en `button` med `aria-label`, f.eks. «Luke 5, åpnet: 60 kettlebell-swing» eller «Luke 12, låst til 12. desember».
- Trykkflate minst 44 × 44 px.

## 6. Animasjon

Målet er at det føles som å åpne en ekte papirluke. Total tid ca. 1,3 sekunder før detaljarket er oppe.

**Åpning av en luke (klar/i dag):**

1. **Løft (0–150 ms):** luken skalerer til 1,05 og får myk skygge. Lett vibrering på Android (`navigator.vibrate(15)`, ignoreres på iPhone).
2. **Døren svinger opp (150–750 ms):** dørbladet roterer rundt venstre kant, `rotateY(0 → -115deg)`, `perspective: 800px`, fjær (stiffness ca. 120, damping 14) så den vipper litt tilbake på slutten. Baksiden av døren er `--paper-dark` med papirtekstur.
3. **Innholdet kommer frem (450–900 ms):** antall og øvelsesnavn fader inn og glir 6 px opp.
4. **Sirkelen tegnes (600–1000 ms):** rød håndtegnet sirkel tegnes rundt luken med `stroke-dashoffset`. Ikke for dagens luke, som allerede har sirkel.
5. **Stempel (900–1100 ms):** ÅPNET-stempelet «slar ned»: skala 1,6 → 1, rotasjon −12°, opasitet 0 → 1.
6. **Litt magi:** 10–14 små papirbiter/snøfnugg i rødt og papirfarge drysser ut fra luken og faller. Rene DOM-elementer eller canvas, maks 1 sekund.
7. **Detaljark (1100–1400 ms):** glir opp nedenfra.

Etterpå står luken permanent i åpnet tilstand (4.4). Sirkelen fra steg 4 tones ned til 30 % og blir værende som en svak markering.

**Andre animasjoner:**

- Låst luke trykket: risting ±4 px, 3 ganger, 300 ms + liten tekstboble.
- «Gjort!»: hakemerket tegnes med `stroke-dashoffset` (300 ms).
- Sidelast: lukene fader inn én og én, 20 ms forsinkelse per luke.

**Redusert bevegelse:** Hvis `prefers-reduced-motion: reduce` blir alt en enkel crossfade (200 ms), uten rotasjon, drysset og risting.

**Ytelse:** Animer kun `transform` og `opacity`. Skal holde 60 fps på en iPhone fra de siste årene.

## 7. Datamodell

Innholdet ligger i `src/data/andreas.json` og `src/data/sofie.json`. Samme format for begge:

```ts
type Luke = {
  dag: number;            // 1–24
  ovelse: string;         // "Kettlebell-swing"
  antall: number;         // totalt. Andreas 30–100, Sofie 10–30
  enhet: "reps" | "pust" | "skritt";
  oppdeling?: string;     // "5 × 10" eller "20 per side"
  utstyr?: string;        // "Kettlebell 16 kg"
  slikGjorDu: string[];   // 2–4 korte punkter
  lop?: string;           // kun Andreas: "20 min rolig løping"
  ikon: string;           // nøkkel til SVG-ikon, f.eks. "bow"
};
```

Valider ved bygg (enkel test): 24 luker, dag 1–24 uten hull, `antall` innenfor profilens intervall (Andreas 30–100, Sofie 10–30), og Sofies antall lavere enn Andreas sitt samme dag.

Eksempel:

```json
{
  "dag": 1,
  "ovelse": "Kettlebell-swing",
  "antall": 50,
  "enhet": "reps",
  "oppdeling": "5 × 10",
  "utstyr": "Kettlebell 16 kg",
  "slikGjorDu": [
    "Føttene litt bredere enn hofta, bell foran deg.",
    "Skyv hofta bakover, så kraftig fram. Armene er bare tau.",
    "Bellen stopper i brysthøyde, ikke over hodet."
  ],
  "ikon": "bow"
}
```

## 8. Innhold: Andreas

Kroppsvekt og kettlebell hjemme. Skulderskånsomt: ingen overhead, ingen dips, ingen burpees, swing kun til brysthøyde, push-ups kun skrått. Mye bein, hofte og kjerne. Løping på 8 av lukene, omtrent to ganger i uka, som passer med dagens opplegg.

Tallet er totalt antall. Del gjerne opp som foreslått.

| Dag | Øvelse | Antall | Utstyr | Nøkkelpunkt | Løping (bonus) |
| --- | --- | --- | --- | --- | --- |
| 1 | Kettlebell-swing | 50 (5 × 10) | KB 16 kg | Hofta gjør jobben, bell til brysthøyde | – |
| 2 | Goblet squat | 40 (4 × 10) | KB 12 kg | Albuer innenfor knærne, rett rygg | – |
| 3 | Dead bug | 40 (20 per side) | – | Korsrygg i gulvet hele tiden | 20 min rolig |
| 4 | Bakoverutfall | 60 (30 per bein) | – | Bakre kne nesten i gulvet | – |
| 5 | Kettlebell-markløft | 50 (5 × 10) | KB 16 kg | Bell mellom føttene, nøytral rygg | – |
| 6 | Hofteløft med KB på hofta | 60 (4 × 15) | KB 16 kg | Klem setet 1 sek på toppen | – |
| 7 | Bird dog | 40 (20 per side) | – | Rolig, ikke vipp hofta | 6 × 1 min raskt / 1 min gange |
| 8 | Kofferbæring (suitcase carry) | 80 skritt (40 per hånd) | KB 16 kg | Stå rett, ikke len mot bellen | – |
| 9 | Enarms roing med støtte | 60 (30 per arm) | KB 12–16 kg | Albue mot hofta, skulder ned og bak | – |
| 10 | Knebøyhopp | 30 (3 × 10) | – | Myke landinger | 5 km rolig |
| 11 | Step-ups på stol/benk | 60 (30 per bein) | Stol | Hele foten på stolen, press gjennom hælen | – |
| 12 | Russian twist | 60 (30 per side) | KB 8 kg | Rolig rotasjon, bell nær kroppen | – |
| 13 | Sumo-markløft | 70 (7 × 10) | KB 16 kg | Bred stilling, tær litt ut | – |
| 14 | Sideplanke med hofte-dipp | 40 (20 per side) | – | På albuen, albue rett under skulder. Hopp over ved skuldersmerte | 30 min rolig langtur |
| 15 | Goblet bakoverutfall | 40 (20 per bein) | KB 12 kg | Overkropp rett, kontroll ned | – |
| 16 | Skrå push-ups mot sofa/benk | 40 (4 × 10) | Sofa | Albuer ca. 45° fra kroppen, stopp ved ubehag | – |
| 17 | Kettlebell-swing | 100 (10 × 10) | KB 16 kg | Kort pause mellom settene | 15 min rolig |
| 18 | Ettbeins markløft | 40 (20 per bein) | KB 8 kg | Hofta rett, støtt mot vegg ved behov | – |
| 19 | Flutter kicks | 80 (4 × 20) | – | Korsrygg i gulvet, små spark | – |
| 20 | Goblet squat med pause i bunn | 50 (5 × 10) | KB 16 kg | 2 sek pause nederst | 8 × 30 sek bakkeløp, gå ned |
| 21 | Marsjerende hofteløft | 60 (30 per bein) | – | Hofta høyt og stille | – |
| 22 | Knebøy-pulser | 100 (4 × 25) | – | Hold deg i nedre halvdel | 5 km rolig |
| 23 | Sidelengs utfall | 60 (30 per side) | – | Sitt ned i det ene beinet, andre strakt | – |
| 24 | Julaftenkompleks: 24 swing + 24 goblet squat + 24 bakoverutfall + 24 dead bug | 96 | KB 12–16 kg | Rolig tempo, kos deg | Valgfritt: 24 min julaftenløp |

## 9. Innhold: Sofie (3. trimester)

Rolige, men litt tyngre øvelser for sen graviditet (kettlebell 8 kg på flere dager, tall i øvre del av 10–30): holdning, sete og hofter, bekkenbunn, pust og litt overkropp. Alle står, sitter, ligger på siden eller er på alle fire. Ingen ligger flatt på ryggen. Antallet er 10–30 per luke og alltid lavere enn Andreas samme dag.

**Sikkerhetsregler (styrer valget av øvelser):**

- Ingen øvelser liggende flatt på ryggen, ingen planker, sit-ups, crunches eller tunge vridninger.
- Ingen hopp, ingen balanse uten støtte, ingen pustestopp under løft. Pust ut på anstrengelsen.
- Prateregel: hun skal klare å snakke under øvelsen.
- Alt kan deles i mindre sett, og det er alltid lov å hoppe over en dag.
- Hvis jordmor eller lege har gitt egne råd, gjelder de foran kalenderen.

**Stoppsignaler (vises nederst i alle Sofies detaljark):** blødning, fostervann som lekker, regelmessige smertefulle sammentrekninger, svimmelhet eller å føle seg nær å besvime, brystsmerter, hodepine, smerte eller hevelse i leggen, tung pust før start, eller mindre liv fra babyen. Stopp og kontakt jordmor/fødeavdeling.

| Dag | Øvelse | Antall | Utstyr | Nøkkelpunkt |
| --- | --- | --- | --- | --- |
| 1 | Reise seg fra stol med kettlebell | 24 (3 × 8) | Stol + kettlebell 8 kg | Føttene i hoftebredde, len litt fram |
| 2 | Bekkenbunnsknip | 30 (3 × 10) | – | Hold 3 sek, slipp helt mellom hver |
| 3 | Musling, sideliggende | 30 (15 per side) | Pute mellom knærne | Hælene samlet, åpne kneet rolig |
| 4 | Push-ups mot kjøkkenbenk | 24 (3 × 8) | Kjøkkenbenk eller bord | Rett kropp, stå en armlengde unna |
| 5 | Katt–ku på alle fire | 16 | Matte | Følg pusten, ikke press magen ned |
| 6 | Tåhev med støtte | 30 (3 × 10) | Stol + kettlebell 8 kg | Langsomt ned |
| 7 | Bird dog, enkel versjon | 20 (10 per side) | Matte | Bare bein eller bare arm hvis det er nok |
| 8 | Dyp pust med bekkenbunn | 15 pust | – | Inn: slipp bekkenbunnen. Ut: løft lett |
| 9 | Goblet knebøy til stol | 24 (3 × 8) | Stol bak deg + kettlebell 8 kg | Hold i stolryggen, sitt ned bak |
| 10 | Sideliggende beinløft | 24 (12 per side) | Pute | Overbeinet rett opp, ikke fram |
| 11 | Stående kneløft-marsj | 30 (15 per bein) | Stol ved siden | Rolig og rytmisk, hold lett i stolen |
| 12 | Enarms roing med støtte | 24 (12 per arm) | Kettlebell 8–12 kg + stol | Hånd og kne på stol, albue mot hofta |
| 13 | Bekkenvipp mot vegg | 30 | Vegg | Rygg mot vegg, vipp korsryggen inn mot veggen |
| 14 | Stående sidebeinløft | 24 (12 per side) | Stol | Hold i stolen, overkroppen rolig |
| 15 | Hofteløft med ryggen mot sofa | 24 (3 × 8) | Sofa + kettlebell 8 kg | Skulderblad mot sofakanten, ikke flatt på gulvet |
| 16 | Skulderblad-klem | 30 | – | Sitt rett, klem skuldrene bak og ned |
| 17 | Bekkensirkler | 30 (15 hver vei) | Gjerne ball | Stå eller sitt, store rolige sirkler |
| 18 | Støttet splittknebøy | 20 (10 per bein) | Stol | Kort bevegelse, hold i stolen |
| 19 | Rotasjon på alle fire | 16 (8 per side) | Matte | Liten rotasjon i brystryggen, ikke i magen |
| 20 | Raske bekkenbunnsknip | 30 (3 × 10) | – | Raskt knip, helt slipp |
| 21 | Sumoknebøy med støtte | 24 (3 × 8) | Stol + kettlebell 8 kg | Brede føtter, knærne over tærne |
| 22 | Armsirkler | 30 (15 hver vei) | To vannflasker | Små til store sirkler, skuldrene nede |
| 23 | Støttet dyp knebøy, hold | 15 pust | Stol eller dørkarm | Hofteåpner. Hopp over hvis jordmor har frarådet dyp knebøy |
| 24 | Julaftenrunde | 30 (10 reis-deg-fra-stol + 10 musling + 10 bekkenbunnsknip) | Stol | Rolig, og gjerne en kort tur ut etterpå |

## 9b. Innhold: Julie

Som Andreas, men på treningsstudio og uten kettlebell. Mer rumpe og lår (hip thrust, rumensk markløft, utfall, beinpress, abduktor, kabel-kickback) og mer løping og tur: bonus på 12 av lukene, en blanding av rolig løping, intervaller, bakkeløp og gåturer.

| Dag | Øvelse | Antall | Utstyr | Nøkkelpunkt | Løping/tur (bonus) |
| --- | --- | --- | --- | --- | --- |
| 1 | Hip thrust med stang | 50 (5 × 10) | Stang på benk, pute på hofta | Skulderbladene mot benken, føttene i hoftebredde | – |
| 2 | Goblet knebøy med manual | 40 (4 × 10) | Manual 10–14 kg | Hold manualen tett inntil brystet | 25 min rask gåtur, gjerne i motbakke |
| 3 | Glute bridge med strikk | 60 (4 × 15) | Minibånd over knærne | Ligg på ryggen, føttene nær setet | – |
| 4 | Bakoverutfall med manualer | 40 (20 per bein) | Manualer 6–10 kg | Stå rett med en manual i hver hånd | 20 min rolig løping |
| 5 | Rumensk markløft | 50 (5 × 10) | Stang eller manualer | Lett bøy i knærne, stanga tett langs beina | – |
| 6 | Beinpress | 60 (4 × 15) | Beinpressmaskin | Føttene i hoftebredde midt på platen | Intervall: 6 × 1 min raskt / 1 min gange |
| 7 | Kabel-kickback | 40 (20 per bein) | Kabel med ankelstropp | Stå lent litt fram med hendene på apparatet | – |
| 8 | Bulgarsk utfall | 40 (20 per bein) | Benk, evt. manualer | Bakre fot på benken, fremre fot godt foran | – |
| 9 | Abduktormaskin | 60 (4 × 15) | Abduktormaskin | Sitt godt bak i setet, len deg litt fram for mer sete | 30 min gåtur på tredemølle med stigning |
| 10 | Step-ups på benk | 60 (30 per bein) | Benk, evt. manualer | Hele foten opp på benken | – |
| 11 | Sumo-knebøy med manual | 60 (4 × 15) | Manual 12–16 kg | Bred fotstilling, tærne litt ut | 5 km rolig løping |
| 12 | Dead bug | 40 (20 per side) | – | Ligg på ryggen med armer rett opp og knær i 90° | – |
| 13 | Gående utfall | 60 (30 per bein) | Manualer 6–10 kg | Ta lange steg framover | Intervall: 8 × 30 sek raskt / 1 min rolig |
| 14 | Ettbeins hofteløft | 40 (20 per bein) | – | Skulderbladene mot benk eller gulv, ett bein i lufta | – |
| 15 | Hip thrust med stang | 70 (7 × 10) | Stang på benk | Litt tyngre enn dag 1 | 35 min langtur i rolig tempo |
| 16 | Hamstring curl | 50 (5 × 10) | Liggende eller sittende curl-maskin | Juster så kneet ligger på linje med aksen | – |
| 17 | Kneløft i benken | 40 (4 × 10) | Kapteinsstol eller benk | Støtt deg stødig, ryggen mot puta | 20 min rolig løping |
| 18 | Sideliggende beinløft | 60 (30 per bein) | Minibånd (valgfritt) | Ligg på siden med hofta stablet | – |
| 19 | Kabel pull-through | 50 (5 × 10) | Kabel med tau | Stå med ryggen mot kabelen, tauet mellom beina | 8 × 30 sek bakkeløp, gå ned |
| 20 | Frog pumps | 80 (4 × 20) | – | Ligg på ryggen med fotsålene mot hverandre, knærne ut | – |
| 21 | Cossack squat | 40 (20 per side) | – | Bred fotstilling | 45 min tur i skog eller marka |
| 22 | Knebøy-pulser | 100 (4 × 25) | – | Sitt ned i knebøy | – |
| 23 | Sidelengs utfall | 60 (30 per side) | – | Bred fotstilling | 5 km rolig løping |
| 24 | Julaftenkompleks | 96 (24 hip thrust + 24 goblet knebøy + 24 bakoverutfall + 24 glute bridge) | Stang og manual | Gjør runden i rekkefølge | Valgfritt: 24 min julaftenløp eller tur |

## 10. Akseptansekriterier og testing

- [ ] `/andreas`, `/sofie` og `/julie` viser 24 luker med riktig innhold fra JSON.
- [ ] Med `?dato=2026-12-05` kan luke 1–5 åpnes, 6–24 er låst og rister ved trykk.
- [ ] Dagens luke har rød håndtegnet sirkel.
- [ ] Åpningsanimasjonen kjører én gang per luke. Etter åpning står luka permanent åpen med synlig innhold og ÅPNET-stempel.
- [ ] Åpnede luker kan skilles fra lukkede i gråtoner (test med gråtonefilter).
- [ ] Åpnet-status overlever reload og at appen lukkes.
- [ ] Andreas og Sofie har hver sin lagring. Det ene påvirker ikke det andre.
- [ ] «Gjort!» setter hakemerke og lagres.
- [ ] `prefers-reduced-motion` gir enkel fade.
- [ ] Fungerer i Safari på iPhone og Chrome på Android, 360–430 px bredde, og på PC.
- [ ] Lighthouse: ytelse og tilgjengelighet over 90.
- [ ] Testen for datafilene passerer: 24 luker per profil, antall innenfor profilens intervall, Sofie lavere enn Andreas hver dag.
- [ ] Deploy til Vercel fra Git, refresh på `/sofie` gir ikke 404.

**Avklarte standardvalg:**

- Domene: `*.vercel.app` holder. Eget domene kan legges på senere uten kodeendring.
- Sofie får samme stil og samme røde farge som Andreas.
- Sofies liste bør vises til jordmor, men det blokkerer ikke bygging.

## 11. Byggeplan for Claude Code

### 11.1 Oppsett

- Node 20+. `npm create vite@latest julekalender -- --template react-ts`.
- Installer: `react-router-dom`, `motion`, `@fontsource/caveat`, `@fontsource/archivo`, `@fontsource/archivo-narrow`. Dev: `vitest`.
- `vercel.json`:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

- Vercel: importer repoet fra GitHub, framework Vite, build `npm run build`, output `dist`. Ingen miljøvariabler.

### 11.2 Rekkefølge

1. Datafiler: lag `andreas.json` og `sofie.json` fra tabellene i seksjon 8 og 9. Skriv `slikGjorDu` (2–4 korte punkter på enkel norsk) ut fra øvelsesnavn og nøkkelpunkt. For Sofie skal ingen punkter bryte sikkerhetsreglene i seksjon 9. Legg på `ikon` fra 11.3. Skriv vitest-testen for dataene.
2. `useToday` (Europe/Oslo + `?dato=`) og `useOpenedDoors` (localStorage, try/catch).
3. Profilvalg og ruter.
4. Kalenderrutenett med alle fire tilstander, uten animasjon.
5. Detaljark med «Gjort!».
6. Stil: papir, fonter, farger, rutenett, ikoner og håndtegnet sirkel.
7. Åpningsanimasjon (seksjon 6), deretter redusert bevegelse.
8. Testing mot seksjon 10, så deploy.

Steg 1–5 gir en brukbar kalender. Er tiden knapp, kan den deployes før steg 6–7.

### 11.3 Ikon per dag (likt for begge)

| Dag | Ikon | Dag | Ikon | Dag | Ikon |
| --- | --- | --- | --- | --- | --- |
| 1 | bow (sløyfe) | 9 | candle (lys) | 17 | sleigh (kane) |
| 2 | stocking (strømpe) | 10 | mitten (vott) | 18 | lantern (lykt) |
| 3 | candycane (polkagris) | 11 | bell (bjelle) | 19 | ornament (julekule) |
| 4 | gift (gave) | 12 | gingerbread (pepperkakehjerte) | 20 | tag (pakkelapp) |
| 5 | angel (engel) | 13 | santahat (nisselue) | 21 | church (kirke) |
| 6 | cocoa (kakaokopp) | 14 | pinecone (kongle) | 22 | skis (ski) |
| 7 | star (stjerne) | 15 | snowflake (snøfnugg) | 23 | kettlebell |
| 8 | tree (juletre) | 16 | mistletoe (mistelteinen) | 24 | starbow (stjerne med sløyfe) |

Ikonene tegnes som enkle inline-SVG-er i React-komponenter (`viewBox="0 0 48 48"`, `stroke="currentColor"`, `stroke-width` ca. 1.8, ingen fyll). Bruk ikke ikonbibliotek eller clipart.

### 11.4 Startprompt til Claude Code

Eksporter dette dokumentet som Markdown, legg det i repoet som `SPEC.md`, legg de to referansebildene i `docs/referanse/`, og gi Claude Code dette:

```
Les SPEC.md og bildene i docs/referanse/. Bygg julekalenderen nøyaktig etter specen, i rekkefølgen i seksjon 11.2. Spør meg bare hvis noe i specen er motstridende. Etter hvert steg: kjør npm run build og testene, og fortell kort hva som er gjort. Når alt er ferdig, gå gjennom sjekklisten i seksjon 10 og si hva som er oppfylt.
```
