/* TSBC Games homepage interactions. Loaded after all HTML components. */
(function () {
  "use strict";

  // Animated starfield background.
  const canvas = document.getElementById("stars");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, stars = [], animationFrame = 0, time = 0;
    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      stars = [];
      const count = Math.floor((width * height) / 3800);
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width, y: Math.random() * height,
          r: Math.random() * 1.1 + 0.2, a: Math.random(),
          speed: Math.random() * 0.004 + 0.001,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      time += 0.01;
      for (const star of stars) {
        const alpha = star.a * (0.5 + 0.5 * Math.sin(time * star.speed * 60 + star.phase));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(230,210,170," + alpha + ")";
        ctx.fill();
      }
      animationFrame = window.requestAnimationFrame(draw);
    }
    resize();
    draw();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pagehide", function () {
      window.cancelAnimationFrame(animationFrame);
    }, { once: true });
  }

  // Reveal sections as they enter the viewport.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("visible"); });
  }

  // Navigation and active section state.
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  function closeNavigation() {
    if (navToggle) {
      navToggle.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
    if (navLinks) navLinks.classList.remove("open");
  }
  window.addEventListener("scroll", function () {
    if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const expanded = navToggle.classList.toggle("open");
      navLinks.classList.toggle("open", expanded);
      navToggle.setAttribute("aria-expanded", String(expanded));
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNavigation);
    });
  }

  const navAnchors = navLinks ? navLinks.querySelectorAll('a[href^="#"]') : [];
  if ("IntersectionObserver" in window && navAnchors.length) {
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (link) {
          link.style.color = link.getAttribute("href") === "#" + entry.target.id
            ? "var(--gold-light)" : "";
        });
      });
    }, { threshold: 0.35 });
    document.querySelectorAll("section[id], header[id]").forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  // Contact form helpers remain global for the existing component markup.
  window.updateCount = function (inputId, countId, max) {
    const input = document.getElementById(inputId);
    const counter = document.getElementById(countId);
    if (input && counter) counter.textContent = input.value.length + " / " + max;
  };

  window.openMailto = function () {
    const read = function (id) {
      const field = document.getElementById(id);
      return field ? field.value.trim() : "";
    };
    const name = read("cf-name");
    const topic = read("cf-subject-type");
    const subject = read("cf-subject");
    const message = read("cf-message");
    const fullSubject = "[" + topic + "]" + (subject ? " " + subject : "");
    const greeting = name
      ? "Hello TSBC Games Team,\n\nThis is " + name + ".\n\n"
      : "Hello TSBC Games Team,\n\n";
    const body = greeting + (message || "(Write your message here)");
    window.location.href = "mailto:tenstudiosbc.id@gmail.com?subject=" +
      encodeURIComponent(fullSubject) + "&body=" + encodeURIComponent(body);
  };

  // Project modal helpers remain global for existing onclick attributes.
  window.openModal = function (id) {
    const overlay = document.getElementById("modal-" + id);
    if (!overlay) return;
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    const closeButton = overlay.querySelector(".modal-close");
    if (closeButton) closeButton.focus();
  };

  window.closeModal = function (id) {
    const overlay = document.getElementById("modal-" + id);
    if (!overlay) return;
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  };

  window.closeModalOnOverlay = function (event, id) {
    if (event.target === document.getElementById("modal-" + id)) {
      window.closeModal(id);
    }
  };

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      document.querySelectorAll(".modal-overlay.open").forEach(function (overlay) {
        overlay.classList.remove("open");
      });
      document.body.style.overflow = "";
      closeNavigation();
    }
  });
})();
