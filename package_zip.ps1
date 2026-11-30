$src = 'c:\Users\Asus\Downloads\kodpencoffe-v1'
$dest = 'c:\Users\Asus\Downloads\kodpen-coffee.zip'
if (Test-Path $dest) { Remove-Item $dest -Force }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zip = [System.IO.Compression.ZipFile]::Open($dest, [System.IO.Compression.ZipArchiveMode]::Create)

$excludeFolders = @('node_modules', '.next', '.git')
$files = Get-ChildItem -Path $src -Recurse -File | Where-Object {
    $rel = $_.FullName.Substring($src.Length + 1)
    $skip = $false
    foreach ($ef in $excludeFolders) {
        if ($rel.StartsWith($ef + '\') -or $rel -eq $ef -or $rel.EndsWith('.zip')) {
            $skip = $true
            break
        }
    }
    -not $skip
}

foreach ($f in $files) {
    $entryName = $f.FullName.Substring($src.Length + 1).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal)
}

$zip.Dispose()

Copy-Item $dest -Destination 'c:\Users\Asus\Downloads\kodpencoffe-v1\kodpen-coffee.zip' -Force

Get-Item $dest | Select-Object Name, Length, LastWriteTime
