# ECHO Desktop

The ECHO desktop application, built with Tauri 2.

## Status

Scaffolded. Requires Rust to compile.

## Prerequisites

Install Rust before building:

```powershell
# Install rustup — pointed at a local path to avoid touching global system
$env:RUSTUP_HOME = "D:\Gitworks\ECHO\.rust\rustup"
$env:CARGO_HOME  = "D:\Gitworks\ECHO\.rust\cargo"
Invoke-WebRequest https://win.rustup.rs -OutFile rustup-init.exe
.\rustup-init.exe -y --default-toolchain stable --profile minimal
# Then add to PATH for this session:
$env:PATH = "$env:CARGO_HOME\bin;$env:PATH"
```

Also install the Tauri system prerequisites for Windows:
https://v2.tauri.app/start/prerequisites/

## Development

```bash
pnpm --filter @echo/desktop dev
```

## Build

```bash
pnpm --filter @echo/desktop build
```
