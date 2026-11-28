$ErrorActionPreference='Stop'
# MozillaBuild provides mach's Unix toolchain on Windows (Mozilla's official route)
if (-not (Test-Path C:\mozilla-build)) { Invoke-WebRequest https://ftp.mozilla.org/pub/mozilla/libraries/win32/MozillaBuildSetup-Latest.exe -OutFile $env:TEMP\mb.exe; Start-Process $env:TEMP\mb.exe -ArgumentList '/S' -Wait }
Write-Host 'MozillaBuild ready. VS2022 Build Tools must be installed (Desktop development with C++).'
