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
  msg = body.querySelector(".cammsg");
  getgallery(getactiveaccount());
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
    let photoname =
      "Photo_" +
      String(Date.now()) +
      "_" +
      Math.floor(Math.random() * 384792876584);
    savegallery(getactiveaccount(), photoname, "Camera", img.src);
    gallery.prepend(img);
  };
}
