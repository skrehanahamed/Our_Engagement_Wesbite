(function () {
  'use strict';

  var PHONE = '918420573869';
  var EVENT_START = new Date('2027-03-21T11:00:00+05:30'); // IST
  var LAT = 23.7889544, LNG = 87.1674405;
  var MUSIC_FILE = 'assets/wedding.mp3'; // optional: drop your own file here

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- Language ---------------- */
  function setLang(l) {
    document.documentElement.lang = l;
    $$('[data-set-lang]').forEach(function (b) { b.classList.toggle('active', b.dataset.setLang === l); });
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var urlLang = new URLSearchParams(location.search).get('lang');
  setLang(urlLang === 'bn' || urlLang === 'en' ? urlLang : (saved || 'en'));
  $$('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  var lang = function () { return document.documentElement.lang; };

  /* ---------------- Countdown ---------------- */
  var BN = '০১২৩৪৫৬৭৮৯';
  var pad = function (n) {
    var t = String(n).padStart(2, '0');
    return lang() === 'bn' ? t.replace(/\d/g, function (d) { return BN[d]; }) : t;
  };
  function tick() {
    var diff = EVENT_START - new Date();
    if (diff <= 0) {
      $('#countdown').hidden = true;
      $('#cd-done').hidden = false;
      return;
    }
    var s = Math.floor(diff / 1000);
    $('#cd-d').textContent = pad(Math.floor(s / 86400));
    $('#cd-h').textContent = pad(Math.floor(s % 86400 / 3600));
    $('#cd-m').textContent = pad(Math.floor(s % 3600 / 60));
    $('#cd-s').textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ---------------- Calendar (.ics) ---------------- */
  $('#add-cal').addEventListener('click', function () {
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Afrin and Rehan//Engagement//EN', 'BEGIN:VEVENT',
      'UID:engagement-20270321@afrin-rehan',
      'DTSTAMP:20261205T000000Z',
      'DTSTART:20270321T053000Z', // 11:00 IST
      'DTEND:20270321T093000Z',
      'SUMMARY:Engagement of Afrin & Rehan',
      'LOCATION:Barra\\, Khoyrasol\\, Birbhum\\, West Bengal 731125',
      'DESCRIPTION:Directions: https://www.google.com/maps/dir/?api=1&destination=' + LAT + '\\,' + LNG,
      'GEO:' + LAT + ';' + LNG,
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'afrin-rehan-engagement.ics';
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* ---------------- RSVP via WhatsApp ---------------- */
  $('#rsvp-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#g-name').value.trim();
    var n = $('#g-count').value;
    var msg = lang() === 'bn'
      ? 'আসসালামু আলাইকুম। আমি ' + name + ', ২১ মার্চ ২০২৭ এর এনগেজমেন্ট অনুষ্ঠানে ইনশাআল্লাহ উপস্থিত থাকব। অতিথির সংখ্যা: ' + n
      : 'Assalamu Alaikum! This is ' + name + '. Insha Allah, I will attend the engagement on 21 March 2027. Guests: ' + n;
    window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  /* ---------------- Scroll reveal ---------------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------------- Map: load the heavy Google Maps iframe only when scrolled near ---------------- */
  var mapFrame = $('.map-wrap iframe[data-src]');
  if (mapFrame) {
    var loadMap = function () { mapFrame.src = mapFrame.dataset.src; mapFrame.removeAttribute('data-src'); };
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { mo.disconnect(); loadMap(); } }, { rootMargin: '200px' });
      mo.observe(mapFrame);
    } else { loadMap(); }
  }

  /* ---------------- Music ---------------- */
  // Plays the chosen YouTube track through YouTube's official embedded player (hidden, audio only visible as the music button).
  // If YouTube can't load or the video can't be embedded, the site simply stays silent and hides the music button.
  var YT_ID = 'u2XOyXN1Ppo';
  var musicBtn = $('#music-btn');
  var yt = null, playing = false;

  function setMuted(m) { musicBtn.classList.toggle('muted', m); }

  function startFallback() { musicBtn.hidden = true; }

  var ytApiRequested = false;
  function loadYTApi() {
    if (ytApiRequested) return; ytApiRequested = true;
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = function () { startFallback(); };
    document.head.appendChild(tag);
  }
  // Preload the API while the splash is idle, so tapping Open doesn't compete with the animation
  addEventListener('load', function () { setTimeout(loadYTApi, 1500); });

  function startYouTube() {
    var host = document.createElement('div');
    host.id = 'yt-host';
    host.style.cssText = 'position:fixed;left:-9999px;bottom:0;width:200px;height:200px;opacity:0;pointer-events:none;';
    host.innerHTML = '<div id="yt-player"></div>';
    document.body.appendChild(host);
    var failTimer = setTimeout(startFallback, 6000); // YouTube blocked / offline
    window.onYouTubeIframeAPIReady = function () {
      yt = new YT.Player('yt-player', {
        videoId: YT_ID, width: 200, height: 200,
        playerVars: { autoplay: 1, controls: 0, loop: 1, playlist: YT_ID, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: function (e) { e.target.setVolume(80); e.target.playVideo(); },
          onStateChange: function (e) {
            if (e.data === 1) { clearTimeout(failTimer); playing = true; setMuted(false); musicBtn.hidden = false; }
            if (e.data === 0) { e.target.seekTo(0); e.target.playVideo(); } // song ended: loop forever
          },
          onError: function () { clearTimeout(failTimer); startFallback(); }
        }
      });
    };
    if (window.YT && YT.Player) window.onYouTubeIframeAPIReady(); else loadYTApi();
  }

  // Wait until the doors + hero reveal finish so the player's startup doesn't cause jank
  function startMusic() { if (new URLSearchParams(location.search).get('music') === '0') { musicBtn.hidden = true; return; } setTimeout(startYouTube, 1800); }

  musicBtn.addEventListener('click', function () {
    if (!yt) return;
    if (playing) { yt.pauseVideo(); playing = false; setMuted(true); } else { yt.playVideo(); playing = true; setMuted(false); }
  });
  document.addEventListener('visibilitychange', function () {
    if (!playing) return;
    if (yt) { document.hidden ? yt.pauseVideo() : yt.playVideo(); }
  });

  /* ---------------- Lang switch auto-hide + dock ---------------- */
  var langSw = $('.lang-switch'), dock = $('#dock'), lastY = 0, entered = false;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (y > lastY + 6 && y > 140) langSw.classList.add('away'); else if (y < lastY - 6 || y < 140) langSw.classList.remove('away');
    lastY = y;
    if (entered && dock) dock.classList.toggle('show', y > innerHeight * 0.6);
  }, { passive: true });

  /* ---------------- Enter splash ---------------- */
  $('#enter-btn').addEventListener('click', function () {
    $('#splash').classList.add('hide');
    document.body.classList.remove('locked');
    window.scrollTo({ top: 0, behavior: 'instant' });
    startMusic();
    entered = true;
    if (window.startFx) window.startFx();
  });
})();
