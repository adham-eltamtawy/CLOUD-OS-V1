function buildexplorer(body, user) {
  let selectid = null;
  let selecteditem = null;
  let currentview = "home";
  let toasttimer = null;

  body.innerHTML = `<div class="app">
    <div class="nav">
      <button type="button" class="navbtn home active" data-view="home">Home</button>
      <button type="button" class="navbtn gallery" data-view="gallery">Gallery</button>
      <button type="button" class="navbtn desktop" data-view="desktop">Desktop</button>
      <button type="button" class="navbtn storage" data-view="storage">Storage</button>
      <button type="button" class="navbtn localapps" data-view="localapps">Local Apps</button>
      <button type="button" class="navbtn webapps" data-view="webapps">Web Apps</button>
    </div>
    <main class="main">
      <div class="topbar">
        <div class="path" id="explorerPath" style="min-width:140px">Cloud OS / Home</div>
        <div class="controlfile">
          <button type="button" class="delete"><img src="assets/delete.png" alt="" class="deleteicon"/></button>
          <button type="button" class="copy"><img src="assets/copy.png" alt="" /></button>
          <button type="button" class="rename"><img src="assets/rename.png" alt="" /></button>
          <div class="renamebox">
            <input type="text" class="renameinput" placeholder="New name" style="display:none;" />
            <button type="button" class="ok" style="display:none;">OK</button>
          </div>
        </div>
        <input type="search" class="search" id="explorerSearch" placeholder="Search files or apps" />
      </div>
      <div class="grid" id="explorerGrid"></div>
      <div class="preview" id="explorerPreview" style="display:none;"></div>
      <div class="copytoast" id="explorerToast" style="display:none;position:fixed;bottom:18px;right:18px;padding:8px 14px;border-radius:10px;background:#1e293b;color:#fff;font-size:13px;z-index:9999;"></div>
    </main>
  </div>`;

  let path = body.querySelector(".path");
  let grid = body.querySelector(".grid");
  let preview = body.querySelector(".preview");
  let search = body.querySelector(".search");
  let navbtns = body.querySelectorAll(".navbtn");
  let toast = body.querySelector(".copytoast");
  let deletebtn = body.querySelector(".delete");
  let copybtn = body.querySelector(".copy");
  let renamebtn = body.querySelector(".rename");
  let ok = body.querySelector(".ok");
  let renameinput = body.querySelector(".renameinput");

  function showtoast(msg) {
    toast.textContent = msg;
    toast.style.display = "block";
    clearTimeout(toasttimer);
    toasttimer = setTimeout(function () {
      toast.style.display = "none";
    }, 2000);
  }

  function getitems(view) {
    let list = [];

    if (view == "gallery" || view == "home") {
      let pics = getgallery(user);
      for (let i = 0; i < pics.length; i++) {
        list.push({
          id: pics[i].id,
          name: pics[i].name,
          icon: pics[i].dataurl,
          kind: "photo",
        });
      }
    }

    if (view == "localapps" || view == "desktop" || view == "home") {
      for (let i = 0; i < builtinapps.length; i++) {
        list.push({
          id: builtinapps[i].id,
          name: builtinapps[i].name,
          icon: builtinapps[i].img,
          kind: "app",
        });
      }
    }

    if (view == "webapps" || view == "desktop") {
      let apps = getotherapps(user);
      for (let i = 0; i < apps.length; i++) {
        list.push({
          id: apps[i].name,
          name: apps[i].name,
          icon: apps[i].icon,
          kind: "webapp",
          url: apps[i].url,
        });
      }
    }

    if (view == "storage") {
      let keys = [
        getuserkey("cloudnotes", user),
        getuserkey("cloudtodo", user),
        getuserkey("cloudgallery", user),
      ];
      for (let i = 0; i < keys.length; i++) {
        let raw = localStorage.getItem(keys[i]);
        if (raw != null) {
          list.push({
            id: keys[i],
            name: keys[i] + " (" + raw.length + " chars)",
            icon: "assets/explorer.png",
            kind: "storage",
          });
        }
      }
    }

    return list;
  }

  function rendergrid(items) {
    if (items.length == 0) {
      grid.innerHTML = `<div class="empty">No item</div>`;
      return;
    }

    let html = "";
    for (let i = 0; i < items.length; i++) {
      let selected = items[i].id == selectid ? "selected" : "";
      html += `
        <button type="button" class="item ${selected}" data-index="${i}">
          <img src="${items[i].icon}" alt="" />
          <span class="itemname">${items[i].name}</span>
        </button>`;
    }
    grid.innerHTML = html;
  }

  function filter() {
    let items = getitems(currentview);
    let searched = search.value.trim().toLowerCase();
    if (!searched) return items;

    let filtered = [];
    for (let i = 0; i < items.length; i++) {
      let name = items[i].name.toLowerCase();
      if (name.includes(searched)) {
        filtered.push(items[i]);
      }
    }
    return filtered;
  }

  function clear() {
    selecteditem = null;
    selectid = null;
    preview.style.display = "none";
    renameinput.style.display = "none";
    ok.style.display = "none";

    let imgs = body.querySelectorAll(".controlfile img");
    for (let i = 0; i < imgs.length; i++) {
      imgs[i].style.opacity = "0.3";
    }
  }

  for (let i = 0; i < navbtns.length; i++) {
    navbtns[i].onclick = function () {
      let activebtn = body.querySelector(".navbtn.active");
      if (activebtn) activebtn.classList.remove("active");
      this.classList.add("active");
      currentview = this.getAttribute("data-view");
      path.textContent = "Cloud OS / " + this.textContent;
      clear();
      rendergrid(getitems(currentview));
    };
  }

  search.oninput = function () {
    clear();
    rendergrid(filter());
  };

  grid.onclick = function (e) {
    let btn = e.target.closest(".item");
    if (!btn) return;

    let idx = btn.dataset.index;
    let items = filter();
    let item = items[idx];
    if (!item) return;

    let old = grid.querySelector(".item.selected");
    if (old) old.classList.remove("selected");

    let imgs = body.querySelectorAll(".controlfile img");
    for (let i = 0; i < imgs.length; i++) {
      imgs[i].style.opacity = "1";
    }

    selectid = item.id;
    selecteditem = item;
    btn.classList.add("selected");
  };

  grid.ondblclick = function (e) {
    let btn = e.target.closest(".item");
    if (!btn) return;

    let idx = btn.dataset.index;
    let item = filter()[idx];
    if (!item) return;

    if (item.kind == "app") {
      openappwindow(item.id, user);
    } else if (item.kind == "webapp") {
      window.open(item.url, "_blank");
    } else if (item.kind == "photo") {
      preview.innerHTML = `<img style="max-width:100%;max-height:300px;border-radius:15px;" src="${item.icon}" alt="" />`;
      preview.style.display = "block";
    }
  };

  deletebtn.onclick = function () {
    if (!selecteditem) return;

    if (selecteditem.kind == "photo") {
      deletegalleryphoto(user, selecteditem.id);
    } else if (selecteditem.kind == "storage") {
      localStorage.removeItem(selecteditem.id);
    } else if (selecteditem.kind == "webapp") {
      let apps = getotherapps(user);
      let newapps = [];
      for (let i = 0; i < apps.length; i++) {
        if (apps[i].name != selecteditem.name) {
          newapps.push(apps[i]);
        }
      }
      saveotherapps(user, newapps);
      renderdeskic();
    } else {
      return;
    }

    clear();
    rendergrid(filter());
  };

  copybtn.onclick = function () {
    if (!selecteditem) return;

    let text = selecteditem.name;
    if (selecteditem.kind == "webapp") {
      text = selecteditem.url;
    } else if (selecteditem.kind == "storage") {
      text = localStorage.getItem(selecteditem.id) || "";
    } else if (selecteditem.kind == "photo") {
      text = selecteditem.icon;
    } else if (selecteditem.kind == "app") {
      text = selecteditem.url || selecteditem.name;
    }

    if (!text) return;

    navigator.clipboard.writeText(text);
    showtoast(selecteditem.kind == "photo" ? "Copied image data" : "Copied");
    clear();
  };

  renamebtn.onclick = function () {
    if (!selecteditem || selecteditem.kind == "app") return;

    renameinput.style.display = "inline-block";
    ok.style.display = "inline-block";
    renameinput.value = selecteditem.name;
    renameinput.focus();
  };

  ok.onclick = function () {
    if (!selecteditem) return;
    let newname = renameinput.value.trim();

    if (!newname || newname == selecteditem.name) {
      renameinput.style.display = "none";
      ok.style.display = "none";
      return;
    }

    if (selecteditem.kind == "webapp") {
      let apps = getotherapps(user);
      for (let i = 0; i < apps.length; i++) {
        if (apps[i].name == selecteditem.name) {
          apps[i].name = newname;
          break;
        }
      }
      saveotherapps(user, apps);
      renderdeskic();
    } else if (selecteditem.kind == "photo") {
      let pics = getgallery(user);
      for (let i = 0; i < pics.length; i++) {
        if (pics[i].id == selecteditem.id) {
          pics[i].name = newname;
          break;
        }
      }
      localStorage.setItem(
        getuserkey("cloudgallery", user),
        JSON.stringify(pics),
      );
    } else if (selecteditem.kind == "storage") {
      if (data === null) {
        showtoast("Could not rename this storage item");
        return;
      }
      if (data !== null) {
        let data = localStorage.getItem(selecteditem.id);
        let newkey = getuserkey(newname, user);
        localStorage.setItem(newkey, data);
      }
    }

    showtoast("Renamed");
    clear();
    rendergrid(filter());
  };

  clear();
  rendergrid(filter());
}
