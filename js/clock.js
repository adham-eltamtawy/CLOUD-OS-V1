function buildclock(body) {
  let timebox = document.createElement("div");
  timebox.className = "clocktime";
  let datebox = document.createElement("div");
  datebox.className = "clockdate";
  body.appendChild(timebox);
  body.appendChild(datebox);

  function updatetime() {
    let now = new Date();
    timebox.textContent = now.toLocaleTimeString();
    datebox.textContent = now.toDateString();
  }
  updatetime();
  if (clocktimer) clearInterval(clocktimer);
  clocktimer = setInterval(updatetime, 1000);
}
