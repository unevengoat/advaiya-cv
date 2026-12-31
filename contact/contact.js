/* Contact sheet: copy-to-clipboard buttons, toast feedback and subtle reveals.
   No dependencies. All links work without JavaScript; this only enhances them. */
(function () {
  "use strict";

  /* ---------- toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("show"); }, 2400);
  }

  /* ---------- clipboard (with a fallback for older browsers) ---------- */
  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "0";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return fallbackCopy(text); }
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  /* ---------- copy buttons ---------- */
  var copyButtons = document.querySelectorAll("[data-copy]");
  Array.prototype.forEach.call(copyButtons, function (button) {
    var label = button.querySelector(".copy-label") || button;
    var original = label.textContent;
    var resetTimer = null;

    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      copyText(value).then(function (ok) {
        if (ok) {
          button.classList.add("is-copied");
          label.textContent = "Copied ✓";
          showToast("Copied " + value + " to clipboard");
        } else {
          showToast("Couldn’t copy " + value + " — please copy it by hand.");
        }
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          button.classList.remove("is-copied");
          label.textContent = original;
        }, 1800);
      });
    });
  });

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showAll() {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add("visible"); });
  }

  if (!reveals.length) return;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    showAll();
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  Array.prototype.forEach.call(reveals, function (el) { observer.observe(el); });
})();
