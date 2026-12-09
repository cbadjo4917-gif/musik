/* ---------- Ersatz-Videoplayer ----------
   Manche Netze (z. B. die Mobilfunk-eSIM des iPads) erreichen www.youtube.com nicht – dann lädt YouTubes Abspiel-Baustein nicht
   und das Bild bleibt schwarz. youtube-nocookie.com ist dort aber erreichbar. Dieser Ersatz bettet das Video von dort ein und
   steuert es direkt (über Nachrichten an das Video-Fenster), mit denselben Befehlen wie der normale Player. */
(function () {
  var NC = "https://www.youtube-nocookie.com", nr = 0;
  function Ersatz(elId, o) {
    var self = this, alt = document.getElementById(elId), f = document.createElement("iframe"), id = ++nr, bereit = false, horch = null;
    var info = { currentTime: 0, duration: 0, playerState: -1, muted: false, volume: 100 }, ev = (o && o.events) || {}, pv = (o && o.playerVars) || {};
    f.id = elId; f.setAttribute("frameborder", "0"); f.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture"); f.setAttribute("playsinline", "");
    f.style.cssText = alt.style.cssText; f.className = alt.className; f.width = "100%"; f.height = "100%";
    function url(vid, ab) { return NC + "/embed/" + encodeURIComponent(vid) + "?enablejsapi=1&autoplay=1&playsinline=1&controls=0&disablekb=1&rel=0&modestbranding=1&fs=0&iv_load_policy=3&hl=de" +
      (ab ? "&start=" + Math.floor(ab) : "") + "&origin=" + encodeURIComponent(location.origin) + "&widget_referrer=" + encodeURIComponent(location.href); }
    function post(m) { try { m.id = id; m.channel = "widget"; f.contentWindow.postMessage(JSON.stringify(m), NC); } catch (e) {} }
    function cmd(fn, args) { post({ event: "command", func: fn, args: args || [] }); }
    function horchen() { clearInterval(horch); bereit = false; var n = 0; horch = setInterval(function () { if (bereit || ++n > 120) { clearInterval(horch); return; } post({ event: "listening" }); }, 250); }
    window.addEventListener("message", function (e) {
      if (e.source !== f.contentWindow) return; var d = e.data; if (typeof d === "string") { try { d = JSON.parse(d); } catch (x) { return; } } if (!d || typeof d !== "object") return;
      if (!bereit) { bereit = true; cmd("addEventListener", ["onStateChange"]); cmd("addEventListener", ["onError"]); if (ev.onReady) try { ev.onReady({ target: self }); } catch (x) {} }
      if (d.event === "onError") { if (ev.onError) try { ev.onError({ data: d.info, target: self }); } catch (x) {} return; }
      var i = d.info; if (i && typeof i === "object") { var vor = info.playerState;
        ["currentTime", "duration", "muted", "volume", "playerState"].forEach(function (k) { if (i[k] != null) info[k] = i[k]; });
        if (info.playerState !== vor && ev.onStateChange) try { ev.onStateChange({ data: info.playerState, target: self }); } catch (x) {} }
      else if (d.event === "onStateChange" && typeof d.info === "number" && d.info !== info.playerState) { info.playerState = d.info; if (ev.onStateChange) try { ev.onStateChange({ data: d.info, target: self }); } catch (x) {} }
    });
    f.addEventListener("load", horchen);
    f.src = url(o.videoId, pv.start); alt.parentNode.replaceChild(f, alt);
    this.loadVideoById = function (a, b) { var vid = typeof a === "object" ? a.videoId : a, ab = typeof a === "object" ? a.startSeconds : b; info.currentTime = ab || 0; info.duration = 0; info.playerState = -1;
      if (bereit) cmd("loadVideoById", [{ videoId: vid, startSeconds: ab || 0 }]); else f.src = url(vid, ab); };
    this.playVideo = function () { cmd("playVideo"); }; this.pauseVideo = function () { cmd("pauseVideo"); }; this.stopVideo = function () { cmd("stopVideo"); };
    this.seekTo = function (t) { info.currentTime = t; cmd("seekTo", [t, true]); };
    this.mute = function () { info.muted = true; cmd("mute"); }; this.unMute = function () { info.muted = false; cmd("unMute"); }; this.isMuted = function () { return !!info.muted; };
    this.setVolume = function (v) { info.volume = v; cmd("setVolume", [v]); }; this.getVolume = function () { return info.volume; };
    this.getPlayerState = function () { return info.playerState; }; this.getCurrentTime = function () { return info.currentTime || 0; }; this.getDuration = function () { return info.duration || 0; };
    this.getIframe = function () { return f; }; this.ersatz = true;
  }
  // einschalten, sobald ein Video gewünscht ist und YouTubes eigener Baustein nach 2,5 Sekunden nicht da ist
  var wartetSeit = 0;
  setInterval(function () {
    if (typeof apiReady === "undefined" || apiReady) { wartetSeit = 0; return; }
    if (typeof pendingId === "undefined" || !pendingId) { wartetSeit = 0; return; }
    if (!wartetSeit) { wartetSeit = Date.now(); return; }
    if (Date.now() - wartetSeit < 2500) return;
    window.ytErsatz = 1; window.YT = { Player: Ersatz, PlayerState: { ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 } };
    try { onYouTubeIframeAPIReady(); } catch (e) {}
  }, 300);
})();
