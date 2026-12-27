/* Visit statistics for openalice.org: Matomo, self-hosted at
   matomo.slow-thoughts.com, cookieless and bannerless. Loaded only on the
   production host, so local previews are never counted. */
(function (w, d) {
  var host = (w.location && w.location.hostname) || '';
  if (host !== 'openalice.org' && host !== 'www.openalice.org') { return; }

  var KEY = 'matomo_own_visits_off';
  var OFF = '#count-me-out';
  var ON = '#count-me-in';
  var store = null;
  try { store = w.localStorage; } catch (e) { store = null; }

  function say(text) {
    function show() {
      var n = d.createElement('div');
      n.setAttribute('role', 'status');
      n.textContent = text;
      n.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);' +
        'z-index:99999;padding:10px 16px;background:#111;color:#fff;font:14px/1.4 system-ui,sans-serif;border-radius:4px';
      d.body.appendChild(n);
    }
    if (d.readyState && d.readyState !== 'loading') { show(); } else { d.addEventListener('DOMContentLoaded', show); }
  }

  /* A switch for the people who run the site, so their own visits stay out
     of the statistics. Tracking is cookieless, so the browser remembers it:
     opening a page with #count-me-out turns counting off in this browser,
     #count-me-in turns it on again. The word is taken out of the address at
     once: a link copied from that tab must not carry the switch to a reader. */
  function turn() {
    var hash = (w.location && w.location.hash) || '';
    if (hash !== OFF && hash !== ON) { return false; }
    var done = false;
    try {
      if (store) {
        if (hash === OFF) { store.setItem(KEY, '1'); } else { store.removeItem(KEY); }
        done = true;
      }
    } catch (e) { done = false; }
    try { w.history.replaceState(null, '', w.location.pathname + w.location.search); } catch (e) { /* the word stays */ }
    if (done) {
      say(hash === OFF ? 'Visits from this browser are not counted.' : 'Visits from this browser are counted again.');
    } else {
      say('This browser cannot remember the choice.');
    }
    return true;
  }
  turn();
  if (w.addEventListener) { w.addEventListener('hashchange', turn); }

  var own = false;
  try { own = !!store && store.getItem(KEY) === '1'; } catch (e) { own = false; }

  /* Automated browsers that say so. They run JavaScript, so a filter on the
     server never sees most of them. */
  var nav = w.navigator || {};
  var robot = nav.webdriver === true || /HeadlessChrome/.test(nav.userAgent || '');

  if (own || robot) { return; }

  var u = 'https://matomo.slow-thoughts.com/';
  var _paq = w._paq = w._paq || [];
  _paq.push(['disableCookies']);
  /* Time on a page is otherwise only known when a second page follows; with
     the heartbeat a visit of a single page gets a real length. Every 15
     seconds while the window has focus. */
  _paq.push(['enableHeartBeatTimer', 15]);
  _paq.push(['trackPageView']);
  _paq.push(['enableLinkTracking']);
  _paq.push(['setTrackerUrl', u + 'matomo.php']);
  _paq.push(['setSiteId', '3']);
  var g = d.createElement('script');
  g.async = true; g.src = u + 'matomo.js'; d.head.appendChild(g);
})(window, document);
