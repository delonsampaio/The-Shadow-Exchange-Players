// Left menu on a PC: the open page's own sections fold away behind an arrow,
// like the Session Recaps group. Closed by default; the reader's choice is remembered.
(function () {
  var KEY = "se-toc-open";
  function wantOpen() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function remember(open) { try { localStorage.setItem(KEY, open ? "1" : "0"); } catch (e) { /* private mode */ } }

  function wire() {
    var item = document.querySelector(".md-nav--primary .md-nav__item--active > .md-nav--secondary");
    item = item && item.parentElement;
    if (!item || item.dataset.tocToggle) return;
    var link = item.querySelector(":scope > a.md-nav__link");
    var toc = item.querySelector(":scope > .md-nav--secondary");
    if (!link || !toc || !toc.querySelector("a")) return;   // a page with no sections gets no arrow
    item.dataset.tocToggle = "1";
    item.classList.add("se-toc");

    var arrow = document.createElement("span");
    arrow.className = "se-toc-arrow";
    arrow.setAttribute("aria-hidden", "true");
    link.appendChild(arrow);
    link.setAttribute("role", "button");

    function set(open) {
      item.classList.toggle("se-toc-open", open);
      link.setAttribute("aria-expanded", open ? "true" : "false");
    }
    set(wantOpen());

    // Clicking the open page's own name folds or unfolds its sections (it would only reload the page).
    link.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      var open = !item.classList.contains("se-toc-open");
      set(open); remember(open);
    });
  }
  if (typeof document$ !== "undefined") { document$.subscribe(wire); }
  else { document.addEventListener("DOMContentLoaded", wire); }
})();
