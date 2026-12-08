[CmdletBinding()]
param([int]$Port = 8092)
$ErrorActionPreference = 'Stop'
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $ScriptDir) { $ScriptDir = $PSScriptRoot }
Set-Location -Path $ScriptDir
Start-Process "http://localhost:$Port/index.html"
python -m http.server $Port
