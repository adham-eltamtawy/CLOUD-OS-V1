function buildgallery(body, user) {
  body.innerHTML =
    '<div class="gallery-app">' +
    '<div class="gallery-controls">' +
    '<button type="button" id="refreshBtn">Refresh</button>' +
    "</div>" +
    '<div id="gallery" class="gallery-gallery"></div>' +
    "</div>";

  let gallery = body.querySelector("#gallery");
  let refreshbtn = body.querySelector("#refreshBtn");
  let currentuser = getactiveaccount();
  function rendergallery() {
    let pics = getgallery(user);
    gallery.innerHTML = "";
    if (pics.length == 0) {
      gallery.innerHTML =
        "<p style='text-align: center; padding: 20px;'>No photos</p>";
    }

    for (let i = 0; i < pics.length; i++) {
      let img = document.createElement("img");
      let card = document.createElement("div");
      img.src = pics[i].dataurl;
      img.title = pics[i].name;
      img.className = "gallery-photo";
      img.src = pics[i].dataurl;
      img.title = pics[i].name;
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
      gallery.appendChild(img);
    }
  }
  refreshbtn.onclick = function () {
    rendergallery();
  };
  rendergallery();
}
