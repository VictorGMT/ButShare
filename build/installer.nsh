; Incluído sozinho pelo electron-builder. Instalado na mão (não pela atualização, que é silenciosa): em vez de abrir o app
; direto do instalador, ensina a abrir pelo ícone. Tinha gente abrindo o Setup toda vez, e a transmissão saía preta.
!macro customInstall
  ${ifNot} ${Silent}
    MessageBox MB_OK|MB_ICONINFORMATION|MB_TOPMOST|MB_SETFOREGROUND "ButShare instalado!$\r$\n$\r$\nAbra pelo ícone do ButShare na área de trabalho.$\r$\nNão precisa mais do ButShare-Setup, pode apagar."
  ${endIf}
!macroend
