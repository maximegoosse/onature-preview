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

  // Household water calculator: sachets (per day), bottle packs and bonbonnes (per month)
  var calc = document.getElementById('calc');
  if (calc) {
    var el = function (id) { return document.getElementById(id); };
    var t = el('c-type'), pr = el('c-price'), pk = el('c-packs'), err = el('c-err');
    var monthly = Number(calc.getAttribute('data-monthly'));
    var nf = function (n) { return Math.round(n).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' '); };
    var set = function (id, txt) { el(id).textContent = txt; };
    var LABELS = {
      sachet: ['Prix d’un sachet (FCFA)', 'Sachets achetés par jour, pour toute la famille'],
      pack: ['Prix d’un pack (FCFA)', 'Packs achetés par mois'],
      bonbonne: ['Prix d’une bonbonne (FCFA)', 'Bonbonnes achetées par mois']
    };
    var update = function () {
      var v = t.value.split('|'), mode = v[0], units = +v[1], grams = +v[2];
      set('c-price-l', LABELS[mode][0]); set('c-packs-l', LABELS[mode][1]);
      el('c-note').hidden = mode !== 'pack';
      var price = parseFloat(pr.value), qty = parseFloat(pk.value), ok = price > 0 && qty > 0;
      err.hidden = ok || (!pr.value && !pk.value);
      el('c-extra').hidden = !ok;
      if (!ok) { set('c-month', '— FCFA / mois'); set('c-year', 'Remplissez les deux champs.'); set('c-vs', 'Avec O’Nature : ' + nf(monthly) + ' FCFA par mois, de l’eau pure à volonté pour toute la famille.'); return; }
      var perMonth = mode === 'sachet' ? qty * 30 : qty, m = price * perMonth, n = perMonth * 12 * units;
      set('c-month', nf(m) + ' FCFA / mois');
      set('c-year', 'soit ' + nf(m * 12) + ' FCFA par an');
      if (mode === 'bonbonne') {
        set('c-extra-l', 'Et vous portez'); set('c-bottles', nf(qty * 19) + ' kg / mois'); set('c-kg', 'environ 19 kg d’eau par bonbonne');
      } else {
        set('c-extra-l', 'Et vous jetez'); set('c-bottles', nf(n) + (mode === 'sachet' ? ' sachets / an' : ' bouteilles / an'));
        set('c-kg', grams ? 'soit environ ' + nf(n * grams / 1000) + ' kg de plastique' : '');
      }
      set('c-vs', 'Avec O’Nature : ' + nf(monthly) + ' FCFA par mois, de l’eau pure à volonté.' + (m > monthly ? ' Vous économisez ' + nf(m - monthly) + ' FCFA chaque mois.' : ' Rien à acheter, rien à porter.'));
    };
    t.addEventListener('change', function () { pr.value = ''; pk.value = ''; update(); });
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

/* Click tracking + campaign reference.
   - every WhatsApp / phone click pushes {event, page, offer} to dataLayer, and fbq('track','Contact') once the Meta Pixel exists
   - ?ref=X or ?utm_campaign=X is remembered for the visit and added to every WhatsApp message (" · réf : X", after the first sentence) */
(function () {
  var ref = '';
  try {
    var q = new URLSearchParams(location.search);
    ref = (q.get('ref') || q.get('utm_campaign') || '').replace(/[^\w\- ]/g, '').slice(0, 40);
    if (ref) sessionStorage.setItem('on_ref', ref); else ref = sessionStorage.getItem('on_ref') || '';
  } catch (e) {}
  window.dataLayer = window.dataLayer || [];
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
    window.dataLayer.push({ event: isWa ? 'whatsapp_click' : 'phone_click', page: location.pathname, offer: offer, ref: ref });
    if (typeof window.fbq === 'function') window.fbq('track', 'Contact', { content_name: offer || location.pathname });
  }, true);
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
