$server = New-Object System.Net.HttpListener
$server.Prefixes.Add("http://localhost:8085/")
$server.Start()

Write-Host "Cloud OS Bridge started on port 8085..."

while ($server.IsListening) {
    try {
        $ctx = $server.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response

        $res.Headers.Add("Access-Control-Allow-Origin", "*")
        $res.Headers.Add("Access-Control-Allow-Methods", "GET, OPTIONS")
        $res.Headers.Add("Access-Control-Allow-Headers", "Content-Type")

        if ($req.HttpMethod -eq "OPTIONS") {
            $res.StatusCode = 204
            $res.Close()
            continue
        }

        $route = $req.Url.AbsolutePath.ToLower()

        $adapter = Get-NetAdapter | Where-Object { $_.Name -like "*Wi-Fi*" -or $_.InterfaceDescription -like "*Wireless*" } | Select-Object -First 1
        $wifiName = "Wi-Fi"
        if ($adapter) {
            $wifiName = $adapter.Name
        }

        if ($route -eq "/wifi/on") {
            netsh interface set interface "$wifiName" enabled | Out-Null
        }
        elseif ($route -eq "/wifi/off") {
            netsh interface set interface "$wifiName" disabled | Out-Null
        }
        elseif ($route -eq "/wifi/connect") {
            $ssidName = $req.QueryString["ssid"]
            if ($ssidName) {
                netsh wlan connect name="$ssidName" | Out-Null
            }
        }
        elseif ($route -eq "/settings/wifi") {
            Start-Process "ms-settings:network-wifi"
        }

        $isWifiOn = $false
        if ($adapter -and $adapter.Status -ne "Disabled") {
            $isWifiOn = $true
        }

        $currentSsid = "Disconnected"
        $signalStrength = "0%"
        $nearbyList = @()

        if ($isWifiOn) {
            $info = netsh wlan show interfaces
            foreach ($line in $info) {
                if ($line -match "^\s*SSID\s*:\s*(.+)") {
                    $currentSsid = $matches[1].Trim()
                }
                if ($line -match "^\s*Signal\s*:\s*(\d+%)") {
                    $signalStrength = $matches[1].Trim()
                }
            }
            $scan = netsh wlan show networks mode=bssid
            $tempName = ""
            $addedNames = @()

            foreach ($line in $scan) {
                if ($line -match "SSID \d+\s*:\s*(.+)") {
                    $tempName = $matches[1].Trim()
                }
                elseif ($line -match "Signal\s*:\s*(\d+%)" -and $tempName -ne "") {
                    $sig = $matches[1].Trim()
                    if ($tempName -ne $currentSsid -and ($addedNames -notcontains $tempName)) {
                        $nearbyList += @{
                            name = $tempName
                            signal = $sig
                        }
                        $addedNames += $tempName
                    }
                    $tempName = ""
                }
            }
        }
        $btList = @()
        $devices = Get-PnpDevice -Class Bluetooth -Status OK -ErrorAction SilentlyContinue
        foreach ($dev in $devices) {
            if ($dev.FriendlyName -notlike "*Adapter*" -and $dev.FriendlyName -notlike "*Enumerator*" -and $dev.FriendlyName -notlike "*Protocol*") {
                $btList += $dev.FriendlyName
            }
        }

        $data = @{
            wifi = @{
                enabled = $isWifiOn
                ssid = $currentSsid
                signal = $signalStrength
                nearby = $nearbyList
            }
            bluetooth = $btList
        }

        $json = $data | ConvertTo-Json -Depth 4 -Compress
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)

        $res.ContentType = "application/json; charset=utf-8"
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        $res.OutputStream.Close()
    }
    catch {
    }
}
