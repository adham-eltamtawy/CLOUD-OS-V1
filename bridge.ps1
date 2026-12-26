$server = New-Object System.Net.HttpListener
$server.Prefixes.Add("http://localhost:8085/")
$server.Start()

Write-Host "Cloud OS Bridge started on port 8085..."

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]

function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
}

[Windows.Devices.Radios.Radio,Windows.System.Devices,ContentType=WindowsRuntime] | Out-Null
[Windows.Devices.Radios.RadioAccessStatus,Windows.System.Devices,ContentType=WindowsRuntime] | Out-Null
[Windows.Devices.Radios.RadioState,Windows.System.Devices,ContentType=WindowsRuntime] | Out-Null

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
        elseif ($route -eq "/bluetooth/on" -or $route -eq "/bluetooth/off") {
            $targetState = if ($route -eq "/bluetooth/on") { [Windows.Devices.Radios.RadioState]::On } else { [Windows.Devices.Radios.RadioState]::Off }
            Await ([Windows.Devices.Radios.Radio]::RequestAccessAsync()) ([Windows.Devices.Radios.RadioAccessStatus]) | Out-Null
            $radios = Await ([Windows.Devices.Radios.Radio]::GetRadiosAsync()) ([System.Collections.Generic.IReadOnlyList[Windows.Devices.Radios.Radio]])
            $btRadio = $radios | Where-Object { $_.Kind -eq 'Bluetooth' } | Select-Object -First 1
            if ($btRadio) {
                Await ($btRadio.SetStateAsync($targetState)) ([Windows.Devices.Radios.RadioAccessStatus]) | Out-Null
            }
        }
        elseif ($route -eq "/settings/bluetooth") {
            Start-Process "ms-settings:bluetooth"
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

        $isBtOn = $false
        $radiosCheck = Await ([Windows.Devices.Radios.Radio]::GetRadiosAsync()) ([System.Collections.Generic.IReadOnlyList[Windows.Devices.Radios.Radio]])
        $btCheck = $radiosCheck | Where-Object { $_.Kind -eq 'Bluetooth' } | Select-Object -First 1
        if ($btCheck -and $btCheck.State -eq [Windows.Devices.Radios.RadioState]::On) {
            $isBtOn = $true
        }

        $btList = @()
        if ($isBtOn) {
            $devices = Get-PnpDevice -Class Bluetooth -Status OK -ErrorAction SilentlyContinue
            foreach ($dev in $devices) {
                if ($dev.FriendlyName -and $dev.FriendlyName -notlike "*Adapter*" -and $dev.FriendlyName -notlike "*Enumerator*" -and $dev.FriendlyName -notlike "*Protocol*" -and $dev.FriendlyName -notlike "*Radio*") {
                    $btList += $dev.FriendlyName
                }
            }
        }

        $data = @{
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

        $json = $data | ConvertTo-Json -Depth 4 -Compress
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)

        $res.ContentType = "application/json; charset=utf-8"
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        $res.OutputStream.Close()
    }
    catch {}
}
