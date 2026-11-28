/* ==========================================================
   Portfolio script - Ya Marie Ndow
   Features: mobile menu, smooth scroll, active link,
   skills banner (with pause), form validation, dynamic year.
   ========================================================== */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Mobile navigation toggle ---------- */
  var navToggle = document.getElementById("nav-toggle");
  var navMenu = document.getElementById("nav-menu");

  function setMenu(open) {
    navMenu.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  navToggle.addEventListener("click", function () {
    setMenu(!navMenu.classList.contains("is-open"));
  });

  // Close the menu with the Escape key
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") { setMenu(false); }
  });

  /* ---------- 2. Smooth scrolling (nav, buttons and footer) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var target = document.querySelector(link.getAttribute("href"));
      if (!target) { return; }
      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", link.getAttribute("href"));
      setMenu(false); // close the mobile menu after choosing a link
    });
  });

  /* ---------- 3. Active navigation link highlighting ---------- */
  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav__link");

  function setActiveLink(id) {
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) { link.setAttribute("aria-current", "true"); }
      else { link.removeAttribute("aria-current"); }
    });
  }

  if ("IntersectionObserver" in window) {
    // A section is "current" when it crosses the middle band of the screen
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { setActiveLink(entry.target.id); }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* ---------- 4. Scrolling skills banner ---------- */
  var marquee = document.getElementById("marquee");
  var marqueeTrack = document.getElementById("marquee-track");
  var marqueeToggle = document.getElementById("marquee-toggle");

  // Only animate when the visitor has not asked for reduced motion.
  // Otherwise the skills stay as a plain, wrapped, static row.
  if (!prefersReducedMotion) {
    var firstSet = marqueeTrack.querySelector(".marquee__set");
    for (var i = 0; i < 2; i++) {
      var copy = firstSet.cloneNode(true);
      copy.setAttribute("aria-hidden", "true"); // screen readers read the skills once
      marqueeTrack.appendChild(copy);
    }
    marquee.classList.add("is-running");
    marqueeToggle.hidden = false;

    // Pause / play button (people must be able to stop moving content)
    marqueeToggle.addEventListener("click", function () {
      var paused = marquee.classList.toggle("is-paused");
      marqueeToggle.setAttribute("aria-pressed", String(paused));
      marqueeToggle.setAttribute("aria-label", paused ? "Play scrolling skills banner" : "Pause scrolling skills banner");
      marqueeToggle.innerHTML = paused ? "&#9654;" : "&#10074;&#10074;";
    });
  }

  /* ---------- 5. Contact form validation ---------- */
  var form = document.getElementById("contact-form");
  var statusMessage = document.getElementById("form-status");
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Each rule returns an error message, or "" when the value is fine
  var rules = {
    name: function (value) {
      if (!value) { return "Please enter your full name."; }
      if (value.length < 2) { return "Your name must be at least 2 characters."; }
      return "";
    },
    email: function (value) {
      if (!value) { return "Please enter your email address."; }
      if (!emailPattern.test(value)) { return "Please enter a valid email address, like name@example.com."; }
      return "";
    },
    subject: function (value) {
      if (!value) { return "Please enter a subject."; }
      return "";
    },
    message: function (value) {
      if (!value) { return "Please enter your message."; }
      if (value.length < 10) { return "Your message must be at least 10 characters."; }
      return "";
    }
  };

  function validateField(fieldName) {
    var input = form.elements[fieldName];
    var errorBox = document.getElementById(fieldName + "-error");
    var message = rules[fieldName](input.value.trim());
    errorBox.textContent = message;
    input.closest(".field").classList.toggle("has-error", message !== "");
    input.setAttribute("aria-invalid", message !== "" ? "true" : "false");
    return message === "";
  }

  Object.keys(rules).forEach(function (fieldName) {
    var input = form.elements[fieldName];
    // Check a field when the user leaves it; re-check while typing once it shows an error
    input.addEventListener("blur", function () { validateField(fieldName); });
    input.addEventListener("input", function () {
      if (input.closest(".field").classList.contains("has-error")) { validateField(fieldName); }
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    statusMessage.textContent = "";

    var firstInvalid = null;
    Object.keys(rules).forEach(function (fieldName) {
      if (!validateField(fieldName) && !firstInvalid) { firstInvalid = form.elements[fieldName]; }
    });

    if (firstInvalid) { firstInvalid.focus(); return; }

    // No backend yet: nothing is sent. Connect a form service (e.g. Formspree) or your own server to deliver messages.
    statusMessage.textContent = "Your entries are valid, but the message was not sent because this site has no backend yet. Please email me directly at yamariendow1@gmail.com.";
    form.reset();
  });

  /* ---------- 6. Dynamic copyright year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();