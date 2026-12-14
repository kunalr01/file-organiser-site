/* Google Tag Manager loads on every visit. DataFast and the LinkedIn Insight Tag don't load or set a cookie until the visitor accepts. */
(() => {
  /* A new key, because a yes to an earlier one didn't cover everything we use now. A no still stands. */
  const KEY = 'dio_cookies_v2';
  let choice = null, loaded = false, banner = null;
  try { choice = localStorage.getItem(KEY) || ([localStorage.getItem('dio_cookies'), localStorage.getItem('dio_analytics')].includes('no') ? 'no' : null); } catch {}

  window.datafast = window.datafast || function () { (window.datafast.q = window.datafast.q || []).push(arguments); };
  /* Events from before consent are dropped, not queued. */
  window.track = (name, props) => { if (choice === 'yes') window.datafast(name, props); };

  function load() {
    if (loaded) return;
    loaded = true;
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://datafa.st/js/script.js';
    s.dataset.websiteId = 'dfid_rTCrYhkQSRSqEPaxTS4Bc';
    s.dataset.domain = 'getdio.app';
    document.head.append(s);
    loadLinkedIn();
    /* Consent-only tags in Tag Manager, such as Clarity, fire on this event, never on "All Pages". */
    (window.dataLayer = window.dataLayer || []).push({ event: 'cookies_accepted' });
  }

  function loadTagManager() {
    (window.dataLayer = window.dataLayer || []).push({ 'gtm.start': Date.now(), event: 'gtm.js' }); // fires the "All Pages" trigger
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-KV4J782N';
    document.head.append(s);
  }

  function loadLinkedIn() {
    const id = '11514041';
    (window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || []).push(id);
    window._linkedin_partner_id = id;
    if (!window.lintrk) {
      window.lintrk = function (a, b) { window.lintrk.q.push([a, b]); };
      window.lintrk.q = [];
    }
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://snap.licdn.com/li.lms-analytics/insight.min.js';
    document.head.append(s);
  }

  function forget() {
    const host = location.hostname;
    for (const name of ['datafast_visitor_id', 'datafast_session_id', 'datafast_visitor_first_seen_at', 'datafast_visitor_session_count', 'li_fat_id', 'li_giant', '_clck', '_clsk'])
      for (const domain of ['', `; domain=.${host}`, '; domain=.getdio.app'])
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    if (window.clarity) location.reload();
  }

  function choose(value) {
    const withdrawn = loaded && value === 'no';
    choice = value;
    try { localStorage.setItem(KEY, value); } catch {}
    banner.remove(); banner = null;
    if (value === 'yes') load(); else forget();
    if (withdrawn) location.reload(); // the only way to stop a script that is already running
  }

  function ask() {
    if (banner) return;
    banner = document.createElement('section');
    banner.className = 'consent';
    banner.setAttribute('aria-label', 'Cookie choice');
    banner.innerHTML = '<p>Can we use cookies to see how people use this website and to measure our LinkedIn ads? The Dio app has none. <a href="privacy.html#website">Details</a></p><div><button type="button" data-choice="no">Decline</button><button type="button" data-choice="yes">Accept</button></div>';
    banner.addEventListener('click', e => { if (e.target.dataset.choice) choose(e.target.dataset.choice); });
    document.body.append(banner);
  }

  const style = document.createElement('style');
  style.textContent = `
.consent{position:fixed;z-index:100;left:16px;bottom:16px;width:min(360px,calc(100% - 32px));padding:18px;background:#fff;color:#0E1420;border-radius:14px;box-shadow:0 0 0 1px #D9DEE6,0 6px 20px rgba(14,20,32,.16);font:400 14px/1.5 "Geist",ui-sans-serif,system-ui,sans-serif;text-align:left}
.consent p{margin:0 0 14px;color:#0E1420}.consent a{color:#0A6CDB;text-underline-offset:3px}
.consent div{display:flex;gap:10px}
.consent button{flex:1;font:500 14px/1 inherit;font-family:inherit;padding:12px;border:0;border-radius:11px;background:#0E1420;color:#fff;cursor:pointer}
.consent button:hover{background:#1E2536}
.cookie-settings{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}`;
  document.head.append(style);

  loadTagManager(); // not behind consent
  if (choice === 'yes') load();
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.cookie-settings').forEach(b => b.addEventListener('click', ask));
    if (choice !== 'yes' && choice !== 'no') ask();
  });
})();
