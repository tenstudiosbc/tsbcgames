/* Load homepage fragments using URLs resolved from this script's location. */
(function () {
  "use strict";

  const currentScript = document.currentScript;
  const loaderUrl = currentScript && currentScript.src
    ? currentScript.src
    : new URL("components/loader.js", window.location.href).href;
  const siteRoot = new URL("../", loaderUrl);

  const components = [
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
    if (!target) throw new Error("Missing mount point #" + targetId);

    const url = new URL(source, siteRoot);
    const response = await fetch(url.href, { credentials: "same-origin" });
    if (!response.ok) {
      throw new Error(source + " returned HTTP " + response.status);
    }
    target.innerHTML = await response.text();
  }

  async function initializePage() {
    const results = await Promise.allSettled(
      components.map(function (entry) {
        return loadComponent(entry[0], entry[1]);
      })
    );

    const failures = results.map(function (result, index) {
      if (result.status === "fulfilled") return null;
      return {
        component: components[index][0],
        reason: result.reason && result.reason.message
          ? result.reason.message
          : String(result.reason)
      };
    }).filter(Boolean);

    if (failures.length) {
      failures.forEach(function (failure) {
        console.error(
          "TSBC Games: failed to load #" + failure.component + ": " + failure.reason
        );
      });
      const notice = document.getElementById("component-error");
      if (notice) {
        notice.hidden = false;
        notice.textContent = "Some page content could not be loaded: " +
          failures.map(function (failure) {
            return failure.component + " (" + failure.reason + ")";
          }).join("; ") +
          ". Check the connection and refresh the page.";
      }
      return;
    }

    const runtime = document.createElement("script");
    runtime.src = new URL("components/site.js", siteRoot).href;
    runtime.async = false;
    runtime.onerror = function () {
      console.error("TSBC Games: failed to load homepage interactions:", runtime.src);
    };
    document.body.appendChild(runtime);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePage, { once: true });
  } else {
    initializePage();
  }
})();
