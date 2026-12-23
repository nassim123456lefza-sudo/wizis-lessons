/* Video lessons page. Videos live outside the site; nothing is downloaded before the visitor presses play. */
(function () {
  const D = window.WIZIS_LESSONS, E = WZ.esc;
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
  const src = (l) => /^https:\/\//.test(l.video) ? l.video : D.base + l.video;
  const groups = () => (D.groups || []).filter(g => (g.lessons || []).length);

  function card(g, l, i) {
    const n = i + 1, title = E(WZ.L(l.title));
    return '<li class="les" id="' + E(g.id) + "-" + n + '" data-g="' + E(g.id) + '" data-i="' + i + '">' +
      '<button type="button" class="les-media" aria-label="' + E(WZ.t("les.play")) + " " + n + ": " + title + '">' +
        '<img src="' + E(l.poster) + '" alt="" loading="lazy" width="640" height="360"><span class="les-play">' + PLAY + "</span>" +
        '<span class="les-time num" dir="ltr">' + E(l.duration) + "</span></button>" +
      '<h3><span class="les-n">' + WZ.t("les.n") + ' <bdi class="num">' + n + "</bdi></span> " + title + "</h3></li>";
  }

  function close() {
    document.querySelectorAll(".les.is-open").forEach(li => {
      const v = li.querySelector("video"); if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
      const g = D.groups.find(x => x.id === li.dataset.g), i = +li.dataset.i;
      li.outerHTML = card(g, g.lessons[i], i);
    });
  }

  function open(li) {
    const id = li.id; close(); li = document.getElementById(id);
    const l = D.groups.find(x => x.id === li.dataset.g).lessons[+li.dataset.i];
    li.classList.add("is-open");
    const box = document.createElement("div"); box.className = "les-media";
    const v = document.createElement("video");
    v.controls = true; v.playsInline = true; v.preload = "metadata"; v.poster = l.poster; v.setAttribute("aria-label", WZ.L(l.title));
    v.addEventListener("error", () => {
      if (!v.getAttribute("src") || li.querySelector(".les-err")) return;
      const p = document.createElement("p"); p.className = "les-err"; p.setAttribute("role", "alert"); p.textContent = WZ.t("les.err"); li.appendChild(p);
    });
    v.src = src(l); box.appendChild(v); li.querySelector(".les-media").replaceWith(box);
    history.replaceState(null, "", "#" + id);
    li.scrollIntoView({ block: "start" }); v.focus();
    const p = v.play(); if (p) p.catch(() => {});
  }

  function render() {
    document.title = WZ.t("meta.lessons.title");
    const md = document.querySelector('meta[name="description"]'); if (md) md.content = WZ.t("les.sub");
    document.getElementById("lessons").innerHTML = groups().map(g => {
      const p = WZ.product(g.product);
      return '<section class="section" id="' + E(g.id) + '"><div class="wrap"><div class="les-head"><h2>' + E(WZ.L(g.name)) + "</h2>" +
        (p ? '<a class="btn btn-ghost" href="' + WZ.url("product.html", { p: p.slug }) + '">' + WZ.t("les.product") + "</a>" : "") +
        '</div><ul class="les-grid">' + g.lessons.map((l, i) => card(g, l, i)).join("") + "</ul></div></section>";
    }).join("");
  }

  WZ.onLangChange = render;
  document.addEventListener("DOMContentLoaded", () => {
    render();
    document.getElementById("lessons").addEventListener("click", e => {
      const b = e.target.closest("button.les-media"); if (b) open(b.closest(".les"));
    });
    const t = location.hash && document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView();
  });
})();
