function bringtofront(win) {
  topz = topz + 1;
  win.style.zIndex = topz;
}

function buildnotes(body, user) {
  let area = document.createElement("textarea");
  area.className = "notearea";
  area.placeholder = "Write something";
  let status = document.createElement("div");
  status.className = "notestatus";
  status.textContent = "Saved";
  area.value = getnotes(user);

  area.oninput = function () {
    savenotes(user, area.value);
    status.textContent = "Saved";
  };
  body.appendChild(area);
  body.appendChild(status);
}

function buildcalc(body) {
  let buttons = [
    ["C", "fn"],
    ["±", "fn"],
    ["%", "fn"],
    ["÷", "op"],
    ["7", ""],
    ["8", ""],
    ["9", ""],
    ["×", "op"],
    ["4", ""],
    ["5", ""],
    ["6", ""],
    ["−", "op"],
    ["1", ""],
    ["2", ""],
    ["3", ""],
    ["+", "op"],
    ["0", "zero"],
    [".", ""],
    ["=", "eq"],
  ];

  body.innerHTML =
    '<div class="calcscreen">' +
    '<div class="calcexpr"></div>' +
    '<div class="calcout">0</div>' +
    "</div>" +
    '<div class="calcpad"></div>';

  let exprbox = body.querySelector(".calcexpr");
  let outbox = body.querySelector(".calcout");
  let pad = body.querySelector(".calcpad");
  let firstnum = "";
  let secondnum = "";
  let currentop = "";

  function calculate() {
    let n1 = parseFloat(firstnum);
    let n2 = parseFloat(secondnum);
    if (isNaN(n1) || isNaN(n2)) return;
    let answer = 0;
    if (currentop == "+") answer = n1 + n2;
    if (currentop == "−") answer = n1 - n2;
    if (currentop == "×") answer = n1 * n2;
    if (currentop == "÷") {
      if (n2 == 0) {
        firstnum = "Error";
        secondnum = "";
        currentop = "";
        return;
      }
      answer = n1 / n2;
    }
    firstnum = String(answer);
    secondnum = "";
    currentop = "";
  }

  function clickkey(val) {
    if (val == "C") {
      firstnum = "";
      secondnum = "";
      currentop = "";
      outbox.textContent = "0";
      exprbox.textContent = "";
      return;
    }
    if (firstnum == "Error") {
      firstnum = "";
    }
    if (val == "+" || val == "−" || val == "×" || val == "÷") {
      if (firstnum == "") firstnum = "0";
      if (secondnum != "") calculate();
      currentop = val;
    } else if (val == "=") {
      if (firstnum != "" && secondnum != "" && currentop != "") {
        calculate();
      }
    } else if (val == "±") {
      if (currentop == "" && firstnum != "" && firstnum != "0") {
        firstnum = firstnum[0] == "-" ? firstnum.slice(1) : "-" + firstnum;
      } else if (secondnum != "" && secondnum != "0") {
        secondnum = secondnum[0] == "-" ? secondnum.slice(1) : "-" + secondnum;
      }
    } else if (val == "%") {
      if (currentop == "" && firstnum != "") {
        firstnum = String(parseFloat(firstnum) / 100);
      } else if (secondnum != "") {
        secondnum = String(parseFloat(secondnum) / 100);
      }
    } else {
      if (currentop == "") {
        if (val == "." && firstnum.indexOf(".") != -1) return;
        if (val == "." && firstnum == "") firstnum = "0";
        firstnum = firstnum + val;
      } else {
        if (val == "." && secondnum.indexOf(".") != -1) return;
        if (val == "." && secondnum == "") secondnum = "0";
        secondnum = secondnum + val;
      }
    }
    if (currentop == "") {
      outbox.textContent = firstnum == "" ? "0" : firstnum;
      exprbox.textContent = "";
    } else {
      outbox.textContent = secondnum == "" ? firstnum : secondnum;
      exprbox.textContent = firstnum + " " + currentop;
    }
  }

  for (let i = 0; i < buttons.length; i++) {
    let btn = document.createElement("button");
    btn.type = "button";
    btn.className = "calckey " + buttons[i][1];
    btn.textContent = buttons[i][0];
    btn.onclick = function () {
      clickkey(buttons[i][0]);
    };
    pad.appendChild(btn);
  }
}

function buildclock(body) {
  let timebox = document.createElement("div");
  timebox.className = "clocktime";
  let datebox = document.createElement("div");
  datebox.className = "clockdate";
  body.appendChild(timebox);
  body.appendChild(datebox);

  function updatetime() {
    let now = new Date();
    timebox.textContent = now.toLocaleTimeString();
    datebox.textContent = now.toDateString();
  }
  updatetime();
  if (clocktimer) clearInterval(clocktimer);
  clocktimer = setInterval(updatetime, 1000);
}

function buildtodo(body, user) {
  let tasks = gettasks(user);

  body.innerHTML =
    '<div class="todobox">' +
    '<div class="todoinputrow">' +
    '<input type="text" class="todoinput" placeholder="New task..." />' +
    '<button type="button" class="todoadd">+</button>' +
    "</div>" +
    '<div class="todolist"></div>' +
    "</div>";

  let input = body.querySelector(".todoinput");
  let addbtn = body.querySelector(".todoadd");
  let list = body.querySelector(".todolist");

  function showtasks() {
    list.innerHTML = "";
    for (let i = 0; i < tasks.length; i++) {
      let row = document.createElement("div");
      row.className = tasks[i].done ? "todoitem done" : "todoitem";
      let textspan = document.createElement("span");
      textspan.className = "todotext";
      textspan.textContent = tasks[i].text;
      textspan.onclick = function () {
        tasks[i].done = !tasks[i].done;
        savetasks(user, tasks);
        showtasks();
      };
      let delbtn = document.createElement("button");
      delbtn.type = "button";
      delbtn.className = "tododel";
      delbtn.textContent = "×";
      delbtn.onclick = function () {
        tasks.splice(i, 1);
        savetasks(user, tasks);
        showtasks();
      };
      row.appendChild(textspan);
      row.appendChild(delbtn);
      list.appendChild(row);
    }
  }

  function addtask() {
    let text = input.value.trim();
    if (text == "") return;
    tasks.push({ text: text, done: false });
    input.value = "";
    savetasks(user, tasks);
    showtasks();
  }

  addbtn.onclick = addtask;
  input.onkeydown = function (e) {
    if (e.key == "Enter") addtask();
  };
  showtasks();
}

function buildpaint(body) {
  let tools = document.createElement("div");
  tools.className = "painttools";
  tools.innerHTML =
    '<input type="color" class="paintcolor" value="#ffffff" />' +
    '<input type="range" class="paintsize" min="1" max="20" value="4" />' +
    '<button type="button" class="paintbtn clearbtn">Clear</button>' +
    '<button type="button" class="paintbtn savebtn">Save PNG</button>';

  let canvas = document.createElement("canvas");
  canvas.className = "paintcanvas";
  canvas.width = 500;
  canvas.height = 330;
  body.appendChild(tools);
  body.appendChild(canvas);

  let colorpick = tools.querySelector(".paintcolor");
  let sizepick = tools.querySelector(".paintsize");
  let ctx = canvas.getContext("2d");
  let drawing = false;

  canvas.onmousedown = function (e) {
    drawing = true;
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
  };
  canvas.onmousemove = function (e) {
    if (!drawing) return;
    ctx.strokeStyle = colorpick.value;
    ctx.lineWidth = sizepick.value;
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
  };
  canvas.onmouseup = function () {
    drawing = false;
  };
  canvas.onmouseleave = function () {
    drawing = false;
  };
  tools.querySelector(".clearbtn").onclick = function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  tools.querySelector(".savebtn").onclick = function () {
    let link = document.createElement("a");
    link.download = "cloud-paint.png";
    link.href = canvas.toDataURL();
    let dataurl = canvas.toDataURL("image/png");
    savegalleryphoto(user, "paint-" + Date.now() + ".png", "paint", dataurl);
    link.click();
  };
}

function buildtimer(body) {
  body.innerHTML =
    '<div class="timerbox">' +
    '<div class="timerdisplay">05:00</div>' +
    '<div class="timerpresets">' +
    '<button type="button" class="tpreset" data-m="1">1m</button>' +
    '<button type="button" class="tpreset" data-m="5">5m</button>' +
    '<button type="button" class="tpreset" data-m="15">15m</button>' +
    '<button type="button" class="tpreset" data-m="25">25m</button>' +
    "</div>" +
    '<div class="timercontrols">' +
    '<button type="button" class="tbtn start">Start</button>' +
    '<button type="button" class="tbtn reset">Reset</button>' +
    "</div>" +
    "</div>";

  let display = body.querySelector(".timerdisplay");
  let startbtn = body.querySelector(".start");
  let resetbtn = body.querySelector(".reset");
  let presetbtns = body.querySelectorAll(".tpreset");
  let total = 300;
  let secondsleft = 300;

  function drawtime() {
    let mins = Math.floor(secondsleft / 60);
    let secs = secondsleft % 60;
    let mtext = mins < 10 ? "0" + mins : mins;
    let stext = secs < 10 ? "0" + secs : secs;
    display.textContent = mtext + ":" + stext;
  }

  for (let i = 0; i < presetbtns.length; i++) {
    presetbtns[i].onclick = function () {
      clearInterval(mytimer);
      mytimer = null;
      startbtn.textContent = "Start";
      total = Number(this.getAttribute("data-m")) * 60;
      secondsleft = total;
      drawtime();
    };
  }

  startbtn.onclick = function () {
    if (mytimer != null) {
      clearInterval(mytimer);
      mytimer = null;
      startbtn.textContent = "Start";
      return;
    }
    if (secondsleft <= 0) {
      secondsleft = total;
    }
    startbtn.textContent = "Pause";
    mytimer = setInterval(function () {
      secondsleft = secondsleft - 1;
      drawtime();
      if (secondsleft <= 0) {
        clearInterval(mytimer);
        mytimer = null;
        startbtn.textContent = "Start";
        display.textContent = "Time's up!";
      }
    }, 1000);
  };

  resetbtn.onclick = function () {
    clearInterval(mytimer);
    mytimer = null;
    startbtn.textContent = "Start";
    secondsleft = total;
    drawtime();
  };
}

function buildfilexplorer(body, user) {
  body.innerHTML =
    '<div class="explorer-app">' +
    '<aside class="nav">' +
    '<button type="button" class="nav-btn home active" data-view="home">Home</button>' +
    '<button type="button" class="nav-btn gallery" data-view="gallery">Gallery</button>' +
    '<button type="button" class="nav-btn desktop" data-view="desktop">Desktop</button>' +
    '<button type="button" class="nav-btn storage" data-view="storage">Storage</button>' +
    '<button type="button" class="nav-btn localapps" data-view="localapps">Local Apps</button>' +
    '<button type="button" class="nav-btn webapps" data-view="webapps">Web Apps</button>' +
    "</aside>" +
    '<main class="explorer-main">' +
    '<div class="explorer-topbar">' +
    '<div class="explorer-path" id="explorerPath">Cloud OS / Home</div>' +
    '<input type="search" class="explorer-search" id="explorerSearch" placeholder="Search files or apps..." />' +
    "</div>" +
    '<div class="explorer-grid" id="explorerGrid"></div>' +
    '<div class="explorer-preview" id="explorerPreview" style="display:none;"></div>' +
    "</main>" +
    "</div>";

  const navBtns = body.querySelectorAll(".nav-btn");
  const pathEl = body.querySelector("#explorerPath");
  const gridEl = body.querySelector("#explorerGrid");
  const previewEl = body.querySelector("#explorerPreview");
  const searchEl = body.querySelector("#explorerSearch");
  let currentView = "home";

  function getStorageItems() {
    const protectedKeys = new Set([
      typeof accountskey !== "undefined" ? accountskey : "accounts",
      typeof lastkey !== "undefined" ? lastkey : "last",
      typeof olderkey !== "undefined" ? olderkey : "older",
      typeof activekey !== "undefined" ? activekey : "activeaccount",
    ]);
  }

  function buildcam(body) {
    body.innerHTML =
      '<div class="camera-app">' +
      '<video id="video" autoplay playsinline></video>' +
      '<canvas id="photocanvas" style="display: none;"></canvas>' +
      '<p class="cammsg" style="color: #ff6b6b; text-align: center; padding: 20px; display: none;">Unable to connect with camera</p>' +
      '<div class="camera-controls">' +
      '<button type="button" id="captureBtn" disabled>Take Photo</button>' +
      "</div>" +
      '<div id="gallery" class="camera-gallery"></div>' +
      "</div>";

    let video = body.querySelector("#video");
    let canvas = body.querySelector("#photocanvas");
    let capturebtn = body.querySelector("#captureBtn");
    let gallery = body.querySelector("#gallery");
    let msg = body.querySelector(".cammsg");

    let timer = setInterval(function () {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then(function (stream) {
          video.style.display = "block";
          msg.style.display = "none";
          video.srcObject = stream;
          capturebtn.disabled = false;
          body._camStream = stream;
          clearInterval(timer);
          body._camTimer = null;
        })
        .catch(function (err) {
          video.style.display = "none";
          msg.style.display = "block";
          console.error(err);
        });
    }, 1000);

    body._camTimer = timer;

    capturebtn.onclick = function () {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      let ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      let img = document.createElement("img");
      img.src = canvas.toDataURL("image/png");
      img.onclick = function () {
        let link = document.createElement("a");
        link.href = img.src;
        link.download = "photo.png";
        link.click();
      };
      gallery.prepend(img);
    };
  }

  function buildsettings(body, user) {
    let savedb = localStorage.getItem("cloudbrightness") || "100";
    let userpic = (user && user.picture) || "assets/default-user-img.png";
    let username = (user && user.name) || "Guest";
    let useremail = (user && user.email) || "guest account";

    body.innerHTML =
      '<div class="settings-app">' +
      '<div class="settings-sidebar">' +
      '<button type="button" class="set-tab active" data-tab="general">Display</button>' +
      '<button type="button" class="set-tab" data-tab="account">Account</button>' +
      '<button type="button" class="set-tab" data-tab="about">About OS</button>' +
      "</div>" +
      '<div class="settings-content">' +
      '<div class="set-pane active" id="pane-general">' +
      "<h3>Display & Brightness</h3>" +
      '<div class="settings-card">' +
      '<label>Screen Brightness: <b id="setbrightval">' +
      savedb +
      "%</b></label>" +
      '<input type="range" id="setbrightslider" min="30" max="100" value="' +
      savedb +
      '" />' +
      "</div>" +
      "</div>" +
      '<div class="set-pane" id="pane-account">' +
      "<h3>User Profile</h3>" +
      '<div class="settings-card settings-profile">' +
      '<img src="' +
      replace(userpic) +
      '" onerror="this.src=\'assets/default-user-img.png\';" alt="User" />' +
      '<div class="settings-user-info">' +
      '<div class="settings-username">' +
      replace(username) +
      "</div>" +
      '<div class="settings-useremail">' +
      replace(useremail) +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="set-pane" id="pane-about">' +
      "<h3>Cloud OS Specifications</h3>" +
      '<div class="settings-card settings-specs">' +
      "<div><b>System:</b> Cloud OS Web Edition</div>" +
      "<div><b>CPU Cores:</b> " +
      (navigator.hardwareConcurrency || "N/A") +
      "</div>" +
      "<div><b>Memory:</b> " +
      (navigator.deviceMemory || "N/A") +
      " GB</div>" +
      "<div><b>Resolution:</b> " +
      window.screen.width +
      " × " +
      window.screen.height +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>";

    let tabs = body.querySelectorAll(".set-tab");
    let panes = body.querySelectorAll(".set-pane");
    for (let i = 0; i < tabs.length; i++) {
      tabs[i].onclick = function () {
        for (let j = 0; j < tabs.length; j++) {
          tabs[j].style.background = "transparent";
          panes[j].style.display = "none";
        }
        this.style.background = "rgba(255,255,255,0.15)";
        let target = body.querySelector(
          "#pane-" + this.getAttribute("data-tab"),
        );
        if (target) target.style.display = "block";
      };
    }
    let slider = body.querySelector("#setbrightslider");
    let valtext = body.querySelector("#setbrightval");
    if (slider) {
      slider.oninput = function () {
        let v = this.value;
        valtext.textContent = v + "%";
        document.documentElement.style.filter = "brightness(" + v + "%)";
        localStorage.setItem("cloudbrightness", v);
        let quickSlider = document.getElementById("brightslider");
        let quickVal = document.getElementById("brightval");
        if (quickSlider) quickSlider.value = v;
        if (quickVal) quickVal.textContent = v + "%";
      };
    }
  }

  function addpoint(id, isopen) {
    let icon = document.querySelector('.iconbg[data-app="' + id + '"]');
    if (icon) {
      if (isopen == true) {
        icon.classList.add("running");
      } else {
        icon.classList.remove("running");
      }
    }
  }

  function openappwindow(id, user) {
    addpoint(id, true);
    if (openwins[id]) {
      openwins[id].el.style.display = "flex";
      bringtofront(openwins[id].el);
      return;
    }

    let app = null;
    for (let i = 0; i < builtinapps.length; i++) {
      if (builtinapps[i].id == id) {
        app = builtinapps[i];
        break;
      }
    }
    if (!app) return;

    let win = document.createElement("div");
    win.className = "appwin";

    let iconhtml = app.img
      ? '<img src="' + app.img + '" alt="" />'
      : app.svg || "";
    let tintstyle = app.tint ? ' style="color:' + app.tint + '"' : "";

    win.innerHTML =
      '<div class="wintitle">' +
      '<span class="winicon"' +
      tintstyle +
      ">" +
      iconhtml +
      "</span>" +
      '<span class="wintext">' +
      app.name +
      "</span>" +
      '<button type="button" class="winsmallclose">-</button>' +
      '<button type="button" class="winmax">□</button>' +
      '<button type="button" class="winclose">×</button>' +
      "</div>" +
      '<div class="winbody"></div>';

    let winsize = {
      notes: {
        w: "100vw",
        h: "calc(100vh - 85px)",
        top: "0px",
        left: "0px",
        zIndex: "50",
      },
      calc: {
        w: "100vw",
        h: "calc(100vh - 85px)",
        top: "0px",
        left: "0px",
        zIndex: "50",
      },
      clock: {
        w: "100vw",
        h: "calc(100vh - 85px)",
        top: "0px",
        left: "0px",
        zIndex: "50",
      },
      todo: {
        w: "100vw",
        h: "calc(100vh - 85px)",
        top: "0px",
        left: "0px",
        zIndex: "50",
      },
      paint: {
        w: "100vw",
        h: "calc(100vh - 85px)",
        top: "0px",
        left: "0px",
        zIndex: "50",
      },
      timer: {
        w: "100vw",
        h: "calc(100vh - 85px)",
        top: "0px",
        left: "0px",
        zIndex: "50",
      },
      camera: {
        w: "100vw",
        h: "calc(100vh - 85px)",
        top: "0px",
        left: "0px",
        zIndex: "50",
      },
      settings: {
        w: "100vw",
        h: "calc(100vh - 85px)",
        top: "0px",
        left: "0px",
        zIndex: "50",
      },
    };

    let size = winsize[id] || { w: "50vw", h: "70vh" };
    let step = windowcount % 6;
    windowcount = windowcount + 1;
    win.style.width = size.w;
    win.style.height = size.h;

    let startleft = size.left || 190 + step * 30 + "px";
    let starttop = size.top || 110 + step * 30 + "px";
    win.style.left = startleft;
    win.style.top = starttop;

    document.body.appendChild(win);
    bringtofront(win);

    let body = win.querySelector(".winbody");
    if (id == "notes") buildnotes(body, user);
    if (id == "calc") buildcalc(body);
    if (id == "clock") buildclock(body);
    if (id == "todo") buildtodo(body, user);
    if (id == "paint") buildpaint(body);
    if (id == "timer") buildtimer(body);
    if (id == "camera") buildcam(body);
    if (id == "settings") buildsettings(body, user);
    openwins[id] = { el: win };

    let ismax = false;

    win.onmousedown = function () {
      bringtofront(win);
    };

    win.querySelector(".winclose").onclick = function () {
      closeappwindow(id);
    };

    win.querySelector(".winmax").onclick = function () {
      if (!ismax) {
        win.style.top = "0px";
        win.style.left = "0px";
        win.style.height = "100vh";
        win.style.width = "100vw";
        bringtofront(win);
        ismax = true;
      } else {
        win.style.top = starttop;
        win.style.left = startleft;
        win.style.width = size.w;
        win.style.height = size.h;
        ismax = false;
      }
    };

    win.querySelector(".winsmallclose").onclick = function () {
      win.style.display = "none";
    };

    let titlebar = win.querySelector(".wintitle");
    titlebar.onmousedown = function (e) {
      if (e.target.tagName == "BUTTON" || ismax) return;
      let startx = e.clientX - win.offsetLeft;
      let starty = e.clientY - win.offsetTop;
      document.onmousemove = function (ev) {
        win.style.left = ev.clientX - startx + "px";
        win.style.top = ev.clientY - starty + "px";
      };
      document.onmouseup = function () {
        document.onmousemove = null;
        document.onmouseup = null;
      };
    };

    setTimeout(function () {
      win.classList.add("open");
    }, 10);
  }

  function closeappwindow(id) {
    let item = openwins[id];
    if (!item) return;
    addpoint(id, false);
    if (id == "clock" && clocktimer) {
      clearInterval(clocktimer);
      clocktimer = null;
    }
    if (id == "timer" && mytimer) {
      clearInterval(mytimer);
      mytimer = null;
    }
    if (id == "camera") {
      let body = item.el.querySelector(".winbody");
      if (body && body._camTimer) {
        clearInterval(body._camTimer);
        body._camTimer = null;
      }
      if (body && body._camStream) {
        let tracks = body._camStream.getTracks();
        for (let i = 0; i < tracks.length; i++) {
          tracks[i].stop();
        }
        body._camStream = null;
      }
    }
    delete openwins[id];
    item.el.classList.remove("open");
    setTimeout(function () {
      item.el.remove();
    }, 260);
  }

  function closeallappwindows() {
    for (let id in openwins) {
      closeappwindow(id);
    }
  }
}
