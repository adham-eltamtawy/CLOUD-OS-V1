function buildfilexplorer(body) {
  body.innerHTML =
    '<div class="explorer-app">' +
    '<aside class="nav">' +
    '<button type="button" class="nav-btn home active" data-view="home">Home</button>' +
    '<button type="button" class="nav-btn gallery" data-view="gallery">Gallery</button>' +
    '<button type="button" class="nav-btn desktop" data-view="desktop">Desktop</button>' +
    '<button type="button" class="nav-btn storage" data-view="storage">Storage</button>' +
    '<button type="button" class="nav-btn localapps" data-view="localapps">Local Apps</button>' +
    '<button type="button" class="nav-btn webapps" data-view="webapps">Web Apps</button>' +
    "</aside>" +
    '<main class="explorer-main">' +
    '<div class="explorer-topbar">' +
    '<div class="explorer-path" id="explorerPath">Cloud OS / Home</div>' +
    '<input type="search" class="explorer-search" id="explorerSearch" placeholder="Search files or apps..." />' +
    "</div>" +
    '<div class="explorer-grid" id="explorerGrid"></div>' +
    '<div class="explorer-preview" id="explorerPreview" style="display:none;"></div>' +
    "</main>" +
    "</div>";

  const navBtns = body.querySelectorAll(".nav-btn");
  const pathEl = body.querySelector("#explorerPath");
  const gridEl = body.querySelector("#explorerGrid");
  const previewEl = body.querySelector("#explorerPreview");
  const searchEl = body.querySelector("#explorerSearch");
  let currentView = "home";

  function getStorageItems() {
    const protectedKeys = new Set([
      typeof accountskey !== "undefined" ? accountskey : "accounts",
      typeof lastkey !== "undefined" ? lastkey : "last",
      typeof olderkey !== "undefined" ? olderkey : "older",
      typeof activekey !== "undefined" ? activekey : "activeaccount",
    ]);
  }
}
