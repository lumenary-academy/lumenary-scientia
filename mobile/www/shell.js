/*
 * The apps' own two screens. The start screen (index.html) lists Lumenary Scientia's subjects in the
 * reader's language and opens each on scientia.lumenary.academy; the offline screen (offline.html),
 * which the apps also show when a page of the site cannot load for want of a connection
 * (AppViewController.swift, OfflineAwareWebViewClient.java), opens that page again once the device is
 * back online. Everything they show comes from data.js (scripts/mobile-strings.mjs).
 */
(function () {
  "use strict";
  var D = window.SCIENTIA;
  var cap = window.Capacitor;
  var screen = document.documentElement.getAttribute("data-screen");
  var tags = D.locales.map(function (l) {
    return l.tag;
  });
  var LOCALE_KEY = "lumenary:locale";

  var store = {
    get: function (key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set: function (key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        /* not remembered */
      }
    },
  };

  var hasNetwork =
    cap && typeof cap.nativePromise === "function" && (cap.PluginHeaders || []).some(function (h) {
      return h.name === "Network";
    });
  function connected() {
    if (!hasNetwork) return Promise.resolve(navigator.onLine);
    return cap.nativePromise("Network", "getStatus", {}).then(
      function (s) {
        return Boolean(s && s.connected);
      },
      function () {
        return navigator.onLine;
      },
    );
  }

  /** The reader's language: the one chosen here before, else the device's (as the site's own root page picks it), else English. */
  function negotiate() {
    var prefs = navigator.languages || [navigator.language || "en"];
    var arabic = ["arz", "apc", "afb", "acm", "ary", "arq", "aeb", "ayl", "apd"];
    for (var i = 0; i < prefs.length; i++) {
      var p = (prefs[i] || "").toLowerCase();
      var base = p.split("-")[0];
      if (base === "zh") {
        if (/hant|-tw$|-hk$|-mo$/.test(p)) continue;
        return "zh-Hans";
      }
      if (arabic.indexOf(base) >= 0) return "ar";
      for (var j = 0; j < tags.length; j++) if (tags[j].toLowerCase() === base) return tags[j];
    }
    return "en";
  }

  /** An address on the site, or null for anything else. */
  function onSite(address) {
    try {
      var url = new URL(address);
      return url.origin === D.site ? url.href : null;
    } catch (e) {
      return null;
    }
  }
  var siteUrl = function (locale, path) {
    return D.site + "/" + locale + "/" + (path ? path + "/" : "");
  };

  var failed = onSite(new URLSearchParams(location.search).get("url") || "");
  var fromFailed = failed ? new URL(failed).pathname.split("/")[1] : null;
  var locale = [fromFailed, store.get(LOCALE_KEY), negotiate()].filter(function (l) {
    return tags.indexOf(l) >= 0;
  })[0] || "en";

  function render() {
    var t = D.strings[locale];
    var meta = D.locales[tags.indexOf(locale)];
    document.documentElement.lang = locale;
    document.documentElement.dir = meta.dir;
    document.querySelectorAll("[data-t]").forEach(function (el) {
      el.textContent = t[el.getAttribute("data-t")] || "";
    });
    if (screen !== "start") return;
    var list = document.getElementById("subjects");
    list.textContent = "";
    D.subjects.forEach(function (s) {
      var a = document.createElement("a");
      a.href = siteUrl(locale, s.path);
      var name = document.createElement("strong");
      name.textContent = t["divisions." + s.key];
      var text = document.createElement("span");
      text.textContent = t["divisions." + s.key + "Text"];
      a.append(name, text);
      var li = document.createElement("li");
      li.append(a);
      list.append(li);
    });
    document.getElementById("site").href = siteUrl(locale, "");
  }

  /* Online, a link opens the site; offline, the start screen says so instead of failing. */
  var notice = document.getElementById("offline");
  function showOffline(offline) {
    if (notice) notice.hidden = !offline;
  }
  function open(url) {
    connected().then(function (online) {
      if (online) location.href = url;
      else showOffline(true);
    });
  }

  render();

  if (screen === "start") {
    var select = document.getElementById("locale");
    D.locales.forEach(function (l) {
      var option = new Option(l.name, l.tag, false, l.tag === locale);
      option.lang = l.tag;
      select.add(option);
    });
    select.addEventListener("change", function () {
      locale = select.value;
      store.set(LOCALE_KEY, locale);
      render();
    });
    document.addEventListener("click", function (event) {
      var a = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!a || !onSite(a.href)) return;
      event.preventDefault();
      open(a.href);
    });
    document.getElementById("retry").addEventListener("click", function () {
      connected().then(function (online) {
        showOffline(!online);
      });
    });
    connected().then(function (online) {
      showOffline(!online);
    });
    setInterval(function () {
      connected().then(function (online) {
        showOffline(!online);
      });
    }, 3000);
    return;
  }

  /* The offline screen. */
  var target = failed || siteUrl(locale, "");
  var button = document.getElementById("retry");
  function retry() {
    button.disabled = true;
    connected().then(function (online) {
      if (online) return location.replace(target);
      button.disabled = false;
    });
  }
  button.addEventListener("click", retry);
  window.addEventListener("online", retry);
  // Reopen by itself when the device comes back online (not while the site itself is down: no loop).
  var wasOnline = null;
  setInterval(function () {
    connected().then(function (online) {
      if (online && wasOnline === false) location.replace(target);
      wasOnline = online;
    });
  }, 3000);
})();
