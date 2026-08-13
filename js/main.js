/* ==========================================================================
   Mike Perrotti — Teach With The Key
   Site behavior: header, mobile nav, reveal-on-scroll, sticky CTA,
   form validation, analytics events.
   No dependencies. Everything here degrades quietly — a failure in one
   piece (e.g. IntersectionObserver missing) never blocks the rest.
   ========================================================================== */

(function () {
  "use strict";

  var doc = document;
  var body = doc.body;

  /* ------------------------------------------------------------------------
     Analytics
     Fires through whichever tag is present (Plausible or GA4). Until one is
     wired in, this is a harmless no-op — see README item 3.
     ------------------------------------------------------------------------ */
  function track(eventName, props) {
    try {
      if (typeof window.plausible === "function") {
        window.plausible(eventName, props ? { props: props } : undefined);
      } else if (typeof window.gtag === "function") {
        window.gtag("event", eventName, props || {});
      }
    } catch (err) {
      /* Analytics must never break the page. */
    }
  }

  doc.addEventListener(
    "click",
    function (e) {
      var el = e.target.closest("[data-track]");
      if (el) {
        track(el.getAttribute("data-track"));
      }

      var mailLink = e.target.closest('a[href^="mailto:"]');
      if (mailLink) {
        track("email_click", { href: mailLink.getAttribute("href") });
      }
    },
    true
  );

  /* ------------------------------------------------------------------------
     Header: solid background once the page scrolls (pages that start
     transparent over a hero already carry `.site-header` with no modifier;
     pages with `.is-solid` in the markup stay solid regardless).
     ------------------------------------------------------------------------ */
  var header = doc.querySelector(".site-header");

  if (header) {
    var stickAt = 12;
    var ticking = false;

    function updateHeader() {
      ticking = false;
      if (window.scrollY > stickAt) {
        header.classList.add("is-stuck");
      } else {
        header.classList.remove("is-stuck");
      }
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }

    updateHeader();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Mobile nav
     ------------------------------------------------------------------------ */
  var navToggle = doc.querySelector(".nav-toggle");
  var mobileNav = doc.getElementById("mobile-nav");

  if (navToggle && mobileNav) {
    var firstFocusable = mobileNav.querySelector("a, button");

    function openNav() {
      mobileNav.classList.add("is-open");
      navToggle.setAttribute("aria-expanded", "true");
      body.classList.add("nav-open");
      if (firstFocusable) firstFocusable.focus();
      doc.addEventListener("keydown", onKeydown);
    }

    function closeNav(opts) {
      mobileNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      body.classList.remove("nav-open");
      doc.removeEventListener("keydown", onKeydown);
      if (!opts || opts.returnFocus !== false) {
        navToggle.focus();
      }
    }

    function onKeydown(e) {
      if (e.key === "Escape") {
        closeNav();
      }
    }

    navToggle.addEventListener("click", function () {
      var isOpen = mobileNav.classList.contains("is-open");
      if (isOpen) {
        closeNav();
      } else {
        openNav();
      }
    });

    mobileNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        closeNav({ returnFocus: false });
      }
    });

    /* If the viewport crosses into desktop while the panel is open, the
       toggle itself is hidden by CSS — clear the open state so it isn't
       stuck if the visitor resizes back down. */
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1040 && mobileNav.classList.contains("is-open")) {
        closeNav({ returnFocus: false });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     Scoped to `.js` by CSS already, so a blocked/failed script never hides
     content. IntersectionObserver reveals each `.reveal` / `.reveal-group`
     once, near the bottom of the viewport. If IO never fires within 2s
     (unsupported browser, odd layout), everything is shown outright.
     ------------------------------------------------------------------------ */
  var revealTargets = doc.querySelectorAll(".reveal, .reveal-group");

  if (revealTargets.length) {
    var revealed = false;

    function revealAll() {
      if (revealed) return;
      revealed = true;
      revealTargets.forEach(function (el) {
        el.classList.add("is-in");
      });
    }

    if ("IntersectionObserver" in window && !prefersReducedMotion()) {
      var io = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
      );

      revealTargets.forEach(function (el) {
        io.observe(el);
      });

      /* Fallback: if nothing has revealed within 2s (observer never firing,
         elements already off-DOM-flow, etc.), show everything. */
      window.setTimeout(function () {
        var stillHidden = doc.querySelector(".reveal:not(.is-in), .reveal-group:not(.is-in)");
        if (stillHidden) revealAll();
      }, 2000);
    } else {
      revealAll();
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ------------------------------------------------------------------------
     Sticky mobile CTA
     Appears past 50% scroll, hides while the footer CTA band (`.cta-band`)
     or the sticky-cta's own footer equivalent is on screen, so the same
     ask never stacks on itself.
     ------------------------------------------------------------------------ */
  var stickyCta = doc.querySelector(".sticky-cta");

  if (stickyCta) {
    var ctaBand = doc.querySelector(".cta-band");
    var bandInView = false;

    if (ctaBand && "IntersectionObserver" in window) {
      var bandObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            bandInView = entry.isIntersecting;
            updateSticky();
          });
        },
        { threshold: 0.01 }
      );
      bandObserver.observe(ctaBand);
    }

    var stickyTicking = false;

    function updateSticky() {
      stickyTicking = false;
      var scrollable = document.documentElement.scrollHeight - window.innerHeight;
      var pct = scrollable > 0 ? window.scrollY / scrollable : 0;
      var shouldShow = pct > 0.5 && !bandInView;

      stickyCta.classList.toggle("is-visible", shouldShow);
    }

    function onStickyScroll() {
      if (!stickyTicking) {
        window.requestAnimationFrame(updateSticky);
        stickyTicking = true;
      }
    }

    updateSticky();
    window.addEventListener("scroll", onStickyScroll, { passive: true });
    window.addEventListener("resize", onStickyScroll);
  }

  /* ------------------------------------------------------------------------
     Forms
     Every form here is wired for a future `action` (Formspree / Netlify
     Forms / CRM webhook). Until one exists, submission is intercepted,
     validated, and confirmed in-page rather than losing the visitor —
     see README item 1. The moment a form gets a real `action`, delete its
     block below (or leave it: a form with an action still POSTs fine on
     browsers where JS fails, since these handlers only ever preventDefault
     after confirming the honeypot is empty).
     ------------------------------------------------------------------------ */

  function isHoneypotFilled(form) {
    var hp = form.querySelector(".hp input");
    return !!(hp && hp.value.trim().length);
  }

  var formStarted = {};

  function fireFormStart(form) {
    var id = form.id || "form";
    if (!formStarted[id]) {
      formStarted[id] = true;
      track("form_start", { form: id });
    }
  }

  doc.querySelectorAll("form").forEach(function (form) {
    form.addEventListener(
      "focusin",
      function () {
        fireFormStart(form);
      },
      { once: true }
    );
  });

  /* ---- Booking form (book.html) ------------------------------------- */
  var bookingForm = doc.getElementById("booking-form");
  var bookingSuccess = doc.getElementById("form-success");

  if (bookingForm) {
    bookingForm.addEventListener("submit", function (e) {
      if (bookingForm.getAttribute("action")) return; // real endpoint wired — let it POST

      e.preventDefault();

      if (isHoneypotFilled(bookingForm)) return; // silently drop suspected bot submissions

      if (!validateForm(bookingForm)) return;

      track("form_submit", { form: "booking-form" });

      bookingForm.hidden = true;
      if (bookingSuccess) {
        bookingSuccess.classList.add("is-visible");
        bookingSuccess.setAttribute("tabindex", "-1");
        bookingSuccess.focus();
      }
    });
  }

  /* ---- Newsletter forms (footer, every page) -------------------------
     Multiple `#newsletter-form` instances exist across pages — one per
     page, never more than one per page — so a plain getElementById is
     enough per page load. */
  var newsletterForm = doc.getElementById("newsletter-form");

  if (newsletterForm) {
    newsletterForm.addEventListener("submit", function (e) {
      if (newsletterForm.getAttribute("action")) return;

      e.preventDefault();

      var emailInput = newsletterForm.querySelector('input[type="email"]');
      if (emailInput && !emailInput.checkValidity()) {
        emailInput.focus();
        return;
      }

      track("newsletter_signup", { form: "newsletter-form" });
      showInlineSuccess(newsletterForm, "You're on the list. Look for the next one soon.");
    });
  }

  /* ---- Lead magnet form (resources.html) ------------------------------ */
  var leadMagnetForm = doc.getElementById("lead-magnet-form");

  if (leadMagnetForm) {
    leadMagnetForm.addEventListener("submit", function (e) {
      if (leadMagnetForm.getAttribute("action")) return;

      e.preventDefault();

      var emailInput = leadMagnetForm.querySelector('input[type="email"]');
      if (emailInput && !emailInput.checkValidity()) {
        emailInput.focus();
        return;
      }

      track("newsletter_signup", { form: "lead-magnet-form" });
      showInlineSuccess(leadMagnetForm, "On its way — check your inbox for the PDF.");
    });
  }

  /* Swaps a form's contents for a short confirmation, for the two forms
     (newsletter, lead magnet) that don't have a dedicated `.form-success`
     panel sitting next to them in the markup. */
  function showInlineSuccess(form, message) {
    var note = doc.createElement("p");
    note.className = "form-note";
    note.setAttribute("role", "status");
    note.textContent = message;
    form.replaceWith(note);
  }

  /* ---- Shared field-level validation ----------------------------------
     Applies to any form using the `.field` / `data-required` / `.field__error`
     pattern from the design system (currently just the booking form, but
     written generically so a future form using the same markup gets it
     for free). ------------------------------------------------------- */
  function validateForm(form) {
    var valid = true;
    var firstInvalid = null;

    form.querySelectorAll(".field").forEach(function (fieldWrap) {
      var control = fieldWrap.querySelector("input, select, textarea");
      if (!control || !control.hasAttribute("required")) return;

      var errorEl = fieldWrap.querySelector(".field__error");
      var isValid = control.checkValidity() && control.value.trim().length > 0;

      if (!isValid) {
        valid = false;
        fieldWrap.classList.add("has-error");
        if (errorEl) {
          errorEl.textContent =
            control.getAttribute("data-required") || "This field is required.";
        }
        if (!firstInvalid) firstInvalid = control;
      } else {
        fieldWrap.classList.remove("has-error");
        if (errorEl) errorEl.textContent = "";
      }
    });

    if (!valid && firstInvalid) {
      firstInvalid.focus();
    }

    return valid;
  }

  /* Clear a field's error state as soon as the visitor fixes it, rather
     than waiting for the next submit attempt. */
  doc.querySelectorAll(".field input, .field select, .field textarea").forEach(function (control) {
    control.addEventListener("input", function () {
      var fieldWrap = control.closest(".field");
      if (fieldWrap && fieldWrap.classList.contains("has-error") && control.checkValidity() && control.value.trim().length > 0) {
        fieldWrap.classList.remove("has-error");
        var errorEl = fieldWrap.querySelector(".field__error");
        if (errorEl) errorEl.textContent = "";
      }
    });
  });

  /* ------------------------------------------------------------------------
     PDF download tracking is already covered by the generic [data-track]
     listener above (`data-track="pdf_download"` is in the markup), so no
     separate handler is needed here.
     ------------------------------------------------------------------------ */
})();
