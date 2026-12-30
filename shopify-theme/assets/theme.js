/* VYBE theme — GSAP animations, cart drawer (Shopify Ajax API), offer popup, wishlist */
(function () {
  'use strict';
  var V = window.VYBE || {};
  var gsap = window.gsap;
  if (gsap && window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = !gsap || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (cents) {
    var v = (cents / 100).toFixed(2);
    var fmt = V.moneyFormat || '${{amount}}';
    return fmt.replace(/\{\{\s*amount_no_decimals[^}]*\}\}/, Math.round(cents / 100)).replace(/\{\{\s*amount[^}]*\}\}/, v);
  };
  var store = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  var SPARK = '<svg viewBox="0 0 32 32" class="spark" aria-hidden="true"><path fill="currentColor" d="M16 0l3 10.5L27.3 4.7 21.5 13 32 16l-10.5 3 5.800 8.300-8.300-5.800L16 32l-3-10.500-8.300 5.800L10.500 19 0 16l10.500-3-5.800-8.300L13 10.500z"/></svg>';

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg;
    clearTimeout(toastTimer);
    if (gsap) {
      gsap.killTweensOf(t);
      gsap.fromTo(t, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 });
      toastTimer = setTimeout(function () { gsap.to(t, { autoAlpha: 0, y: 20, duration: 0.3 }); }, 2200);
    } else {
      t.style.visibility = 'visible'; t.style.opacity = 1;
      toastTimer = setTimeout(function () { t.style.visibility = 'hidden'; t.style.opacity = 0; }, 2200);
    }
  }

  /* ---------- overlays ---------- */
  function openOverlay(el) { el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('lock'); }
  function closeOverlay(el) {
    el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true');
    if (!$('.is-open[aria-hidden="false"]')) document.documentElement.classList.remove('lock');
  }

  /* ---------- cart ---------- */
  var cartState = null;
  function fetchCart() {
    return fetch(V.routes.cartGet, { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (c) { cartState = c; renderDrawer(); return c; });
  }
  function addToCart(id, qty) {
    return fetch(V.routes.cartAdd, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: [{ id: Number(id), quantity: qty || 1 }] })
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.description || j.message || 'Could not add to bag'); return j; }); })
      .then(fetchCart).then(openDrawer)
      .catch(function (e) { toast(e.message); });
  }
  function changeLine(key, qty) {
    return fetch(V.routes.cartChange, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id: key, quantity: qty })
    }).then(function (r) { return r.json(); }).then(function (c) {
      if (c.items) { cartState = c; renderDrawer(); } else { toast(c.description || 'Could not update bag'); }
      if (document.body.classList.contains('template-cart')) location.reload();
    });
  }
  function renderDrawer() {
    var c = cartState; if (!c || !$('#drawer')) return;
    var badge = $('#cart-count');
    if (badge) {
      badge.hidden = !c.item_count; badge.textContent = c.item_count;
      if (c.item_count && gsap) gsap.fromTo(badge, { scale: 1.6 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
    }
    var ship = '';
    if (c.item_count && V.freeShipping > 0) {
      var left = V.freeShipping - c.total_price;
      ship = '<p>' + (left > 0 ? 'You are <b>' + money(left) + '</b> away from free shipping' : 'You unlocked <b>free shipping</b>') + '</p><div class="bar"><i style="width:' + Math.max(0, Math.min(100, 100 - (left / V.freeShipping) * 100)) + '%"></i></div>';
    }
    $('#drawer-ship').innerHTML = ship;
    $('#drawer-items').innerHTML = c.item_count ? c.items.map(function (i) {
      return '<div class="line">' +
        '<a href="' + esc(i.url) + '" class="line__img">' + (i.image ? '<img src="' + esc(i.image) + '" alt="' + esc(i.product_title) + '" loading="lazy">' : '') + '</a>' +
        '<div class="line__info"><a href="' + esc(i.url) + '"><b>' + esc(i.product_title) + '</b></a>' +
        (i.variant_title ? '<span class="muted">' + esc(i.variant_title) + '</span>' : '') +
        '<div class="qty"><button type="button" data-line="' + esc(i.key) + '" data-q="' + (i.quantity - 1) + '" aria-label="Decrease quantity">−</button><span>' + i.quantity + '</span><button type="button" data-line="' + esc(i.key) + '" data-q="' + (i.quantity + 1) + '" aria-label="Increase quantity">+</button></div></div>' +
        '<div class="line__price"><b>' + money(i.final_line_price) + '</b><button type="button" class="linklike" data-line="' + esc(i.key) + '" data-q="0">Remove</button></div></div>';
    }).join('') : '<div class="empty"><p>Your bag is empty.</p><a class="btn" href="' + esc(V.routes.all) + '">Start shopping</a></div>';
    var unlocked = store.get('vybe-offer-unlocked', false);
    var offerHtml = '';
    if (V.offer && V.offer.enabled) {
      offerHtml = unlocked
        ? '<p class="drawer__note">' + SPARK + ' Code <b>' + esc(V.offer.code) + '</b> comes off at checkout</p>'
        : '<button type="button" class="promo-nudge" data-open-offer>' + SPARK + '<span>Unlock <b>' + V.offer.pct + '% off</b> this order</span></button>';
    }
    $('#drawer-foot').innerHTML = c.item_count
      ? offerHtml + '<div class="totals">' + (c.total_discount ? '<div class="totals__disc"><span>Discounts</span><b>−' + money(c.total_discount) + '</b></div>' : '') +
        '<div class="totals__sum"><span>Subtotal</span><b>' + money(c.total_price) + '</b></div></div>' +
        '<a class="btn btn--full" href="' + esc(V.routes.cart) + '">View bag &amp; checkout</a>'
      : '';
  }
  function openDrawer() {
    var d = $('#drawer'); if (!d) return;
    openOverlay(d);
    if (!reduced) {
      gsap.fromTo('.drawer__panel', { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: 'power3.out' });
      gsap.fromTo('.drawer .line', { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, stagger: 0.05, delay: 0.15, duration: 0.3 });
    }
  }
  function closeDrawer() {
    var d = $('#drawer');
    if (reduced) return closeOverlay(d);
    gsap.to('.drawer__panel', { xPercent: 100, duration: 0.3, ease: 'power2.in', onComplete: function () { closeOverlay(d); } });
  }

  /* ---------- wishlist ---------- */
  function wishList() { return store.get('vybe-wish', []); }
  function syncWish() {
    var list = wishList();
    var badge = $('#wish-count');
    if (badge) { badge.hidden = !list.length; badge.textContent = list.length; }
    $$('[data-wish]').forEach(function (b) {
      var on = list.indexOf(b.dataset.wish) >= 0;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    });
  }
  function toggleWish(handle) {
    var list = wishList(); var i = list.indexOf(handle);
    if (i >= 0) list.splice(i, 1); else list.push(handle);
    store.set('vybe-wish', list);
    syncWish();
    toast(i >= 0 ? 'Removed from wishlist' : 'Saved to wishlist');
    if ($('[data-wishlist]')) renderWishlist();
  }
  function renderWishlist() {
    var grid = $('[data-wishlist]'); if (!grid) return;
    var list = wishList();
    $('#wishlist-empty').hidden = !!list.length;
    if (!list.length) { grid.innerHTML = ''; return; }
    Promise.all(list.map(function (h) {
      return fetch(V.routes.root.replace(/\/$/, '') + '/products/' + encodeURIComponent(h) + '.js').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    })).then(function (items) {
      grid.innerHTML = items.filter(Boolean).map(function (p) {
        var v = p.variants[0];
        var single = p.variants.length === 1;
        return '<article class="pcard"><div class="pcard__media"><a href="' + esc(p.url) + '">' + (p.featured_image ? '<img src="' + esc(p.featured_image) + '" alt="' + esc(p.title) + '" loading="lazy">' : '') + '</a>' +
          '<button class="wish is-on" type="button" data-wish="' + esc(p.handle) + '" aria-label="Remove from wishlist" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 20s-7-4.400-9-9.200C1.700 7.400 3.800 4.500 7 4.500c2 0 3.600 1.100 5 3 1.400-1.900 3-3 5-3 3.200 0 5.300 2.900 4 6.300-2 4.800-9 9.200-9 9.200z" stroke-linejoin="round"/></svg></button>' +
          (p.available ? (single ? '<button class="quick" type="button" data-add="' + v.id + '">Quick add +</button>' : '<a class="quick" style="text-align:center" href="' + esc(p.url) + '">Choose options</a>') : '<button class="quick" type="button" disabled>Sold out</button>') +
          '</div><a href="' + esc(p.url) + '"><h3>' + esc(p.title) + '</h3></a><span class="price">' + money(p.price) + (p.compare_at_price > p.price ? '<s>' + money(p.compare_at_price) + '</s>' : '') + '</span></article>';
      }).join('');
    });
  }

  /* ---------- offer popup ---------- */
  var offerOpen = false; var tick; var lastFocus;
  function showStep(n) { var a = $('#offer-step-1'); var b = $('#offer-step-2'); if (a) a.hidden = n !== 1; if (b) b.hidden = n !== 2; }
  function countdown() {
    if (!$('#t-h')) return;
    var end = new Date(); end.setHours(23, 59, 59, 999);
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var run = function () {
      var s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      $('#t-h').textContent = pad(Math.floor(s / 3600));
      $('#t-m').textContent = pad(Math.floor((s % 3600) / 60));
      var sec = $('#t-s'); sec.textContent = pad(s % 60);
      if (!reduced) gsap.fromTo(sec, { y: -6, autoAlpha: 0.4 }, { y: 0, autoAlpha: 1, duration: 0.3 });
    };
    run(); clearInterval(tick); tick = setInterval(run, 1000);
  }
  function openOffer() {
    var el = $('#offer'); if (!el || offerOpen) return;
    offerOpen = true;
    try { sessionStorage.setItem('vybe-offer-seen', '1'); } catch (e) { /* ignore */ }
    lastFocus = document.activeElement;
    var unlocked = store.get('vybe-offer-unlocked', false);
    showStep(unlocked ? 2 : 1);
    el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('lock');
    countdown();
    if (!reduced) {
      if ($('#offer-fab')) gsap.to('#offer-fab', { scale: 0, duration: 0.2 });
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .fromTo('.offer__backdrop', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
        .fromTo('.offer__card', { autoAlpha: 0, y: 60, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.4)' }, 0.05)
        .fromTo('.offer__media img', { scale: 1.25 }, { scale: 1, duration: 1.2 }, 0.05)
        .fromTo('.offer__burst', { scale: 0, rotate: -90 }, { scale: 1, rotate: -12, duration: 0.7, ease: 'back.out(2)' }, 0.35)
        .fromTo('.offer__body [id^=offer-step]:not([hidden]) > *', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.06 }, 0.25);
      gsap.to('.offer__burst .spark', { rotate: 360, duration: 12, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
    }
    setTimeout(function () { var f = unlocked ? $('#offer-copy') : $('#offer-email'); if (f) f.focus({ preventScroll: true }); }, 350);
  }
  function closeOffer() {
    var el = $('#offer'); if (!el || !offerOpen) return;
    offerOpen = false; clearInterval(tick);
    var done = function () {
      el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true');
      if (!$('.is-open[aria-hidden="false"]')) document.documentElement.classList.remove('lock');
      if (!reduced && $('#offer-fab')) gsap.to('#offer-fab', { scale: 1, duration: 0.5, ease: 'back.out(2)' });
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (reduced) return done();
    gsap.timeline({ onComplete: done })
      .to('.offer__card', { autoAlpha: 0, y: 40, scale: 0.95, duration: 0.25, ease: 'power2.in' })
      .to('.offer__backdrop', { autoAlpha: 0, duration: 0.2 }, 0.05);
  }
  function confetti() {
    if (reduced) return;
    var card = $('.offer__card');
    var colors = ['#ff7a3c', '#ffd400', '#0b0b0b', '#c23a4a', '#ffffff'];
    for (var i = 0; i < 36; i += 1) {
      (function (d) {
        d.className = 'confetti'; d.style.background = colors[i % colors.length]; card.appendChild(d);
        var a = Math.random() * Math.PI * 2; var r = 120 + Math.random() * 260;
        gsap.fromTo(d, { x: 0, y: 0, scale: 1, rotate: 0 }, { x: Math.cos(a) * r, y: Math.sin(a) * r + 120, rotate: Math.random() * 720, scale: 0, duration: 1.1 + Math.random() * 0.6, ease: 'power2.out', onComplete: function () { d.remove(); } });
      })(document.createElement('i'));
    }
  }
  function markUnlocked() {
    store.set('vybe-offer-unlocked', true);
    // Shopify applies the code to this visitor's checkout when this URL is requested.
    fetch(V.routes.root.replace(/\/$/, '') + '/discount/' + encodeURIComponent(V.offer.code), { credentials: 'same-origin' }).catch(function () { /* applied at checkout manually */ });
    renderDrawer(); syncCartPageOffer();
  }
  function syncCartPageOffer() {
    var on = $('#cart-code-on'); var off = $('#cart-code-off'); if (!on || !off) return;
    var unlocked = store.get('vybe-offer-unlocked', false);
    on.hidden = !unlocked; off.hidden = unlocked;
  }
  function initOffer() {
    var el = $('#offer'); if (!el) return;
    el.addEventListener('click', function (e) { if (e.target.closest('[data-close-offer]')) closeOffer(); });
    var fab = $('#offer-fab');
    if (fab) {
      fab.addEventListener('click', openOffer);
      if (!reduced) {
        gsap.to('#offer-fab .spark', { rotate: 360, duration: 10, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
        gsap.to('#offer-fab', { y: -8, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
    }
    document.addEventListener('keydown', function (e) {
      if (!offerOpen) return;
      if (e.key === 'Escape') closeOffer();
      if (e.key === 'Tab') {
        var f = $$('button, a[href], input:not([type=hidden])', el).filter(function (n) { return n.offsetParent !== null; });
        var first = f[0]; var last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var form = $('#offer-form');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('#offer-email');
      if (!/^\S+@\S+\.\S+$/.test(input.value)) {
        $('#offer-err').textContent = 'Enter a valid email to unlock your code.';
        input.setAttribute('aria-invalid', 'true');
        if (!reduced) gsap.fromTo(input, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
        return;
      }
      // Subscribe through Shopify's customer form in the background.
      fetch(form.action, { method: 'POST', body: new FormData(form), credentials: 'same-origin' }).catch(function () { /* still show the code */ });
      markUnlocked();
      showStep(2); confetti();
      if (!reduced) gsap.fromTo('#offer-step-2 > *', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08 });
      $('#offer-copy').focus({ preventScroll: true });
    });
    var copy = $('#offer-copy');
    if (copy) copy.addEventListener('click', function () {
      var done = function () { $('span', copy).textContent = 'Copied'; toast(V.offer.code + ' copied'); };
      if (navigator.clipboard) navigator.clipboard.writeText(V.offer.code).then(done, done); else done();
    });
    if (V.offer.designMode) return; // never auto-open inside the theme editor
    var auto = function () {
      var seen = false; try { seen = !!sessionStorage.getItem('vybe-offer-seen'); } catch (e) { /* ignore */ }
      if (!seen && !store.get('vybe-offer-unlocked', false) && !$('.is-open[aria-hidden="false"]')) openOffer();
    };
    setTimeout(auto, (V.offer.delay || 5) * 1000);
    if (V.offer.exit) document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0) auto(); });
  }

  /* ---------- hero ---------- */
  function initHero() {
    var hero = $('[data-hero]'); if (!hero) return;
    var slides = []; try { slides = JSON.parse($('[data-hero-slides]', hero).textContent); } catch (e) { slides = []; }
    var copy = $('#hero-copy'); var cur = 0; var timer;
    var setSlide = function (i) {
      if (i === cur || !slides[i]) return; cur = i;
      var s = slides[i];
      $$('.dots button', hero).forEach(function (b, k) { b.setAttribute('aria-selected', k === i); });
      var swap = function () { $('h2', copy).textContent = s.h; $('p', copy).textContent = s.p; var a = $('a', copy); a.textContent = s.cta; a.href = s.href; };
      var vars = { '--g1': s.g[0], '--g2': s.g[1], '--g3': s.g[2] };
      if (reduced) { swap(); Object.keys(vars).forEach(function (k) { $('#hero-panel').style.setProperty(k, vars[k]); }); return; }
      gsap.to('#hero-panel', Object.assign({ duration: 0.9 }, vars));
      gsap.timeline().to(copy.children, { autoAlpha: 0, y: 14, stagger: 0.04, duration: 0.2 }).add(swap).to(copy.children, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.4 });
    };
    var play = function () { clearInterval(timer); if (slides.length > 1) timer = setInterval(function () { setSlide((cur + 1) % slides.length); }, 6000); };
    if (slides[0]) { var p = $('#hero-panel'); p.style.setProperty('--g1', slides[0].g[0]); p.style.setProperty('--g2', slides[0].g[1]); p.style.setProperty('--g3', slides[0].g[2]); }
    play();
    var dots = $('.dots', hero);
    if (dots) dots.addEventListener('click', function (e) { var b = e.target.closest('[data-slide]'); if (b) { setSlide(+b.dataset.slide); play(); } });
    if (reduced) return;
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.hero__title span', { yPercent: 110, autoAlpha: 0, duration: 1, stagger: 0.12 })
      .from('.band', { scaleX: 0, transformOrigin: 'left', duration: 0.8 }, 0.2)
      .from('#hero-panel', { clipPath: 'inset(0 0 100% 0)', duration: 1 }, 0.3)
      .from('.hero__model', { yPercent: 18, autoAlpha: 0, duration: 1.2 }, 0.45)
      .from('.thumb', { scale: 0.6, autoAlpha: 0, duration: 0.7, stagger: 0.15, ease: 'back.out(1.8)' }, 1)
      .fromTo('#hero-copy > *', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.1 }, 1);
    if ($('.sticker')) {
      tl.from('.sticker', { scale: 0, rotate: -120, duration: 0.9, ease: 'back.out(1.6)' }, 1.2);
      gsap.to('.sticker__ring', { rotate: 360, duration: 14, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
    }
    if (dots) tl.from('.dots', { autoAlpha: 0, x: 20, duration: 0.5 }, 1.2);
    if ($('.thumb--a')) gsap.to('.thumb--a', { y: -10, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    if ($('.thumb--b')) gsap.to('.thumb--b', { y: 10, duration: 3.1, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    if (window.ScrollTrigger) gsap.to('.hero__model', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    var mx = gsap.quickTo('.hero__model', 'x', { duration: 0.8, ease: 'power3' });
    $('.hero__stage', hero).addEventListener('pointermove', function (e) { mx((e.clientX / innerWidth - 0.5) * 26); });
  }

  /* ---------- product page ---------- */
  function initProduct() {
    var root = $('[data-product]'); if (!root) return;
    var product; try { product = JSON.parse($('[data-product-json]', root).textContent); } catch (e) { return; }
    var form = $('#product-form'); var idInput = $('input[name=id]', form); var addBtn = $('#add'); var q = 1;
    var current = function () { return product.variants.filter(function (v) { return String(v.id) === String(idInput.value); })[0] || product.variants[0]; };
    var paint = function () {
      var v = current();
      $('#q').textContent = q; $('#q-input').value = q;
      addBtn.disabled = !v.available;
      addBtn.textContent = v.available ? 'Add to bag — ' + money(v.price * q) : 'Sold out';
      $('#pdp-price').innerHTML = '<span class="price">' + money(v.price) + (v.compare_at_price > v.price ? '<s>' + money(v.compare_at_price) + '</s>' : '') + '</span>';
      var sp = $('#sticky-buy .price'); if (sp) sp.textContent = money(v.price);
      if (v.featured_image && $('#pdp-img')) { var img = $('#pdp-img'); img.removeAttribute('srcset'); img.src = v.featured_image.src; }
    };
    $('#q-minus').addEventListener('click', function () { q = Math.max(1, q - 1); paint(); });
    $('#q-plus').addEventListener('click', function () { q += 1; paint(); });
    form.addEventListener('change', function (e) {
      if (!e.target.matches('[data-option]')) return;
      var picked = $$('[data-option]:checked', form).sort(function (a, b) { return a.dataset.option - b.dataset.option; }).map(function (i) { return i.value; });
      var match = product.variants.filter(function (v) { return v.options.every(function (o, i) { return o === picked[i]; }); })[0];
      if (match) {
        idInput.value = match.id;
        var url = new URL(location.href); url.searchParams.set('variant', match.id); history.replaceState({}, '', url);
      }
      paint();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); addToCart(idInput.value, q); });
    var thumbs = $('.pdp__thumbs', root);
    if (thumbs) thumbs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-img]'); if (!b) return;
      $$('button', thumbs).forEach(function (x) { x.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'true');
      var img = $('#pdp-img'); if (!img) return;
      img.removeAttribute('srcset'); img.src = b.dataset.img;
      if (!reduced) gsap.fromTo(img, { autoAlpha: 0.4, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
    });
    var sticky = $('#sticky-buy');
    if (sticky && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { sticky.classList.toggle('is-on', !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }).observe(addBtn);
    if (!reduced) {
      gsap.from('.pdp__main', { autoAlpha: 0, scale: 0.96, duration: 0.8, ease: 'power3.out' });
      gsap.from('.pdp__info > *', { autoAlpha: 0, y: 24, duration: 0.5, stagger: 0.05, delay: 0.15, ease: 'power3.out' });
    }
    var rec = $('[data-recommendations]');
    if (rec && !rec.children.length) fetch(rec.dataset.url).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html'); var fresh = $('[data-recommendations]', doc);
      if (fresh && fresh.innerHTML.trim()) { rec.innerHTML = fresh.innerHTML; syncWish(); reveals(rec); }
    }).catch(function () { /* recommendations are optional */ });
  }

  /* ---------- global animations ---------- */
  function marquees() {
    if (reduced) return;
    $$('.announce__track, .band__track').forEach(function (el) {
      gsap.fromTo(el, { xPercent: 0 }, { xPercent: -50, duration: +el.dataset.speed || 40, ease: 'none', repeat: -1 });
    });
  }
  function reveals(root) {
    var els = $$('.reveal', root);
    if (reduced || !('IntersectionObserver' in window) || !els.length) return;
    gsap.set(els, { autoAlpha: 0, y: 40 });
    var io = new IntersectionObserver(function (entries) {
      var hit = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      if (!hit.length) return;
      hit.forEach(function (el) { io.unobserve(el); });
      gsap.to(hit, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true });
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- events ---------- */
  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-add],[data-wish],[data-line],[data-close-drawer],[data-close-search],[data-open-offer],[data-close-mnav],#cart-btn,#search-btn,#menu-btn');
      if (!t) return;
      if (t.dataset.add) { e.preventDefault(); addToCart(t.dataset.add, 1); }
      else if (t.dataset.wish) { e.preventDefault(); toggleWish(t.dataset.wish); if (!reduced) gsap.fromTo(t, { scale: 0.7 }, { scale: 1, duration: 0.4, ease: 'back.out(4)' }); }
      else if (t.dataset.line) changeLine(t.dataset.line, +t.dataset.q);
      else if ('closeDrawer' in t.dataset) closeDrawer();
      else if ('closeSearch' in t.dataset) closeOverlay($('#search'));
      else if ('closeMnav' in t.dataset) closeOverlay($('#mnav'));
      else if ('openOffer' in t.dataset) { if ($('#drawer') && $('#drawer').classList.contains('is-open')) closeOverlay($('#drawer')); openOffer(); }
      else if (t.id === 'cart-btn') { if (document.body.classList.contains('template-cart')) return; e.preventDefault(); openDrawer(); }
      else if (t.id === 'menu-btn') { openOverlay($('#mnav')); if (!reduced) gsap.fromTo('#mnav a', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.05 }); }
      else if (t.id === 'search-btn') { openOverlay($('#search')); if (!reduced) gsap.fromTo('.search__panel', { yPercent: -100 }, { yPercent: 0, duration: 0.4, ease: 'power3.out' }); $('#search-input').focus(); }
    });
    var search = $('#search');
    if (search) search.addEventListener('click', function (e) { if (e.target === search) closeOverlay(search); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if ($('#drawer') && $('#drawer').classList.contains('is-open')) closeDrawer();
      ['#search', '#mnav'].forEach(function (s) { var el = $(s); if (el && el.classList.contains('is-open')) closeOverlay(el); });
    });
    var header = $('.header');
    if (header) { var onScroll = function () { header.classList.toggle('is-stuck', scrollY > 20); }; addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
    var sort = $('#sort-by');
    if (sort) sort.addEventListener('change', function () { var url = new URL(location.href); url.searchParams.set('sort_by', sort.value); url.searchParams.delete('page'); location.href = url.toString(); });
  }

  function boot() {
    bind();
    initHero();
    initProduct();
    initOffer();
    syncWish();
    syncCartPageOffer();
    renderWishlist();
    marquees();
    reveals();
    fetchCart().catch(function () { /* cart API unavailable (e.g. theme editor preview) */ });
    document.documentElement.classList.add('ready');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
