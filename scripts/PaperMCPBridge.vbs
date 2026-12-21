' Repairs and starts the Paper MCP bridge hidden at logon.
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
repair = sh.ExpandEnvironmentStrings("%USERPROFILE%\.paper-mcp\bin\repair.ps1")
If fso.FileExists(repair) Then
  sh.Run "powershell.exe -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File """ & repair & """", 0, False
End If
