// Menu sections (see hooks/sections.py, which writes assets/sections.json, and the menu
// blocks in extra.css). The rule everywhere: the NAME opens the page; the ARROW (PC) or
// the ≡ BUTTON (phone) shows that page's sections in the menu without leaving this page.
// - PC, the page you're on: its sections start folded; name or arrow folds/unfolds them,
//   and the reader's choice is remembered.
// - PC, any other page: the arrow unfolds its sections right under it; one list is unfolded
//   at a time (opening one folds the others), and the arrow folds it again.
// - Phone, any other page: ≡ slides in a panel with its sections (the theme's own ≡ does
//   this for the page you're on).
// - Groups with sub-sections (e.g. "The activities") fold behind their own arrow on a PC;
//   the group you're scrolled into unfolds by itself (CSS).
(function () {
  var KEY = "se-toc-open";
  function wantOpen() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function remember(open) { try { localStorage.setItem(KEY, open ? "1" : "0"); } catch (e) { /* private mode */ } }
  function isPhone() { return window.matchMedia("(max-width: 76.2344em)").matches; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function arrow(cls) { var s = el("span", cls); s.setAttribute("aria-hidden", "true"); return s; }

  function siteBase() {
    var logo = document.querySelector("a.md-header__button.md-logo");
    return logo ? new URL(logo.href).pathname : "/";
  }
  var sectionsPromise = null;
  function sections() {
    if (!sectionsPromise) {
      sectionsPromise = fetch(siteBase() + "assets/sections.json")
        .then(function (r) { return r.ok ? r.json() : {}; })
        .catch(function () { return {}; });
    }
    return sectionsPromise;
  }
  function pageKey(a) {
    var base = siteBase(), path = new URL(a.href).pathname;
    return path.indexOf(base) === 0 ? (path.slice(base.length) || "./") : null;
  }

  // A <ul> of section links for a page (nested lists for sub-sections).
  function sectionList(items, pageHref) {
    var ul = el("ul", "md-nav__list");
    items.forEach(function (it) {
      var li = el("li", "md-nav__item");
      var a = el("a", "md-nav__link");
      a.href = pageHref + "#" + it.id;
      a.appendChild(el("span", "md-ellipsis", it.t));
      li.appendChild(a);
      if (it.c) {
        var nav = el("nav", "md-nav");
        nav.appendChild(sectionList(it.c, pageHref));
        li.appendChild(nav);
      }
      ul.appendChild(li);
    });
    return ul;
  }

  // PC: fold groups that have sub-sections behind a small arrow.
  function wireGroups(container) {
    container.querySelectorAll("li.md-nav__item").forEach(function (li) {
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

  // PC: one list unfolded at a time. Fold every other page's list, and the open page's own
  // sections too (without changing the reader's remembered choice).
  function foldOthers(keep) {
    document.querySelectorAll(".md-nav--primary li.se-peek-open").forEach(function (li) {
      if (li !== keep) li.classList.remove("se-peek-open");
    });
    var own = document.querySelector(".md-nav--primary .se-toc.se-toc-open");
    if (own && own !== keep) {
      own.classList.remove("se-toc-open");
      var l = own.querySelector(":scope > a.md-nav__link");
      if (l) l.setAttribute("aria-expanded", "false");
    }
  }

  // PC: unfold another page's sections under its name.
  function togglePeek(li, a, key) {
    var peek = li.querySelector(":scope > nav.se-peek");
    if (peek) {
      if (!li.classList.contains("se-peek-open")) foldOthers(li);
      li.classList.toggle("se-peek-open");
      return;
    }
    sections().then(function (data) {
      if (!data[key]) { a.click(); return; }   // no data: fall back to opening the page
      peek = el("nav", "md-nav md-nav--secondary se-peek");
      peek.appendChild(sectionList(data[key], a.href.split("#")[0]));
      li.appendChild(peek);
      wireGroups(peek);
      foldOthers(li);
      li.classList.add("se-peek-open");
    });
  }

  // Phone: slide in a panel with another page's sections, like the theme's own panels.
  var panelCount = 0;
  function openPanel(li, a, key) {
    var toggle = li.querySelector(":scope > input.se-panel-toggle");
    if (toggle) { toggle.checked = true; toggle.dispatchEvent(new Event("change")); return; }
    sections().then(function (data) {
      if (!data[key]) { a.click(); return; }
      var id = "__se_panel_" + (++panelCount);
      toggle = el("input", "md-nav__toggle md-toggle se-panel-toggle");
      toggle.type = "checkbox"; toggle.id = id;
      var nav = el("nav", "md-nav se-panel");
      nav.setAttribute("data-md-level", "2");
      var title = el("label", "md-nav__title");
      title.setAttribute("for", id);
      title.appendChild(el("span", "md-nav__icon md-icon"));
      title.appendChild(document.createTextNode(" " + a.textContent.trim()));
      nav.appendChild(title);
      nav.appendChild(sectionList(data[key], a.href.split("#")[0]));
      li.classList.add("md-nav__item--nested");
      li.insertBefore(toggle, a);
      li.appendChild(nav);
      void nav.offsetWidth;   // let the panel render once, so it slides in
      toggle.checked = true; toggle.dispatchEvent(new Event("change"));
    });
  }

  function wireOtherPages() {
    var withSections = window.SE_SECTIONS || [];
    document.querySelectorAll(".md-nav--primary li.md-nav__item:not(.md-nav__item--active) > a.md-nav__link").forEach(function (a) {
      if (a.dataset.seArrow || a.closest(".md-nav--secondary") || new URL(a.href).hash) return;   // pages only
      var key = pageKey(a);
      if (!key || withSections.indexOf(key) < 0) return;
      a.dataset.seArrow = "1";
      a.classList.add("se-has-sections");
      var s = arrow("se-toc-arrow");
      s.title = "Show its sections";
      a.appendChild(s);
      var li = a.parentElement;
      s.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        if (isPhone()) openPanel(li, a, key); else togglePeek(li, a, key);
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
      if (open) foldOthers(item);
      set(open); remember(open);
    });
    wireGroups(toc);
  }

  function wire() { wireOpenPage(); wireOtherPages(); }
  if (typeof document$ !== "undefined") { document$.subscribe(wire); }
  else { document.addEventListener("DOMContentLoaded", wire); }
})();
