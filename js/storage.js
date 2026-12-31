// ##############################acount.js###########################
let body = document.querySelector("body");
let accountskey = "accounts";
let lastkey = "last";
let olderkey = "older";
let activekey = "activeaccount";
let googleflagkey = "googleaccount";
let guestflagkey = "guestaccount";
let historykey = "cloudedgehistory";
let langkey = "cloudedgelang";
let header = document.querySelector(".header");
let content = document.querySelector(".content");
let add = document.querySelector(".add");
let sign = document.querySelector(".sign");
let back = document.querySelector(".back");
let inputusername = document.querySelector(".name input");
let inputpassword = document.querySelector(".password input");
let googlebutton = document.getElementById("googlebutton");
let loginbtn = document.getElementById("loginbtn");
let profile = document.querySelector(".user-profile");
let navbtns = body.querySelectorAll(".nav-btn");
let googlelogin = null;
let scale = 1;
let growing = true;
let enough = false;
let stop = false;
let pulsetimer;
let center = "translate(-50%, -50%)";

// ############################ apps ####################################
let topz = 200;
let clocktimer = null;
let mytimer = null;

let openwins = {};
let windowcount = 0;
let toplayer = 200;

let defaultapps = [
  { id: "notes", name: "Notes", icon: "assets/notes.png" },
  { id: "calc", name: "Calculator", icon: "assets/calculator.png" },
  { id: "paint", name: "Paint", icon: "assets/painter.png" },
  { id: "timer", name: "Timer", icon: "assets/timer.png" },
  { id: "todo", name: "Tasks", icon: "assets/tasks.png" },
  { id: "clock", name: "Clock", icon: "assets/clock.png" },
  { id: "camera", name: "Camera", icon: "assets/camera.png" },
  { id: "settings", name: "Settings", icon: "assets/settings.png" },
  { id: "explorer", name: "File Explorer", icon: "assets/explorer.png" },
  {
    name: "Ghost",
    icon: "assets/G.png",
    url: "https://adham-eltamtawy.github.io/GHOST.github.io/",
  },
];

let otherapps = [
  {
    name: "Google",
    icon: "https://www.google.com/s2/favicons?domain=google.com&sz=128",
    url: "https://google.com",
  },
  {
    name: "GitHub",
    icon: "assets/github.png",
    url: "https://github.com",
  },
  {
    name: "Youtube",
    icon: "https://www.google.com/s2/favicons?domain=youtube.com&sz=128",
    url: "https://youtube.com",
  },
  {
    name: "ChatGPT",
    icon: "https://www.google.com/s2/favicons?domain=chatgpt.com&sz=128",
    url: "https://chatgpt.com",
  },
  {
    name: "WhatsApp",
    icon: "assets/whatsapp.png",
    url: "https://whatsapp.com",
  },
  {
    name: "Netflix",
    icon: "https://www.google.com/s2/favicons?domain=netflix.com&sz=128",
    url: "https://netflix.com",
  },
];

let display = body.querySelector(".timerdisplay");
let startbtn = body.querySelector(".start");
let resetbtn = body.querySelector(".reset");
let presetbtns = body.querySelectorAll(".tpreset");
let total = 300;
let secondsleft = 300;

let input = body.querySelector(".todoinput");
let addbtn = body.querySelector(".todoadd");
let list = body.querySelector(".todolist");

let video = body.querySelector("#video");
let canvas = body.querySelector("#photocanvas");
let capturebtn = body.querySelector("#captureBtn");
let gallery = body.querySelector("#gallery");
let msg = body.querySelector(".cammsg");

let slider = body.querySelector("#setbrightslider");
let valtext = body.querySelector("#setbrightval");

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

let noframe = [
  "google.com",
  "youtube.com",
  "github.com",
  "facebook.com",
  "instagram.com",
  "x.com",
  "twitter.com",
  "netflix.com",
  "whatsapp.com",
  "chatgpt.com",
  "openai.com",
  "linkedin.com",
  "reddit.com",
  "amazon.com",
  "tiktok.com",
  "bing.com",
  "duckduckgo.com",
  "discord.com",
];

let lastsearchid = 0;

function getaccounts() {
  let saved = localStorage.getItem(accountskey);
  if (saved) {
    return JSON.parse(saved);
  }
  return [];
}

function getlastaccount() {
  let lastdata = localStorage.getItem(lastkey);
  if (lastdata) {
    return JSON.parse(lastdata);
  }
  let list = getaccounts();
  return list.length > 0 ? list[0] : null;
}

function updateaccounthistory(acc) {
  let prev = localStorage.getItem(lastkey);
  let current = JSON.stringify(acc);

  if (prev && prev != current) {
    localStorage.setItem(olderkey, prev);
  }

  localStorage.setItem(lastkey, current);
  localStorage.setItem(activekey, current);
}

function savenewaccount(acc) {
  let list = getaccounts();
  let foundindex = -1;

  for (let i = 0; i < list.length; i++) {
    let item = list[i];
    if (acc.type == "google" && item.type == "google") {
      if (item.email == acc.email) {
        foundindex = i;
        break;
      }
    } else if (
      item.type == acc.type &&
      item.name.toLowerCase() == acc.name.toLowerCase()
    ) {
      foundindex = i;
      break;
    }
  }

  if (foundindex != -1) {
    list[foundindex] = acc;
  } else {
    list.push(acc);
  }

  localStorage.setItem(accountskey, JSON.stringify(list));
  updateaccounthistory(acc);
}

function setaccounttypeflag(type) {
  if (type == "google") {
    localStorage.setItem(googleflagkey, "true");
  } else {
    localStorage.setItem(guestflagkey, "true");
  }
}

function getactiveaccount() {
  let active = localStorage.getItem(activekey);
  if (active) {
    return JSON.parse(active);
  }

  return {
    name: "Cloud User",
    email: "Guest Mode",
    picture: "assets/default-user-img.png",
    type: "guest",
  };
}

function deleteactiveaccount(user) {
  let list = getaccounts().filter(function (item) {
    return item.name != user.name || item.email != user.email;
  });
  localStorage.setItem(accountskey, JSON.stringify(list));
  localStorage.removeItem(activekey);
  localStorage.removeItem(lastkey);
}

function gethistory() {
  return JSON.parse(localStorage.getItem(historykey) || "[]");
}

function savehistory(text) {
  let list = gethistory().filter(function (t) {
    return t.toLowerCase() != text.toLowerCase();
  });
  list.unshift(text);
  localStorage.setItem(historykey, JSON.stringify(list.slice(0, 10)));
}

function clearhistory() {
  localStorage.removeItem(historykey);
}

function getcloudedgelang() {
  return localStorage.getItem(langkey) || "auto";
}

function savecloudedgelang(val) {
  localStorage.setItem(langkey, val);
}

function getuserkey(appname, user) {
  if (user && user.email) return appname + ":" + user.email;
  if (user && user.name) return appname + ":" + user.name;
  return appname + ":guest";
}

function getnotes(user) {
  return localStorage.getItem(getuserkey("cloudnotes", user)) || "";
}

function savenotes(user, text) {
  localStorage.setItem(getuserkey("cloudnotes", user), text);
}

function gettasks(user) {
  let saved = localStorage.getItem(getuserkey("cloudtodo", user));
  return saved ? JSON.parse(saved) : [];
}

function savetasks(user, tasks) {
  localStorage.setItem(getuserkey("cloudtodo", user), JSON.stringify(tasks));
}

function getgallery(user) {
  let savedpic = localStorage.getItem(getuserkey("cloudgallery", user));

  if (savedpic) {
    return JSON.parse(savedpic);
  } else {
    return [];
  }
}
function savegalleryphoto(user, name, source, dataurl) {
  let list = getgallery(user);
  let newphoto = {
    id: String(Date.now()) + "_" + Math.floor(Math.random() * 384792876584),
    name: name,
    source: source,
    dataurl: dataurl,
  };
  list.unshift(newphoto);
  if (list.length > 20) {
    list = list.slice(0, 20);
  }
  try {
    localStorage.setItem(
      getuserkey("cloudgallery", user),
      JSON.stringify(list),
    );
  } catch (e) {}
}
function deletegalleryphoto(user, id) {
  let list = getgallery(user);
  let newlist = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].id != id) {
      newlist.push(list[i]);
    }
  }
  localStorage.setItem(
    getuserkey("cloudgallery", user),
    JSON.stringify(newlist),
  );
}

function getotherapps(user) {
  let saved = localStorage.getItem(getuserkey("otherapps", user));
  if (saved) {
    return JSON.parse(saved);
  }
  return otherapps.slice();
}

function saveotherapps(user, list) {
  localStorage.setItem(getuserkey("otherapps", user), JSON.stringify(list));
}
let builtinapps = [
  { id: "notes", name: "Notes", img: "assets/notes.png" },
  { id: "calc", name: "Calculator", img: "assets/calculator.png" },
  { id: "paint", name: "Paint", img: "assets/painter.png" },
  { id: "timer", name: "Timer", img: "assets/timer.png" },
  { id: "todo", name: "Tasks", img: "assets/tasks.png" },
  { id: "clock", name: "Clock", img: "assets/clock.png" },
  { id: "camera", name: "Camera", img: "assets/camera.png" },
  { id: "settings", name: "Settings", img: "assets/settings.png" },
  { id: "explorer", name: "File Explorer", img: "assets/explorer.png" },
];
