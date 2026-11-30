# Julekalender 2026 – Andreas & Sofie

Treningsjulekalender med 24 luker per person. Se [SPEC.md](SPEC.md).

```bash
npm install
npm run dev      # utvikling
npm test         # datatest + datotest
npm run build    # statisk bygg til dist/
```

- Testdato: legg til `?dato=2026-12-10` i adressen.
- Nullstill: hold inne tittelen i 3 sekunder.
- Innhold: `src/data/andreas.json` og `src/data/sofie.json`.
- Deploy: Vercel (Vite, `npm run build`, output `dist`). `vercel.json` sender alle stier til `index.html`.
