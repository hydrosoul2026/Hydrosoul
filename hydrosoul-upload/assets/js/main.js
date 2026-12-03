/* HydroSoul site scripts */
(function () {
  document.documentElement.classList.remove('no-js');
  var body = document.body;
  var WA = body.getAttribute('data-wa') || '';
  var EMAIL = body.getAttribute('data-email') || '';
  var ML = (document.documentElement.lang || '').indexOf('ml') === 0;

  // Sticky header shadow
  var header = document.querySelector('.site-header');
  var onScroll = function () { header && header.classList.toggle('scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      body.classList.toggle('nav-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('open'); body.classList.remove('nav-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Services dropdown (click / keyboard)
  document.querySelectorAll('.has-sub > button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.parentElement;
      var open = li.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.has-sub.open').forEach(function (li) {
      li.classList.remove('open'); li.querySelector('button').setAttribute('aria-expanded', 'false');
    });
  });

  // Reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // Price estimator
  var area = document.getElementById('area');
  if (area) {
    var out = document.getElementById('calc-out');
    var brk = document.getElementById('calc-break');
    var fmt = function (n) { return '₹' + n.toLocaleString('en-IN'); };
    var calc = function () {
      var a = parseFloat(area.value);
      if (!a || a <= 0) { out.textContent = '—'; brk.textContent = ML ? 'ഭൂമിയുടെ വിസ്തീർണം സെന്റിൽ നൽകുക.' : 'Enter your land area in cents.'; return; }
      var extra = a > 50 ? Math.ceil((a - 50) / 20) : 0;
      var total = 5000 + extra * 2000;
      out.textContent = fmt(total);
      brk.textContent = ML
        ? (extra ? 'അടിസ്ഥാന പാക്കേജ് (50 സെന്റ് വരെ) ₹5,000 + ' + extra + ' × അധിക 20 സെന്റ് ₹2,000' : 'അടിസ്ഥാന പാക്കേജ് — 50 സെന്റ് വരെ, പ്രൊഫൈൽ സർവേ ഉൾപ്പെടെ')
        : (extra ? 'Base package (up to 50 cents) ₹5,000 + ' + extra + ' × additional 20-cent block ₹2,000' : 'Base package — up to 50 cents, including profile survey');
    };
    area.addEventListener('input', calc); calc();
  }

  // Gallery filters
  var filters = document.querySelectorAll('.filters button');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      var f = b.getAttribute('data-filter');
      document.querySelectorAll('.gallery [data-cat]').forEach(function (it) {
        it.hidden = !(f === 'all' || it.getAttribute('data-cat') === f);
      });
    });
  });

  // Enquiry form → WhatsApp (or email fallback). No server needed.
  var form = document.getElementById('enquiry');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form);
      var msg = (ML ? '(മലയാളം പേജിൽ നിന്ന്) ' : '') + 'Hello HydroSoul, I would like to enquire about a survey.\n\n' +
        'Name: ' + d.get('name') + '\n' +
        'Phone: ' + d.get('phone') + '\n' +
        (d.get('email') ? 'Email: ' + d.get('email') + '\n' : '') +
        'Service: ' + d.get('service') + '\n' +
        'Land location: ' + d.get('location') + '\n' +
        (d.get('area') ? 'Land area: ' + d.get('area') + ' cents\n' : '') +
        (d.get('message') ? '\nDetails: ' + d.get('message') : '');
      var status = document.getElementById('form-status');
      if (WA) {
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
        status.textContent = ML ? 'വാട്ട്സ്ആപ്പ് തുറക്കുന്നു…' : 'Opening WhatsApp with your enquiry…';
      } else if (EMAIL) {
        window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Survey enquiry – ' + d.get('name')) + '&body=' + encodeURIComponent(msg);
        status.textContent = ML ? 'ഇമെയിൽ ആപ്പ് തുറക്കുന്നു…' : 'Opening your email app with your enquiry…';
      } else {
        status.textContent = 'Contact details are being set up. Please message us on Instagram for now.';
      }
    });
  }

  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();

/* ---- v4: page transitions, ripples, earth hotspots, popup, lightbox ---- */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ML = (document.documentElement.lang || '').indexOf('ml') === 0;

  // Page transition: curtain rises before leaving to another page of the site
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || reduce || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.classList.contains('pic')) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    var c = document.querySelector('.pt-curtain');
    if (c) { c.style.setProperty('--x', e.clientX + 'px'); c.style.setProperty('--y', e.clientY + 'px'); }
    if (window.hsSound) window.hsSound('dive');
    document.body.classList.add('leave');
    setTimeout(function () { location.href = url.href; }, 620);
  });
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) document.body.classList.remove('leave'); });

  // Ripple on buttons
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn');
    if (!b || reduce) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
    var span = document.createElement('span');
    span.className = 'rip';
    span.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
    b.appendChild(span);
    setTimeout(function () { span.remove(); }, 750);
  });

  // Earth cross-section hotspots (popovers)
  var spots = document.querySelectorAll('.hotspot');
  function closeSpots(except) {
    spots.forEach(function (h) {
      if (h === except) return;
      h.setAttribute('aria-expanded', 'false');
      var p = document.getElementById(h.getAttribute('aria-controls')); if (p) p.hidden = true;
    });
  }
  spots.forEach(function (h) {
    h.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var open = h.getAttribute('aria-expanded') === 'true';
      closeSpots(h);
      h.setAttribute('aria-expanded', open ? 'false' : 'true');
      var p = document.getElementById(h.getAttribute('aria-controls')); if (p) p.hidden = open;
    });
  });
  document.addEventListener('click', function () { if (spots.length) closeSpots(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && spots.length) closeSpots(); });

  // Scan card station counter
  var st = document.querySelector('[data-scan-station]');
  if (st && !reduce) {
    var n = 1;
    setInterval(function () { n = n >= 13 ? 1 : n + 1; st.textContent = 'ST ' + (n < 10 ? '0' + n : n); }, 6000 / 13);
  }

  // Dialog helpers
  function openDlg(d) { if (!d) return; if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function closeDlg(d) { if (!d) return; if (d.close) d.close(); else d.removeAttribute('open'); }
  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d || (e.target.closest && e.target.closest('[data-close]'))) closeDlg(d);
    });
  });

  // Enquiry popup: once per visit, after 25 s or 55% scroll; not on the contact page
  var pop = document.getElementById('popup');
  var seen = false;
  try { seen = sessionStorage.getItem('hs-pop') === '1'; } catch (err) {}
  if (pop && !seen && !/contact\.html$/.test(location.pathname)) {
    var fired = false;
    var fire = function () {
      if (fired) return; fired = true;
      if (document.querySelector('dialog[open]')) return;
      openDlg(pop); if (window.hsSound) window.hsSound('chime');
      try { sessionStorage.setItem('hs-pop', '1'); } catch (err) {}
      window.removeEventListener('scroll', onScroll);
    };
    var onScroll = function () {
      var h = document.documentElement;
      if ((h.scrollTop + innerHeight) / h.scrollHeight > 0.55) fire();
    };
    setTimeout(fire, 25000);
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Gallery lightbox
  var lb = document.getElementById('lightbox');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.pic');
    if (!a || !lb) return;
    e.preventDefault();
    var img = a.querySelector('img');
    lb.querySelector('img').src = a.getAttribute('href');
    lb.querySelector('img').alt = img ? img.alt : '';
    lb.querySelector('.lb-cap').textContent = img ? img.alt : '';
    openDlg(lb);
  });
})();

/* ---- v5: sound, assistant, depth gauge, hero ripples, map tips ---- */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* Sound: tiny synthesized water-drop + soft chord (Web Audio, no files) */
  var AC = window.AudioContext || window.webkitAudioContext, ctx = null;
  var soundOn = store('hs-sound') === 'on';
  var sndBtn = document.querySelector('.snd');
  function syncBtn() { if (sndBtn) { sndBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false'); sndBtn.classList.toggle('off', !soundOn); } }
  syncBtn();
  if (sndBtn) sndBtn.addEventListener('click', function () { soundOn = !soundOn; store('hs-sound', soundOn ? 'on' : 'off'); syncBtn(); if (soundOn) window.hsSound('drop'); });
  function tone(freq, t0, dur, type, vol, glideTo) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur * 0.6);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  window.hsSound = function (kind) {
    if (!soundOn || !AC || reduce) return;
    try {
      ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume();
      var t = ctx.currentTime;
      if (kind === 'drop' || kind === 'blip') { tone(1400, t, kind === 'blip' ? 0.12 : 0.22, 'sine', 0.08, 380); }
      if (kind === 'dive') { tone(1300, t, 0.25, 'sine', 0.08, 300); [261.6, 329.6, 392.0, 523.3].forEach(function (f, i) { tone(f, t + 0.05 + i * 0.05, 0.9, 'triangle', 0.03); }); }
      if (kind === 'chime') { [523.3, 659.3, 784.0].forEach(function (f, i) { tone(f, t + i * 0.09, 0.7, 'sine', 0.035); }); }
    } catch (e) {}
  };

  /* Depth gauge: scroll = going deeper */
  var depth = document.querySelector('.depth'), fill = document.querySelector('.depth-fill'), read = document.querySelector('.depth-read');
  var layers = []; try { layers = JSON.parse(document.getElementById('depth-data').textContent); } catch (e) {}
  function onDepth() {
    if (!depth) return;
    var h = document.documentElement, p = Math.min(1, Math.max(0, h.scrollTop / Math.max(1, h.scrollHeight - innerHeight)));
    fill.style.transform = 'scaleY(' + p + ')';
    var m = Math.round(p * 120), li = p < 0.03 ? 0 : Math.min(layers.length - 1, 1 + Math.floor(p * (layers.length - 1)));
    read.querySelector('b').textContent = m + ' m'; read.querySelector('span').textContent = layers[li] || '';
    depth.classList.toggle('wet', li === 4);
  }
  addEventListener('scroll', onDepth, { passive: true }); onDepth();

  /* Hero ripples: touch the water */
  var cv = document.querySelector('.hero-ripples');
  if (cv && !reduce) {
    var c2 = cv.getContext('2d'), rings = [], dpr = Math.min(2, devicePixelRatio || 1), last = 0, vis = true;
    function size() { var r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; }
    size(); addEventListener('resize', size);
    function add(x, y, big) { rings.push({ x: x * dpr, y: y * dpr, r: 2, a: big ? 0.7 : 0.45, w: big ? 2.2 : 1.4 }); }
    cv.parentElement.addEventListener('pointermove', function (e) { var n = performance.now(); if (n - last < 70) return; last = n; var r = cv.getBoundingClientRect(); add(e.clientX - r.left, e.clientY - r.top); });
    cv.parentElement.addEventListener('pointerdown', function (e) { var r = cv.getBoundingClientRect(); add(e.clientX - r.left, e.clientY - r.top, true); add(e.clientX - r.left, e.clientY - r.top, true); if (window.hsSound) window.hsSound('drop'); });
    setInterval(function () { if (vis && rings.length < 30) add(Math.random() * cv.width / dpr, Math.random() * cv.height / dpr * 0.9); }, 900);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(cv);
    (function loop() {
      if (vis) {
        c2.clearRect(0, 0, cv.width, cv.height);
        rings = rings.filter(function (g) { return g.a > 0.01; });
        rings.forEach(function (g) {
          g.r += 1.6 * dpr; g.a *= 0.965;
          c2.beginPath(); c2.ellipse(g.x, g.y, g.r, g.r * 0.45, 0, 0, Math.PI * 2);
          c2.strokeStyle = 'rgba(159,240,245,' + g.a + ')'; c2.lineWidth = g.w * dpr; c2.stroke();
          if (g.r > 18 * dpr) { c2.beginPath(); c2.ellipse(g.x, g.y, g.r * 0.6, g.r * 0.27, 0, 0, Math.PI * 2); c2.strokeStyle = 'rgba(159,240,245,' + g.a * 0.6 + ')'; c2.stroke(); }
        });
      }
      requestAnimationFrame(loop);
    })();
  }

  /* Map tooltips */
  document.querySelectorAll('[data-map]').forEach(function (m) {
    var tip = m.querySelector('.map-tip');
    function show(el, x, y) { var r = m.getBoundingClientRect(); tip.innerHTML = ''; var b = document.createElement('strong'); b.textContent = el.getAttribute('data-name'); var s = document.createElement('span'); s.textContent = el.getAttribute('data-tip'); tip.appendChild(b); tip.appendChild(s); tip.style.left = (x - r.left) + 'px'; tip.style.top = (y - r.top) + 'px'; tip.hidden = false; }
    m.querySelectorAll('.st').forEach(function (p) {
      p.addEventListener('pointermove', function (e) { show(p, e.clientX, e.clientY); });
      p.addEventListener('pointerleave', function () { tip.hidden = true; });
      p.addEventListener('focus', function () { var b = p.getBoundingClientRect(); show(p, b.left + b.width / 2, b.top + b.height / 2); });
      p.addEventListener('blur', function () { tip.hidden = true; });
      p.addEventListener('click', function () { if (window.hsSound) window.hsSound('blip'); });
    });
  });

  /* HydroSoul smart assistant */
  var fab = document.querySelector('.ai-fab'), panel = document.getElementById('ai-panel');
  var D = null; try { D = JSON.parse(document.getElementById('ai-data').textContent); } catch (e) {}
  if (!fab || !panel || !D) return;
  var log = panel.querySelector('.ai-log'), chips = panel.querySelector('.ai-chips'), form = panel.querySelector('.ai-form'), input = panel.querySelector('#ai-in');
  var started = false, plan = null;
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
  function scroll() { log.scrollTop = log.scrollHeight; }
  function user(t) { log.appendChild(el('div', 'msg me', t)); scroll(); }
  function bot(t, then) {
    var typing = el('div', 'msg bot typing'); typing.appendChild(el('i')); typing.appendChild(el('i')); typing.appendChild(el('i'));
    log.appendChild(typing); scroll();
    setTimeout(function () { typing.remove(); var m = el('div', 'msg bot', t); log.appendChild(m); scroll(); if (window.hsSound) window.hsSound('blip'); if (then) then(); }, reduce ? 50 : Math.min(1400, 450 + t.length * 8));
  }
  function setChips(list, onPick) {
    chips.innerHTML = '';
    list.forEach(function (c) { var b = el('button', 'chip', c); b.type = 'button'; b.addEventListener('click', function () { chips.innerHTML = ''; user(c); onPick(c, list.indexOf(c)); }); chips.appendChild(b); });
  }
  function menu() { setChips(D.menu, pickMenu); }
  function contactCard(text) {
    var card = el('div', 'msg bot card');
    if (text) card.appendChild(el('p', '', text));
    var a = el('a', 'btn btn-wa', D.wa); a.href = 'https://wa.me/' + D.wa_no + '?text=' + encodeURIComponent(text || 'Hello HydroSoul'); a.target = '_blank'; a.rel = 'noopener';
    var b = el('a', 'btn btn-outline', D.call); b.href = 'tel:' + D.tel;
    var row = el('div', 'row'); row.appendChild(a); row.appendChild(b); card.appendChild(row);
    log.appendChild(card); scroll();
  }
  function answer(key) { bot(D[key], function () { if (key === 'human' || key === 'fallback') contactCard(''); bot(D.more, menu); }); }
  function startPlan() { plan = {}; bot(D.plan_q1, function () { setChips(D.plan_o1, function (c) { plan.p = c; bot(D.plan_q2, function () { setChips(D.plan_o2, function (c2) { plan.a = c2; bot(D.plan_q3, function () { plan.waitLoc = true; input.focus(); }); }); }); }); }); }
  function finishPlan(loc) {
    plan.l = loc; plan.waitLoc = false;
    bot(D.plan_done, function () {
      var msg = D.plan_card + '\n' + D.k_plan + ': ' + plan.p + '\n' + D.k_area + ': ' + plan.a + '\n' + D.k_loc + ': ' + plan.l;
      var card = el('div', 'msg bot card');
      card.appendChild(el('strong', '', D.plan_card));
      [[D.k_plan, plan.p], [D.k_area, plan.a], [D.k_loc, plan.l]].forEach(function (r) { var p = el('p', 'kv'); p.appendChild(el('span', '', r[0])); p.appendChild(el('b', '', r[1])); card.appendChild(p); });
      var a = el('a', 'btn btn-wa', D.wa); a.href = 'https://wa.me/' + D.wa_no + '?text=' + encodeURIComponent(msg); a.target = '_blank'; a.rel = 'noopener';
      card.appendChild(a); log.appendChild(card); scroll();
      if (window.hsSound) window.hsSound('chime');
      bot(D.more, menu);
    });
  }
  function pickMenu(c, i) { [startPlan, function () { answer('services'); }, function () { answer('price'); }, function () { answer('how'); }, function () { answer('human'); }][i](); }
  function intent(t) {
    t = t.toLowerCase(); var best = 'fallback', score = 0;
    Object.keys(D.kw).forEach(function (k) { var s = 0; D.kw[k].forEach(function (w) { if (t.indexOf(w) > -1) s++; }); if (s > score) { score = s; best = k; } });
    return best;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var t = input.value.trim(); if (!t) return; input.value = ''; user(t); chips.innerHTML = '';
    if (plan && plan.waitLoc) return finishPlan(t);
    var k = intent(t); if (k === 'find' && /survey|book|plan|ബുക്ക്/.test(t.toLowerCase())) k = 'find';
    answer(k);
  });
  function open(o) {
    panel.hidden = !o; fab.setAttribute('aria-expanded', o ? 'true' : 'false'); document.body.classList.toggle('ai-open', o);
    if (o && !started) { started = true; bot(D.hello, menu); }
    if (o) setTimeout(function () { input.focus(); }, 200);
  }
  fab.addEventListener('click', function () { open(panel.hidden); if (window.hsSound) window.hsSound('drop'); });
  panel.querySelector('.ai-x').addEventListener('click', function () { open(false); fab.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) open(false); });
  // gentle nudge bubble after 12s, once per visit
  var nudged = false; try { nudged = sessionStorage.getItem('hs-nudge') === '1'; } catch (e) {}
  if (!nudged) setTimeout(function () { if (panel.hidden) { fab.classList.add('nudge'); try { sessionStorage.setItem('hs-nudge', '1'); } catch (e) {} setTimeout(function () { fab.classList.remove('nudge'); }, 7000); } }, 12000);
})();

/* ---- v6: Instagram official embeds, loaded only when the section is visible ---- */
(function () {
  var grid = document.querySelector('[data-ig]');
  if (!grid) return;
  function load() {
    if (window.instgrm) { window.instgrm.Embeds.process(); return; }
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.instagram.com/embed.js';
    s.onload = function () { grid.classList.add('ig-live'); };
    document.body.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '400px' });
    io.observe(grid);
  } else load();
})();
