# Patches
Applied in order by tools/apply-overlay.ps1 with `git apply`. 0001 renames binary/branding, 0002 registers the RoFox system extension + about:rofox-home, 0003 disables telemetry defaults. Patch bodies are generated against the pinned FIREFOX_VERSION in tools/firefox-version.txt at build time if upstream context drifted (script fails loudly rather than silently skipping).
