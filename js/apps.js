function bringtofront(win) {
  topz = topz + 1;
  win.style.zIndex = topz;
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

  let iconhtml = "";
  if (app.img) {
    iconhtml = '<img src="' + app.img + '" style="width: 20px; height: 20px;">';
  } else if (app.icon) {
    iconhtml =
      '<img src="' + app.icon + '" style="width: 20px; height: 20px;">';
  }

  let tintstyle = "";
  if (app.tint) {
    tintstyle = ' style="color: ' + app.tint + ';"';
  }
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
    explorer: {
      w: "100vw",
      h: "calc(100vh - 85px)",
      top: "0px",
      left: "0px",
      zIndex: "50",
    },
    gallery: {
      w: "50vw",
      h: "calc(80vh - 85px)",
      top: "40%",
      left: "50%",
      zIndex: "51",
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
  if (id == "explorer") buildexplorer(body, user);
  if (id == "gallery") buildgallery(body, user);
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
