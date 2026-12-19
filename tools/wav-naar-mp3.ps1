# Encodes a WAV to a 64 kbit/s mono MP3 with the encoder built into Windows.
# powershell -File tools\wav-naar-mp3.ps1 C:\path\in.wav C:\path\out.mp3
param([string]$In, [string]$Out)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Media.Transcoding.MediaTranscoder, Windows.Media, ContentType=WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media, ContentType=WindowsRuntime]
$m = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
$op = $m | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' }
$act = $m | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' }
function Wait-Op($a, $type) { $t = $op.MakeGenericMethod($type).Invoke($null, @($a)); $t.Wait(); $t.Result }
$src = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($In)) ([Windows.Storage.StorageFile])
$dir = Wait-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync((Split-Path $Out))) ([Windows.Storage.StorageFolder])
$dst = Wait-Op ($dir.CreateFileAsync((Split-Path $Out -Leaf), [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$p = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Low)
$p.Audio.Bitrate = 64000; $p.Audio.ChannelCount = 1; $p.Audio.SampleRate = 22050
$tc = New-Object Windows.Media.Transcoding.MediaTranscoder
$r = Wait-Op ($tc.PrepareFileTranscodeAsync($src, $dst, $p)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if (-not $r.CanTranscode) { throw "Cannot encode: $($r.FailureReason)" }
$act.MakeGenericMethod([double]).Invoke($null, @($r.TranscodeAsync())).Wait()
"$Out  $([math]::Round((Get-Item $Out).Length / 1KB)) KB"
