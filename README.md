# Work Digest Next

Work Digest Next is a production-quality Electron desktop app that turns free-form daily updates into structured, queryable work records—without storing raw chat history.

## Stack
- Electron + React + TypeScript
- TailwindCSS + shadcn/ui
- Framer Motion + lucide-react
- SQLite (better-sqlite3) with FTS5
- Zod validation + Zustand state
- pnpm monorepo

## Architecture highlights
- **Security first**: `contextIsolation: true`, `nodeIntegration: false` in renderer.
- **Single DB owner**: SQLite connection only in Electron main process.
- **Typed IPC**: preload exposes a minimal, typed API.
- **Structured-only persistence**: no raw chat history stored.

## Quickstart
```bash
pnpm install
pnpm dev
```

## Requirements
- Node.js **20 LTS** (recommended) or 22. Newer Node 25.x requires C++20 toolchains that can break native builds like `better-sqlite3`.
- Xcode Command Line Tools on macOS (`xcode-select --install`).

If `pnpm install` fails on `better-sqlite3` with C++20 errors, switch to Node 20 LTS (via `nvm use 20`) and retry. Alternatively, ensure your compiler uses C++20 (e.g. `export CXXFLAGS=\"-std=c++20\"`). 

## Scripts
```bash
pnpm dev
pnpm build
pnpm test
```

## Monorepo layout
```
apps/desktop          Electron app (main + renderer)
packages/shared       Shared types + schemas
packages/ai           Provider interfaces (mock/openai)
```

## Demo mode
Set the provider to **Mock** in Settings to seed structured records offline.

## IPC API (summary)
- `entries:list`, `entries:get`, `entries:update`
- `entries:search`
- `assistant:process`
- `workflow:today`
- `settings:get`, `settings:update`
- `export:data`, `import:data`

## Tests
- Date resolution and schema validation in `packages/shared`
- DB filters + similarity detection in `apps/desktop`

## Packaging
Use `pnpm build` for production-ready bundles. Electron packaging can be added via `electron-builder` or `forge` based on deployment needs.
