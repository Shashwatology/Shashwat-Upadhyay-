# Install the optional CPU dictation engine used by the Windows localhost preview.
param([switch]$PersonalVoice)
$ErrorActionPreference = 'Stop'
Get-Command ffmpeg -ErrorAction Stop | Out-Null
$assets = Join-Path $env:LOCALAPPDATA 'ShashwatPortfolio/voice'
New-Item -ItemType Directory -Path $assets -Force | Out-Null

function Get-VerifiedAsset($url, $file, $sha256) {
    if ((Test-Path -LiteralPath $file) -and (Get-FileHash -LiteralPath $file).Hash -eq $sha256) { return }
    $download = "$file.$([guid]::NewGuid()).download"
    try {
        Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $download
        if ((Get-FileHash -LiteralPath $download).Hash -ne $sha256) { throw 'Speech asset checksum mismatch.' }
        Move-Item -LiteralPath $download -Destination $file -Force
    } finally {
        if (Test-Path -LiteralPath $download) { Remove-Item -LiteralPath $download }
    }
}

$archive = Join-Path $assets 'whisper-v1.8.2-x64.zip'
Get-VerifiedAsset 'https://github.com/ggml-org/whisper.cpp/releases/download/v1.8.2/whisper-bin-x64.zip' $archive 'b1514ebc099765e39fa37eb780b92a140a94c86bb0b3b3d98226b38825979732'
Expand-Archive -LiteralPath $archive -DestinationPath (Join-Path $assets 'v1.8.2') -Force
Get-VerifiedAsset 'https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-base.bin?download=true' (Join-Path $assets 'ggml-base.bin') '60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe'
if ($PersonalVoice) {
    $runtime = Join-Path $assets 'pocket-runtime'
    $python = Join-Path $runtime 'Scripts/python.exe'
    if (!(Test-Path -LiteralPath $python)) {
        py -3.13 -m venv $runtime
        if ($LASTEXITCODE -ne 0) { throw 'Install Python 3.13 and retry.' }
    }
    & $python -m pip install --only-binary=:all: numpy==2.3.5 onnxruntime==1.23.2 soxr==1.0.0
    if ($LASTEXITCODE -ne 0) { throw 'Voice runtime installation failed.' }
    $converter = Join-Path $assets 'openvoice-v2'
    New-Item -ItemType Directory -Force -Path $converter | Out-Null
    $source = 'https://huggingface.co/moonbox-dev/OpenVoiceV2-ONNX/resolve/1be2e319a10a88ff2d268eb1ec2977740df729f2/fp16'
    Get-VerifiedAsset "$source/converter.onnx" (Join-Path $converter 'converter.onnx') '22a79ab872d1fd3b9da5853f7725b97fddac1a6eee18f8478ea5d010973fa4c3'
    Get-VerifiedAsset "$source/ref_encoder.onnx" (Join-Path $converter 'ref_encoder.onnx') '50742432520f98aabe70148674109fbe66a33f3a73fa5cd014edd600830b6321'
}
Write-Output 'Restart Vite to enable local speech. Open /dev/voice-setup.html to select your voice reference.'
