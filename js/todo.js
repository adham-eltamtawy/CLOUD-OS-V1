function buildtodo(body, user) {
  let tasks = gettasks(user);

  body.innerHTML =
    '<div class="todobox">' +
    '<div class="todoinputrow">' +
    '<input type="text" class="todoinput" placeholder="New task..." />' +
    '<button type="button" class="todoadd">+</button>' +
    "</div>" +
    '<div class="todolist"></div>' +
    "</div>";

  let input = body.querySelector(".todoinput");
  let addbtn = body.querySelector(".todoadd");
  let list = body.querySelector(".todolist");

  function showtasks() {
    list.innerHTML = "";
    for (let i = 0; i < tasks.length; i++) {
      let row = document.createElement("div");
      row.className = tasks[i].done ? "todoitem done" : "todoitem";
      let textspan = document.createElement("span");
      textspan.className = "todotext";
      textspan.textContent = tasks[i].text;
      textspan.onclick = function () {
        tasks[i].done = !tasks[i].done;
        savetasks(user, tasks);
        showtasks();
      };
      let delbtn = document.createElement("button");
      delbtn.type = "button";
      delbtn.className = "tododel";
      delbtn.textContent = "×";
      delbtn.onclick = function () {
        tasks.splice(i, 1);
        savetasks(user, tasks);
        showtasks();
      };
      row.appendChild(textspan);
      row.appendChild(delbtn);
      list.appendChild(row);
    }
  }

  function addtask() {
    let text = input.value.trim();
    if (text == "") return;
    tasks.push({ text: text, done: false });
    input.value = "";
    savetasks(user, tasks);
    showtasks();
  }

  addbtn.onclick = addtask;
  input.onkeydown = function (e) {
    if (e.key == "Enter") addtask();
  };
  showtasks();
}
