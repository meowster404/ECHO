# Running ECHO Locally

## Browser Extension

```powershell
pnpm --filter @echo/extension dev
```

Then open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select `.output/chrome-mv3` (or `.wxt/chrome-mv3`) inside `apps/extension`.

## Web Viewer

```powershell
pnpm --filter @echo/web dev
```

Opens at `http://localhost:5173`. Drop a `.echo` file in to inspect a recorded session.

## Desktop App (Frontend & Backend Separate)

Start the Vite frontend and the Tauri Rust backend in two separate terminals:

**Terminal 1 — Frontend (Vite on port 1420):**
```powershell
pnpm --filter @echo/desktop dev:ui
```

**Terminal 2 — Backend (Tauri / Rust):**
```powershell
pnpm --filter @echo/desktop dev
```

Wait for Terminal 1 to start listening on `http://localhost:1420` before launching Terminal 2. The Tauri window will connect to the running frontend automatically.
