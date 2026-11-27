param([switch]$IndianEnglish)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]
$streamType = [Windows.Media.SpeechSynthesis.SpeechSynthesisStream, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]
$voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::new()
try {
    $indianVoice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices |
        Where-Object Language -eq 'en-IN' |
        Sort-Object { $_.DisplayName -notmatch '\bRavi\b' } |
        Select-Object -First 1
    if ($indianVoice) { $voice.Voice = $indianVoice }
    elseif ($IndianEnglish) { throw 'Install an English (India) speech voice in Windows settings.' }

    $reader = [IO.StreamReader]::new([Console]::OpenStandardInput(), [Text.Encoding]::UTF8)
    try { $text = $reader.ReadToEnd() } finally { $reader.Dispose() }
    $operation = $voice.SynthesizeTextToStreamAsync($text)
    $asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
        $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and
        $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
    } | Select-Object -First 1
    $task = $asTask.MakeGenericMethod($streamType).Invoke($null, @($operation))
    $speech = $task.GetAwaiter().GetResult()
    try {
        $stream = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($speech)
        try { $stream.CopyTo([Console]::OpenStandardOutput()) } finally { $stream.Dispose() }
    } finally { $speech.Dispose() }
} finally { $voice.Dispose() }
