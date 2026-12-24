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
let googlelogin = null;
let scale = 1;
let growing = true;
let enough = false;
let stop = false;
let pulsetimer;
let center = "translate(-50%, -50%)";

let topz = 200;
let clocktimer = null;
let mytimer = null;

let winsize = {
  notes: { w: 480, h: 420 },
  calc: { w: 340, h: 480 },
  clock: { w: 400, h: 260 },
  todo: { w: 380, h: 440 },
  paint: { w: 540, h: 420 },
  timer: { w: 340, h: 280 },
};

let openwins = {};
let windowcount = 0;
let toplayer = 200;

let defaultapps = [
  { name: "Paint", icon: "painter.png", id: "paint" },
  { name: "Calculator", icon: "calculator.png", id: "calc" },
  { name: "Timer", icon: "timer.png", id: "timer" },
  { name: "clock", icon: "clock.png", id: "clock" },
  { name: "Notes", icon: "notes.png", id: "notes" },
  { name: "Tasks", icon: "tasks.png", id: "todo" },
  {
    name: "Ghost",
    icon: "G.png",
    url: "https://github.io",
  },
];

const otherapps = [
  {
    name: "Google",
    icon: "https://www.google.com/s2/favicons?domain=google.com&sz=128",
    url: "https://google.com",
  },
  {
    name: "GitHub",
    icon: "github.png",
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
    icon: "whatsapp.png",
    url: "https://whatsapp.com",
  },
  {
    name: "Netflix",
    icon: "https://www.google.com/s2/favicons?domain=netflix.com&sz=128",
    url: "https://netflix.com",
  },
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
    picture: "default-user-img.png",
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

let builtinapps = [
  { id: "notes", name: "Notes", img: "notes.png" },
  { id: "calc", name: "Calculator", img: "calculator.png" },
  { id: "paint", name: "Paint", img: "painter.png" },
  { id: "timer", name: "Timer", img: "timer.png" },
  { id: "todo", name: "Tasks", img: "tasks.png" },
  { id: "clock", name: "Clock", img: "clock.png" },
  { id: "camera", name: "Camera", img: "camera.png" },
];
