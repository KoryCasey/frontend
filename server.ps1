param(
    [int]$Port = 8080
)

Write-Host "Starting Shadowskings local server on port $Port..."

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()

Write-Host "Server running at http://localhost:$Port"
Write-Host "Serving root: $PSScriptRoot"

function Send-File($response, $filePath) {
    try {
        $bytes = [System.IO.File]::ReadAllBytes($filePath)

        switch ([System.IO.Path]::GetExtension($filePath).ToLower()) {
            ".html" { $response.ContentType = "text/html; charset=utf-8" }
            ".css"  { $response.ContentType = "text/css; charset=utf-8" }
            ".js"   { $response.ContentType = "application/javascript; charset=utf-8" }
            ".json" { $response.ContentType = "application/json; charset=utf-8" }
            ".png"  { $response.ContentType = "image/png" }
            ".jpg"  { $response.ContentType = "image/jpeg" }
            ".jpeg" { $response.ContentType = "image/jpeg" }
            ".gif"  { $response.ContentType = "image/gif" }
            ".svg"  { $response.ContentType = "image/svg+xml" }
            default { $response.ContentType = "application/octet-stream" }
        }

        $response.StatusCode = 200
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
    }
    catch {
        Write-Host "Error sending file: $filePath"
        $response.StatusCode = 500
    }
}

while ($listener.IsListening) {
    $context  = $listener.GetContext()
    $request  = $context.Request
    $response = $context.Response

    try {
        $localPath = $request.Url.LocalPath

        # --------------------------------------------------------
        # SAVE ENDPOINT
        # --------------------------------------------------------
        if ($request.HttpMethod -eq "POST" -and $localPath -eq "/save") {

            try {
                $reader = New-Object System.IO.StreamReader($request.InputStream, $request.ContentEncoding)
                $body   = $reader.ReadToEnd()
                $reader.Close()

                if ([string]::IsNullOrWhiteSpace($body)) {
                    $response.StatusCode = 400
                }
                else {
                    $payload = $body | ConvertFrom-Json
                    $relativePath = $payload.path
                    $jsonData     = $payload.data

                    if ([string]::IsNullOrWhiteSpace($relativePath) -or
                        [string]::IsNullOrWhiteSpace($jsonData)) {
                        $response.StatusCode = 400
                    }
                    else {
                        $targetPath = Join-Path $PSScriptRoot $relativePath
                        $targetDir  = Split-Path $targetPath -Parent

                        if (-not (Test-Path $targetDir)) {
                            New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
                        }

                        [System.IO.File]::WriteAllText($targetPath, $jsonData, [System.Text.Encoding]::UTF8)

                        $response.StatusCode = 200
                        $response.ContentType = "application/json; charset=utf-8"
                        $bytes = [System.Text.Encoding]::UTF8.GetBytes('{"success":true}')
                        $response.OutputStream.Write($bytes, 0, $bytes.Length)
                    }
                }
            }
            catch {
                Write-Host "Error handling /save"
                $response.StatusCode = 500
            }

            $response.Close()
            continue
        }

        # --------------------------------------------------------
        # STATIC FILE SERVING
        # --------------------------------------------------------
        $requestedPath = $localPath.TrimStart("/")

        if ([string]::IsNullOrWhiteSpace($requestedPath)) {
            $requestedPath = "index.html"
        }

        # FULL nested path support
        $filePath = Join-Path $PSScriptRoot $requestedPath

        # If directory → serve index.html
        if (Test-Path $filePath -PathType Container) {
            $filePath = Join-Path $filePath "index.html"
        }

        if (Test-Path $filePath -PathType Leaf) {
            Send-File $response $filePath
        }
        else {
            Write-Host "404 Not Found: $filePath"
            $response.StatusCode = 404
        }
    }
    catch {
        Write-Host "Server loop error"
        $response.StatusCode = 500
    }

    $response.Close()
}
