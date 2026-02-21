# Auto-detect IP and Run Docker
$networkIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -match "Wi-Fi|Ethernet" -and $_.IPAddress -notmatch "^127\." -and $_.IPAddress -notmatch "^169\." } | Select-Object -First 1).IPAddress

if (-not $networkIP) {
    Write-Host "❌ Could not auto-detect local IP. Defaulting to 127.0.0.1" -ForegroundColor Red
    $networkIP = "127.0.0.1"
}

Write-Host "🚀 Local IP Detected: $networkIP" -ForegroundColor Green
Write-Host "🐳 Starting Docker Stack..." -ForegroundColor Cyan

# Set environment variable for the session and run docker-compose
$env:HOST_IP = $networkIP
docker-compose up --build
