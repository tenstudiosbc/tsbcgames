/* Load homepage fragments using URLs resolved from this script's location. */
(function () {
  "use strict";
  const currentScript = document.currentScript;
  const loaderUrl = currentScript && currentScript.src ? currentScript.src : new URL("Scripts/loader.js", window.location.href).href;
  const siteRoot = new URL("../", loaderUrl);
  const components = [
    ["hero", "components/hero.html"], ["about", "components/about.html"],
    ["projects", "components/projects.html"], ["project-modals", "components/project-modals.html"],
    ["support", "components/support.html"], ["community", "components/community.html"],
    ["contact", "components/contact.html"], ["footer", "components/footer.html"]
  ];
  async function loadComponent(targetId, source) {
    const target = document.getElementById(targetId);
    if (!target) throw new Error("Missing mount point #" + targetId);
    const response = await fetch(new URL(source, siteRoot).href, { credentials: "same-origin" });
    if (!response.ok) throw new Error(source + " returned HTTP " + response.status);
    target.innerHTML = await response.text();
  }
  async function initializePage() {
    const results = await Promise.allSettled(components.map(entry => loadComponent(entry[0], entry[1])));
    const failures = results.map((result, index) => result.status === "fulfilled" ? null : {
      component: components[index][0],
      reason: result.reason && result.reason.message ? result.reason.message : String(result.reason)
    }).filter(Boolean);
    if (failures.length) {
      failures.forEach(failure => console.error("TSBC Games: failed to load #" + failure.component + ": " + failure.reason));
      const notice = document.getElementById("component-error");
      if (notice) {
        notice.hidden = false;
        notice.textContent = "Some page content could not be loaded: " + failures.map(f => f.component + " (" + f.reason + ")").join("; ") + ". Check the connection and refresh the page.";
      }
      return;
    }
    const runtime = document.createElement("script");
    runtime.src = new URL("Scripts/site.js", siteRoot).href;
    runtime.async = false;
    runtime.onerror = () => console.error("TSBC Games: failed to load homepage interactions:", runtime.src);
    document.body.appendChild(runtime);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initializePage, { once: true });
  else initializePage();
})();
