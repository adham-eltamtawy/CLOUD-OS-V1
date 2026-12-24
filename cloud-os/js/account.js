function Towelcome() {
  if (content) {
    content.style.transition = "opacity 0.4s";
    content.style.opacity = "0";
  }
  if (sign) {
    sign.style.transition = "opacity 0.4s";
    sign.style.opacity = "0";
  }
  if (back) {
    back.style.transition = "opacity 0.4s";
    back.style.opacity = "0";
  }

  setTimeout(showelcomescreen, 500);
}

function askpassword(acc) {
  if (!acc.password) {
    updateaccounthistory(acc);
    Towelcome();
    return;
  }

  let old = document.querySelector(".passoverlay");
  if (old) old.remove();

  let overlay = document.createElement("div");
  overlay.className = "passoverlay";
  overlay.innerHTML =
    '<div class="passbox">' +
    '<img src="' +
    replace(acc.picture) +
    '" onerror="this.src=\'assets/default-user-img.png\'">' +
    "<h3>" +
    replace(acc.name) +
    "</h3>" +
    '<p class="passhint">enter password to continue</p>' +
    '<input type="password" class="input passfield" placeholder="Password" />' +
    '<div class="passactions">' +
    '<button type="button" class="passcancel">Cancel</button>' +
    '<button type="button" class="loginbtn passok">Login</button>' +
    "</div>" +
    "</div>";

  document.body.appendChild(overlay);

  let box = overlay.querySelector(".passbox");
  let field = overlay.querySelector(".passfield");
  let hint = overlay.querySelector(".passhint");
  let cancelbtn = overlay.querySelector(".passcancel");
  let okbtn = overlay.querySelector(".passok");

  setTimeout(function () {
    overlay.classList.add("show");
    field.focus();
  }, 20);

  function closepass() {
    overlay.classList.remove("show");
    setTimeout(function () {
      overlay.remove();
    }, 250);
  }

  function checkpass() {
    if (field.value.trim() == acc.password) {
      closepass();
      updateaccounthistory(acc);
      Towelcome();
    } else {
      hint.textContent = "wrong password, try again";
      hint.classList.add("err");
      field.value = "";
      field.focus();
      box.classList.remove("shake");
      setTimeout(function () {
        box.classList.add("shake");
      }, 10);
    }
  }

  okbtn.onclick = checkpass;
  cancelbtn.onclick = closepass;

  overlay.onclick = function (e) {
    if (e.target == overlay) closepass();
  };

  field.onkeydown = function (e) {
    if (e.key == "Enter") checkpass();
    if (e.key == "Escape") closepass();
  };
}

window.onload = function () {
  setTimeout(function () {
    header.style.opacity = "1";
  }, 100);

  setTimeout(function () {
    header.style.opacity = "0";
    setTimeout(function () {
      header.style.display = "none";
      renderaccount();
    }, 400);
  }, 5000);
};

function renderaccount() {
  content.style.display = "flex";
  content.style.opacity = "1";

  let olditems = content.querySelectorAll(
    ".mainaccount, .oldersection, .addhint",
  );
  for (let i = 0; i < olditems.length; i++) {
    olditems[i].remove();
  }

  let list = getaccounts();

  if (list.length == 0) {
    add.classList.remove("small");
    add.style.display = "flex";
    stop = false;
    startpulse();
    return;
  }

  stop = true;
  clearInterval(pulsetimer);
  add.classList.add("small");
  add.style.display = "flex";
  let lastData = localStorage.getItem("last");
  let last = lastData ? JSON.parse(lastData) : list[0];

  let others = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].name != last.name || list[i].email != last.email) {
      others.push(list[i]);
    }
  }

  let hinttext = "click to login";
  if (last.password) {
    hinttext = "click to unlock";
  }

  let maindiv = document.createElement("div");
  maindiv.className = "mainaccount";
  maindiv.innerHTML =
    '<div class="youraccount">' +
    '<img src="' +
    replace(last.picture) +
    '" onerror="this.src=\'assets/default-user-img.png\'">' +
    "</div>" +
    '<h2 class="accname">' +
    replace(last.name) +
    "</h2>" +
    '<p class="acchint">' +
    hinttext +
    "</p>";
  content.appendChild(maindiv);

  content.querySelector(".youraccount").onclick = function () {
    askpassword(last);
  };

  if (others.length > 0) {
    let html = "";
    for (let i = 0; i < others.length; i++) {
      html +=
        '<div class="olderitem" data-index="' +
        i +
        '">' +
        '<img src="' +
        replace(others[i].picture) +
        '" onerror="this.src=\'assets/default-user-img.png\'">' +
        "</div>";
    }

    let sec = document.createElement("div");
    sec.className = "oldersection";
    sec.innerHTML =
      '<div class="olderaccounts">' +
      html +
      "</div>" +
      '<span class="subhint">change account</span>';
    content.appendChild(sec);

    let items = content.querySelectorAll(".olderitem");
    for (let i = 0; i < items.length; i++) {
      items[i].onclick = function () {
        let index = this.getAttribute("data-index");
        askpassword(others[index]);
      };
    }
  }

  let hintspan = document.createElement("span");
  hintspan.className = "addhint";
  hintspan.textContent = "new account";
  content.appendChild(hintspan);
}

function showgooglealert() {
  let oldalert = document.querySelector(".googlealert");
  if (oldalert) oldalert.remove();

  let googlealert = document.createElement("div");
  googlealert.className = "googlealert";
  googlealert.innerHTML =
    '<div class="error">' +
    '<img src="assets/google.png" style="width:50px;height:50px;">' +
    '<p class="err404" style="font-size:25px;">Unable to connect with server 404</p>' +
    '<p style="opacity:0.6;font-size:18px;color:gray">WE ARE SORRY MAY BE THAT IS OUR MISTAKE TRY TO RECONNECT</p>' +
    '<button type="button" class="OK">OK</button>' +
    "</div>";

  document.body.appendChild(googlealert);

  setTimeout(function () {
    if (sign) sign.style.opacity = "0.7";
    googlealert.style.opacity = "0.5";
    setTimeout(function () {
      if (sign) sign.style.opacity = "0.5";
      googlealert.style.opacity = "1";
    }, 50);
  }, 40);

  let okbtn = googlealert.querySelector(".OK");
  okbtn.onclick = function () {
    setTimeout(function () {
      if (sign) sign.style.opacity = "0.7";
      googlealert.style.opacity = "0.5";
      setTimeout(function () {
        if (sign) sign.style.opacity = "1";
        googlealert.style.opacity = "0";
        googlealert.style.display = "none";
        googlealert.remove();
      }, 50);
    }, 40);
  };
}

function signinwithgoogle() {
  if (
    !window.google ||
    !window.google.accounts ||
    !window.google.accounts.oauth2
  ) {
    showgooglealert();
    return;
  }

  if (!googlelogin) {
    googlelogin = google.accounts.oauth2.initTokenClient({
      client_id:
        "643163978114-u88lhj4itn23djdsq64m8a3ed5b469q3.apps.googleusercontent.com",
      scope: "openid email profile",

      callback: function (response) {
        if (response.error) {
          console.log(response.error);
          showgooglealert();
          return;
        }

        fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: {
            Authorization: "Bearer " + response.access_token,
          },
        })
          .then(function (result) {
            if (!result.ok) {
              showgooglealert();
              return null;
            }
            return result.json();
          })
          .then(function (data) {
            if (!data) return;
            let username = data.name.split(" ")[0];

            savenewaccount({
              name: username,
              picture: data.picture,
              email: data.email,
              type: "google",
            });

            localStorage.setItem("googleaccount", "true");
            Towelcome();
          })
          .catch(function (err) {
            console.log(err);
            showgooglealert();
          });
      },
    });
  }
  googlelogin.requestAccessToken();
}

if (googlebutton) {
  googlebutton.onclick = signinwithgoogle;
}

function signinbyname() {
  let username = "";
  let userpass = "";

  if (inputusername) username = inputusername.value.trim();
  if (inputpassword) userpass = inputpassword.value.trim();

  if (!username) {
    alert("please write your name first");
    return;
  }

  savenewaccount({
    name: username,
    picture: "assets/default-user-img.png",
    password: userpass,
    email: "Guest",
    type: "guest",
  });
  localStorage.setItem("guestaccount", "true");
  Towelcome();
}

if (loginbtn) {
  loginbtn.onclick = signinbyname;
}
