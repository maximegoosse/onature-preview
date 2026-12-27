/* O'Nature v2 · small, optional enhancements. Every page stays readable without JavaScript. */
(function () {
  document.documentElement.classList.add('js');

  // Floating WhatsApp button: appears once the hero is scrolled past
  var fab = document.querySelector('.fab');
  if (fab) {
    var onScroll = function () { fab.classList.toggle('show', window.scrollY > window.innerHeight * 0.7); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Prices: Abonnement / Achat toggle (without JS both groups are shown)
  document.querySelectorAll('[data-toggle]').forEach(function (box) {
    var btns = box.querySelectorAll('button[data-show]');
    var groups = document.querySelectorAll(box.getAttribute('data-toggle'));
    function show(id) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-show') === id)); });
      groups.forEach(function (g) { g.hidden = g.id !== id; });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-show')); }); });
    box.hidden = false;
    show(btns[0].getAttribute('data-show'));
  });

  // Household water calculator: price of a pack x packs per WEEK, result per month
  // (Maxime 2026-12-27). Month = 52 weeks / 12, not 4 weeks, so month and year agree.
  var calc = document.getElementById('calc');
  if (calc) {
    var el = function (id) { return document.getElementById(id); };
    var pr = el('c-price'), pk = el('c-packs'), err = el('c-err');
    var monthly = Number(calc.getAttribute('data-monthly'));
    var nf = function (n) { return Math.round(n).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' '); };
    var set = function (id, txt) { el(id).textContent = txt; };
    var update = function () {
      var price = parseFloat(pr.value), qty = parseFloat(pk.value), ok = price > 0 && qty > 0;
      err.hidden = ok || (!pr.value && !pk.value);
      if (!ok) { set('c-month', '— FCFA / mois'); set('c-year', 'Remplissez les deux champs.'); set('c-vs', 'Avec O’Nature : ' + nf(monthly) + ' FCFA par mois, de l’eau pure à volonté pour toute la famille.'); return; }
      var year = price * qty * 52, m = Math.round(year / 12);
      set('c-month', nf(m) + ' FCFA / mois');
      set('c-year', 'soit ' + nf(year) + ' FCFA par an');
      set('c-vs', 'Avec O’Nature : ' + nf(monthly) + ' FCFA par mois, de l’eau pure à volonté.' + (m > monthly ? ' Vous économisez ' + nf(m - monthly) + ' FCFA chaque mois.' : ' Rien à acheter, rien à porter.'));
    };
    [pr, pk].forEach(function (x) { x.addEventListener('input', update); });
    update();
  }
})();

/* Phones: bring the current category into view in the top strip */
(function () {
  var on = document.querySelector('.cats a.on');
  if (on && window.innerWidth < 768) {
    var strip = on.parentNode;
    strip.scrollLeft = on.offsetLeft - 20;
  }
})();

/* Business calculator: water jugs vs fountain */
(function () {
  var box = document.getElementById('calc-pro');
  if (!box) return;
  var n = document.getElementById('j-count'), p = document.getElementById('j-price'), err = document.getElementById('j-err'), wa = document.getElementById('j-wa');
  var nf = function (x) { return Math.round(x).toLocaleString('fr-FR').replace(/[  ]/g, ' '); };
  var set = function (id, t) { document.getElementById(id).textContent = t; };
  var update = function () {
    var count = parseFloat(n.value), price = parseFloat(p.value), ok = count > 0 && price > 0;
    err.hidden = ok || (!n.value && !p.value);
    if (!ok) {  // a field was emptied: never leave an old result (or an old WhatsApp text) on screen
      Object.keys(init).forEach(function (id) { set(id, init[id]); });
      wa.href = wa0;
      return;
    }
    var m = count * price;
    set('j-month', nf(m) + ' FCFA / mois');
    set('j-year', 'soit ' + nf(m * 12) + ' FCFA par an');
    set('j-kg', nf(count * 19) + ' kg / mois');
    set('j-save', m > 60000 ? 'Soit jusqu’à ' + nf(m - 60000) + ' FCFA d’économie par mois, entretien inclus.' : 'Installation, entretien et cartouches inclus. Plus rien à porter.');
    wa.href = 'https://wa.me/2250508256791?text=' + encodeURIComponent('Bonjour, nous achetons ' + count + ' bonbonnes par mois (environ ' + nf(m) + ' FCFA). Je voudrais un devis fontaine pour mon entreprise.\nEntreprise : \nCommune : \nNombre de personnes : ');
  };
  var init = {}, wa0 = wa.href;
  ['j-month', 'j-year', 'j-kg', 'j-save'].forEach(function (id) { init[id] = document.getElementById(id).textContent; });
  [n, p].forEach(function (el) { el.addEventListener('input', update); });
})();

/* Tracking (Google Analytics, Google Ads, Meta Pixel), cookie choice and campaign reference.
   - codes come from tracking.json through <meta name="on-track">; without it: no banner, no cookie, nothing sent
   - nothing loads from Google or Meta before "OK pour moi"; codes work on onature-abidjan.com only
   - data-demo (test link): the banner works, events only go to the browser console
   - ?ref=X or ?utm_campaign=X is remembered for the visit and added to every WhatsApp message (" · réf : X", after the first sentence)
   - our own events never carry the WhatsApp text; GA4 Enhanced measurement (ON, Maxime 2026-12-27) does record clicked links,
     calculator figures included: the privacy page says so, keep both in step */
(function () {
  var meta = document.querySelector('meta[name="on-track"]'), d = meta ? meta.dataset : null;
  // a yes to visit statistics is not a yes to advertising cookies: once a Google Ads or Meta code is filled in, visitors are asked again
  var pub = !!(d && (d.ads || d.pixel)), KEY = pub ? 'on_cookies_pub' : 'on_cookies';
  var demo = !!(d && d.demo), live = !!(d && !demo && /(^|\.)onature-abidjan\.com$/.test(location.hostname)), started = false, choice = null;
  function save(v) { choice = v; try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} }
  try { choice = localStorage.getItem(KEY); } catch (e) {}

  function load(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
  function start() {
    if (started) return;
    started = true;
    if (demo) { console.info('[suivi démo] page_view', location.pathname); return; }
    if (d.ga4 || d.ads) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      if (d.ga4) window.gtag('config', d.ga4);
      if (d.ads) window.gtag('config', d.ads);
      load('https://www.googletagmanager.com/gtag/js?id=' + (d.ga4 || d.ads));
    }
    if (d.pixel) {
      var f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
      load('https://connect.facebook.net/en_US/fbevents.js');
      f('set', 'autoConfig', false, d.pixel); // no automatic reading of buttons and page text
      f('init', d.pixel);
      f('track', 'PageView');
    }
  }
  function contact(kind, offer, ref) {
    if (!started) return;
    var p = { page_path: location.pathname, offer: offer, campaign_ref: ref };
    if (demo) { console.info('[suivi démo] ' + kind, JSON.stringify(p)); return; }
    if (d.ga4) window.gtag('event', kind, { send_to: d.ga4, page_path: p.page_path, offer: offer, campaign_ref: ref });
    if (d.ads && d.label && kind === 'whatsapp_click') window.gtag('event', 'conversion', { send_to: d.ads + '/' + d.label });
    if (d.pixel) window.fbq('track', 'Contact', { content_name: offer || location.pathname, content_category: kind });
  }

  function ask() {
    if (document.querySelector('.cookie-box')) return;
    var box = document.createElement('section'), priv = document.querySelector('.foot-legal a[href*="confidentialite"]');
    box.className = 'cookie-box';
    box.setAttribute('aria-label', 'Choix des cookies');
    box.innerHTML = '<p><b>Un meilleur site, grâce à vous.</b><br>' + (pub ? 'Des cookies Google et Meta nous aident à l\'améliorer et à mesurer nos publicités.' : 'Des cookies Google nous aident à l\'améliorer.') +
      ' Vous pouvez changer d\'avis à tout moment. <a class="link">En savoir plus</a></p>' +
      '<div class="cookie-btns"><button type="button" class="btn btn-out" data-v="non">Non merci</button><button type="button" class="btn" data-v="oui">OK pour moi</button></div>';
    if (priv) box.querySelector('a').href = priv.getAttribute('href') + '#cookies';
    box.addEventListener('click', function (e) {
      var v = e.target.getAttribute('data-v');
      if (!v) return;
      save(v); box.remove();
      if (v === 'oui') start();
    });
    document.body.appendChild(box);
  }
  if (demo || live) {
    if (choice === 'oui') start(); else if (choice !== 'non') ask();
    var reset = document.querySelector('[data-cookies]');
    if (reset) reset.addEventListener('click', function () {
      save(null);
      document.cookie.split(';').forEach(function (c) { // forget the Google and Meta cookies already set
        var n = c.split('=')[0].trim();
        if (/^(_ga|_gid|_gcl|_fbp|_fbc)/.test(n)) ['', '; domain=.onature-abidjan.com'].forEach(function (dom) { document.cookie = n + '=; Max-Age=0; path=/' + dom; });
      });
      location.reload();
    });
  }

  var ref = '';
  try {
    var q = new URLSearchParams(location.search);
    ref = (q.get('ref') || q.get('utm_campaign') || '').replace(/[^\w\- ]/g, '').slice(0, 40);
    if (ref) sessionStorage.setItem('on_ref', ref); else ref = sessionStorage.getItem('on_ref') || '';
  } catch (e) {}
  document.addEventListener('on:lead', function () { contact('form_sent', '', ref); }); // the fact only, never the form content
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href'), isWa = href.indexOf('wa.me') > -1, isTel = href.indexOf('tel:') === 0;
    if (!isWa && !isTel) return;
    var box = a.closest('[data-offer]');
    var offer = box ? box.getAttribute('data-offer') : '';
    if (isWa && ref && href.indexOf('r%C3%A9f%20%3A') === -1) {
      // after the first sentence, so the empty fields stay at the end where the cursor lands
      var tag = encodeURIComponent(' · réf : ' + ref), nl = href.indexOf('%0A');
      if (href.indexOf('?text=') === -1) href += '?text=' + encodeURIComponent('Bonjour');
      a.setAttribute('href', nl > -1 ? href.slice(0, nl) + tag + href.slice(nl) : href + tag);
    }
    contact(isWa ? 'whatsapp_click' : 'phone_click', offer, ref);
  }, true);
})();

// Contact page: "Être recontacté". Second choice after WhatsApp; not an order. Sends to the Google Sheet (tools/formulaire-apps-script.gs).
(function () {
  var form = document.getElementById('demande');
  if (!form) return;
  form.hidden = false;
  var err = form.querySelector('.lead-err'), btn = form.querySelector('button[type=submit]'), f = form.elements, demo = !!form.dataset.demo;
  function fail(msg, field) {
    err.textContent = msg; err.hidden = false;
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  }
  function phoneOk(v) {
    var n = v.replace(/\D/g, ''), abroad = /^\s*(\+|00)/.test(v);
    return abroad ? n.length >= 8 && n.length <= 15 : n.length === 10 || (n.length === 13 && n.indexOf('225') === 0);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    err.hidden = true;
    ['nom', 'telephone', 'commune', 'profil'].forEach(function (k) { f[k].removeAttribute('aria-invalid'); });
    if (!f.nom.value.trim()) return fail('Indiquez votre nom.', f.nom);
    if (!phoneOk(f.telephone.value)) return fail('Vérifiez votre numéro : 10 chiffres, ou +indicatif depuis un autre pays.', f.telephone);
    if (!f.commune.value.trim()) return fail('Indiquez votre commune.', f.commune);
    if (!f.profil.value) return fail('Choisissez maison, entreprise ou hôtel.', f.profil);
    var body = new URLSearchParams();
    ['nom', 'telephone', 'commune', 'profil', 'site'].forEach(function (k) { body.set(k, f[k].value.trim()); });
    try { body.set('ref', sessionStorage.getItem('on_ref') || ''); } catch (x) {}
    btn.disabled = true; btn.textContent = 'Envoi en cours…';
    var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 25000);
    var sent = demo ? Promise.resolve({ ok: true })
      : fetch(form.dataset.endpoint, { method: 'POST', body: body, signal: stop ? stop.signal : undefined }).then(function (r) { return r.json(); });
    sent.then(function (r) {
      if (!r || !r.ok) throw new Error('refused');
      var ok = document.createElement('div');
      ok.className = 'lead-form lead-ok'; ok.tabIndex = -1; ok.setAttribute('role', 'status');
      ok.innerHTML = '<h2>Merci, c\'est bien reçu.</h2><p>Nous vous recontactons sur WhatsApp ou par téléphone.</p>' + (demo ? '<p><b>Page de test\u00a0: rien n\'a été envoyé.</b></p>' : '');
      form.replaceWith(ok); ok.focus();
      document.dispatchEvent(new CustomEvent('on:lead'));
    }).catch(function () { // never let a request disappear in silence: offer WhatsApp with the text ready
      btn.disabled = false; btn.textContent = 'Être recontacté';
      fail('L\'envoi n\'a pas marché. ');
      var a = document.createElement('a');
      a.className = 'link'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Envoyer sur WhatsApp';
      a.href = 'https://wa.me/2250508256791?text=' + encodeURIComponent('Bonjour O\'Nature, je voudrais être recontacté.\nNom : ' + f.nom.value.trim() + '\nCommune : ' + f.commune.value.trim() + '\nPour : ' + f.profil.value);
      err.appendChild(a);
    }).then(function () { clearTimeout(timer); });
  });
})();

// Home: "Le parcours de l'eau" (scroll story). Without JS the glass shows clean water and the steps read as a list.
(function () {
  var sec = document.getElementById('parcours');
  if (!sec) return;
  var steps = [].slice.call(sec.querySelectorAll('.wp-step'));
  var water = sec.querySelector('.wp-water');
  var pts = [].slice.call(sec.querySelectorAll('.wp-pt'));
  var now = sec.querySelector('.wp-now-n');
  var rail = [].slice.call(sec.querySelectorAll('.wp-rail li'));
  var nav = document.querySelector('.nav');
  // water colour at each step: muddy -> clear
  var stops = [[143,109,63],[168,147,102],[176,178,140],[196,224,232],[214,236,250],[220,239,255]];
  function mix(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); }
  var ticking = false;
  function update() {
    ticking = false;
    if (nav) sec.style.setProperty('--navh', nav.offsetHeight + 'px');
    // f = which step sits at the reading line (0.5 of the screen), as a fraction between step centres
    var mid = window.innerHeight * 0.5, c0 = [], f = 0;
    steps.forEach(function (st) { var r = st.getBoundingClientRect(); c0.push(r.top + r.height / 2); });
    if (mid >= c0[c0.length - 1]) f = steps.length - 1;
    else for (var i = 0; i < c0.length - 1; i++) {
      if (mid >= c0[i] && mid < c0[i + 1]) { f = i + (mid - c0[i]) / (c0[i + 1] - c0[i]); break; }
    }
    var k = Math.floor(f), c = mix(stops[k], stops[Math.min(k + 1, stops.length - 1)], f - k);
    water.style.fill = 'rgb(' + c.join(',') + ')';
    pts.forEach(function (g) {
      var out = +g.getAttribute('data-out');
      g.style.opacity = Math.max(0, Math.min(1, (out - f) / 0.7));
    });
    var idx = Math.round(f);
    now.textContent = steps[idx].getAttribute('data-label');
    rail.forEach(function (li, j) { li.classList.toggle('on', j < idx); });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  update();
})();
