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

  let slider = body.querySelector("#setbrightslider");
  let valtext = body.querySelector("#setbrightval");
  let tabs = body.querySelectorAll(".set-tab");
  let panes = body.querySelectorAll(".set-pane");
  for (let i = 0; i < tabs.length; i++) {
    tabs[i].onclick = function () {
      for (let j = 0; j < tabs.length; j++) {
        tabs[j].style.background = "transparent";
        panes[j].style.display = "none";
      }
      this.style.background = "rgba(255,255,255,0.15)";
      let target = body.querySelector("#pane-" + this.getAttribute("data-tab"));
      if (target) target.style.display = "block";
    };
  }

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
