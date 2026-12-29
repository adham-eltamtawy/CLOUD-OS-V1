function buildpaint(body, user) {
  let tools = document.createElement("div");
  tools.className = "painttools";
  tools.innerHTML =
    '<input type="color" class="paintcolor" value="#ffffff" />' +
    '<input type="range" class="paintsize" min="1" max="20" value="4" />' +
    '<button type="button" class="paintbtn clearbtn">Clear</button>' +
    '<button type="button" class="paintbtn savebtn">Save PNG</button>';

  let canvas = document.createElement("canvas");
  canvas.className = "paintcanvas";
  canvas.width = 500;
  canvas.height = 330;
  body.appendChild(tools);
  body.appendChild(canvas);

  let colorpick = tools.querySelector(".paintcolor");
  let sizepick = tools.querySelector(".paintsize");
  let ctx = canvas.getContext("2d");
  let drawing = false;

  canvas.onmousedown = function (e) {
    drawing = true;
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
  };
  canvas.onmousemove = function (e) {
    if (!drawing) return;
    ctx.strokeStyle = colorpick.value;
    ctx.lineWidth = sizepick.value;
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
  };
  canvas.onmouseup = function () {
    drawing = false;
  };
  canvas.onmouseleave = function () {
    drawing = false;
  };
  tools.querySelector(".clearbtn").onclick = function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  tools.querySelector(".savebtn").onclick = function () {
    let link = document.createElement("a");
    link.download = "cloud-paint.png";
    link.href = canvas.toDataURL();
    let dataurl = canvas.toDataURL("image/png");
    savegalleryphoto(user, "paint-" + Date.now() + ".png", "paint", dataurl);
    link.click();
  };
}
