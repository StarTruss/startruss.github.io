(function () {
  "use strict";

  // Copy corporate email button
  var copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "xiabin@hongqing.tech";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          var prev = copyBtn.textContent;
          copyBtn.textContent = "已复制 ✓";
          setTimeout(function () {
            copyBtn.textContent = prev;
          }, 1600);
        });
      }
    });
  }

  // Subtle active section highlight in top bar during flat scrolling
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var sections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute("href").slice(1));
    })
    .filter(Boolean);

  if (sections.length > 0 && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = "#" + entry.target.id;
            navLinks.forEach(function (a) {
              a.classList.toggle("is-active", a.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach(function (sec) {
      observer.observe(sec);
    });
    window.addEventListener("scroll", function () {
      if (window.scrollY < 240) {
        navLinks.forEach(function (a) {
          a.classList.remove("is-active");
        });
      }
    }, { passive: true });
  }
})();
