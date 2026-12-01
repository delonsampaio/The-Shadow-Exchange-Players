// Left menu on a PC (see hooks/sections.py and the "Left menu" block in extra.css):
// - every page that has sections shows a fold arrow, open page or not;
// - the open page's sections start folded; clicking its name or arrow folds/unfolds them,
//   and the reader's choice is remembered;
// - clicking another page's arrow opens that page with its sections unfolded;
//   on a phone it shows as a sections button that opens the page and keeps the menu open on its sections;
// - inside the sections, each group with sub-sections has its own arrow, folded by default
//   (the group you're scrolled into unfolds by itself, via CSS).
(function () {
  var KEY = "se-toc-open";
  function wantOpen() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function remember(open) { try { localStorage.setItem(KEY, open ? "1" : "0"); } catch (e) { /* private mode */ } }
  function arrow(cls) { var s = document.createElement("span"); s.className = cls; s.setAttribute("aria-hidden", "true"); return s; }

  function siteBase() {
    var logo = document.querySelector("a.md-header__button.md-logo");
    return logo ? new URL(logo.href).pathname : "/";
  }

  function wireOtherPages() {
    var withSections = window.SE_SECTIONS || [];
    var base = siteBase();
    document.querySelectorAll(".md-nav--primary li.md-nav__item:not(.md-nav__item--active) > a.md-nav__link").forEach(function (a) {
      if (a.dataset.seArrow || a.closest(".md-nav--secondary") || new URL(a.href).hash) return;   // pages only, not a page's sections
      var path = new URL(a.href).pathname;
      if (path.indexOf(base) !== 0 || withSections.indexOf(path.slice(base.length) || "./") < 0) return;
      a.dataset.seArrow = "1";
      a.classList.add("se-has-sections");
      var s = arrow("se-toc-arrow");
      s.title = "Open with its sections";
      a.appendChild(s);
      s.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        if (isPhone()) { flagPhoneSections(); } else { remember(true); }
        a.click();   // normal (instant) navigation to the page
      });
    });
  }

  function wireOpenPage() {
    var toc = document.querySelector(".md-nav--primary .md-nav__item--active > .md-nav--secondary");
    var item = toc && toc.parentElement;
    if (!item || item.dataset.tocToggle) return;
    var link = item.querySelector(":scope > a.md-nav__link");
    if (!link || !toc.querySelector("a")) return;
    item.dataset.tocToggle = "1";
    item.classList.add("se-toc");
    link.classList.add("se-has-sections");
    link.appendChild(arrow("se-toc-arrow"));
    function set(open) {
      item.classList.toggle("se-toc-open", open);
      link.setAttribute("aria-expanded", open ? "true" : "false");
    }
    set(wantOpen());
    link.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      var open = !item.classList.contains("se-toc-open");
      set(open); remember(open);
    });

    // Groups inside the sections (e.g. "The activities" in the Downtime Guide).
    toc.querySelectorAll("li.md-nav__item").forEach(function (li) {
      var sub = li.querySelector(":scope > nav.md-nav");
      var a = li.querySelector(":scope > a.md-nav__link");
      if (!sub || !a || li.dataset.seSub) return;
      li.dataset.seSub = "1";
      li.classList.add("se-sub");
      a.classList.add("se-has-sections");
      var s = arrow("se-sub-arrow");
      a.appendChild(s);
      s.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        li.classList.toggle("se-sub-open");
      });
    });
  }

  // Phone: the sections button opens the page and keeps the menu open on its sections.
  var PHONE_KEY = "se-phone-sections";
  function isPhone() { return window.matchMedia("(max-width: 76.2344em)").matches; }
  function flagPhoneSections() { try { sessionStorage.setItem(PHONE_KEY, "1"); } catch (e) { /* private mode */ } }
  function reopenOnPhone() {
    var flagged = false;
    try { flagged = sessionStorage.getItem(PHONE_KEY) === "1"; sessionStorage.removeItem(PHONE_KEY); } catch (e) { /* private mode */ }
    if (!flagged || !isPhone()) return;
    // The theme may close the menu again while it finishes the page change (later on slow
    // phones), so keep it open for ~1.5 s, and stop as soon as the reader touches anything.
    var tries = 0, stopped = false;
    function stop() { stopped = true; }
    document.addEventListener("pointerdown", stop, { once: true, capture: true });
    (function hold() {
      if (stopped) return;
      ["__drawer", "__toc"].forEach(function (id) {
        var t = document.getElementById(id);
        if (t && !t.checked) { t.checked = true; t.dispatchEvent(new Event("change")); }
      });
      if (++tries < 15) setTimeout(hold, 100);
      else document.removeEventListener("pointerdown", stop, { capture: true });
    })();
  }

  function wire() { wireOpenPage(); wireOtherPages(); reopenOnPhone(); }
  if (typeof document$ !== "undefined") { document$.subscribe(wire); }
  else { document.addEventListener("DOMContentLoaded", wire); }
})();
