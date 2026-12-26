$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:8085/")
$listener.Start()
Write-Host "Cloud OS Bridge (Full Control) running on http://localhost:8085/" -ForegroundColor Cyan

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Warning "Run powerShell as Administrator if you want wifi on and wifi off to work"
}

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $response.Headers.Add("Access-Control-Allow-Origin", "*")
        $response.Headers.Add("Access-Control-Allow-Methods", "GET, OPTIONS")
        $response.Headers.Add("Access-Control-Allow-Headers", "Content-Type")

        if ($request.HttpMethod -eq "OPTIONS") {
            $response.StatusCode = 204
            $response.Close()
            continue
        }

        $response.ContentType = "application/json; charset=utf-8"
        $path = $request.Url.AbsolutePath.TrimEnd("/")
        if ($path -eq "") { $path = "/" }

        $wifiAdapter = Get-NetAdapter | Where-Object {
            $_.InterfaceDescription -match "Wi-Fi|Wireless|802\.11" -or $_.Name -match "Wi-Fi|WLAN"
        } | Select-Object -First 1

        $wifiName = "Wi-Fi 2"
        if ($wifiAdapter) { $wifiName = $wifiAdapter.Name }

        if ($path -eq "/wifi/on") {
            try { netsh interface set interface $wifiName enabled | Out-Null } catch {}
        }
        elseif ($path -eq "/wifi/off") {
            try { netsh interface set interface $wifiName disabled | Out-Null } catch {}
        }

        $adapter = $wifiAdapter
        $wifiEnabled = $false
        if ($adapter -ne $null -and $adapter.Status -ne "Disabled") {
            $wifiEnabled = $true
        }

        $ssid = "Disconnected"
        $signal = "0%"
        $nearbyMap = @{}

        if ($wifiEnabled) {
            try {
                $wifiRaw = netsh wlan show interfaces 2>$null
                $ssidMatch = $wifiRaw | Select-String "^\s*SSID\s*:\s*(.+)$" | Select-Object -First 1
                $sigMatch  = $wifiRaw | Select-String "^\s*Signal\s*:\s*(\d+%)" | Select-Object -First 1

                if ($ssidMatch -and $ssidMatch.Matches.Count -gt 0) {
                    $ssid = $ssidMatch.Matches[0].Groups[1].Value.Trim()
                }
                if ($sigMatch -and $sigMatch.Matches.Count -gt 0) {
                    $signal = $sigMatch.Matches[0].Groups[1].Value.Trim()
                }
            } catch {}

            try {
                $networksRaw = netsh wlan show networks mode=bssid 2>$null
                $currentNet = ""
                foreach ($line in $networksRaw) {
                    if ($line -match "^\s*SSID \d+\s*:\s*(.+)$") {
                        $currentNet = $matches[1].Trim()
                    }
                    elseif ($line -match "^\s*Signal\s*:\s*(\d+%)" -and -not [string]::IsNullOrWhiteSpace($currentNet)) {
                        $sigVal = [int]($matches[1].TrimEnd("%"))
                        if (-not $nearbyMap.ContainsKey($currentNet) -or $sigVal -gt $nearbyMap[$currentNet]) {
                            $nearbyMap[$currentNet] = $sigVal
                        }
                    }
                }
            } catch {}
        }

        $nearby = @()
        foreach ($key in $nearbyMap.Keys) {
            $obj = @{ name = $key; signal = "$($nearbyMap[$key])%" }
            $nearby += $obj
        }

        $btDevices = @(
            Get-PnpDevice -Class Bluetooth -Status OK -ErrorAction SilentlyContinue |
                Where-Object { $_.FriendlyName -notmatch "Adapter|Enumerator|RFCOMM|Protocol" } |
                Select-Object -ExpandProperty FriendlyName
        )

        $payload = @{
            wifi = @{
                enabled = $wifiEnabled
                ssid    = $ssid
                signal  = $signal
                nearby  = $nearby
            }
            bluetooth = $btDevices
        } | ConvertTo-Json -Depth 4 -Compress

        $buffer = [System.Text.Encoding]::UTF8.GetBytes($payload)
        $response.ContentLength64 = $buffer.Length
        $response.OutputStream.Write($buffer, 0, $buffer.Length)
        $response.OutputStream.Close()
    }
    catch {
        Write-Host "Bridge error: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}