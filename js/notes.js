function buildnotes(body, user) {
  let area = document.createElement("textarea");
  area.className = "notearea";
  area.placeholder = "Write something";
  let status = document.createElement("div");
  status.className = "notestatus";
  status.textContent = "Saved";
  area.value = getnotes(user);

  area.oninput = function () {
    savenotes(user, area.value);
    status.textContent = "Saved";
  };
  body.appendChild(area);
  body.appendChild(status);
}
