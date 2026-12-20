/* Load reusable homepage fragments, then initialize interactions. */
(function () {
  "use strict";
  const components = [
    ["navbar", "components/navbar.html"],
    ["hero", "components/hero.html"],
    ["about", "components/about.html"],
    ["projects", "components/projects.html"],
    ["project-modals", "components/project-modals.html"],
    ["support", "components/support.html"],
    ["community", "components/community.html"],
    ["contact", "components/contact.html"],
    ["footer", "components/footer.html"]
  ];

  async function loadComponent(targetId, source) {
    const target = document.getElementById(targetId);
    if (!target) throw new Error("Missing component mount point: " + targetId);
    const response = await fetch(source, { credentials: "same-origin" });
    if (!response.ok) throw new Error("Unable to load " + source + " (" + response.status + ")");
    target.innerHTML = await response.text();
  }

  async function initializePage() {
    try {
      await Promise.all(components.map(function (entry) {
        return loadComponent(entry[0], entry[1]);
      }));
      const runtime = document.createElement("script");
      runtime.src = "components/site.js";
      runtime.async = false;
      runtime.onerror = function () {
        console.error("TSBC Games: failed to initialize homepage interactions.");
      };
      document.body.appendChild(runtime);
    } catch (error) {
      console.error("TSBC Games component loading failed:", error);
      const notice = document.getElementById("component-error");
      if (notice) notice.hidden = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePage, { once: true });
  } else {
    initializePage();
  }
})();
