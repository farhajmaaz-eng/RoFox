# RoFox — The browser built for Roblox developers

RoFox is a Firefox/Gecko fork for Windows 10/11 x64. It is **not** Chromium/Electron.
It keeps Firefox's engine, security and web compatibility, and adds a first-party
system extension, a native Studio bridge, and a Roblox Studio plugin.

## What is actually in this repo
This is an *overlay fork* — the same model Zen/Floorp/Waterfox use. mozilla-central
is not vendored (it is ~30 GB); `tools/fetch-firefox.sh` / `tools/build-windows.ps1`
clone it, apply `patches/`, copy `branding/` + `config/rofox-prefs.js` and the bundled
system extension from `extension/`, then run `./mach build && ./mach package`.
GitHub Actions (`.github/workflows/build-windows.yml`) does exactly that on a
Windows runner and uploads the installer as an artifact.

## Quick start (users)
Download `RoFox-Setup.exe` from Releases, run it, launch RoFox. See `docs/USER_GUIDE.md`.

## Quick start (developers, Windows)
```powershell
git clone https://github.com/farhajmaaz-eng/RoFox
cd RoFox
./tools/build-windows.ps1   # clones firefox, applies overlay, builds, packages
```
Prereqs: Windows 10/11 x64, Visual Studio 2022, MozillaBuild — see `docs/BUILD.md`.

## Layout
- `extension/` — RoFox system WebExtension (workspaces, vertical tabs, Roblox toolkit, AI)
- `native-host/` — Windows native-messaging host: Credential Manager + Studio bridge
- `studio-plugin/` — Roblox Studio plugin (Luau) talking to the bridge over authenticated localhost
- `branding/` `config/` `patches/` — Firefox fork overlay
- `installer/` — NSIS config + updater (AUS/Balrog-compatible MAR) config
- `tests/` — `node --test tests/*.test.mjs` (Luau formatter, asset extractor, URL recognition, AI providers)

Licence: MPL-2.0 (Firefox) for fork parts; RoFox-original code MPL-2.0.
