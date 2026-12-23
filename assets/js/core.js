/* Shared helpers: language, header, footer, formatting. */
(function () {
  const C = window.WIZIS_CONFIG, I = window.WIZIS_I18N;
  const LANGS = ["ar", "fr", "en"];

  function pickLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    try { const s = localStorage.getItem("wz_lang"); if (LANGS.includes(s)) return s; } catch (e) {}
    return C.defaultLang;
  }

  const WZ = {
    lang: pickLang(),
    t(key, vars) {
      let s = (I[WZ.lang] && I[WZ.lang][key]) || I.ar[key] || key;
      if (vars) for (const k in vars) s = s.replace("{" + k + "}", vars[k]);
      return s;
    },
    L(obj) { return obj ? (obj[WZ.lang] || obj.ar || "") : ""; },
    esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
    price(n) {
      const num = WZ.lang === "fr" ? n.toLocaleString("fr-FR").replace(/ | /g, " ") : n.toLocaleString("en-US");
      return '<bdi dir="ltr" class="num">' + num + " DA</bdi>";
    },
    priceText(n) { return n.toLocaleString("en-US") + " DA"; },
    phoneHtml() { return '<bdi dir="ltr" class="num">' + C.phone.replace(/(\d{4})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4") + "</bdi>"; },
    waLink(text) { return "https://wa.me/" + C.whatsapp + (text ? "?text=" + encodeURIComponent(text) : ""); },
    telLink() { return "tel:" + C.phone; },
    socialHtml() {
      const s = C.social || {}, names = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok" };
      const links = Object.keys(names).filter(k => /^https:\/\//.test(s[k] || ""))
        .map(k => '<a href="' + WZ.esc(s[k]) + '" target="_blank" rel="noopener">' + names[k] + "</a>");
      return links.length ? '<nav class="foot-social" aria-label="Social">' + links.join("") + "</nav>" : "";
    },
    url(path, params) {
      const u = new URL(path, location.href);
      if (params) for (const k in params) u.searchParams.set(k, params[k]);
      if (WZ.lang !== C.defaultLang) u.searchParams.set("lang", WZ.lang); else u.searchParams.delete("lang");
      const f = u.pathname.split("/").pop();
      return (f === "lessons.html" ? "./" : "https://wizis.netlify.app/" + f) + u.search + u.hash;
    },
    onLangChange: null,

    setLang(l) {
      WZ.lang = l;
      try { localStorage.setItem("wz_lang", l); } catch (e) {}
      const u = new URL(location.href);
      if (l === C.defaultLang) u.searchParams.delete("lang"); else u.searchParams.set("lang", l);
      history.replaceState(null, "", u);
      WZ.applyChrome();
      if (WZ.onLangChange) WZ.onLangChange();
    },

    applyStatic(root) {
      (root || document).querySelectorAll("[data-i18n]").forEach(el => { el.textContent = WZ.t(el.dataset.i18n); });
      (root || document).querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = WZ.t(el.dataset.i18nPh); });
    },

    icon(name) {
      const P = {
        wa: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" fill="currentColor"/>',
        phone: '<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" fill="currentColor"/>',
        menu: '<path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        check: '<path d="m5 12 4.5 4.5L19 7" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
        gift: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></g>',
        laptop: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="10" rx="1.5"/><path d="M2 19h20l-1.5-4h-17Z"/></g>',
        monitor: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></g>',
        book: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z"/><path d="M12 6.5v13"/></g>',
        phone2: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/></g>',
        cash: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/></g>',
        mail: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/></g>',
        shield: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6L12 3Z"/><path d="m9 12 2 2 4-4"/></g>',
        wifi: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.8M19 13a10 10 0 0 0-2.2-1.6M2 8.8a15 15 0 0 1 4.2-2.7M22 8.8A15 15 0 0 0 10.7 5"/><path d="M12 20h.01"/></g>',
        globe: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></g>',
        flag: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></g>'
      };
      return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + P[name] + "</svg>";
    },

    applyChrome() {
      const html = document.documentElement;
      html.lang = WZ.lang; html.dir = I[WZ.lang].dir;
      const onHome = !!document.getElementById("products");
      const hrefHome = (a) => onHome ? "#" + a : WZ.url("index.html") + "#" + a;
      const header = document.getElementById("site-header");
      if (header) {
        header.innerHTML =
          '<div class="wrap hdr">' +
            '<a class="brand" href="' + WZ.url("index.html") + '"><img src="assets/img/brand/wizis_logo_128.png" width="36" height="36" alt=""><span>Wizis</span></a>' +
            '<nav class="nav" id="nav" aria-label="' + WZ.t("nav.menu") + '">' +
              '<a href="' + hrefHome("products") + '">' + WZ.t("nav.products") + "</a>" +
              '<a href="' + WZ.url("lessons.html") + '">' + WZ.t("nav.lessons") + "</a>" +
              '<a href="' + hrefHome("how") + '">' + WZ.t("nav.how") + "</a>" +
              '<a href="' + hrefHome("faq-general") + '">' + WZ.t("nav.faq") + "</a>" +
              '<a href="#contact">' + WZ.t("nav.contact") + "</a>" +
            "</nav>" +
            '<div class="hdr-tools">' +
              '<div class="lang" role="group" aria-label="Language">' +
                LANGS.map(l => '<button type="button" data-lang="' + l + '" aria-pressed="' + (l === WZ.lang) + '" lang="' + l + '">' + I[l].short + "</button>").join("") +
              "</div>" +
              '<a class="btn btn-wa btn-sm hide-sm" href="' + WZ.waLink() + '" target="_blank" rel="noopener">' + WZ.icon("wa") + "<span>" + WZ.t("cta.whatsapp") + "</span></a>" +
              '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="' + WZ.t("nav.menu") + '">' + WZ.icon("menu") + "</button>" +
            "</div>" +
          "</div>";
        header.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => WZ.setLang(b.dataset.lang)));
        const mb = header.querySelector(".menu-btn"), nav = header.querySelector("#nav");
        mb.addEventListener("click", () => { const o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
        nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); mb.setAttribute("aria-expanded", false); }));
      }
      const footer = document.getElementById("site-footer");
      if (footer) {
        footer.innerHTML =
          '<section class="final" id="contact"><div class="wrap final-in">' +
            "<div><h2>" + WZ.t("final.title") + "</h2><p>" + WZ.t("final.sub") + "</p></div>" +
            '<div class="final-actions">' +
              '<a class="phone-big" href="' + WZ.telLink() + '">' + WZ.icon("phone") + WZ.phoneHtml() + "</a>" +
              '<a class="btn btn-ghost" href="' + WZ.waLink() + '" target="_blank" rel="noopener">' + WZ.icon("wa") + "<span>" + WZ.t("cta.whatsappLong") + "</span></a>" +
              (C.email ? '<a class="mail-link" href="mailto:' + WZ.esc(C.email) + '">' + WZ.icon("mail") + '<bdi dir="ltr">' + WZ.esc(C.email) + "</bdi></a>" : "") +
            "</div>" +
          "</div></section>" +
          '<div class="foot"><div class="wrap foot-in">' +
            '<a class="brand brand-foot" href="' + WZ.url("index.html") + '"><img src="assets/img/brand/wizis_logo_128.png" width="28" height="28" alt=""><span>Wizis</span></a>' +
            '<nav class="foot-links"><a href="' + WZ.url("index.html") + '">' + WZ.t("footer.home") + '</a><a href="' + WZ.url("lessons.html") + '">' + WZ.t("nav.lessons") + '</a><a href="' + WZ.url("privacy.html") + '">' + WZ.t("footer.privacy") + '</a><a href="' + WZ.url("terms.html") + '">' + WZ.t("footer.terms") + "</a></nav>" +
            WZ.socialHtml() +
            '<p class="foot-meta"><span>© <bdi class="num">' + new Date().getFullYear() + "</bdi> Wizis. " + WZ.t("footer.rights") + '.</span> <span class="credit" lang="en" dir="ltr">' + WZ.t("footer.credit") + "</span></p>" +
          "</div></div>";
      }
      const fab = document.getElementById("wa-fab");
      if (fab) { fab.href = WZ.waLink(); fab.setAttribute("aria-label", WZ.t("cta.whatsappLong")); fab.innerHTML = WZ.icon("wa"); }
      WZ.applyStatic();
    },

    products() { return (window.WIZIS_PRODUCTS || []).filter(p => p.status !== "hidden"); },
    product(slug) { return (window.WIZIS_PRODUCTS || []).find(p => p.slug === slug && p.status !== "hidden"); },
    minPrice(p) { return Math.min.apply(null, (p.plans || []).map(x => x.price)); }
  };

  window.WZ = WZ;
  document.addEventListener("DOMContentLoaded", () => WZ.applyChrome());
})();
