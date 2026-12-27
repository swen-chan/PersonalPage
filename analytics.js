// Aggregate deltas only. No per-visitor ID, URLs, referrer strings, or link text.
(() => {
  const api = window.SWEN_ANALYTICS?.api;
  const params = new URLSearchParams(location.search);
  if (!api || navigator.globalPrivacyControl || [navigator.doNotTrack, window.doNotTrack].includes("1")
    || params.has("preview") || params.get("mode") === "preview") return;

  const articles = document.documentElement.classList.contains("communications");
  const page = articles ? "communications" : "home";
  const lang = document.documentElement.lang.startsWith("zh") ? "zh" : "en";
  const ua = navigator.userAgent;
  const tablet = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const device = tablet ? "tablet" : /Mobile|iPhone|Android/i.test(ua) ? "mobile" : "desktop";

  function sourceCategory() {
    if (!document.referrer) return /MicroMessenger/i.test(ua) ? "wechat" : "direct";
    try {
      const ref = new URL(document.referrer);
      if (ref.origin === location.origin) return "internal";
      const host = ref.hostname;
      if (/(^|\.)github\.(com|io)$/.test(host)) return "github";
      if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(host)) return "linkedin";
      if (/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host)) return "x";
      if (/(^|\.)(weixin\.qq\.com|wechat\.com)$/.test(host)) return "wechat";
      if (/(^|\.)(google\.[a-z.]+|bing\.com|baidu\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host)) return "search";
    } catch { /* Unrecognised source. */ }
    return "other";
  }

  const source = sourceCategory();
  const queue = [];
  function send() {
    while (queue.length) {
      const events = queue.splice(0, 40);
      // Keepalive also covers pagehide. Never retry an ambiguous write or block navigation.
      fetch(api.replace(/\/$/, "") + "/collect", {
        method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "origin",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ page, lang, device, source, events }),
      }).catch(() => {});
    }
  }
  function add(type, key, value = 1) {
    queue.push({ type, key, value });
    if (queue.length >= 40) send();
  }
  const recorded = new Set();
  let recordedDay;
  function once(type, key) {
    // A tab can stay open across the Shanghai report boundary. Requalify
    // exposure on the new day, without counting another page load.
    const day = Math.floor((Date.now() + 8 * 3600000) / 86400000);
    if (day !== recordedDay) {
      for (const key of recorded) if (!key.startsWith("view.")) recorded.delete(key);
      recordedDay = day;
    }
    const name = type + "." + key;
    if (recorded.has(name)) return;
    recorded.add(name);
    add(type, key);
  }

  // Only a last-active timestamp is shared between pages in this tab.
  const sessionKey = "swen.lastActive";
  let lastActive = 0;
  function touchSession() {
    const now = Date.now();
    try {
      lastActive = Math.max(lastActive, Number(sessionStorage.getItem(sessionKey)) || 0);
      sessionStorage.setItem(sessionKey, String(now));
    } catch { /* Fall back to this document's clock if storage is unavailable. */ }
    if (!lastActive || now - lastActive >= 30 * 60 * 1000) add("visit", page);
    lastActive = now;
  }

  const sections = document.querySelectorAll(articles
    ? "main .intro, main .feature[id], footer#contact"
    : "[data-screen]");
  const projects = document.querySelectorAll(".project-card[data-project]");
  const targets = [
    { type: "active", key: page },
    ...Array.from(sections, node => ({ type: "section", key: node.id || "intro", node })),
    ...Array.from(projects, node => ({ type: "project", key: node.dataset.project, node })),
  ];

  function inView({ type, node }) {
    if (type === "active") return true;
    if (type === "project" && !node.classList.contains("is-active")) return false;
    // A long article can fill the screen without half the article fitting at once.
    const rect = node.getBoundingClientRect();
    const visible = Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top);
    return rect.height > 0 && visible >= Math.min(innerHeight, rect.height) / 2;
  }

  let running = false;
  function sample(flush = false) {
    const now = Math.round(performance.now());
    for (const target of targets) {
      const { type, key, start, sent } = target;
      const visible = running && inView(target);
      if (start === undefined && visible) {
        target.start = target.sent = now;
      } else if (start !== undefined && (!visible || flush)) {
        // Count the first two seconds once a continuous exposure qualifies.
        if (type === "active" || now - start >= 2000) {
          if (type === "project") once("exposure", key);
          if (type === "section") once("seen", key);
          if (now > sent) add(type, key, Math.min(now - sent, 60000));
          target.sent = now;
        }
        if (!visible) target.start = undefined;
      }
    }
  }

  let pendingFrame;
  function scheduleSample() {
    if (!running || pendingFrame) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = null;
      sample();
    });
  }
  window.addEventListener("scroll", scheduleSample, { passive: true });
  window.addEventListener("resize", scheduleSample);
  document.addEventListener("projectchange", ({ detail }) => {
    if (!running) return;
    if (detail.userInitiated) {
      once("exposure", detail.slug);
      add("select", detail.slug);
      send();
    }
    scheduleSample();
  });

  const anchors = new Set(Array.from(sections, node => "#" + node.id));
  function linkKey(link) {
    if (link.dataset.statLink) return link.dataset.statLink;
    if (link.dataset.domain) return "domain." + link.dataset.domain;
    if (link.dataset.langToggle) return link.dataset.langToggle !== lang ? "lang." + link.dataset.langToggle : null;
    if (link.id === "primaryCta") return "nav.cta";
    if (link.id === "scrollCue") return "nav.scroll";
    if (link.id === "brandName") return "nav.overview";
    if (link.id === "navCommunications" || link.classList.contains("communications-link")) return "nav.communications";
    if (anchors.has(link.hash)) return "nav." + link.hash.slice(1);
  }
  function trackLink(event) {
    if (!running || (event.type === "auxclick" && event.button !== 1)) return;
    const link = event.target.closest("a[href],button[data-domain]");
    if (!link) return;
    const slug = link.closest("[data-project]")?.dataset.project;
    if (slug && link.dataset.projectLink) {
      once("exposure", slug);
      once("outbound", slug);
      add("link", "project." + slug + "." + link.dataset.projectLink);
    } else {
      const key = linkKey(link);
      if (!key) return;
      add("link", key);
    }
    // Settle visible time before the browser can replace this document.
    checkpoint();
  }
  document.addEventListener("click", trackLink, true);
  document.addEventListener("auxclick", trackLink, true);

  let interval;
  function checkpoint() {
    touchSession();
    sample(true);
    send();
  }
  function setVisible(visible) {
    if (visible === running) return;
    running = visible;
    if (visible) {
      once("view", page);
      interval = setInterval(checkpoint, 15000);
    } else {
      clearInterval(interval);
      cancelAnimationFrame(pendingFrame);
      pendingFrame = null;
    }
    checkpoint();
  }
  const syncVisibility = () => setVisible(document.visibilityState === "visible");
  document.addEventListener("visibilitychange", syncVisibility);
  window.addEventListener("pagehide", () => setVisible(false));
  window.addEventListener("pageshow", syncVisibility);
  syncVisibility();
})();
