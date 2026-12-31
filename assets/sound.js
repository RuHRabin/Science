/* Sound for the whole site, made on the device while it plays. Load it before cinema.js. It adds window.Sound.

   on(), off(), toggle(), live     nothing sounds before a click or tap; browsers want it that way, and so do readers
   boom, crack, rumble, fizz       (delay, volume, length) thunder, fireworks, engines
   beat(volume, second)            a heart sound; second: the shorter, higher one
   bell(frequency, volume, pan)    a soft bell
   wave(points, seconds, volume)   plays a list of [left, right] values, -1 to 1
   bed(id, level, colour, kind)    an endless noise, such as rain or an engine; call it as often as you like, level 0 fades it out
   tone(id, frequency, level)      an endless tone; the same rules
   crackle(dt, level)              a fire; call it in every step
   changed(fn)                     fn(live) is called when the sound is switched on or off

   Phones need special care, and all of it is here:
   - iPhones mute web pages while the ring switch is off, unless the page says that it plays media
   - calls, alarms and the lock screen stop the sound; it comes back with the next tap
   - small speakers cannot play deep notes. Their overtones are added, and the ear fills in the rest */
(function () {
  "use strict";
  var Context = window.AudioContext || window.webkitAudioContext, ctx = null, want = false, input = null, room = null, white = null, brown = null, beds = {}, tones = {}, busy = 0, tag = null, told = [];
  var small = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
  var apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  function noise(seconds, deep) {
    var b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate), d = b.getChannelData(0), last = 0, i;
    for (i = 0; i < d.length; i++) { var w = Math.random() * 2 - 1; if (deep) { last = (last + 0.035 * w) / 1.035; d[i] = last * 4.2; } else d[i] = w; }
    var join = Math.floor(ctx.sampleRate * 0.05); // blend the end into the start, so that the loop has no click
    for (i = 0; i < join; i++) { var k = i / join; d[d.length - join + i] = d[d.length - join + i] * (1 - k) + d[i] * k; }
    return b;
  }
  function gain(v, to) { var g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }
  function filter(type, f, q, to) { var x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; if (to) x.connect(to); return x; }

  function build() {
    ctx = new Context({ latencyHint: "interactive" });
    white = noise(3); brown = noise(6, true);
    var limit = ctx.createDynamicsCompressor(), out = gain(small ? 0.7 : 0.6, limit), safe = ctx.createWaveShaper(), round = new Float32Array(2049);
    limit.threshold.value = -14; limit.knee.value = 10; limit.ratio.value = 6; limit.attack.value = 0.004; limit.release.value = 0.22;
    for (var r = 0; r < 2049; r++) { var y = r / 1024 - 1; round[r] = Math.abs(y) < 0.6 ? y : Math.sign(y) * (0.6 + 0.36 * Math.tanh((Math.abs(y) - 0.6) / 0.36)); } // sudden peaks are rounded, never cut
    safe.curve = round;
    limit.connect(safe); safe.connect(ctx.destination);
    input = gain(1);
    // the sound itself; a phone speaker only rattles below 110 Hz
    if (small) input.connect(filter("highpass", 110, 0.5, out)); else input.connect(out);
    // overtones of the deep part, for small speakers
    var low = filter("lowpass", 240, 0.6), bend = ctx.createWaveShaper(), band = filter("bandpass", 520, 0.45, gain(small ? 1.5 : 0.35, out)), curve = new Float32Array(1024);
    for (var i = 0; i < 1024; i++) { var x = i / 511.5 - 1; curve[i] = Math.tanh(4.5 * x + 0.9) - Math.tanh(0.9); }
    bend.curve = curve;
    input.connect(low); low.connect(gain(1.6, bend)); bend.connect(band);
    // the air around it
    room = ctx.createConvolver();
    var tail = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate);
    for (var c = 0; c < 2; c++) for (var d = tail.getChannelData(c), n = 0; n < d.length; n++) d[n] = (Math.random() * 2 - 1) * Math.pow(1 - n / d.length, 3.2) * (n < 900 ? n / 900 : 1);
    room.buffer = tail;
    room.connect(gain(0.22, out));
    ctx.onstatechange = function () { if (want && ctx.state !== "running" && !document.hidden) ctx.resume().catch(function () {}); };
  }

  // iPhones: say that this is media, so that the ring switch does not mute it. Older systems need a silent player for that.
  function media(yes) {
    try { if (navigator.audioSession) { navigator.audioSession.type = yes ? "playback" : "auto"; return; } } catch (e) { /* not allowed here */ }
    if (!apple) return;
    if (!tag) {
      var n = 8000, b = new DataView(new ArrayBuffer(44 + n)), put = function (at, s) { for (var i = 0; i < s.length; i++) b.setUint8(at + i, s.charCodeAt(i)); };
      put(0, "RIFF"); b.setUint32(4, 36 + n, true); put(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); put(36, "data"); b.setUint32(40, n, true);
      for (var i = 0; i < n; i++) b.setUint8(44 + i, 128);
      tag = document.createElement("audio");
      tag.src = URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }));
      tag.loop = true; tag.setAttribute("playsinline", ""); tag.setAttribute("x-webkit-airplay", "deny");
    }
    if (yes) { var p = tag.play(); if (p) p.catch(function () {}); } else tag.pause();
  }

  // Every tap may wake a sleeping sound: after a call, a locked screen or a page that was opened with sound in its link.
  var waking = 0, watch = 0;
  function wake() {
    if (!want || !Context) return;
    if (!ctx) build();
    if (ctx.state !== "running") { waking = Date.now(); media(true); ctx.resume().catch(function () {}); }
    // After a call, some phones say "running" although the clock stands still. Then only a new start helps.
    clearTimeout(watch);
    watch = setTimeout(function () {
      if (!want || document.hidden || !ctx) return;
      var at = ctx.currentTime;
      watch = setTimeout(function () { if (want && ctx && ctx.state === "running" && ctx.currentTime === at) { stale = true; } }, 400);
    }, 600);
  }
  var stale = false;
  function renew() { if (!stale) return; stale = false; beds = {}; tones = {}; busy = 0; S.last = null; try { ctx.close(); } catch (e) { /* already gone */ } ctx = null; }
  ["pointerup", "touchend", "click", "keydown"].forEach(function (n) { document.addEventListener(n, function () { renew(); wake(); }, true); });
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) { ctx.suspend().catch(function () {}); if (tag) tag.pause(); }
    else wake();
  });
  addEventListener("pagehide", function () { if (ctx) ctx.suspend().catch(function () {}); if (tag) tag.pause(); });

  function set(yes) {
    if (yes === want) return;
    want = yes && !!Context;
    if (want) { if (!navigator.userActivation || navigator.userActivation.hasBeenActive) wake(); }
    else if (ctx) { stopAll(); media(false); setTimeout(function () { if (!want) ctx.suspend().catch(function () {}); }, 250); }
    told.forEach(function (f) { f(want); });
  }
  function ready() { return want && ctx && !document.hidden && (ctx.state === "running" || Date.now() - waking < 1000); } // sounds may be ordered while it wakes up

  /* ---------- Single sounds ---------- */
  function shape(p, t, top, rise, length) { p.setValueAtTime(0.0001, t); p.exponentialRampToValueAtTime(Math.max(0.0002, top), t + rise); p.exponentialRampToValueAtTime(0.0001, t + length); }
  function start(node, when, length) {
    busy++; node.onended = function () { busy--; };
    if (node.buffer) node.start(when, Math.random() * 2); else node.start(when); // noise never starts at the same place
    node.stop(when + length);
  }
  function gust(when, length, volume, from, to, rise, buffer, type, wet) {
    if (!ready() || busy > 46) return;
    var t = ctx.currentTime + 0.01 + (when || 0), s = ctx.createBufferSource(), f = filter(type || "lowpass", from, type === "bandpass" ? 0.8 : 0.4), g = gain(0, input);
    s.buffer = buffer || white; s.loop = true;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + length);
    shape(g.gain, t, volume, rise, length);
    s.connect(f); f.connect(g);
    if (wet) { var w = gain(wet, room); g.connect(w); }
    start(s, t, length + 0.05);
  }
  function thump(when, length, volume, from, to, wet) {
    if (!ready() || busy > 46) return;
    var t = ctx.currentTime + 0.01 + (when || 0), o = ctx.createOscillator(), g = gain(0, input);
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length * 0.6);
    shape(g.gain, t, volume, 0.006, length);
    o.connect(g);
    if (wet) g.connect(gain(wet, room));
    start(o, t, length + 0.05);
  }
  var S = {
    get live() { return want; }, get running() { return !!ready(); },
    on: function () { set(true); }, off: function () { set(false); }, toggle: function () { set(!want); }, changed: function (f) { told.push(f); },
    // For modules with sounds of their own: connect to input, never to the destination
    get context() { return ctx; }, get input() { return input; },
    boom: function (when, volume, length) {
      var v = volume || 0.5, l = length || 2.2;
      thump(when, Math.min(0.9, l), v * 1.1, 150, 42, 0.5); gust(when, l, v * 0.9, 1500, 70, 0.006, brown, "lowpass", 0.9); gust(when, l * 0.35, v * 0.35, 4200, 500, 0.003, white, "lowpass", 0.6);
    },
    crack: function (when, volume) {
      var v = volume || 0.35;
      for (var i = 0; i < 6; i++) gust((when || 0) + i * 0.035 * (0.5 + Math.random()), 0.09 + 0.12 * Math.random(), v * (1 - i * 0.12), 9000, 1800, 0.002, white, "lowpass", 0.7);
      gust(when, 0.5, v * 0.8, 3000, 300, 0.004, white, "lowpass", 1);
    },
    rumble: function (when, volume, length) {
      var v = volume || 0.4, l = length || 4;
      for (var i = 0; i < 7; i++) gust((when || 0) + i * l * 0.12 * (0.6 + Math.random() * 0.8), l * (0.3 + 0.3 * Math.random()), v * (0.5 + Math.random() * 0.6) * (1 - i * 0.07), 700 + 500 * Math.random(), 90, 0.10 + 0.15 * Math.random(), brown, "lowpass", 0.8);
    },
    fizz: function (when, volume, length) { gust(when, length || 1.2, (volume || 0.05) * 1.6, 2400, 6500, 0.12, white, "bandpass", 0.4); },
    beat: function (volume, second) {
      var v = volume || 0.6;
      if (second) { thump(0, 0.13, v * 0.8, 118, 74); gust(0, 0.09, v * 0.5, 620, 180, 0.004, brown); }
      else { thump(0, 0.19, v, 92, 52); gust(0, 0.14, v * 0.6, 480, 130, 0.006, brown); }
    },
    bell: function (f, volume, pan) {
      if (!ready() || busy > 46) return;
      var t = ctx.currentTime + 0.01, out = input, v = volume || 0.2;
      if (pan && ctx.createStereoPanner) { out = ctx.createStereoPanner(); out.pan.value = Math.max(-0.9, Math.min(0.9, pan)); out.connect(input); }
      [[1, 1, 2.6], [2.01, 0.35, 1.5], [2.99, 0.16, 0.9], [5.4, 0.07, 0.35]].forEach(function (p) {
        var o = ctx.createOscillator(), g = gain(0, out);
        o.frequency.value = f * p[0]; shape(g.gain, t, v * p[1], 0.006, p[2]);
        o.connect(g); g.connect(gain(0.6, room)); start(o, t, p[2] + 0.05);
      });
    },
    wave: function (points, seconds, volume) {
      if (!ready() || !points.length) return;
      if (S.last) { S.last.g.gain.setTargetAtTime(0, ctx.currentTime, 0.015); S.last.s.stop(ctx.currentTime + 0.1); }
      var n = Math.floor(ctx.sampleRate * seconds), b = ctx.createBuffer(2, n, ctx.sampleRate), l = b.getChannelData(0), r = b.getChannelData(1), step = points.length / n;
      for (var i = 0; i < n; i++) { // smooth steps between the values, so that they sound round
        var u = i * step, k = Math.floor(u), f = u - k, p = points[k], q = points[Math.min(points.length - 1, k + 1)];
        f = 0.5 - 0.5 * Math.cos(Math.PI * f);
        l[i] = p[0] + (q[0] - p[0]) * f; r[i] = p[1] + (q[1] - p[1]) * f;
      }
      var t = ctx.currentTime, s = ctx.createBufferSource(), g = gain(0, input);
      s.buffer = b; s.connect(g); g.connect(gain(0.5, room));
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(volume || 0.25, t + 0.02); g.gain.setValueAtTime(volume || 0.25, t + seconds * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + seconds);
      s.start(t); S.last = { s: s, g: g };
    },
    bed: function (id, level, colour, kind) {
      var b = beds[id];
      if (!ready()) return;
      if (!b) {
        if (!(level > 0)) return;
        b = beds[id] = { s: ctx.createBufferSource(), f: filter(kind === "rain" ? "bandpass" : "lowpass", colour || 600, 0.5), g: gain(0, input) };
        b.s.buffer = kind === "rain" ? white : brown; b.s.loop = true;
        b.s.connect(b.f); b.f.connect(b.g); b.s.start();
      }
      b.g.gain.setTargetAtTime(Math.max(0, level), ctx.currentTime, 0.12);
      if (colour) b.f.frequency.setTargetAtTime(colour, ctx.currentTime, 0.12);
    },
    crackle: function (dt, level) { // a fire: a soft roar and small random snaps
      S.bed("fire", 0.45 * level, 380);
      if (level > 0 && Math.random() < dt * 9 * level) gust(0, 0.02 + 0.05 * Math.random(), (0.05 + 0.3 * Math.pow(Math.random(), 4)) * Math.min(1, 0.5 + level), 1500 + 3500 * Math.random(), 900, 0.002, white, "bandpass");
    },
    tone: function (id, f, level, type) {
      var o = tones[id];
      if (!ready()) return;
      if (!o) {
        if (!(level > 0)) return;
        o = tones[id] = { o: ctx.createOscillator(), g: gain(0, input) };
        o.o.type = type || "sine"; o.o.frequency.value = f; o.o.connect(o.g); o.g.connect(gain(0.35, room)); o.o.start();
      }
      o.o.frequency.setTargetAtTime(f, ctx.currentTime, 0.04);
      o.g.gain.setTargetAtTime(Math.max(0, level), ctx.currentTime, 0.06);
    }
  };
  function stopAll() {
    [beds, tones].forEach(function (all) {
      Object.keys(all).forEach(function (k) { var x = all[k]; x.g.gain.setTargetAtTime(0, ctx.currentTime, 0.04); (x.s || x.o).stop(ctx.currentTime + 0.2); delete all[k]; });
    });
  }
  window.Sound = S;
})();
