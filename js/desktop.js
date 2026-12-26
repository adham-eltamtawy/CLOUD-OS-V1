function replace(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function openapp(app) {
  if (app.url) {
    window.open(app.url, "_blank");
  }
}

function showelcomescreen() {
  if (content) content.style.display = "none";
  if (sign) sign.style.display = "none";
  if (back) back.style.display = "none";
  document.body.style.backgroundColor = "black";
  document.body.insertAdjacentHTML(
    "beforeend",
    '<div class="smallcontainer"><img src="assets/cloud-os-logo.png" alt="logo" class="smallogo" /><div class="smallmoving"></div></div>',
  );

  setTimeout(function () {
    let sc = document.querySelector(".smallcontainer");
    if (sc) sc.remove();
    opendesktop();
  }, 2500);
}

function detectlang(text) {
  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i);
    if (code >= 0x0600 && code <= 0x06ff) {
      return "ar";
    }
  }
  return "en";
}

function blockedhost(url) {
  for (let i = 0; i < noframe.length; i++) {
    if (url.includes(noframe[i])) {
      return true;
    }
  }
  return false;
}

async function searchcloudedge(query, webresults, lang) {
  let text = query.trim();
  if (!text || !webresults) return;

  lastsearchid++;
  let currentid = lastsearchid;

  webresults.innerHTML =
    '<div class="moving" style="width:60%; margin: 0 20%;"></div>';

  let q = encodeURIComponent(text);
  let ddgurl =
    "https://duckduckgo.com" + q + "&format=json&no_html=1&skip_disambig=1";
  let googleurl = "https://google.com" + q;
  let wikiurl =
    "https://" +
    lang +
    ".wikipedia.org/w/api.php?action=query&origin=*&format=json&generator=search&gsrlimit=6&gsrsearch=" +
    q +
    "&prop=extracts|pageimages&exintro=1&explaintext=1&exchars=220&piprop=thumbnail&pithumbsize=200";

  let items = [];

  if (lang == "en") {
    try {
      let res = await fetch(ddgurl);
      let ddg = await res.json();
      if (currentid != lastsearchid) return;
      if (ddg.AbstractText && ddg.AbstractURL) {
        items.push({
          title: ddg.Heading || text,
          link: ddg.AbstractURL,
          displaylink: ddg.AbstractSource || "DuckDuckGo",
          snippet: ddg.AbstractText,
          image: "",
        });
      }
    } catch (e) {}
  }

  try {
    let res = await fetch(wikiurl);
    let wiki = await res.json();
    if (currentid != lastsearchid) return;
    if (wiki.query && wiki.query.pages) {
      let pages = [];
      for (let key in wiki.query.pages) {
        pages.push(wiki.query.pages[key]);
      }
      pages.sort(function (a, b) {
        return a.index - b.index;
      });

      for (let i = 0; i < pages.length; i++) {
        let p = pages[i];
        let found = false;
        for (let j = 0; j < items.length; j++) {
          if (items[j].title.toLowerCase() == p.title.toLowerCase()) {
            found = true;
            break;
          }
        }
        if (!found) {
          let pic = "";
          if (p.thumbnail) {
            pic = p.thumbnail.source;
          }
          items.push({
            title: p.title,
            link: "https://" + lang + ".wikipedia.org/?curid=" + p.pageid,
            displaylink: lang + ".wikipedia.org",
            snippet: p.extract || "",
            image: pic,
          });
        }
      }
    }
  } catch (e) {}

  let html = "";
  if (items.length == 0) {
    html +=
      '<div class="webstatus">No results found here, try Google below.</div>';
  }

  for (let i = 0; i < items.length; i++) {
    let item = items[i];
    let img = "";
    if (item.image) {
      img = '<img src="' + replace(item.image) + '" alt="" />';
    }
    html +=
      '<a class="webcard" href="' +
      replace(item.link) +
      '" target="_blank">' +
      img +
      '<div class="cardbody">' +
      "<h4>" +
      replace(item.title) +
      "</h4>" +
      "<span>" +
      replace(item.displaylink) +
      "</span>" +
      "<p>" +
      replace(item.snippet) +
      "</p>" +
      "</div></a>";
  }

  html +=
    '<a class="webcard" data-external="1" href="' +
    googleurl +
    '" target="_blank">' +
    '<div class="cardbody">' +
    '<h4>Search "' +
    replace(text) +
    '" on Google</h4>' +
    "<span>google.com</span>" +
    "<p>Open full web results in a new tab.</p>" +
    "</div></a>";

  webresults.innerHTML = html;
  webresults.scrollTop = 0;
}

function opendesktop() {
  setTimeout(function () {
    if (content) content.style.display = "none";
    if (profile) profile.style.display = "none";
    document.body.classList.add("background");
    let user = getactiveaccount();

    if (!document.querySelector(".taskbar")) {
      let badge = "○ guest";
      if (user.type == "google") {
        badge = "● google";
      }
      let userpic = user.picture || "assets/default-user-img.png";

      document.body.insertAdjacentHTML(
        "beforeend",
        `<div class="desktopicons" id="desktopicons"></div>
        <div class="righttaskbar">
          <button type="button" class="fastsettings-btn" id="fastsettingsbtn" title="Quick Settings">
            <img class="settings" src="assets/settings.png" alt="">
          </button>
          <div class="fastsettings-panel" id="fastsettingspanel">
            <div class="fastsettings-grid">
              <div class="wifi-row">
                <button type="button" class="fs-tile wifi active" id="wifibtn">
                  <img src="assets/wifi.png" alt=""><small>Wi-Fi</small>
                </button>
                <button type="button" class="wifi-arrow" id="wifiarrowbtn" title="Networks">›</button>
              </div>
              <div class="wifi-row">
                <button type="button" class="fs-tile bluetooth" id="btbtn">
                  <img src="assets/bluetooth.png" alt=""><small>Bluetooth</small>
                </button>
                <button type="button" class="wifi-arrow" id="btarrowbtn" title="Devices">›</button>
              </div>
              <button type="button" class="fs-tile energysaver" id="saverbtn">
                <img src="assets/battery-saver.png" alt=""><small>Saver</small>
              </button>
              <button type="button" class="fs-tile mode" id="modebtn">
                <img src="assets/dark-light-mode.png" alt=""><small>Mode</small>
              </button>
            </div>
            <div class="fs-brightness" id="brightpopup">
              <img src="assets/brightness.png" alt="">
              <input type="range" id="brightslider" min="30" max="100" value="100" />
              <span class="brightness-val" id="brightval">100%</span>
            </div>
            <div class="wifi-nearby-list" id="wifinearby"></div>
            <div class="wifi-nearby-list" id="btnearby"></div>
            <button type="button" class="moresettings" id="opensettingsbtn">
              <span>More settings</span>
            </button>
          </div>
          <div class="os-clock" id="osclock">--:--</div>
          <div class="accountview">
            <img src="${replace(userpic)}" onerror="this.src='assets/default-user-img.png';" />
          </div>
        </div>

        <div class="accountmenu" id="accountmenu">
          <img src="${replace(userpic)}" class="menuavatar" onerror="this.src='assets/default-user-img.png';" />
          <div class="menuinfo">
            <h3>${replace(user.name)}</h3>
            <p>${replace(user.email || "guest account")}</p>
            <span class="cloudbadge">${badge}</span>
          </div>
          <div class="sysinfo" id="sysinfo">Loading device info...</div>
          <div class="menuactions">
            <button class="menubtn" id="switchaccbtn">+ change account</button>
            <button class="menubtn danger" id="signoutbtn">delete account</button>
          </div>
        </div>

        <div class="cloudedge" style="opacity: 0">
          <div class="iconcloud">
            <img src="assets/cloud-os-logo.png" alt="CloudEdge" class="edge-icon" />
          </div>
          <svg class="searchicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="20" y1="20" x2="18" y2="18"></line>
          </svg>
        </div>

        <div class="web">
          <div class="webheader">
            <div class="x">x</div>
            <img src="assets/cloud-os-logo.png" alt="CE" title="Home" />
            <div class="searchrow">
              <div class="searchwrap">
                <input type="search" placeholder="Search CloudEdge" />
                <div class="suggestions"></div>
              </div>
              <div class="custom-select" id="langSelect">
                <button type="button" class="select-trigger">
                  <span class="selected-text">Auto</span>
                  <svg class="chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                <ul class="select-options">
                  <li data-value="auto" class="active">Auto</li>
                  <li data-value="en">English</li>
                  <li data-value="ar">العربية</li>
                  <li data-value="es">Español</li>
                  <li data-value="fr">Français</li>
                  <li data-value="de">Deutsch</li>
                </ul>
              </div>
              <button type="button" class="searchbtn">Search</button>
            </div>
          </div>
          <div class="webresults"></div>
          <div class="webview">
            <div class="viewbar">
              <button type="button" class="viewback">← Back</button>
              <span class="viewtitle"></span>
              <a class="viewopen" target="_blank">Open in new tab ↗</a>
            </div>
            <iframe class="viewframe"></iframe>
            <div class="viewblocked">
              <p>This site doesn't allow being opened inside another page.</p>
              <a class="viewopen" target="_blank">Open in new tab ↗</a>
            </div>
          </div>
        </div>

        <div class="powermenu" id="powermenu">
          <button class="powerbtn off" id="poweroffbtn">⏻ Power Off</button>
          <button class="powerbtn restart" id="restartbtn">↻ Restart</button>
          <button class="powerbtn cancel" id="cancelpowerbtn">Cancel</button>
        </div>

        <div class="blackscreen" id="blackscreen">
          <div class="locktop">
            <div class="lockdate" id="lockdate"></div>
            <div class="time" id="locktime"></div>
          </div>
          <div class="lockbottom">
            <img src="${replace(userpic)}" class="lockavatar" onerror="this.src='assets/default-user-img.png';" />
            <div class="lockuser">${replace(user.name)}</div>
            <button class="wakebtn" id="wakebtn">⏻ Turn On</button>
          </div>
        </div>

        <div class="taskbar" style="bottom: -100px; opacity: 0">
          <img class="thepng" src="assets/cloud-os-logo.png" alt="Cloud OS" />
        </div>`,
      );

      let png = document.querySelector(".thepng");
      let bar = document.querySelector(".taskbar");
      let edgebtn = document.querySelector(".cloudedge");
      let rightbar = document.querySelector(".righttaskbar");
      let fastbtn = document.getElementById("fastsettingsbtn");
      let fastpanel = document.getElementById("fastsettingspanel");
      let wifibtn = document.getElementById("wifibtn");
      let btbtn = document.getElementById("btbtn");
      let wifiarrowbtn = document.getElementById("wifiarrowbtn");
      let btarrowbtn = document.getElementById("btarrowbtn");
      let nearbylist = document.getElementById("wifinearby");
      let btnearbylist = document.getElementById("btnearby");
      let opensettingsbtn = document.getElementById("opensettingsbtn");
      let brightslider = document.getElementById("brightslider");
      let brightval = document.getElementById("brightval");
      let pic = document.querySelector(".accountview");
      let menu = document.getElementById("accountmenu");
      let switchbtn = document.getElementById("switchaccbtn");
      let outbtn = document.getElementById("signoutbtn");
      let web = document.querySelector(".web");
      let webinput = web.querySelector("input");
      let webresults = web.querySelector(".webresults");

      let powermenu = document.getElementById("powermenu");
      let poweroffbtn = document.getElementById("poweroffbtn");
      let restartbtn = document.getElementById("restartbtn");
      let cancelpowerbtn = document.getElementById("cancelpowerbtn");
      let blackscreen = document.getElementById("blackscreen");
      let wakebtn = document.getElementById("wakebtn");
      let desk = document.getElementById("desktopicons");
      let clockel = document.getElementById("osclock");
      let locktimeel = document.getElementById("locktime");
      let lockdateel = document.getElementById("lockdate");

      function closefastpanel() {
        if (!fastpanel) return;
        fastpanel.classList.remove("active");
        fastpanel.classList.remove("wifi-view");
        fastpanel.classList.remove("bt-view");
        if (wifiarrowbtn) wifiarrowbtn.classList.remove("open");
        if (btarrowbtn) btarrowbtn.classList.remove("open");
      }

      let savedbright = localStorage.getItem("cloudbrightness") || "100";
      let numbright = Number(savedbright);
      if (isNaN(numbright) || numbright < 30) numbright = 30;
      if (numbright > 100) numbright = 100;
      savedbright = String(numbright);

      if (brightslider && brightval) {
        brightslider.value = savedbright;
        brightval.textContent = savedbright + "%";
      }
      document.documentElement.style.filter =
        "brightness(" + savedbright + "%)";

      if (fastbtn && fastpanel) {
        fastbtn.onclick = function (e) {
          e.stopPropagation();
          if (menu) menu.classList.remove("active");
          if (fastpanel.classList.contains("active")) {
            closefastpanel();
          } else {
            fastpanel.classList.add("active");
          }
        };
      }

      if (wifiarrowbtn && fastpanel) {
        wifiarrowbtn.onclick = function (e) {
          e.stopPropagation();
          fastpanel.classList.remove("bt-view");
          if (btarrowbtn) btarrowbtn.classList.remove("open");
          let isOpen = fastpanel.classList.toggle("wifi-view");
          if (isOpen) {
            wifiarrowbtn.classList.add("open");
            if (opensettingsbtn)
              opensettingsbtn.querySelector("span").textContent =
                "More Wi-Fi settings";
          } else {
            wifiarrowbtn.classList.remove("open");
          }
        };
      }

      if (btarrowbtn && fastpanel) {
        btarrowbtn.onclick = function (e) {
          e.stopPropagation();
          fastpanel.classList.remove("wifi-view");
          if (wifiarrowbtn) wifiarrowbtn.classList.remove("open");
          let isOpen = fastpanel.classList.toggle("bt-view");
          if (isOpen) {
            btarrowbtn.classList.add("open");
            if (opensettingsbtn)
              opensettingsbtn.querySelector("span").textContent =
                "More Bluetooth settings";
          } else {
            btarrowbtn.classList.remove("open");
          }
        };
      }

      if (opensettingsbtn) {
        opensettingsbtn.onclick = async function (e) {
          e.stopPropagation();
          let targetRoute = fastpanel.classList.contains("bt-view")
            ? "/settings/bluetooth"
            : "/settings/wifi";
          try {
            await fetch("http://localhost:8085" + targetRoute);
          } catch (err) {}
        };
      }

      let fstiles = fastpanel ? fastpanel.querySelectorAll(".fs-tile") : [];
      for (let i = 0; i < fstiles.length; i++) {
        fstiles[i].onclick = function (e) {
          e.stopPropagation();
          if (this.id == "wifibtn" || this.id == "btbtn") return;
          this.classList.toggle("active");

          if (this.id == "saverbtn") {
            let targetBright = this.classList.contains("active") ? "50" : "100";
            if (brightslider) brightslider.value = targetBright;
            if (brightval) brightval.textContent = targetBright + "%";
            document.documentElement.style.transition = "filter 0.4s ease";
            document.documentElement.style.filter =
              "brightness(" + targetBright + "%)";
            localStorage.setItem("cloudbrightness", targetBright);
          }
        };
      }

      if (brightslider) {
        brightslider.oninput = function () {
          document.documentElement.style.transition = "none";
          let val = Number(this.value);
          if (val < 30) val = 30;
          if (val > 100) val = 100;
          if (brightval) brightval.textContent = val + "%";
          document.documentElement.style.filter = "brightness(" + val + "%)";
          localStorage.setItem("cloudbrightness", String(val));
        };
      }

      function updateclock() {
        let now = new Date();
        if (clockel) {
          clockel.textContent = now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          });
        }
        if (locktimeel) {
          locktimeel.textContent = now.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: false,
          });
        }
        if (lockdateel) {
          lockdateel.textContent = now.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          });
        }
      }
      updateclock();
      let clockinterval = setInterval(updateclock, 1000);
      let deviceinterval = null;

      function renderdeviceinfo() {
        let sysel = document.getElementById("sysinfo");
        if (!sysel) return;
        let cores = navigator.hardwareConcurrency || "N/A";
        let ram = navigator.deviceMemory || "N/A";
        let screenres = window.screen.width + "x" + window.screen.height;
        deviceinterval = setInterval(async function () {
          let status = navigator.onLine ? "Online" : "Offline";
          let battery = "";

          if (navigator.getBattery) {
            try {
              let bat = await navigator.getBattery();
              let bolt = bat.charging ? "⚡" : "";
              battery =
                "<div><span>Battery:</span> <b>" +
                Math.round(bat.level * 100) +
                "% " +
                bolt +
                "</b></div>";
            } catch (e) {}
          }
          sysel.innerHTML =
            "<div><span>CPU / RAM:</span> <b>" +
            cores +
            " Cores • " +
            ram +
            " GB</b></div>" +
            "<div><span>Display:</span> <b>" +
            screenres +
            "</b></div>" +
            "<div><span>Network:</span> <b>" +
            status +
            "</b></div>" +
            battery;
        }, 1000);
      }
      renderdeviceinfo();

      let deskitems = [];
      for (let i = 0; i < builtinapps.length; i++) {
        deskitems.push(builtinapps[i]);
      }
      for (let i = 0; i < otherapps.length; i++) {
        let a = otherapps[i];
        deskitems.push({
          id: a.id,
          name: a.name,
          url: a.url,
          icon: a.icon,
          img: a.img,
          tint: a.tint,
          web: true,
        });
      }

      for (let i = 0; i < deskitems.length; i++) {
        let item = deskitems[i];
        let el = document.createElement("button");
        el.type = "button";
        el.className = "deskicon";

        let tile = document.createElement("span");
        tile.className = "deskimg";
        if (item.tint) {
          tile.style.color = item.tint;
        } else {
          tile.innerHTML =
            '<img src="' + replace(item.img || item.icon) + '" alt="app" />';
        }

        let label = document.createElement("span");
        label.className = "desklabel";
        label.textContent = item.name;

        el.appendChild(tile);
        el.appendChild(label);

        el.onclick = function () {
          if (item.web) {
            openapp(item);
          } else if (item.id == "edge") {
            if (!web.classList.contains("active")) edgebtn.click();
          } else {
            openappwindow(item.id, user);
          }
        };
        if (desk) desk.appendChild(el);
      }

      function renderWifiPanel(wifi) {
        if (!nearbylist || !wifi) return;

        let statusText = wifi.enabled ? "On" : "Off";
        let html =
          '<div class="wifi-header">' +
          '<button type="button" class="wifi-back-btn" id="wifibackbtn">← Wi-Fi</button>' +
          '<span class="wifi-status-tag">' +
          statusText +
          "</span>" +
          "</div>";

        if (wifi.enabled && wifi.ssid && wifi.ssid != "Disconnected") {
          html +=
            '<div class="wifi-connected-card">' +
            '<div class="wifi-net-info"><strong>' +
            replace(wifi.ssid) +
            "</strong><span>Connected • " +
            replace(wifi.signal) +
            "</span></div>" +
            '<button type="button" class="wifi-disconnect-btn" id="wifidisconnectbtn">Disconnect</button>' +
            "</div>";
        }

        if (wifi.enabled && wifi.nearby && wifi.nearby.length > 0) {
          html += '<div class="nearby-title">Available Networks</div>';
          for (let i = 0; i < wifi.nearby.length; i++) {
            let net = wifi.nearby[i];
            html +=
              '<button type="button" class="nearby-item" data-ssid="' +
              replace(net.name) +
              '">' +
              '<div class="net-left"><span class="net-dot"></span><span>' +
              replace(net.name) +
              "</span></div>" +
              "<b>" +
              replace(net.signal) +
              "</b>" +
              "</button>";
          }
        } else if (wifi.enabled) {
          html +=
            '<div class="nearby-empty">Searching for nearby networks...</div>';
        } else {
          html +=
            '<div class="nearby-empty">Turn on Wi-Fi to see networks</div>';
        }

        nearbylist.innerHTML = html;

        let backBtn = document.getElementById("wifibackbtn");
        if (backBtn) {
          backBtn.onclick = function (e) {
            e.stopPropagation();
            fastpanel.classList.remove("wifi-view");
            if (wifiarrowbtn) wifiarrowbtn.classList.remove("open");
          };
        }

        let discBtn = document.getElementById("wifidisconnectbtn");
        if (discBtn) {
          discBtn.onclick = async function (e) {
            e.stopPropagation();
            try {
              await fetch("http://localhost:8085/wifi/off");
              setTimeout(updateHardwareInfo, 800);
            } catch (err) {}
          };
        }

        let netBtns = nearbylist.querySelectorAll(".nearby-item");
        for (let i = 0; i < netBtns.length; i++) {
          netBtns[i].onclick = async function (e) {
            e.stopPropagation();
            let target = this.getAttribute("data-ssid");
            if (!target) return;
            this.querySelector("b").textContent = "Connecting...";
            try {
              await fetch(
                "http://localhost:8085/wifi/connect?ssid=" +
                  encodeURIComponent(target),
              );
              setTimeout(updateHardwareInfo, 1500);
            } catch (err) {}
          };
        }
      }

      function renderBluetoothPanel(bt) {
        if (!btnearbylist || !bt) return;

        let statusText = bt.enabled ? "On" : "Off";
        let html =
          '<div class="wifi-header">' +
          '<button type="button" class="wifi-back-btn" id="btbackbtn">← Bluetooth</button>' +
          '<span class="wifi-status-tag">' +
          statusText +
          "</span>" +
          "</div>";

        if (bt.enabled && bt.devices && bt.devices.length > 0) {
          html += '<div class="nearby-title">Paired & Connected Devices</div>';
          for (let i = 0; i < bt.devices.length; i++) {
            let devName = bt.devices[i];
            html +=
              '<div class="nearby-item">' +
              '<div class="net-left"><span class="net-dot"></span><span>' +
              replace(devName) +
              "</span></div>" +
              "<b>Ready</b>" +
              "</div>";
          }
        } else if (bt.enabled) {
          html +=
            '<div class="nearby-empty">No Bluetooth devices connected</div>';
        } else {
          html +=
            '<div class="nearby-empty">Turn on Bluetooth to see devices</div>';
        }

        btnearbylist.innerHTML = html;

        let backBtn = document.getElementById("btbackbtn");
        if (backBtn) {
          backBtn.onclick = function (e) {
            e.stopPropagation();
            fastpanel.classList.remove("bt-view");
            if (btarrowbtn) btarrowbtn.classList.remove("open");
          };
        }
      }

      let hwInterval = null;

      async function updateHardwareInfo() {
        try {
          let res = await fetch("http://localhost:8085/");
          let data = await res.json();

          if (wifibtn && data.wifi) {
            if (data.wifi.enabled) {
              wifibtn.classList.add("active");
              let label = "Wi-Fi On";
              if (data.wifi.ssid != "Disconnected") {
                label = data.wifi.ssid + " (" + data.wifi.signal + ")";
              }
              wifibtn.innerHTML =
                '<img src="assets/wifi.png" alt=""><small>' +
                replace(label) +
                "</small>";
            } else {
              wifibtn.classList.remove("active");
              wifibtn.innerHTML =
                '<img src="assets/wifi.png" alt=""><small>Wi-Fi Off</small>';
            }
            renderWifiPanel(data.wifi);
          }

          if (btbtn && data.bluetooth) {
            if (data.bluetooth.enabled) {
              btbtn.classList.add("active");
              let btText = "Bluetooth On";
              if (data.bluetooth.devices && data.bluetooth.devices.length > 0) {
                btText = data.bluetooth.devices[0];
              }
              btbtn.innerHTML =
                '<img src="assets/bluetooth.png" alt=""><small>' +
                replace(btText) +
                "</small>";
            } else {
              btbtn.classList.remove("active");
              btbtn.innerHTML =
                '<img src="assets/bluetooth.png" alt=""><small>Bluetooth Off</small>';
            }
            renderBluetoothPanel(data.bluetooth);
          }
        } catch (e) {}
      }

      if (wifibtn) {
        wifibtn.onclick = async function (e) {
          e.stopPropagation();
          let action = this.classList.contains("active") ? "off" : "on";
          try {
            await fetch("http://localhost:8085/wifi/" + action);
            setTimeout(updateHardwareInfo, 1000);
          } catch (error) {}
        };
      }

      if (btbtn) {
        btbtn.onclick = async function (e) {
          e.stopPropagation();
          let action = this.classList.contains("active") ? "off" : "on";
          try {
            await fetch("http://localhost:8085/bluetooth/" + action);
            setTimeout(updateHardwareInfo, 1000);
          } catch (err) {}
        };
      }

      updateHardwareInfo();
      hwInterval = setInterval(updateHardwareInfo, 3000);

      function cleanupdesktop() {
        clearInterval(clockinterval);
        if (deviceinterval) clearInterval(deviceinterval);
        if (hwInterval) clearInterval(hwInterval);
        if (bar) bar.remove();
        if (edgebtn) edgebtn.remove();
        if (rightbar) rightbar.remove();
        if (fastpanel) fastpanel.remove();
        if (menu) menu.remove();
        if (web) web.remove();
        if (desk) desk.remove();
        closeallappwindows();
        if (powermenu) powermenu.remove();
        if (blackscreen) blackscreen.remove();
      }

      if (png && powermenu) {
        png.onclick = function (e) {
          e.stopPropagation();
          powermenu.classList.toggle("active");
        };
      }

      if (cancelpowerbtn && powermenu) {
        cancelpowerbtn.onclick = function () {
          powermenu.classList.remove("active");
        };
      }

      if (poweroffbtn) {
        poweroffbtn.onclick = function () {
          powermenu.classList.remove("active");
          web.classList.remove("active");
          menu.classList.remove("active");
          closefastpanel();
          blackscreen.classList.add("active");
        };
      }

      if (wakebtn) {
        wakebtn.onclick = function () {
          setTimeout(function () {
            blackscreen.classList.remove("active");
          }, 400);
        };
      }

      if (restartbtn) {
        restartbtn.onclick = function () {
          powermenu.classList.remove("active");
          web.classList.remove("active");
          menu.classList.remove("active");
          closefastpanel();
          blackscreen.classList.add("active");
          setTimeout(function () {
            cleanupdesktop();
            document.body.classList.remove("background", "noblur");
            showelcomescreen();
          }, 650);
        };
      }

      for (let i = 0; i < defaultapps.length; i++) {
        let app = defaultapps[i];
        let iconbg = document.createElement("div");
        iconbg.className = "iconbg";
        if (app.id) {
          iconbg.setAttribute("data-app", app.id);
          if (openwins[app.id]) iconbg.classList.add("running");
        }
        iconbg.innerHTML =
          '<img src="' +
          replace(app.icon) +
          '" alt="' +
          replace(app.name) +
          '" class="icons"/>';
        iconbg.onclick = function () {
          if (app.url) {
            openapp(app);
          } else {
            openappwindow(app.id, user);
          }
        };
        if (bar) bar.appendChild(iconbg);
      }

      let searchbtn = web.querySelector(".searchbtn");
      let langselect = web.querySelector("#langSelect");
      let langtrigger = langselect.querySelector(".select-trigger");
      let langtext = langselect.querySelector(".selected-text");
      let langopts = langselect.querySelectorAll(".select-options li");
      let sug = web.querySelector(".suggestions");
      let webview = web.querySelector(".webview");
      let viewframe = web.querySelector(".viewframe");
      let viewtitle = web.querySelector(".viewtitle");
      let viewback = web.querySelector(".viewback");
      let viewopenlinks = web.querySelectorAll(".viewopen");
      let weblogo = web.querySelector(".webheader > img");

      let sugitems = [];
      let sugindex = -1;
      let suggesttimer = null;
      let currentlang = localStorage.getItem(langkey) || "auto";

      function updatelang(val) {
        currentlang = val;
        for (let i = 0; i < langopts.length; i++) {
          let opt = langopts[i];
          if (opt.getAttribute("data-value") == val) {
            opt.classList.add("active");
            langtext.textContent = opt.textContent;
          } else {
            opt.classList.remove("active");
          }
        }
      }

      updatelang(currentlang);

      langtrigger.onclick = function (e) {
        e.stopPropagation();
        langselect.classList.toggle("open");
      };

      for (let i = 0; i < langopts.length; i++) {
        langopts[i].onclick = function (e) {
          e.stopPropagation();
          let val = this.getAttribute("data-value");
          updatelang(val);
          localStorage.setItem(langkey, val);
          langselect.classList.remove("open");
          if (webinput.value.trim()) runsearch(webinput.value);
        };
      }

      function getlang(text) {
        if (currentlang == "auto") return detectlang(text);
        return currentlang;
      }

      function showhome() {
        let tiles = "";
        for (let i = 0; i < otherapps.length; i++) {
          let app = otherapps[i];
          tiles +=
            '<a class="quicktile" href="' +
            replace(app.url) +
            '" target="_blank">' +
            '<img src="' +
            replace(app.icon) +
            '" alt="" /> <span>' +
            replace(app.name) +
            "</span></a>";
        }
        webresults.innerHTML =
          '<div class="webstatus">Quick links</div><div class="quicklinks">' +
          tiles +
          "</div>";
      }

      function openviewer(url, title) {
        viewtitle.textContent = title;
        for (let i = 0; i < viewopenlinks.length; i++) {
          viewopenlinks[i].href = url;
        }
        if (blockedhost(url)) {
          viewframe.src = "about:blank";
          webview.classList.add("blocked");
        } else {
          webview.classList.remove("blocked");
          viewframe.src = url;
        }
        web.classList.add("viewing");
      }

      function closeviewer() {
        web.classList.remove("viewing");
        webview.classList.remove("blocked");
        viewframe.src = "about:blank";
      }

      function hidesuggestions() {
        sug.classList.remove("show");
        sugitems = [];
        sugindex = -1;
      }

      function showsuggestions(list, ishistory) {
        sugitems = list;
        sugindex = -1;
        if (list.length == 0) {
          sug.classList.remove("show");
          return;
        }
        let html = "";
        if (ishistory) {
          html +=
            '<div class="sugheader"><span>Recent searches</span><span class="sugclear">Clear</span></div>';
        }
        for (let i = 0; i < list.length; i++) {
          let icon = "🔍";
          if (ishistory) icon = "🕘";
          html +=
            '<div class="sugitem" data-i="' +
            i +
            '"><span>' +
            icon +
            "</span><span>" +
            replace(list[i]) +
            "</span></div>";
        }
        sug.innerHTML = html;
        sug.classList.add("show");
      }

      async function fetchsuggestions(text) {
        let url =
          "https://" +
          getlang(text) +
          ".wikipedia.org/w/api.php?action=opensearch&format=json&origin=*&limit=6&search=" +
          encodeURIComponent(text);
        try {
          let res = await fetch(url);
          let data = await res.json();
          if (webinput.value.trim() == text) {
            showsuggestions(data[1] || [], false);
          }
        } catch (e) {
          hidesuggestions();
        }
      }

      function runsearch(text) {
        text = (text || "").trim();
        if (!text) return;
        clearTimeout(suggesttimer);
        webinput.value = text;
        hidesuggestions();
        closeviewer();
        savehistory(text);
        searchcloudedge(text, webresults, getlang(text));
      }

      showhome();

      webinput.oninput = function () {
        clearTimeout(suggesttimer);
        let text = webinput.value.trim();
        if (!text) {
          showsuggestions(gethistory(), true);
          return;
        }
        hidesuggestions();
        suggesttimer = setTimeout(function () {
          fetchsuggestions(text);
        }, 300);
      };

      webinput.onfocus = function () {
        if (!webinput.value.trim()) showsuggestions(gethistory(), true);
      };

      webinput.onblur = function () {
        setTimeout(hidesuggestions, 150);
      };

      webinput.onkeydown = function (e) {
        if (e.key == "ArrowDown" || e.key == "ArrowUp") {
          if (sugitems.length == 0) return;
          e.preventDefault();
          if (e.key == "ArrowDown") {
            sugindex = (sugindex + 1) % sugitems.length;
          } else {
            sugindex = sugindex - 1;
            if (sugindex < 0) sugindex = 0;
          }
          let allsug = sug.querySelectorAll(".sugitem");
          for (let i = 0; i < allsug.length; i++) {
            if (i == sugindex) {
              allsug[i].classList.add("selected");
            } else {
              allsug[i].classList.remove("selected");
            }
          }
        }
        if (e.key == "Enter") {
          e.preventDefault();
          let val = webinput.value;
          if (sugindex >= 0) val = sugitems[sugindex];
          runsearch(val);
        }
      };

      sug.onclick = function (e) {
        if (e.target.classList.contains("sugclear")) {
          clearhistory();
          hidesuggestions();
          return;
        }
        let el = e.target;
        while (el && !el.classList.contains("sugitem")) {
          el = el.parentElement;
        }
        if (el) {
          runsearch(sugitems[el.getAttribute("data-i")]);
        }
      };

      searchbtn.onclick = function () {
        runsearch(webinput.value);
      };

      webresults.onclick = function (e) {
        let card = e.target;
        while (card && !card.classList.contains("webcard")) {
          card = card.parentElement;
        }
        if (!card || card.getAttribute("data-external")) return;
        e.preventDefault();
        openviewer(card.href, card.querySelector("h4").textContent);
      };

      viewback.onclick = closeviewer;

      weblogo.onclick = function () {
        lastsearchid++;
        webinput.value = "";
        closeviewer();
        showhome();
      };

      function closeweb() {
        closeviewer();
        web.classList.remove("active");
        setTimeout(function () {
          if (!web.classList.contains("active")) web.style.display = "none";
        }, 260);
      }

      web.querySelector(".x").onclick = closeweb;

      edgebtn.onclick = function (e) {
        e.stopPropagation();
        if (web.classList.contains("active")) {
          closeweb();
          return;
        }
        web.style.display = "flex";
        setTimeout(function () {
          web.classList.add("active");
          webinput.focus();
        }, 40);
      };

      if (pic && menu) {
        pic.onclick = function (e) {
          e.stopPropagation();
          closefastpanel();
          menu.classList.toggle("active");
        };
      }

      document.onclick = function (e) {
        if (
          menu &&
          pic &&
          !menu.contains(e.target) &&
          !pic.contains(e.target)
        ) {
          menu.classList.remove("active");
        }
        if (
          fastpanel &&
          fastbtn &&
          !fastpanel.contains(e.target) &&
          !fastbtn.contains(e.target)
        ) {
          closefastpanel();
        }
        if (
          powermenu &&
          png &&
          !powermenu.contains(e.target) &&
          !png.contains(e.target)
        ) {
          powermenu.classList.remove("active");
        }
        if (langselect && !langselect.contains(e.target)) {
          langselect.classList.remove("open");
        }
        if (
          web &&
          edgebtn &&
          web.classList.contains("active") &&
          !web.contains(e.target) &&
          !edgebtn.contains(e.target)
        ) {
          closeweb();
        }
      };

      if (switchbtn) {
        switchbtn.onclick = function () {
          menu.classList.remove("active");
          closefastpanel();
          web.classList.remove("active");
          document.body.classList.remove("noblur");
          bar.style.bottom = "-100px";
          bar.style.opacity = 0;
          edgebtn.style.opacity = 0;
          rightbar.style.opacity = 0;
          desk.style.opacity = 0;
          closeallappwindows();
          setTimeout(function () {
            cleanupdesktop();
            document.body.classList.remove("background");
            document.body.style.backgroundColor = "black";
            if (content) content.style.opacity = 0;
            renderaccount();
            setTimeout(function () {
              if (content) {
                content.style.transition = "opacity 0.5s ease";
                content.style.opacity = 1;
              }
            }, 50);
          }, 450);
        };
      }

      if (outbtn) {
        outbtn.onclick = function () {
          deleteactiveaccount(user);
          document.body.style.opacity = 0;
          setTimeout(function () {
            location.reload();
          }, 400);
        };
      }
    }

    setTimeout(function () {
      document.body.classList.add("noblur");
      let bar = document.querySelector(".taskbar");
      if (bar) {
        bar.style.bottom = "18px";
        bar.style.opacity = 1;
      }
      let edgebtn = document.querySelector(".cloudedge");
      if (edgebtn) edgebtn.style.opacity = 1;
      let deskel = document.getElementById("desktopicons");
      if (deskel) deskel.classList.add("show");
    }, 500);
  }, 200);
}
