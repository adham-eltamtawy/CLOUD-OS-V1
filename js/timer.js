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
    if (mins < 10) {
      mins = "0" + mins;
    }
    if (secs < 10) {
      secs = "0" + secs;
    }
    display.textContent = mins + ":" + secs;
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
