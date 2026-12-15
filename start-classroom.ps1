param(
    [switch]$InstallModel,
    [switch]$Classroom,
    [switch]$OpenTeacherPage
)

$ErrorActionPreference = 'Stop'
$runtime = Join-Path $PSScriptRoot '.runtime'
$portable = Join-Path $runtime 'ollama.exe'
$endpoint = 'http://127.0.0.1:11434'
$ownedServer = $null
$browserJob = $null
if (-not $env:CLASSROOM_MODEL) { $env:CLASSROOM_MODEL = 'qwen3:4b' }
if ($Classroom) { $env:CLASSROOM_HOST = '0.0.0.0' }

function Get-LocalModels {
    try {
        Invoke-RestMethod "$endpoint/api/tags" -TimeoutSec 2
    } catch {
        $null
    }
}

try {
    $node = (Get-Command node -ErrorAction Stop).Source
    if (Test-Path -LiteralPath $portable) {
        $ollama = $portable
        $env:OLLAMA_MODELS = Join-Path $runtime 'models'
    } else {
        $installed = Join-Path $env:LOCALAPPDATA 'Programs\Ollama\ollama.exe'
        if (Test-Path -LiteralPath $installed) {
            $ollama = $installed
        } else {
            $ollama = (Get-Command ollama -ErrorAction Stop).Source
        }
    }
    $env:OLLAMA_HOST = '127.0.0.1:11434'
    $env:OLLAMA_NO_CLOUD = '1'
    if ($env:CLASSROOM_MODEL -match '(?i)(:cloud|-cloud)$') {
        throw '이 앱에는 PC에 내려받은 모델을 지정해 주세요.'
    }
    $models = Get-LocalModels
    if ($null -eq $models) {
        $ownedServer = Start-Process -FilePath $ollama -ArgumentList 'serve' -WindowStyle Hidden -PassThru
        for ($attempt = 0; $attempt -lt 30 -and $null -eq $models; $attempt++) {
            if ($ownedServer.HasExited) { throw 'Ollama를 시작하지 못했습니다.' }
            Start-Sleep -Milliseconds 400
            $models = Get-LocalModels
        }
    }
    if ($null -eq $models) { throw 'Ollama에 연결하지 못했습니다.' }
    if ($models.models.name -notcontains $env:CLASSROOM_MODEL) {
        if (-not $InstallModel) { throw '모델을 처음 내려받으려면 -InstallModel을 붙여 실행해 주세요.' }
        & $ollama pull $env:CLASSROOM_MODEL
        if ($LASTEXITCODE -ne 0) { throw '모델을 내려받지 못했습니다.' }
    }
    if ($Classroom) {
        $appPort = if ($env:PORT) { $env:PORT } else { '4173' }
        Write-Host ''
        Write-Host "이 노트북에서 열기   http://localhost:${appPort}/"
        Write-Host "학생 접속 QR         http://127.0.0.1:${appPort}/teacher"
        Write-Host '학생 태블릿에서 열기   교실에 연결한 Wi-Fi의 주소를 사용하세요.'
        Get-NetIPConfiguration -ErrorAction SilentlyContinue | Where-Object IPv4DefaultGateway | ForEach-Object {
            foreach ($address in $_.IPv4Address) {
                Write-Host ("  {0}   http://{1}:{2}/" -f $_.InterfaceAlias, $address.IPAddress, $appPort)
            }
        }
        if ($OpenTeacherPage) {
            $browserJob = Start-Job -ArgumentList "http://127.0.0.1:${appPort}/teacher" -ScriptBlock {
                param($url)
                for ($attempt = 0; $attempt -lt 20; $attempt++) {
                    try {
                        Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop | Out-Null
                    } catch {
                        Start-Sleep -Milliseconds 300
                        continue
                    }
                    Start-Process $url
                    return
                }
            }
        }
    }
    & $node (Join-Path $PSScriptRoot 'server.cjs')
    if ($LASTEXITCODE -ne 0) { throw '수업 앱을 시작하거나 계속 실행하지 못했습니다.' }
} finally {
    if ($browserJob) { Remove-Job -Job $browserJob -Force }
    if ($ownedServer -and -not $ownedServer.HasExited) {
        Stop-Process -InputObject $ownedServer
    }
}
