# Building RoFox (Windows 10/11 x64 only)
1. Install Visual Studio 2022 (Desktop development with C++) and MozillaBuild (tools/prepare-windows.ps1).
2. `git clone https://github.com/farhajmaaz-eng/RoFox && cd RoFox`
3. `./tools/build-windows.ps1` — clones the pinned Firefox release (tools/firefox-version.txt), copies branding + the RoFox system extension + default prefs, sets .mozconfig, runs `./mach bootstrap`, `./mach build`, `./mach package`.
4. Installer: `firefox/obj-rofox/dist/install/sea/` (Firefox's NSIS installer, RoFox-branded). A standalone NSIS wrapper is in installer/rofox.nsi.
5. Native bridge: `cd native-host && ./install.ps1` (PyInstaller exe + HKCU NativeMessagingHosts registration).
6. Updates: Firefox's built-in updater (MAR) — configure your AUS/Balrog URL in installer/updater.ini before publishing a release channel.
CI: .github/workflows/build-windows.yml runs the same steps on windows-2022 and uploads RoFox-Windows-x64; the test job runs `node --test tests/*.test.mjs` on Linux.
Linux/macOS builds are out of scope by design.
