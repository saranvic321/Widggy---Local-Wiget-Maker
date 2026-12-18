<#
  Builds widggy as a Microsoft Store package (.msix).

  Get the three values from Partner Center:
    your app > Product management > Product identity
      Package/Identity/Name               -> -IdentityName
      Package/Identity/Publisher          -> -Publisher   (starts with CN=)
      Package/Properties/PublisherDisplayName -> -PublisherDisplayName

  Example:
    .\make-msix.ps1 -IdentityName "12345PixoDesigns.widggy" -Publisher "CN=ABCD1234-..." -PublisherDisplayName "PixoDesigns"

  Add -TestSign to also sign it with a temporary certificate so you can install it on this PC
  before the Store has approved it. Do NOT use -TestSign for the file you upload to the Store:
  the Store signs your package itself.
#>
param(
  [Parameter(Mandatory = $true)][string]$IdentityName,
  [Parameter(Mandatory = $true)][string]$Publisher,
  [Parameter(Mandatory = $true)][string]$PublisherDisplayName,
  [string]$Version = "0.9.0.0",
  [switch]$TestSign,
  [switch]$SkipBuild
)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Say($t) { Write-Host "[widggy] $t" -ForegroundColor Cyan }

if ($Version -notmatch '^\d+\.\d+\.\d+\.0$') { throw "Version must look like 0.9.0.0 (the Store needs the last number to be 0)." }
if ($Publisher -notmatch '^CN=') { throw "Publisher must start with CN= exactly as Partner Center shows it." }

# 1. Build the app (no installer needed for a Store package)
if (-not $SkipBuild) {
  Say "Building widggy.exe (first time takes a while)..."
  npm install | Out-Host
  npx tauri build --no-bundle | Out-Host
  if ($LASTEXITCODE -ne 0) { throw "The build failed. Copy the first 'error' line onwards and open an issue on GitHub with it." }
}
$exe = Join-Path $PSScriptRoot "src-tauri\target\release\widggy.exe"
if (-not (Test-Path $exe)) { throw "Could not find $exe. Run without -SkipBuild." }

# 2. Stage the package folder
$stage = Join-Path $PSScriptRoot "msix\staging"
$out = Join-Path $PSScriptRoot "msix\out"
Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path $stage, $out, (Join-Path $stage "Assets") | Out-Null
Copy-Item $exe $stage
Copy-Item (Join-Path $PSScriptRoot "msix\Assets\*") (Join-Path $stage "Assets")
$xmlEsc = { param($s) [System.Security.SecurityElement]::Escape($s) }
$manifest = Get-Content (Join-Path $PSScriptRoot "msix\AppxManifest.template.xml") -Raw
$manifest = $manifest.Replace("{{IDENTITY_NAME}}", (& $xmlEsc $IdentityName)).Replace("{{PUBLISHER}}", (& $xmlEsc $Publisher)).Replace("{{PUBLISHER_DISPLAY_NAME}}", (& $xmlEsc $PublisherDisplayName)).Replace("{{VERSION}}", $Version)
Set-Content -Path (Join-Path $stage "AppxManifest.xml") -Value $manifest -Encoding UTF8

# 3. Find the Windows SDK tools (installed with the C++ Build Tools)
$kits = Join-Path ${env:ProgramFiles(x86)} "Windows Kits\10\bin"
$makeappx = Get-ChildItem $kits -Recurse -Filter makeappx.exe -ErrorAction SilentlyContinue | Where-Object { $_.FullName -match '\\x64\\' } | Sort-Object FullName -Descending | Select-Object -First 1
if (-not $makeappx) { throw "makeappx.exe not found. Install the Windows SDK: winget install --id Microsoft.WindowsSDK.10.0.26100 -e" }

# 4. Pack
$msix = Join-Path $out ("widggy_{0}_x64.msix" -f $Version)
Say "Packing $msix"
& $makeappx.FullName pack /o /d $stage /p $msix | Out-Host
if ($LASTEXITCODE -ne 0) { throw "makeappx failed (see the message above)." }

# 5. Optional: sign with a temporary certificate for testing on this PC
if ($TestSign) {
  $signtool = Join-Path $makeappx.DirectoryName "signtool.exe"
  $cert = Get-ChildItem Cert:\CurrentUser\My | Where-Object { $_.Subject -eq $Publisher -and $_.FriendlyName -eq "widggy test" } | Select-Object -First 1
  if (-not $cert) {
    Say "Creating a test certificate for $Publisher"
    $cert = New-SelfSignedCertificate -Type Custom -Subject $Publisher -KeyUsage DigitalSignature -FriendlyName "widggy test" `
      -CertStoreLocation "Cert:\CurrentUser\My" -TextExtension @("2.5.29.37={text}1.3.6.1.5.5.7.3.3", "2.5.29.19={text}")
  }
  $cer = Join-Path $out "widggy-test.cer"
  Export-Certificate -Cert $cert -FilePath $cer | Out-Null
  & $signtool sign /fd SHA256 /sha1 $cert.Thumbprint $msix | Out-Host
  if ($LASTEXITCODE -ne 0) { throw "Test signing failed." }
  Say "Test-signed. To install on this PC, run ONCE in an administrator PowerShell:"
  Write-Host "    Import-Certificate -FilePath `"$cer`" -CertStoreLocation Cert:\LocalMachine\TrustedPeople" -ForegroundColor Yellow
  Say "Then double-click $msix"
} else {
  Say "Done. Upload this file in Partner Center > Packages:"
  Write-Host "    $msix" -ForegroundColor Green
}
explorer.exe $out
