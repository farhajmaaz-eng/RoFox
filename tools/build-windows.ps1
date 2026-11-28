$ErrorActionPreference='Stop'
$ver = Get-Content tools/firefox-version.txt
if (-not (Test-Path firefox)) { git clone --depth 1 --branch "FIREFOX_$($ver)_RELEASE" https://hg.mozilla.org/releases/mozilla-release firefox 2>$null; if ($LASTEXITCODE) { git clone --depth 1 https://github.com/mozilla/gecko-dev firefox } }
Copy-Item branding firefox/browser/branding/rofox -Recurse -Force
Copy-Item extension firefox/browser/extensions/rofox@rofox.dev -Recurse -Force
Get-Content config/rofox-prefs.js | Add-Content firefox/browser/app/profile/firefox.js
Copy-Item config/mozconfig.windows firefox/.mozconfig -Force
Push-Location firefox; & C:\mozilla-build\start-shell.bat -c './mach bootstrap --application-choice browser; ./mach build; ./mach package'; Pop-Location
Write-Host 'Installer in firefox/obj-rofox/dist/install/sea/'
