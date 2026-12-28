function buildcalc(body) {
  let buttons = [
    ["C", "fn"],
    ["±", "fn"],
    ["%", "fn"],
    ["÷", "op"],
    ["7", ""],
    ["8", ""],
    ["9", ""],
    ["×", "op"],
    ["4", ""],
    ["5", ""],
    ["6", ""],
    ["−", "op"],
    ["1", ""],
    ["2", ""],
    ["3", ""],
    ["+", "op"],
    ["0", "zero"],
    [".", ""],
    ["=", "eq"],
  ];

  body.innerHTML =
    '<div class="calcscreen">' +
    '<div class="calcexpr"></div>' +
    '<div class="calcout">0</div>' +
    "</div>" +
    '<div class="calcpad"></div>';

  let exprbox = body.querySelector(".calcexpr");
  let outbox = body.querySelector(".calcout");
  let pad = body.querySelector(".calcpad");
  let firstnum = "";
  let secondnum = "";
  let currentop = "";

  function calculate() {
    let n1 = parseFloat(firstnum);
    let n2 = parseFloat(secondnum);
    if (isNaN(n1) || isNaN(n2)) return;
    let answer = 0;
    if (currentop == "+") answer = n1 + n2;
    if (currentop == "−") answer = n1 - n2;
    if (currentop == "×") answer = n1 * n2;
    if (currentop == "÷") {
      if (n2 == 0) {
        firstnum = "Error";
        secondnum = "";
        currentop = "";
        return;
      }
      answer = n1 / n2;
    }
    firstnum = String(answer);
    secondnum = "";
    currentop = "";
  }

  function clickkey(val) {
    if (val == "C") {
      firstnum = "";
      secondnum = "";
      currentop = "";
      outbox.textContent = "0";
      exprbox.textContent = "";
      return;
    }
    if (firstnum == "Error") {
      firstnum = "";
    }
    if (val == "+" || val == "−" || val == "×" || val == "÷") {
      if (firstnum == "") firstnum = "0";
      if (secondnum != "") calculate();
      currentop = val;
    } else if (val == "=") {
      if (firstnum != "" && secondnum != "" && currentop != "") {
        calculate();
      }
    } else if (val == "±") {
      if (currentop == "" && firstnum != "" && firstnum != "0") {
        firstnum = firstnum[0] == "-" ? firstnum.slice(1) : "-" + firstnum;
      } else if (secondnum != "" && secondnum != "0") {
        secondnum = secondnum[0] == "-" ? secondnum.slice(1) : "-" + secondnum;
      }
    } else if (val == "%") {
      if (currentop == "" && firstnum != "") {
        firstnum = String(parseFloat(firstnum) / 100);
      } else if (secondnum != "") {
        secondnum = String(parseFloat(secondnum) / 100);
      }
    } else {
      if (currentop == "") {
        if (val == "." && firstnum.indexOf(".") != -1) return;
        if (val == "." && firstnum == "") firstnum = "0";
        firstnum = firstnum + val;
      } else {
        if (val == "." && secondnum.indexOf(".") != -1) return;
        if (val == "." && secondnum == "") secondnum = "0";
        secondnum = secondnum + val;
      }
    }
    if (currentop == "") {
      outbox.textContent = firstnum == "" ? "0" : firstnum;
      exprbox.textContent = "";
    } else {
      outbox.textContent = secondnum == "" ? firstnum : secondnum;
      exprbox.textContent = firstnum + " " + currentop;
    }
  }

  for (let i = 0; i < buttons.length; i++) {
    let btn = document.createElement("button");
    btn.type = "button";
    btn.className = "calckey " + buttons[i][1];
    btn.textContent = buttons[i][0];
    btn.onclick = function () {
      clickkey(buttons[i][0]);
    };
    pad.appendChild(btn);
  }
}
