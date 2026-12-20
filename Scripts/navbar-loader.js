/* Shared dynamic navbar loader for the homepage and standalone pages. */
(function () {
  "use strict";
  const currentScript = document.currentScript;
  const scriptsUrl = currentScript && currentScript.src
    ? currentScript.src
    : new URL("Scripts/navbar-loader.js", window.location.href).href;
  const componentUrl = new URL("../components/navbar.html", scriptsUrl);
  const mount = document.getElementById("navbar-mount");
  if (!mount) return;

  function initializeNavigation() {
    const navbar = document.getElementById("navbar");
    const toggle = document.getElementById("navToggle");
    const links = document.getElementById("navLinks");
    if (!navbar || !toggle || !links) return;

    function closeMenu() {
      toggle.classList.remove("open");
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      const expanded = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.classList.toggle("open", expanded);
      links.classList.toggle("open", expanded);
    });
    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    function updateScrollState() {
      navbar.classList.toggle("scrolled", window.scrollY > 40);
    }
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    const currentPath = window.location.pathname.replace(/\/$/, "") || "/";
    links.querySelectorAll("a").forEach(function (link) {
      const target = new URL(link.href, window.location.href);
      const targetPath = target.pathname.replace(/\/$/, "") || "/";
      if (targetPath === currentPath && !target.hash) {
        link.setAttribute("aria-current", "page");
      }
    });
  }

  fetch(componentUrl.href, { credentials: "same-origin" })
    .then(function (response) {
      if (!response.ok) throw new Error("Navbar request failed: " + response.status);
      return response.text();
    })
    .then(function (markup) {
      mount.innerHTML = markup;
      initializeNavigation();
    })
    .catch(function (error) {
      console.error("TSBC Games: shared navbar could not be loaded.", error);
      mount.innerHTML = '<p class="navbar-error">Navigation unavailable. <a href="/">Return home</a>.</p>';
    });
})();
