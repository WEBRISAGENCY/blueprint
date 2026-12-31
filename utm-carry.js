/* Carries ad tracking (UTMs, Facebook/Google click IDs, the first referrer and
   landing page) from the landing URL through to the checkout (Agency OS app and
   Spiffy) so every trial and sale can be attributed to its source. */
(function () {
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid"];
  var STORE = "bpt_attrib", DAYS = 30;
  function load() {
    try { var d = JSON.parse(localStorage.getItem(STORE) || "null"); if (d && d.exp > Date.now()) return d.p; } catch (e) {}
    return null;
  }
  var params = new URLSearchParams(location.search), found = {}, any = false;
  KEYS.forEach(function (k) { var v = params.get(k); if (v) { found[k] = v; any = true; } });
  var prev = load();
  // First touch: referrer and landing page are kept from the first visit only.
  var ref = document.referrer && document.referrer.indexOf(location.hostname) === -1 ? document.referrer : "";
  if (prev && prev.referrer) found.referrer = prev.referrer; else if (ref) { found.referrer = ref.slice(0, 300); any = true; }
  if (prev && prev.landing_url) found.landing_url = prev.landing_url; else { found.landing_url = (location.origin + location.pathname).slice(0, 300); any = true; }
  if (any) {
    if (prev) Object.keys(prev).forEach(function (k) { if (!found[k]) found[k] = prev[k]; });
    try { localStorage.setItem(STORE, JSON.stringify({ p: found, exp: Date.now() + DAYS * 864e5 })); } catch (e) {}
  }
  var HOSTS = ["spiffy.co", "app.theblueprint.training"];
  function ours(href) { return HOSTS.some(function (h) { return href.indexOf(h) !== -1; }); }
  function tag(a) {
    var p = load();
    if (!p || !a || !a.href || !ours(a.href)) return;
    try {
      var u = new URL(a.href);
      Object.keys(p).forEach(function (k) { if (!u.searchParams.has(k)) u.searchParams.set(k, p[k]); });
      a.href = u.toString();
    } catch (e) {}
  }
  function tagAll() { document.querySelectorAll('a[href*="spiffy.co"],a[href*="app.theblueprint.training"]').forEach(tag); }
  ["mousedown", "touchstart", "click", "auxclick"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { var a = e.target && e.target.closest ? e.target.closest("a") : null; if (a) tag(a); }, true);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tagAll); else tagAll();
  setTimeout(tagAll, 1500);
})();
