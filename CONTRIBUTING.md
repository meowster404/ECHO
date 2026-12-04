# Contributing to ECHO

Thank you for contributing to **ECHO**!

## Branching & Release Workflow

ECHO uses a **`staging` → `main`** workflow so all changes are tested before reaching `main`:

1. **Fork** `https://github.com/meowster404/ECHO` and clone your fork.
2. **Branch from `staging`**:
   ```bash
   git clone https://github.com/meowster404/ECHO.git
   cd ECHO
   git checkout staging
   git checkout -b feat/your-feature
   pnpm install
   ```
3. **Open a Pull Request targeting `staging`** (not `main`).
4. Once CI passes and changes are verified on `staging`, maintainers merge `staging` into `main` and tag releases (`v*`).

---

## Project structure

| Path | What it is |
|---|---|
| `packages/core` | Capture engine, event processor, privacy filters, archive read/write |
| `packages/types` | Shared TypeScript types and Zod schemas |
| `packages/ui` | Shared design tokens, SVG icons, and `SessionViewer` |
| `apps/landing` | Product landing page & download portal |
| `apps/extension` | Browser extension (WXT + React, MV3) |
| `apps/web` | Web session viewer (React + Vite) |
| `apps/desktop` | Desktop app (Tauri 2 + Rust + React) |
| `format/schemas` | `.echo` JSON Schema |

---

## Running locally

### Extension
```powershell
pnpm --filter @echo/extension dev
```
Load `apps/extension/.output/chrome-mv3` as an unpacked extension at `chrome://extensions`.

### Web Viewer
```powershell
pnpm --filter @echo/web dev
```

### Landing Page
```powershell
pnpm --filter @echo/landing dev
```

### Desktop App (Frontend & Backend separate)
```powershell
# Terminal 1 — Vite UI (port 1420)
pnpm --filter @echo/desktop dev:ui

# Terminal 2 — Tauri Rust backend
pnpm --filter @echo/desktop dev
```

### Tests & Typecheck
```powershell
pnpm --filter @echo/core test
pnpm --filter @echo/ui typecheck
pnpm --filter @echo/web build
pnpm --filter @echo/landing build
pnpm --filter @echo/desktop typecheck
pnpm --filter @echo/extension build
```

---

## Code conventions

- TypeScript everywhere, strict mode on.
- Each module has a single clear responsibility — keep them independent.
- Privacy rules are **not opt-in**. If you add a new capture path, run it through `PrivacyFilter` before it hits storage.
- Tests live next to the source file they test (`foo.ts` → `foo.test.ts`).
- Use shared SVG icons from `@echo/ui` rather than emojis in UI components.
- No `any` without a comment explaining why.

## The `.echo` format

Format changes require:
1. Incrementing `formatVersion` in `packages/types/src/archive.ts`.
2. Updating `format/schemas/manifest.v1.json`.
3. Updating `ArchiveReader` to handle both old and new versions.

Never break backward compatibility without a major version bump.

## Pull requests

- One feature or fix per PR, targeting `staging`.
- Include tests for new behavior.
- Update `README.md` or `CONTRIBUTING.md` if user-facing behavior changes.
