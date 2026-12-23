/* =========================================================
   WIZIS STORE — settings
   Phone, CCP, delivery fees, products… are edited in the admin
   panel (/admin) and arrive here through assets/js/data.js.
   This file only holds defaults and the analytics hooks.
   ========================================================= */
(function () {
  let D = window.WIZIS_DATA || { settings: {}, products: [] };
  /* Preview from the admin panel: unsaved data passed through localStorage (same site only). */
  const PREVIEW = /[?&]preview=1\b/.test(location.search);
  if (PREVIEW) {
    try { const p = JSON.parse(localStorage.getItem("wz-preview") || "null"); if (p && p.settings) D = p; } catch (e) {}
    document.addEventListener("DOMContentLoaded", function () {
      const b = document.createElement("div");
      b.textContent = "وضع المعاينة: هذه التغييرات لم تُحفظ بعد، والطلبات معطّلة هنا · Aperçu · Preview";
      b.style.cssText = "position:fixed;inset:auto 0 0 0;z-index:9999;background:#5EEAD4;color:#061A1C;font:700 14px/1.4 system-ui,sans-serif;text-align:center;padding:9px 12px;box-shadow:0 -4px 18px rgba(0,0,0,.25)";
      document.body.appendChild(b);
    });
  }
  const S = D.settings || {};
  const intl = (n) => { const d = String(n || "").replace(/\D/g, ""); return d.startsWith("0") ? "213" + d.slice(1) : d; };

  window.WIZIS_CONFIG = {
    storeName: S.storeName || "Wizis",
    phone: S.phone || "0667204833",
    whatsapp: intl(S.whatsapp || S.phone || "0667204833"),
    email: S.email || "",
    defaultLang: S.defaultLang || "ar",

    /* Google Apps Script web app URL (tools/google-apps-script.gs). Empty = preview mode, orders are NOT saved. */
    ORDER_ENDPOINT: PREVIEW ? "" : (S.orderEndpoint || ""),

    /* Payment methods: cash on delivery, BaridiMob transfer, CCP transfer */
    payment: Object.assign({ cod: true, baridimob: false, ccp: false }, S.payment || {}),

    /* Delivery fees in DA. null = "fee confirmed by phone". New wilayas fall back to their parent wilaya. */
    shipping: S.shipping || { default: { home: null, desk: null }, byWilaya: {} },
    /* Delivery companies (Yalidine, ZR Express…), each with its own table. desk = -1: no stop desk in that wilaya. */
    carriers: S.carriers || [],

    social: S.social || {},
    orderCooldownSeconds: S.orderCooldownSeconds || 60,

    /* ANALYTICS HOOKS: paste the Facebook/TikTok pixel base code in the page <head>, then fire events here. */
    onOrderSubmitted: function (order) {
      // if (window.fbq) fbq('track', 'Purchase', { value: order.total, currency: 'DZD' });
    },
    onProductView: function (product) {
      // if (window.fbq) fbq('track', 'ViewContent', { content_name: product.slug });
    }
  };

  window.WIZIS_PRODUCTS = D.products || [];
  window.WIZIS_LESSONS = D.lessons || (window.WIZIS_DATA || {}).lessons || { base: "", groups: [] };
})();
