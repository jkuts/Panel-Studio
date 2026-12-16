# Panel Studio app

The web app for Panel Studio: it takes a webtoon pilot from story to a greenlight decision. See the [repo README](../README.md) for what the product is and why.

Every stage runs on the *Margin Notes* demo episode. There is no server storage and no live AI in this version: the AI results are ready-made, and your edits are saved in the browser's local storage.

## Run it

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. To start fresh, clear the site's local storage in your browser.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui on Radix · Lucide icons. One light theme ("Classic", blue accent #0D75D9), built from the hi-fi designs in Pencil.

## Where things are

| Path | What's in it |
|---|---|
| `src/app/` | Routes: the projects home, `episodes/[id]/<stage>` for each stage, `share/[id]` for the reader page |
| `src/components/<stage>/` | One folder per stage: story, characters, places, panels, lettering, test, decide |
| `src/components/shell/`, `ui/` | The top bar and stage rail; shadcn/ui components |
| `src/lib/` | The episode data model, demo data loading (`pilot.ts`), reader results, browser storage (`stored.ts`) |
| `public/episodes/margin-notes/` | The demo episode: `episode.json` (script, panels, lettering, versions), `studio.json` (characters, places), images, reader results |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run check:data` | Check the demo data files against each other (ids, images, example figures) |
| `npm run import:margin-notes` | Rebuild `episode.json` and the web images from `story/margin-notes/` (needs the art files, which aren't in git) |
| `npm run import:results -- <dump.json>` | Sync reader-test results from the published reader page; reader ids are dropped on import |

## Labels you'll see

- **AI proposal** (dashed outline): AI output the creator hasn't accepted yet.
- **Example data**: made-up reader responses shown in Decide until real ones are synced.
- **AI prototype · not final art**: on every exported file.
