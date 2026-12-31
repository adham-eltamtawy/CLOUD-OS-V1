function startpulse() {
  clearInterval(pulsetimer);
  add.style.transition = "box-shadow 0.35s ease, opacity 0.2s ease";

  pulsetimer = setInterval(function () {
    if (stop == true) {
      return;
    }

    if (growing) {
      scale += 0.003;
      if (scale >= 1.15) {
        enough = true;
        growing = false;
      }
    } else if (enough) {
      scale -= 0.003;
      if (scale <= 1) {
        growing = true;
        enough = false;
      }
    }

    add.style.transform = center + " scale(" + scale + ")";
  }, 15);
}

add.onmouseenter = function () {
  if (add.classList.contains("small")) return;
  stop = true;
  add.style.transition = "transform 0.25s ease";
  add.style.transform = center + " scale(1.08)";
};

add.onmouseleave = function () {
  if (add.classList.contains("small")) return;
  stop = false;
};

add.onclick = function () {
  stop = true;
  clearInterval(pulsetimer);

  add.style.transition = "transform 0.3s ease, opacity 0.3s ease";
  add.style.transform = center + " scale(0.85)";

  setTimeout(function () {
    add.style.transform = center + " scale(1.05)";
  }, 150);

  setTimeout(function () {
    add.style.opacity = "0";
    let items = content.querySelectorAll(
      ".mainaccount, .oldersection, .addhint",
    );
    for (let i = 0; i < items.length; i++) {
      items[i].style.opacity = "0";
    }

    setTimeout(function () {
      content.style.display = "none";
      add.style.display = "none";

      if (inputusername) inputusername.value = "";
      if (inputpassword) inputpassword.value = "";

      sign.style.transition = "transform 0.8s ease, opacity 0.7s ease";
      sign.style.opacity = "0";
      sign.style.transform = "translate(100vw, -50%) scale(0.95)";
      sign.style.display = "flex";

      back.style.transition = "transform 0.2s ease, opacity 0.6s ease";
      back.style.opacity = "0";
      back.style.display = "block";

      setTimeout(function () {
        sign.style.opacity = "1";
        sign.style.transform = center + " scale(1)";
        back.style.opacity = "1";
      }, 30);
    }, 250);
  }, 320);
};

back.onclick = function () {
  back.style.transform = "scale(0.9)";

  setTimeout(function () {
    back.style.transform = "scale(1.15)";
    sign.style.transition = "transform 0.7s ease, opacity 0.5s ease";
    sign.style.opacity = "0";
    sign.style.transform = "translate(100vw, -50%) scale(0.95)";
    back.style.opacity = "0";
  }, 130);

  setTimeout(function () {
    sign.style.display = "none";
    back.style.display = "none";
    back.style.transform = "scale(1)";

    content.style.display = "flex";
    content.style.opacity = "1";

    add.style.display = "flex";
    add.style.opacity = "1";
    add.style.transform = center + " scale(1)";

    renderaccount();
  }, 750);
};
