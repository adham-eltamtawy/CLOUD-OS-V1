function buildgallery(body, user) {
  body.innerHTML =
    '<div class="gallery-app">' +
    '<div class="gallery-controls">' +
    '<button type="button" id="refreshBtn" class="refreshbtn">' +
    '<img src="assets/refreshbtn.png" alt="Refresh" class="refresh-icon" />' +
    "</button>" +
    "</div>" +
    '<div id="gallery" class="gallery-gallery"></div>' +
    "</div>";

  let gallery = body.querySelector("#gallery");
  let refreshbtn = body.querySelector("#refreshBtn");
  function rendergallery() {
    let pics = getgallery(user);
    gallery.innerHTML = "";
    if (pics.length == 0) {
      gallery.innerHTML =
        "<p style='text-align: center; padding: 20px;'>No photos</p>";
      return;
    }

    for (let i = 0; i < pics.length; i++) {
      let pic = pics[i];
      let card = document.createElement("div");
      let img = document.createElement("img");
      img.src = pic.dataurl;
      img.title = pic.name;
      img.className = "gallery-photo";
      img.onclick = function () {
        let link = document.createElement("a");
        link.href = img.src;
        link.download = pics[i].name + ".png";
        link.click();
      };
      let label = document.createElement("span");
      label.className = "gallery-label";
      label.innerText = pics[i].name;
      card.appendChild(img);
      card.appendChild(label);
      gallery.appendChild(card);
    }
  }
  refreshbtn.onclick = function () {
    rendergallery();
  };
  rendergallery();
}
