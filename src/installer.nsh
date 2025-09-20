!macro customInstall

  ; Check if the mariadb folder already exists
  Var /GLOBAL MARIADB_EXISTS

  IfFileExists "$INSTDIR\mariadb\*.*" 0 +3
    StrCpy $MARIADB_EXISTS 1
    Goto DoneCheckMaria

  StrCpy $MARIADB_EXISTS 0

  DoneCheckMaria:

!macroend

!macro customInstallFiles

  ; ============================
  ; Handle backend.exe (always replace)
  ; ============================
  Delete "$INSTDIR\backend.exe"
  SetOutPath "$INSTDIR"
  File /r "backend.exe"

  ; ============================
  ; Handle frontend folder (always replace)
  ; ============================
  RMDir /r "$INSTDIR\frontend"
  SetOutPath "$INSTDIR\frontend"
  File /r "frontend\*.*"

  ; ============================
  ; Handle mariadb folder (only if not exists)
  ; ============================
  ${If} $MARIADB_EXISTS == 0
    SetOutPath "$INSTDIR\mariadb"
    File /r "mariadb\*.*"
  ${EndIf}

  ; ============================
  ; Handle nodejs folder (optional: always copy)
  ; ============================
  RMDir /r "$INSTDIR\nodejs"
  SetOutPath "$INSTDIR\nodejs"
  File /r "nodejs\*.*"

!macroend
