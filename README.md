# ECHO

**The internet's replay button for developers.**

Don't just report a bug. Send the entire experience that caused it.

ECHO is an open-source debugging session recorder. Install the browser extension, reproduce any bug, export a `.echo` file, and open it in the **Desktop App** or **Web Viewer** to inspect DOM events, console errors, and network failures — without writing a single reproduction step.

Repository: [github.com/meowster404/ECHO](https://github.com/meowster404/ECHO)

---

## How it works

```
Browser Extension (MV3) → Captures DOM (rrweb), console, network
           ↓
     .echo archive      → Portable ZIP with NDJSON streams & SHA-256 manifest
           ↓
  Desktop (.exe) / Web  → Inspect locally with zero cloud upload
```

---

## Applications

| App | Package | Description |
|---|---|---|
| **Product Landing** | `apps/landing` (`@echo/landing`) | Public product website, downloads (`.exe`, `.zip`), changelog & docs |
| **Web Viewer** | `apps/web` (`@echo/web`) | Zero-upload browser `.echo` session inspector |
| **Desktop App** | `apps/desktop` (`@echo/desktop`) | Native Tauri 2 + Rust offline inspector with `.echo` file association |
| **Browser Extension** | `apps/extension` (`@echo/extension`) | WXT Chrome MV3 extension for recording and exporting `.echo` files |

---

## Quick start

**Requirements:** Node 20+, pnpm 10+, Rust (only required for building/running `apps/desktop` backend)

```powershell
git clone https://github.com/meowster404/ECHO.git
cd ECHO
pnpm install
```

### Browser extension (development)

```powershell
pnpm --filter @echo/extension dev
```

Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select `.output/chrome-mv3` (or `.wxt/chrome-mv3`) inside `apps/extension`.

### Web viewer (development)

```powershell
pnpm --filter @echo/web dev
```

Opens at `http://localhost:5173`. Drop a `.echo` file in to inspect a session.

### Product landing page (development)

```powershell
pnpm --filter @echo/landing dev
```

Opens at `http://localhost:5174`.

### Desktop app (frontend & backend separate)

Run the Vite frontend and Tauri Rust backend in two terminals:

```powershell
# Terminal 1 — Frontend (Vite on port 1420)
pnpm --filter @echo/desktop dev:ui

# Terminal 2 — Backend (Tauri / Rust)
pnpm --filter @echo/desktop dev
```

Wait for Terminal 1 to listen on `http://localhost:1420` before launching Terminal 2.

---

## The `.echo` format

`.echo` files are standard ZIP archives with a predictable layout:

```
echo-localhost-20261204-234310.echo
├── manifest.json          ← format version, session ID, counts, SHA-256 checksums
├── session/
│   ├── metadata.json      ← URL, title, timestamps, duration
│   ├── events.ndjson      ← rrweb DOM/interaction events
│   ├── console.ndjson     ← console.* & uncaught error events
│   └── network.ndjson     ← fetch/XHR timing metadata
└── environment/
    └── browser.json       ← browser, OS, viewport, user agent
```

Format specification: [`format/schemas/manifest.v1.json`](./format/schemas/manifest.v1.json)

---

## Privacy

Privacy rules are **on by default** and cannot be disabled. ECHO never captures:

- Password field values (always masked by rrweb)
- Cookies, `Authorization`, `X-API-Key`, or CSRF headers
- Sensitive URL query parameters (`token`, `jwt`, `api_key`, `secret`, etc.)
- Request or response bodies
- Elements marked `data-echo-private`

Sessions are processed 100% locally. Nothing is uploaded.

---

## Monorepo structure

```
apps/
  landing/       ← Product landing & download portal (Vite + React)
  extension/     ← WXT browser extension (MV3, Chrome)
  web/           ← Web .echo session viewer (Vite + React)
  desktop/       ← Tauri 2 desktop app (Rust + React)
packages/
  core/          ← Capture controller, event processor, privacy filter, archive I/O, IndexedDB
  types/         ← Shared TypeScript types and Zod schemas
  ui/            ← Shared design tokens, SVG icons, and SessionViewer
format/
  schemas/       ← .echo JSON Schema
```

---

## Development & CI/CD

```powershell
pnpm typecheck                    # Typecheck packages and apps
pnpm --filter @echo/core test     # Run core unit tests
pnpm --filter @echo/web build     # Build web viewer
pnpm --filter @echo/landing build # Build landing page
pnpm --filter @echo/extension zip # Build Chrome extension .zip
pnpm --filter @echo/desktop build # Build Windows .exe / .msi installer
```

GitHub Actions workflows in `.github/workflows/`:
- **`ci.yml`**: Runs typechecks, unit tests, and app builds on pushes/PRs to `staging` and `main`.
- **`release.yml`**: Builds the Windows `.exe`/`.msi` desktop installer and Chrome extension `.zip` on version tags (`v*`) and attaches them to a GitHub Release.

---

## Contributing & Branching

We use a **`staging` → `main`** open-source workflow:
1. Fork the repository and create your branch from `staging`.
2. Make your changes and verify with typechecks/tests.
3. Open a Pull Request targeting **`staging`** so CI can validate before promotion to `main`.

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for full details.

---

## License

[Apache 2.0](./LICENSE) — free to use, modify, and distribute.
