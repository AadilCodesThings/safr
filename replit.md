# Safr

Safr (*Arabic: journey*) is an interactive, narrated travel journal and passport-cookbook through Islamic history, culture, and cuisine for Ramadan.

See `SAFR.md` at the project root for the full product specification, content roadmap, and buildathon context.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from `lib/api-spec/openapi.yaml`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + TypeScript + Vite + Tailwind CSS (`artifacts/safr`)
- API: Express 5 (`artifacts/api-server`) — proxies external APIs so keys stay in Replit Secrets
- Validation & API Client: OpenAPI 3.1 + Orval (`@workspace/api-zod`, `@workspace/api-client-react`)
- Share Card Export: `html-to-image`
- Narration: Web Speech API (`window.speechSynthesis`)

## Where things live

- `SAFR.md` — full master context and buildathon spec
- `content/journeys.ts` — single source of truth for types (`Journey`, `Chapter`, `CodexEntry`, `Dish`, `Source`, `Souvenir`) and final journey, chapter, codex, dish, and source content for Baghdad, 950 plus locked teasers
- `artifacts/safr/` — React + Vite frontend (pages: Home, Journey, Chapter, Safarnama, JourneyComplete; guest progress in `localStorage`; nightly unlock + `?demo=1` demo control)
- `artifacts/api-server/src/routes/` — Express routes (`/api/healthz`, `/api/verse/:key`, `/api/campaigns`)
- `lib/api-spec/openapi.yaml` — OpenAPI contract for the Express API

## Architecture decisions

- **Guest mode only (MVP):** Progress, souvenirs, ink/gold stamps, collected Codex cards, and downscaled dish photos live in `localStorage` wrapped in `try/catch`, with no login wall so judges can jump straight in.
- **External API proxies:** `/api/verse/:key` and `/api/campaigns` return structured `status: "placeholder"` responses until Quran Foundation API and LaunchGood API keys are added to Replit Secrets. Quran text is never stored in content files.
- **Content-first static data:** All final journeys, chapters, inline glossary terms (`{{word|meaning}}`), Codex cards, dishes, and sources live in `content/journeys.ts` and are imported into the frontend via `@content/journeys`.
- **Gentle gamification:** Nightly unlocks (1 chapter/night) with a visible "Demo: skip to next night" control (also enabled via `?demo=1`); no streaks or guilt mechanics.
