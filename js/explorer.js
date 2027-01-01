function buildexplorer(body, user) {
  let selectId = null;
  let selecteditem = null;
  body.innerHTML = `<div class="app">
    <div class="nav">
    <button type="button" class="nav-btn home active" data-view="home">Home</button>
    <button type="button" class="nav-btn gallery" data-view="gallery">Gallery</button>
    <button type="button" class="nav-btn desktop" data-view="desktop">Desktop</button>
    <button type="button" class="nav-btn storage" data-view="storage">Storage</button>
    <button type="button" class="nav-btn localapps" data-view="localapps">Local Apps</button>
    <button type="button" class="nav-btn webapps" data-view="webapps">Web Apps</button>
    </div>
    <main class="main">
    <div class="topbar">
    <div class="path" id="explorerPath" style="min-width:200px">Cloud OS / Home</div>
    <div class="controlfile">
      <button class="delete"><img src="assets/delete.png" alt="" /></button>
      <button class="copy"><img src="assets/copy.png" alt="" /></button>
    </div>
    <input type="search" class="search" id="explorerSearch" placeholder="Search files or apps" />
    </div>
    <div class="grid" id="explorerGrid"></div>
    <div class="preview" id="explorerPreview" style="display:none;"></div>
    </main>
    </div>`;
  let path = body.querySelector(".path");
  let grid = body.querySelector(".grid");
  let preview = body.querySelector(".preview");
  let search = body.querySelector(".search");
  let navbtns = body.querySelectorAll(".nav-btn");
  let currentview = "home";
  function getitems(view) {
    if (view == "gallery") {
      let pics = getgallery(user);
      let list = [];
      for (let i = 0; i < pics.length; i++) {
        list.push({
          id: pics[i].id,
          name: pics[i].name,
          icon: pics[i].dataurl,
          kind: "photo",
        });
      }
      return list;
    }

    if (view == "localapps") {
      let list = [];
      for (let i = 0; i < builtinapps.length; i++) {
        list.push({
          id: builtinapps[i].id,
          name: builtinapps[i].name,
          icon: builtinapps[i].img,
          kind: "app",
        });
      }
      return list;
    }

    if (view == "webapps") {
      let apps = getotherapps(user);
      let list = [];
      for (let i = 0; i < apps.length; i++) {
        list.push({
          id: apps[i].name,
          name: apps[i].name,
          icon: apps[i].icon,
          kind: "webapp",
          url: apps[i].url,
        });
      }

      return list;
    }

    if (view == "desktop") {
      let apps = getotherapps(user);
      let list = [];
      for (let i = 0; i < builtinapps.length; i++) {
        list.push({
          id: builtinapps[i].id,
          name: builtinapps[i].name,
          icon: builtinapps[i].img,
          kind: "app",
        });
      }
      for (let i = 0; i < apps.length; i++) {
        list.push({
          id: apps[i].name,
          name: apps[i].name,
          icon: apps[i].icon,
          kind: "webapp",
          url: apps[i].url,
        });
      }
      return list;
    }

    if (view == "home") {
      let list = [];
      let pics = getgallery(user);
      for (let i = 0; i < pics.length; i++) {
        list.push({
          id: pics[i].id,
          name: pics[i].name,
          icon: pics[i].dataurl,
          kind: "photo",
        });
      }
      for (let i = 0; i < builtinapps.length; i++) {
        list.push({
          id: builtinapps[i].id,
          name: builtinapps[i].name,
          icon: builtinapps[i].img,
          kind: "app",
        });
      }
      return list;
    }

    if (view == "storage") {
      let keys = [
        getuserkey("cloudnotes", user),
        getuserkey("cloudtodo", user),
        getuserkey("cloudgallery", user),
      ];
      let list = [];
      for (let i = 0; i < keys.length; i++) {
        let raw = localStorage.getItem(keys[i]);
        if (raw === null) {
          continue;
        }
        list.push({
          id: keys[i],
          name: keys[i] + " (" + raw.length + " chars)",
          icon: "assets/explorer.png",
          kind: "storage",
        });
      }
      return list;
    }

    return [];
  }

  function rendergrid(items) {
    if (items.length == 0) {
      grid.innerHTML = `<div class="empty">No item</div>`;
      return;
    }
    let html = "";
    for (let i = 0; i < items.length; i++) {
      let selected = "";
      if (items[i].id === selectId) {
        selected = "selected";
      }
      html += `
            <button type="button" class="item ${selected}" data-index="${i}">
              <img src="${items[i].icon}" alt="" />
             <span class="item-name">${items[i].name}</span>
           </button>`;
    }
    grid.innerHTML = html;
  }

  for (let i = 0; i < navbtns.length; i++) {
    navbtns[i].onclick = function () {
      let activebtn = body.querySelector(".nav-btn.active");
      if (activebtn) activebtn.classList.remove("active");
      this.classList.add("active");
      currentview = this.getAttribute("data-view");
      path.textContent = "Cloud OS/" + this.textContent;
      rendergrid(getitems(currentview));
    };
  }

  function filter() {
    let items = getitems(currentview);
    let searched = (search.value || "").trim().toLowerCase();
    if (!searched) return items;
    let filtered = [];
    for (let i = 0; i < items.length; i++) {
      let name = String(items[i].name || "").toLowerCase();
      if (name.includes(searched)) {
        filtered.push(items[i]);
      }
    }

    return filtered;
  }

  search.oninput = function () {
    selectId = null;
    selecteditem = null;
    preview.style.display = "none";
    rendergrid(filter());
  };

  grid.onclick = function (e) {
    let btn = e.target.closest(".item");
    if (!btn) {
      return;
    }
    let idx = btn.dataset.index;
    let items = filter();
    let item = items[idx];
    if (!item) {
      return;
    }
    let old = grid.querySelector(".item.selected");
    if (old) {
      old.classList.remove("selected");
    }
    let controlfilebtns = body.querySelectorAll(".controlfile img");
    for (let i = 0; i < controlfilebtns.length; i++) {
      controlfilebtns[i].style.opacity = "1";
    }
    selectId = item.id;
    selecteditem = item;
    btn.classList.add("selected");
  };

  grid.ondblclick = function (e) {
    let btn = e.target.closest(".item");
    if (!btn) {
      return;
    }
    let idx = btn.dataset.index;
    let item = filter()[idx];
    if (!item) {
      return;
    }
    if (item.kind === "app") {
      openappwindow(item.id, user);
    }
    if (item.kind === "webapp") {
      window.open(item.url, "_blank");
    }
    if (item.kind === "photo") {
      preview.innerHTML = `<img style="max-width:100%,max-height:300px;border-radius:15px;" src="${item.icon}" alt="" />`;
      preview.style.display = "block";
    }
  };

  function clear() {
    selecteditem = null;
    selectId = null;
    preview.style.display = "none";
    let imgs = body.querySelectorAll(".controlfile img");
    for (let i = 0; i < imgs.length; i++) {
      imgs[i].style.opacity = "0.3";
    }
  }

  let deletebtn = body.querySelector(".delete");
  let copybtn = body.querySelector(".copy");

  deletebtn.onclick = function () {
    if (!selecteditem) return;
    let newapps = [];
    if (selecteditem.kind == "photo") {
      deletegalleryphoto(user, selecteditem.id);
    } else if (selecteditem.kind == "storage") {
      localStorage.removeItem(selecteditem.id);
    } else if (selecteditem.kind == "webapp") {
      let apps = getotherapps(user);
      for (let i = 0; i < apps.length; i++) {
        if (apps[i].name !== selecteditem.name) {
          newapps.push(apps[i]);
        }
      }
      saveotherapps(user, newapps);
      renderdeskic();
    } else if (selecteditem.kind == "gallery") {
    }
    clear();
    rendergrid(filter());
  };

  copybtn.onclick = function () {
    if (!selecteditem) {
      return;
    }
    let text = selecteditem.name;
    if (selecteditem.kind == "webapp") {
      text = selecteditem.url;
      console.log(text);
    } else if (selecteditem.kind === "storage") {
      text = localStorage.getItem(selecteditem.id);
      console.log(text);
    } else if (selecteditem.kind == "photo") {
      text = selecteditem.icon;
      console.log(text);
    } else if (selecteditem.kind == "app") {
      text = selecteditem.url || selecteditem.name;
      console.log(text);
    }
    navigator.clipboard.writeText(text);
  };
  rendergrid(filter());
}
