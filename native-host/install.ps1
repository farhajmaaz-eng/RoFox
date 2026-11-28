$ErrorActionPreference='Stop'
# Build a standalone exe (PyInstaller) and register the native messaging host for Firefox/RoFox
pip install pyinstaller | Out-Null; pyinstaller --onefile --name rofox-bridge rofox_bridge.py
$dir="$env:LOCALAPPDATA\RoFox"; New-Item -ItemType Directory -Force $dir | Out-Null; Copy-Item dist\rofox-bridge.exe $dir -Force
$manifest = Get-Content dev.rofox.bridge.json -Raw | ConvertFrom-Json; $manifest.path="$dir\rofox-bridge.exe"; $manifest | ConvertTo-Json | Set-Content "$dir\dev.rofox.bridge.json"
New-Item -Path "HKCU:\Software\Mozilla\NativeMessagingHosts\dev.rofox.bridge" -Force | Out-Null
Set-ItemProperty "HKCU:\Software\Mozilla\NativeMessagingHosts\dev.rofox.bridge" -Name "(default)" -Value "$dir\dev.rofox.bridge.json"
Write-Host "RoFox bridge installed. In RoFox AI page use 'studio.token' via the bridge to pair the Studio plugin."
