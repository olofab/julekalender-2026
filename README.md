# Julekalender 2026 – Andreas, Sofie & Julie

Treningsjulekalender med 24 luker per person. Se [SPEC.md](SPEC.md).

```bash
npm install
npm run dev      # utvikling
npm test         # datatest + datotest
npm run build    # statisk bygg til dist/
```

- Testdato: legg til `?dato=2026-12-10` i adressen.
- Nullstill: hold inne tittelen i 3 sekunder.
- Innhold: `src/data/andreas.json`, `src/data/sofie.json` og `src/data/julie.json`.
- Synk mellom enheter: `api/state.ts` (Vercel-funksjon) lagrer i Upstash Redis. Krever at Upstash Redis er koblet til prosjektet i Vercel (Storage). Uten den lagres alt bare lokalt.
- Deploy: Vercel (Vite, `npm run build`, output `dist`). `vercel.json` sender alle stier til `index.html`.
