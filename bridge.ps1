$porturl = "http://localhost:8085/"
$server = New-Object System.Net.HttpListener
$server.Prefixes.Add($porturl)
$server.Start()

Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Devices.Radios.Radio, Windows.System.Devices, ContentType=WindowsRuntime] | Out-Null
[Windows.Devices.Radios.RadioAccessStatus, Windows.System.Devices, ContentType=WindowsRuntime] | Out-Null
[Windows.Devices.Radios.RadioState, Windows.System.Devices, ContentType=WindowsRuntime] | Out-Null

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]

function await($task, $resultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($resultType)
    $netTask = $asTask.Invoke($null, @($task))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
}

function sendjson($response, $object) {
    $json = $object | ConvertTo-Json -Depth 4 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $response.ContentType = "application/json; charset=utf-8"
    $response.ContentLength64 = $bytes.Length
    $response.OutputStream.Write($bytes, 0, $bytes.Length)
    $response.OutputStream.Close()
}

while ($server.IsListening) {
    try {
        $ctx = $server.GetContext()
        $res = $ctx.Response
        $req = $ctx.Request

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
        $wifiName = if ($adapter) { $adapter.Name } else { "Wi-Fi" }

        switch ($route) {
            "/wifi/on" {
                netsh interface set interface "$wifiName" enabled | Out-Null
            }
            "/wifi/off" {
                netsh interface set interface "$wifiName" disabled | Out-Null
            }
            "/wifi/connect" {
                $ssidName = $req.QueryString["ssid"]
                $pass = $req.QueryString["pass"]
                $connectSuccess = $false
                $connectError = ""

                if ($ssidName) {
                    if ($pass) {
                        $safeSsid = [System.Security.SecurityElement]::Escape($ssidName)
                        $safePass = [System.Security.SecurityElement]::Escape($pass)
                        $xml = @"
<?xml version="1.0"?>
<WLANProfile xmlns="http://microsoft.com">
    <name>$safeSsid</name>
    <SSIDConfig><SSID><name>$safeSsid</name></SSID></SSIDConfig>
    <connectionType>ESS</connectionType>
    <connectionMode>auto</connectionMode>
    <MSM><security><authEncryption><authentication>WPA2PSK</authentication><encryption>AES</encryption><useOneX>false</useOneX></authEncryption><sharedKey><keyType>passPhrase</keyType><protected>false</protected><keyMaterial>$safePass</keyMaterial></sharedKey></security></MSM>
</WLANProfile>
"@
                        $tempXml = "$env:TEMP\cloudos_wifi.xml"
                        $xml | Out-File -FilePath $tempXml -Encoding UTF8
                        netsh wlan add profile filename="$tempXml" user=all | Out-Null
                        Remove-Item $tempXml -Force -ErrorAction SilentlyContinue
                    }

                    netsh wlan connect name="$ssidName" | Out-Null
                    Start-Sleep -Seconds 4

                    $checkInfo = netsh wlan show interfaces
                    $stateLine = ($checkInfo | Select-String "^\s*State\s*:\s*(.+)")
                    $ssidLine = ($checkInfo | Select-String "^\s*SSID\s*:\s*(.+)")

                    if ($stateLine -and $ssidLine) {
                        $st = $stateLine.Matches[0].Groups[1].Value.Trim()
                        $cur = $ssidLine.Matches[0].Groups[1].Value.Trim()
                        if ($st -eq "connected" -and $cur -eq $ssidName) {
                            $connectSuccess = $true
                        }
                    }

                    if (-not $connectSuccess) {
                        $connectError = "Wrong password or connection failed"
                        if ($pass) {
                            netsh wlan delete profile name="$ssidName" | Out-Null
                        }
                    }
                }

                sendjson $res @{ success = $connectSuccess; error = $connectError }
                continue
            }
            "/settings/wifi" {
                Start-Process "ms-settings:network-wifi"
            }
            "/bluetooth/on" {
                await ([Windows.Devices.Radios.Radio]::RequestAccessAsync()) ([Windows.Devices.Radios.RadioAccessStatus]) | Out-Null
                $radios = await ([Windows.Devices.Radios.Radio]::GetRadiosAsync()) ([System.Collections.Generic.IReadOnlyList[Windows.Devices.Radios.Radio]])
                $bt = $radios | Where-Object { $_.Kind -eq 'Bluetooth' } | Select-Object -First 1
                if ($bt) {
                    await ($bt.SetStateAsync([Windows.Devices.Radios.RadioState]::On)) ([Windows.Devices.Radios.RadioAccessStatus]) | Out-Null
                }
            }
            "/bluetooth/off" {
                await ([Windows.Devices.Radios.Radio]::RequestAccessAsync()) ([Windows.Devices.Radios.RadioAccessStatus]) | Out-Null
                $radios = await ([Windows.Devices.Radios.Radio]::GetRadiosAsync()) ([System.Collections.Generic.IReadOnlyList[Windows.Devices.Radios.Radio]])
                $bt = $radios | Where-Object { $_.Kind -eq 'Bluetooth' } | Select-Object -First 1
                if ($bt) {
                    await ($bt.SetStateAsync([Windows.Devices.Radios.RadioState]::Off)) ([Windows.Devices.Radios.RadioAccessStatus]) | Out-Null
                }
            }
            "/bluetooth/connect" {
                $devId = $req.QueryString["id"]
                if ($devId) {
                    Enable-PnpDevice -InstanceId $devId -Confirm:$false -ErrorAction SilentlyContinue
                }
                Start-Process "ms-settings:bluetooth"
            }
            "/settings/bluetooth" {
                Start-Process "ms-settings:bluetooth"
            }
        }

        $isWifiOn = ($adapter -and $adapter.Status -ne "Disabled")
        $currentSsid = "Disconnected"
        $signalStrength = "0%"
        $nearbyList = @()

        if ($isWifiOn) {
            $info = netsh wlan show interfaces
            foreach ($line in $info) {
                if ($line -match "^\s*SSID\s*:\s*(.+)") { $currentSsid = $matches[1].Trim() }
                if ($line -match "^\s*Signal\s*:\s*(\d+%)") { $signalStrength = $matches[1].Trim() }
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
                        $nearbyList += @{ name = $tempName; signal = $sig }
                        $addedNames += $tempName
                    }
                    $tempName = ""
                }
            }
        }

        $isBtOn = $false
        $radiosCheck = await ([Windows.Devices.Radios.Radio]::GetRadiosAsync()) ([System.Collections.Generic.IReadOnlyList[Windows.Devices.Radios.Radio]])
        $btCheck = $radiosCheck | Where-Object { $_.Kind -eq 'Bluetooth' } | Select-Object -First 1
        if ($btCheck -and $btCheck.State -eq [Windows.Devices.Radios.RadioState]::On) {
            $isBtOn = $true
        }

        $btList = @()
        if ($isBtOn) {
            $devices = Get-PnpDevice -Class Bluetooth -ErrorAction SilentlyContinue
            foreach ($dev in $devices) {
                if ($dev.FriendlyName -and $dev.FriendlyName -notlike "*Adapter*" -and $dev.FriendlyName -notlike "*Enumerator*" -and $dev.FriendlyName -notlike "*Protocol*" -and $dev.FriendlyName -notlike "*Radio*") {
                    $btList += @{
                        name = $dev.FriendlyName
                        id = $dev.InstanceId
                        connected = ($dev.Status -eq "OK")
                    }
                }
            }
        }

        $status = @{
            wifi = @{
                enabled = $isWifiOn
                ssid = $currentSsid
                signal = $signalStrength
                nearby = $nearbyList
            }
            bluetooth = @{
                enabled = $isBtOn
                devices = $btList
            }
        }
        sendjson $res $status
    }
    catch {
        Write-Host "Bridge error: $($_.Exception.Message)"
    }
}