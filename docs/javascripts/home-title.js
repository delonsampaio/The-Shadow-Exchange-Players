// Make the site title in the top bar go to the Home page, like the logo does.
(function () {
  function wire() {
    var title = document.querySelector(".md-header__title");
    var logo = document.querySelector("a.md-header__button.md-logo");
    if (!title || !logo || title.dataset.homeLink) return;
    title.dataset.homeLink = "1";
    title.setAttribute("role", "link");
    title.setAttribute("tabindex", "0");
    title.setAttribute("aria-label", "The Shadow Exchange: home");
    title.style.cursor = "pointer";
    // Look the logo up at click time: it always points at Home from the current page.
    function go() {
      var a = document.querySelector("a.md-header__button.md-logo");
      if (a) a.click();
    }
    title.addEventListener("click", go);
    title.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
  }
  if (typeof document$ !== "undefined") { document$.subscribe(wire); }
  else { document.addEventListener("DOMContentLoaded", wire); }
})();
