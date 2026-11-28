; Fallback/standalone NSIS wrapper (primary installer is Firefox's own via mach package)
Name "RoFox"; OutFile "RoFox-Setup.exe"; InstallDir "$PROGRAMFILES64\RoFox"; RequestExecutionLevel admin
Section "RoFox" SEC01
  SetOutPath $INSTDIR
  File /r "..\firefox\obj-rofox\dist\bin\*"
  CreateShortcut "$DESKTOP\RoFox.lnk" "$INSTDIR\rofox.exe"
  WriteUninstaller "$INSTDIR\uninstall.exe"
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\RoFox.lnk"; RMDir /r $INSTDIR
SectionEnd
