function buildexplorer(body) {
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
    <div class="path" id="explorerPath">Cloud OS / Home</div>
    <input type="search" class=" search" id="explorerSearch" placeholder="Search files or apps" />
    </div>
    <div class="grid" id="explorerGrid"></div>
    <div class="preview" id="explorerPreview" style="display:none;"></div>
    </main>
    </div>`;
}
