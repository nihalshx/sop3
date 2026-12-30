import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './style.css';
import { products, byId, money, pctOff, collections, PROMO, FREE_SHIP } from './data.js';
import { initOffer, openOffer } from './offer.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = document.body.dataset.page;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- store ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const store = {
  cart: load('vybe-cart', []),
  wish: load('vybe-wish', []),
  promo: load('vybe-promo', false),
};
const cartCount = () => store.cart.reduce((n, i) => n + i.qty, 0);
const cartSubtotal = () => store.cart.reduce((n, i) => n + byId(i.id).price * i.qty, 0);
const cartDiscount = () => (store.promo ? (cartSubtotal() * PROMO.pct) / 100 : 0);

function addToCart(id, size = 'M', qty = 1) {
  const line = store.cart.find((i) => i.id === id && i.size === size);
  if (line) line.qty += qty; else store.cart.push({ id, size, qty });
  save('vybe-cart', store.cart);
  syncCart();
  openDrawer();
}
function setQty(idx, qty) {
  if (qty <= 0) store.cart.splice(idx, 1); else store.cart[idx].qty = qty;
  save('vybe-cart', store.cart);
  syncCart();
}
function toggleWish(id) {
  const i = store.wish.indexOf(id);
  if (i >= 0) store.wish.splice(i, 1); else store.wish.push(id);
  save('vybe-wish', store.wish);
  syncWish();
  toast(i >= 0 ? 'Removed from wishlist' : 'Saved to wishlist');
}
export function applyPromo(code) {
  if (String(code).trim().toUpperCase() !== PROMO.code) return false;
  store.promo = true;
  save('vybe-promo', true);
  syncCart();
  return true;
}

/* ---------- icons ---------- */
const ic = {
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.500 3 14.500 0 18M12 3c-3 3.500-3 14.500 0 18"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5" stroke-linecap="round"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900"><path d="M12 20s-7-4.400-9-9.200C1.700 7.400 3.800 4.500 7 4.500c2 0 3.600 1.100 5 3 1.400-1.900 3-3 5-3 3.200 0 5.300 2.900 4 6.300-2 4.800-9 9.200-9 9.200z" stroke-linejoin="round"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900"><rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M8.500 9a3.500 3.500 0 007 0" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 32 32" class="spark"><path fill="currentColor" d="M16 0l3 10.500L27.300 4.700 21.500 13 32 16l-10.500 3 5.800 8.300-8.300-5.800L16 32l-3-10.500-8.300 5.800L10.500 19 0 16l10.500-3-5.800-8.300L13 10.500z"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l14 14M19 5L5 19" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const stars = (n) => `<span class="stars" aria-label="${n} out of 5 stars">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;

/* ---------- product cards ---------- */
function badges(p) {
  const b = [];
  if (p.compareAt) b.push(`<span class="badge badge--sale">-${pctOff(p)}%</span>`);
  if (p.tags.includes('new')) b.push('<span class="badge badge--new">New</span>');
  if (p.tags.includes('best')) b.push('<span class="badge">Best Seller</span>');
  return `<div class="badges">${b.join('')}</div>`;
}
const priceHtml = (p) => `<span class="price">${money(p.price)}${p.compareAt ? `<s>${money(p.compareAt)}</s>` : ''}</span>`;
const wishBtn = (p) => `<button class="wish" data-wish="${p.id}" aria-label="Save ${p.name} to wishlist" aria-pressed="false">${ic.heart}</button>`;

function cardWide(p) {
  return `<article class="pcard-wide reveal">
    <a class="pcard-wide__img" href="/product.html?id=${p.id}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>
    <div class="pcard-wide__info">
      <a href="/product.html?id=${p.id}"><h3 title="${p.name}">${p.name}</h3></a>
      ${stars(p.rating)}<span class="rev">(${p.reviews} Reviews)</span>
      ${priceHtml(p)}
    </div>
    ${wishBtn(p)}
  </article>`;
}
function card(p) {
  return `<article class="pcard reveal">
    <div class="pcard__media ${p.bg === 'light' ? 'is-light' : ''}">
      <a href="/product.html?id=${p.id}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>
      ${badges(p)}${wishBtn(p)}
      <button class="quick" data-add="${p.id}">Quick add +</button>
    </div>
    <a href="/product.html?id=${p.id}"><h3 title="${p.name}">${p.name}</h3></a>
    <div class="pcard__meta">${stars(p.rating)}<span class="rev">(${p.reviews} Reviews)</span></div>
    ${priceHtml(p)}
  </article>`;
}
const sectionHead = (title, href) => `<div class="section-head reveal"><h2 class="h-lg">${title}</h2><a class="pill" href="${href}">See All</a></div>`;

/* ---------- layout ---------- */
const NAV = [['Men', 'men'], ['Women', 'women'], ['Kids', 'kids'], ['Featured', 'featured']];
const marqueeRow = (text, n = 10) => Array.from({ length: n }, () => `<span>${text}</span>${ic.star}`).join('');

function renderLayout() {
  const c = new URLSearchParams(location.search).get('c');
  $('#site-header').innerHTML = `
  ${page === 'home' ? '' : `<div class="announce"><div class="announce__track">${marqueeRow(`${PROMO.pct}% off your first order with code <b>${PROMO.code}</b> · Free shipping over $${FREE_SHIP}`, 6)}</div></div>`}
  <header class="header">
    <div class="wrap header__in">
      <button class="icon-btn only-m" id="menu-btn" aria-label="Open menu">${ic.menu}</button>
      <a class="logo" href="/" aria-label="VYBE home">VYBE</a>
      <nav class="nav" aria-label="Main">
        ${NAV.map(([l, k]) => `<a href="/collection.html?c=${k}" ${page === 'collection' && c === k ? 'aria-current="page"' : ''}>${l}</a>`).join('')}
      </nav>
      <div class="header__right">
        <button class="lang only-d" aria-label="Language: English">${ic.globe}<span>EN</span><small>▾</small></button>
        <button class="search-pill" id="search-btn">${ic.search}<span>Search</span></button>
        <a class="icon-btn" href="/wishlist.html" aria-label="Wishlist">${ic.heart}<b class="count" id="wish-count" hidden></b></a>
        <button class="icon-btn" id="cart-btn" aria-label="Open bag">${ic.bag}<b class="count" id="cart-count" hidden></b></button>
      </div>
    </div>
  </header>
  <div class="mnav" id="mnav" aria-hidden="true">
    <button class="icon-btn mnav__x" data-close-mnav aria-label="Close menu">${ic.x}</button>
    ${NAV.map(([l, k]) => `<a href="/collection.html?c=${k}">${l}</a>`).join('')}
    <a href="/collection.html?c=sale">Sale</a><a href="/about.html">About</a><a href="/contact.html">Contact</a>
  </div>
  <div class="search" id="search" aria-hidden="true">
    <div class="search__panel wrap">
      <div class="search__bar">${ic.search}<input id="search-input" type="search" placeholder="Search jackets, hoodies, knits…" aria-label="Search products" autocomplete="off"><button class="icon-btn" data-close-search aria-label="Close search">${ic.x}</button></div>
      <div class="search__results" id="search-results"></div>
    </div>
  </div>
  <div class="drawer" id="drawer" aria-hidden="true">
    <div class="drawer__backdrop" data-close-drawer></div>
    <aside class="drawer__panel" role="dialog" aria-label="Shopping bag">
      <div class="drawer__head"><h2>Your Bag</h2><button class="icon-btn" data-close-drawer aria-label="Close bag">${ic.x}</button></div>
      <div class="drawer__ship" id="drawer-ship"></div>
      <div class="drawer__items" id="drawer-items"></div>
      <div class="drawer__foot" id="drawer-foot"></div>
    </aside>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  $('#site-footer').innerHTML = `
  <footer class="footer">
    <div class="footer__band"><div class="announce__track">${marqueeRow('CATCH THE STYLE', 12)}</div></div>
    <div class="wrap footer__grid">
      <div>
        <a class="logo logo--inv" href="/">VYBE</a>
        <p>Loud outerwear and everyday heavy hitters, made in small drops.</p>
      </div>
      <div><h4>Shop</h4>${NAV.map(([l, k]) => `<a href="/collection.html?c=${k}">${l}</a>`).join('')}<a href="/collection.html?c=sale">Sale</a></div>
      <div><h4>Company</h4><a href="/about.html">About</a><a href="/contact.html">Contact</a><a href="/contact.html#faq">Shipping &amp; returns</a><a href="/contact.html#faq">FAQ</a></div>
      <div><h4>Account</h4><a href="/wishlist.html">Wishlist</a><a href="/cart.html">Bag</a><button class="linklike" data-open-offer>Get ${PROMO.pct}% off</button></div>
    </div>
    <div class="wrap footer__base"><span>© 2026 VYBE. Demo storefront — theme concept for Shopify.</span><span>Visa · Mastercard · Amex · PayPal · Shop Pay</span></div>
  </footer>`;
}

/* ---------- drawer / search / toast ---------- */
let toastTimer;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  gsap.killTweensOf(t);
  gsap.fromTo(t, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => gsap.to(t, { autoAlpha: 0, y: 20, duration: 0.3 }), 2200);
}
function openOverlay(el) { el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('lock'); }
function closeOverlay(el) { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); if (!$('.is-open[aria-hidden="false"]')) document.documentElement.classList.remove('lock'); }
function openDrawer() {
  openOverlay($('#drawer'));
  gsap.fromTo('.drawer__panel', { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: 'power3.out' });
  gsap.fromTo('.drawer .line', { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, stagger: 0.05, delay: 0.15, duration: 0.3 });
}
function closeDrawer() { gsap.to('.drawer__panel', { xPercent: 100, duration: 0.3, ease: 'power2.in', onComplete: () => closeOverlay($('#drawer')) }); }

function lineHtml(i, idx) {
  const p = byId(i.id);
  return `<div class="line">
    <a href="/product.html?id=${p.id}" class="line__img ${p.bg === 'light' ? 'is-light' : ''}"><img src="${p.img}" alt="${p.name}"></a>
    <div class="line__info">
      <a href="/product.html?id=${p.id}"><b>${p.name}</b></a>
      <span class="muted">Size ${i.size}</span>
      <div class="qty"><button data-qty="${idx}" data-d="-1" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-qty="${idx}" data-d="1" aria-label="Increase quantity">+</button></div>
    </div>
    <div class="line__price"><b>${money(p.price * i.qty)}</b><button class="linklike" data-qty="${idx}" data-d="-999">Remove</button></div>
  </div>`;
}
function totalsHtml() {
  const sub = cartSubtotal(); const disc = cartDiscount(); const ship = sub - disc >= FREE_SHIP || !sub ? 0 : 8;
  return `<div class="totals">
    <div><span>Subtotal</span><b>${money(sub)}</b></div>
    ${disc ? `<div class="totals__disc"><span>${PROMO.code} (−${PROMO.pct}%)</span><b>−${money(disc)}</b></div>` : ''}
    <div><span>Shipping</span><b>${ship ? money(ship) : 'Free'}</b></div>
    <div class="totals__sum"><span>Total</span><b>${money(sub - disc + ship)}</b></div>
  </div>`;
}
function syncCart() {
  const n = cartCount();
  const badge = $('#cart-count');
  badge.hidden = !n; badge.textContent = n;
  if (n) gsap.fromTo(badge, { scale: 1.6 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
  const left = FREE_SHIP - (cartSubtotal() - cartDiscount());
  $('#drawer-ship').innerHTML = n
    ? `<p>${left > 0 ? `You are <b>${money(left)}</b> away from free shipping` : 'You unlocked <b>free shipping</b>'}</p><div class="bar"><i style="width:${Math.min(100, 100 - (left / FREE_SHIP) * 100)}%"></i></div>`
    : '';
  $('#drawer-items').innerHTML = n
    ? store.cart.map(lineHtml).join('')
    : `<div class="empty"><p>Your bag is empty.</p><a class="btn" href="/collection.html?c=all">Start shopping</a></div>`;
  $('#drawer-foot').innerHTML = n
    ? `${store.promo ? '' : `<button class="promo-nudge" data-open-offer>${ic.star}<span>Unlock <b>${PROMO.pct}% off</b> this order</span></button>`}${totalsHtml()}<a class="btn btn--full" href="/cart.html">View bag &amp; checkout</a>`
    : '';
  if (page === 'cart') renderCart();
}
function syncWish() {
  const badge = $('#wish-count');
  badge.hidden = !store.wish.length; badge.textContent = store.wish.length;
  $$('[data-wish]').forEach((b) => {
    const on = store.wish.includes(b.dataset.wish);
    b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
  });
  if (page === 'wishlist') renderWishlist();
}
function runSearch(q) {
  const s = q.trim().toLowerCase();
  const hits = s ? products.filter((p) => `${p.name} ${p.cat} ${p.tags.join(' ')} ${p.desc}`.toLowerCase().includes(s)) : products.filter((p) => p.tags.includes('best'));
  $('#search-results').innerHTML = `<p class="muted">${s ? `${hits.length} result${hits.length === 1 ? '' : 's'} for “${q.replace(/[<>&]/g, '')}”` : 'Popular right now'}</p>
    <div class="search__grid">${hits.slice(0, 8).map((p) => `<a href="/product.html?id=${p.id}" class="hit"><span class="hit__img ${p.bg === 'light' ? 'is-light' : ''}"><img src="${p.img}" alt=""></span><b>${p.name}</b><span>${money(p.price)}</span></a>`).join('') || '<p>Nothing matched. Try “jacket” or “hoodie”.</p>'}</div>`;
}

function bindGlobal() {
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-add],[data-wish],[data-qty],[data-close-drawer],[data-close-search],[data-open-offer],[data-close-mnav],#cart-btn,#search-btn,#menu-btn');
    if (!t) return;
    if (t.dataset.add) { e.preventDefault(); addToCart(t.dataset.add); }
    else if (t.dataset.wish) { e.preventDefault(); toggleWish(t.dataset.wish); gsap.fromTo(t, { scale: 0.7 }, { scale: 1, duration: 0.4, ease: 'back.out(4)' }); }
    else if (t.dataset.qty) { const i = +t.dataset.qty; setQty(i, store.cart[i].qty + +t.dataset.d); }
    else if ('closeDrawer' in t.dataset) closeDrawer();
    else if ('closeSearch' in t.dataset) closeOverlay($('#search'));
    else if ('closeMnav' in t.dataset) closeOverlay($('#mnav'));
    else if ('openOffer' in t.dataset) { if ($('#drawer').classList.contains('is-open')) closeOverlay($('#drawer')); openOffer(); }
    else if (t.id === 'cart-btn') openDrawer();
    else if (t.id === 'menu-btn') { openOverlay($('#mnav')); gsap.fromTo('#mnav a', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.05 }); }
    else if (t.id === 'search-btn') { openOverlay($('#search')); runSearch(''); gsap.fromTo('.search__panel', { yPercent: -100 }, { yPercent: 0, duration: 0.4, ease: 'power3.out' }); $('#search-input').focus(); }
  });
  $('#search-input').addEventListener('input', (e) => runSearch(e.target.value));
  $('#search').addEventListener('click', (e) => { if (e.target.id === 'search') closeOverlay($('#search')); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('#drawer').classList.contains('is-open')) closeDrawer();
    ['#search', '#mnav'].forEach((s) => $(s).classList.contains('is-open') && closeOverlay($(s)));
  });
  const header = $('.header');
  const onScroll = () => header.classList.toggle('is-stuck', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

/* ---------- animations ---------- */
function marquees() {
  if (reduced) return;
  $$('.announce__track, .band__track').forEach((el) => {
    const dir = el.dataset.dir === 'r' ? 1 : -1;
    gsap.fromTo(el, { xPercent: dir > 0 ? -50 : 0 }, { xPercent: dir > 0 ? 0 : -50, duration: +el.dataset.speed || 40, ease: 'none', repeat: -1 });
  });
}
function reveals() {
  const els = $$('.reveal');
  if (reduced || !('IntersectionObserver' in window)) return;
  gsap.set(els, { autoAlpha: 0, y: 40 });
  const io = new IntersectionObserver((entries) => {
    const hit = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!hit.length) return;
    hit.forEach((el) => io.unobserve(el));
    gsap.to(hit, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true });
  }, { rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
}

/* ---------- pages ---------- */
const SLIDES = [
  { h: 'Get ready for new season with Vybe', p: 'Vybe brings something new this season, specially designed for every style you need.', cta: 'Explore items', href: '/collection.html?c=new', g: ['#a51d2d', '#c9523c', '#f7934d'] },
  { h: `Take ${PROMO.pct}% off your first order`, p: `Use code ${PROMO.code} at checkout. Stack it on sale pieces while the drop lasts.`, cta: 'Shop the sale', href: '/collection.html?c=sale', g: ['#7a1436', '#c23a4a', '#ff8a3c'] },
  { h: 'Best sellers are back in stock', p: 'The pieces that sold out twice have landed again, in every size.', cta: 'Shop best sellers', href: '/collection.html?c=best', g: ['#b02a1a', '#e0602c', '#ffb04a'] },
];
function renderHome() {
  $('#hero').innerHTML = `
    <h1 class="hero__title wrap" aria-label="Feel the vibes"><span>FEEL</span> <span>THE</span> <span>VIBES</span></h1>
    <div class="hero__stage">
      <div class="band"><div class="band__track" data-speed="30">${marqueeRow('CATCH THE STYLE', 14)}</div></div>
      <div class="hero__panel" id="hero-panel">
        <div class="wrap hero__in">
          <div class="hero__copy" id="hero-copy">
            <h2></h2><p></p><a class="btn" href="#"></a>
          </div>
          <a class="thumb thumb--a" href="/collection.html?c=new"><img src="/img/thumb-street.webp" alt="Street look in a yellow jacket"><span>New <b>Arrival</b></span></a>
          <a class="thumb thumb--b" href="/collection.html?c=new"><img src="/img/thumb-beach.webp" alt="Beach look in a yellow rain jacket"><span>New <b>Arrival</b></span></a>
          <button class="sticker" data-open-offer aria-label="Get ${PROMO.pct}% off — open offer">
            <svg viewBox="0 0 120 120" class="sticker__ring"><defs><path id="ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#ring">FIRST ORDER OFFER • TAP TO UNLOCK • FIRST ORDER OFFER • TAP • </textPath></text></svg>
            <span class="sticker__core"><b>${PROMO.pct}%</b>OFF</span>
          </button>
          <div class="dots" role="tablist" aria-label="Hero slides">${SLIDES.map((_, i) => `<button role="tab" aria-label="Slide ${i + 1}" data-slide="${i}"></button>`).join('')}</div>
        </div>
      </div>
      <div class="hero__modelwrap"><img class="hero__model" src="/img/hero-cut.webp" alt="Model in sunglasses and an oversized yellow puffer jacket" fetchpriority="high"></div>
    </div>`;

  let cur = -1; let auto;
  const setSlide = (i, instant) => {
    if (i === cur) return; cur = i;
    const s = SLIDES[i]; const copy = $('#hero-copy');
    $$('.dots button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
    const swap = () => { $('h2', copy).textContent = s.h; $('p', copy).textContent = s.p; const a = $('a', copy); a.textContent = s.cta; a.href = s.href; };
    const vars = { '--g1': s.g[0], '--g2': s.g[1], '--g3': s.g[2] };
    if (instant || reduced) { swap(); gsap.set('#hero-panel', vars); return; }
    gsap.to('#hero-panel', { ...vars, duration: 0.9 });
    gsap.timeline().to(copy.children, { autoAlpha: 0, y: 14, stagger: 0.04, duration: 0.2 }).add(swap).to(copy.children, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.4 });
  };
  const play = () => { clearInterval(auto); auto = setInterval(() => setSlide((cur + 1) % SLIDES.length), 6000); };
  setSlide(0, true); play();
  $('.dots').addEventListener('click', (e) => { const b = e.target.closest('[data-slide]'); if (b) { setSlide(+b.dataset.slide); play(); } });

  $('#new-arrival').innerHTML = `${sectionHead('New Arrival', '/collection.html?c=new')}<div class="grid-3">${products.filter((p) => p.tags.includes('new') && p.bg === 'light').map(cardWide).join('')}</div>`;
  $('#best-seller').innerHTML = `${sectionHead('Best Seller', '/collection.html?c=best')}<div class="grid-4">${products.filter((p) => p.tags.includes('best')).map(card).join('')}</div>`;
  $('#promo-banner').innerHTML = `<div class="promo reveal">
      <img src="/img/lookbook.webp" alt="Three friends in bright Vybe jackets" loading="lazy">
      <div class="promo__copy"><p class="eyebrow">Limited drop</p><h2 class="h-xl">${PROMO.pct}% off<br>your first order</h2><p>New here? Unlock the code and stack it on already marked-down pieces.</p>
      <div class="promo__cta"><button class="btn btn--light" data-open-offer>Unlock my ${PROMO.pct}%</button><a class="btn btn--ghost" href="/collection.html?c=sale">Shop sale</a></div></div>
    </div>`;
  const cats = [['Women', 'women', 'nova-moto-jacket'], ['Men', 'men', 'kato-windbreaker'], ['Kids', 'kids', 'milo-puffer-vest']];
  $('#categories').innerHTML = `${sectionHead('Shop by Category', '/collection.html?c=all')}<div class="grid-3">${cats.map(([l, k, id]) => `<a class="cat reveal" href="/collection.html?c=${k}"><img src="${byId(id).img}" alt="${l}" loading="lazy"><span><b>${l}</b>${ic.arrow}</span></a>`).join('')}</div>`;
  $('#perks').innerHTML = `<div class="perks">${[['Free shipping', `On every order over $${FREE_SHIP}`], ['30-day returns', 'Changed your mind? Send it back free'], ['Secure checkout', 'Shop Pay, cards and PayPal'], ['Small drops', 'Made in limited runs, never mass-dumped']].map(([a, b]) => `<div class="perk reveal">${ic.star}<b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
  $('#newsletter').innerHTML = `<div class="news reveal"><div><h2 class="h-lg">Get the drop before everyone else</h2><p class="muted">Early access, restock alerts and members-only codes.</p></div>
    <form class="news__form" id="news-form"><label class="sr" for="news-email">Email</label><input id="news-email" type="email" required placeholder="you@email.com"><button class="btn">Sign me up</button></form></div>`;
  $('#news-form').addEventListener('submit', (e) => { e.preventDefault(); e.target.reset(); toast('You are on the list'); });

  if (reduced) return;
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.hero__title span', { yPercent: 110, autoAlpha: 0, duration: 1, stagger: 0.12 })
    .from('.band', { scaleX: 0, transformOrigin: 'left', duration: 0.8 }, 0.2)
    .from('#hero-panel', { clipPath: 'inset(0 0 100% 0)', duration: 1 }, 0.3)
    .from('.hero__model', { yPercent: 18, autoAlpha: 0, duration: 1.2 }, 0.45)
    .from('.thumb', { scale: 0.6, autoAlpha: 0, duration: 0.7, stagger: 0.15, ease: 'back.out(1.8)' }, 1)
    .fromTo('#hero-copy > *', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.1 }, 1)
    .from('.sticker', { scale: 0, rotate: -120, duration: 0.9, ease: 'back.out(1.6)' }, 1.2)
    .from('.dots', { autoAlpha: 0, x: 20, duration: 0.5 }, 1.2);
  gsap.to('.sticker__ring', { rotate: 360, duration: 14, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
  gsap.to('.thumb--a', { y: -10, duration: 2.600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.thumb--b', { y: 10, duration: 3.100, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.hero__model', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  const stage = $('.hero__stage');
  const mx = gsap.quickTo('.hero__model', 'x', { duration: 0.8, ease: 'power3' });
  const ta = gsap.quickTo('.thumb--a', 'x', { duration: 1, ease: 'power3' });
  const tb = gsap.quickTo('.thumb--b', 'x', { duration: 1, ease: 'power3' });
  stage.addEventListener('pointermove', (e) => { const r = (e.clientX / innerWidth - 0.5); mx(r * 26); ta(r * -34); tb(r * -18); });
}

function renderCollection() {
  const params = new URLSearchParams(location.search);
  const key = collections[params.get('c')] ? params.get('c') : 'all';
  const col = collections[key];
  document.title = `${col.title} — VYBE`;
  $('#collection-head').innerHTML = `<p class="crumbs"><a href="/">Home</a> / ${col.title}</p><h1 class="h-xl">${col.title}</h1><p class="muted">${col.blurb}</p>`;
  $('#collection-body').innerHTML = `
    <div class="toolbar">
      <div class="chips" role="group" aria-label="Collections">${Object.entries(collections).map(([k, v]) => `<a class="chip" href="/collection.html?c=${k}" ${k === key ? 'aria-current="page"' : ''}>${v.title}</a>`).join('')}</div>
      <label class="sort">Sort <select id="sort"><option value="feat">Featured</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option><option value="az">Name A–Z</option></select></label>
    </div>
    <p class="muted" id="count"></p>
    <div class="grid-4" id="grid"></div>`;
  const draw = () => {
    const list = products.filter(col.filter);
    const s = $('#sort').value;
    if (s === 'lo') list.sort((a, b) => a.price - b.price);
    if (s === 'hi') list.sort((a, b) => b.price - a.price);
    if (s === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    $('#count').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
    $('#grid').innerHTML = list.map(card).join('');
    syncWish();
    if (!reduced) gsap.fromTo('#grid .pcard', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
  };
  $('#sort').addEventListener('change', draw);
  draw();
}

function renderProduct() {
  const p = byId(new URLSearchParams(location.search).get('id')) || products[3];
  document.title = `${p.name} — VYBE`;
  const sizes = p.cat === 'kids' ? ['4Y', '6Y', '8Y', '10Y', '12Y'] : ['XS', 'S', 'M', 'L', 'XL'];
  const views = ['50% 30%', '50% 0%', '50% 85%'];
  $('#product-body').innerHTML = `
    <p class="crumbs"><a href="/">Home</a> / <a href="/collection.html?c=${p.cat}">${collections[p.cat].title}</a> / ${p.name}</p>
    <div class="pdp">
      <div class="pdp__gallery">
        <div class="pdp__main ${p.bg === 'light' ? 'is-light' : ''}"><img id="pdp-img" src="${p.img}" alt="${p.name}">${badges(p)}</div>
        <div class="pdp__thumbs">${views.map((v, i) => `<button class="${p.bg === 'light' ? 'is-light' : ''}" data-view="${v}" aria-label="View ${i + 1}" ${i ? '' : 'aria-current="true"'}><img src="${p.img}" alt="" style="object-position:${v};${i ? 'transform:scale(1.8);transform-origin:' + v : ''}"></button>`).join('')}</div>
      </div>
      <div class="pdp__info">
        <h1 class="h-lg">${p.name}</h1>
        <div class="pcard__meta">${stars(p.rating)}<span class="rev">(${p.reviews} Reviews)</span></div>
        <div class="pdp__price">${priceHtml(p)}${p.compareAt ? `<span class="badge badge--sale">Save ${pctOff(p)}%</span>` : ''}</div>
        <button class="pdp__offer" data-open-offer>${ic.star}<span>First order? Take <b>${PROMO.pct}% off</b> — pay ${money(p.price * (1 - PROMO.pct / 100))} with code ${PROMO.code}</span></button>
        <p>${p.desc}</p>
        <fieldset class="opt"><legend>Color</legend><div class="swatches">${p.colors.map((c, i) => `<label><input type="radio" name="color" ${i ? '' : 'checked'}><span style="background:${c}"></span><span class="sr">Color ${i + 1}</span></label>`).join('')}</div></fieldset>
        <fieldset class="opt"><legend>Size</legend><div class="sizes">${sizes.map((s, i) => `<label><input type="radio" name="size" value="${s}" ${i === 2 ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></fieldset>
        <div class="pdp__buy">
          <div class="qty qty--lg"><button id="q-minus" aria-label="Decrease quantity">−</button><span id="q">1</span><button id="q-plus" aria-label="Increase quantity">+</button></div>
          <button class="btn btn--full" id="add">Add to bag — ${money(p.price)}</button>
          ${wishBtn(p)}
        </div>
        <ul class="pdp__perks"><li>Free shipping over $${FREE_SHIP}</li><li>Free 30-day returns</li><li>Ships in 1–2 business days</li></ul>
        <details open><summary>Details &amp; fit</summary><p>Relaxed, slightly oversized fit — take your usual size. Model is 5′9″ / 175 cm and wears size M.</p></details>
        <details><summary>Materials &amp; care</summary><p>Responsibly sourced fabrics. Machine wash cold, inside out. Do not tumble dry.</p></details>
        <details><summary>Shipping &amp; returns</summary><p>Standard delivery in 3–5 days. Returns are free within 30 days of delivery.</p></details>
      </div>
    </div>
    <div class="sticky-buy" id="sticky-buy"><span><b>${p.name}</b>${priceHtml(p)}</span><button class="btn" data-add="${p.id}">Add to bag</button></div>`;
  let q = 1;
  const upd = () => { $('#q').textContent = q; $('#add').textContent = `Add to bag — ${money(p.price * q)}`; };
  $('#q-minus').onclick = () => { q = Math.max(1, q - 1); upd(); };
  $('#q-plus').onclick = () => { q += 1; upd(); };
  $('#add').onclick = () => addToCart(p.id, $('input[name=size]:checked').value, q);
  $('.pdp__thumbs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    $$('.pdp__thumbs button').forEach((x) => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'true');
    const zoom = b.dataset.view !== views[0];
    gsap.to('#pdp-img', { scale: zoom ? 1.8 : 1, transformOrigin: b.dataset.view, duration: 0.6, ease: 'power3.out' });
  });
  const rel = products.filter((x) => x.id !== p.id && (x.cat === p.cat || x.tags.includes('best'))).slice(0, 4);
  $('#related').innerHTML = `${sectionHead('You may also like', `/collection.html?c=${p.cat}`)}<div class="grid-4">${rel.map(card).join('')}</div>`;
  ScrollTrigger.create({ trigger: '#add', start: 'bottom top', onEnter: () => $('#sticky-buy').classList.add('is-on'), onLeaveBack: () => $('#sticky-buy').classList.remove('is-on') });
  if (!reduced) {
    gsap.from('.pdp__main', { autoAlpha: 0, scale: 0.96, duration: 0.8, ease: 'power3.out' });
    gsap.from('.pdp__info > *', { autoAlpha: 0, y: 24, duration: 0.5, stagger: 0.05, delay: 0.15, ease: 'power3.out' });
  }
}

function renderCart() {
  const el = $('#cart-body'); if (!el) return;
  if (!store.cart.length) { el.innerHTML = `<div class="empty empty--page"><p>Your bag is empty — let’s fix that.</p><a class="btn" href="/collection.html?c=best">Shop best sellers</a></div>`; return; }
  el.innerHTML = `<div class="cart">
    <div class="cart__lines">${store.cart.map(lineHtml).join('')}</div>
    <aside class="cart__sum">
      <h2>Order summary</h2>
      ${store.promo ? `<p class="applied">${ic.star} Code <b>${PROMO.code}</b> applied — you save ${money(cartDiscount())}</p>` : `<form class="promo-form" id="promo-form"><label class="sr" for="promo-code">Promo code</label><input id="promo-code" placeholder="Promo code" autocomplete="off"><button class="btn btn--sm">Apply</button></form><button class="linklike" data-open-offer>No code? Get ${PROMO.pct}% off your first order</button>`}
      ${totalsHtml()}
      <button class="btn btn--full" id="checkout">Checkout</button>
      <p class="muted small">Taxes calculated at checkout. This is a demo store — no payment is taken.</p>
    </aside>
  </div>`;
  $('#promo-form')?.addEventListener('submit', (e) => { e.preventDefault(); toast(applyPromo($('#promo-code').value) ? `${PROMO.pct}% off applied` : 'That code is not valid'); });
  $('#checkout').onclick = () => toast('Demo store — checkout is switched off');
}

function renderWishlist() {
  const el = $('#wishlist-body'); if (!el) return;
  const list = store.wish.map(byId).filter(Boolean);
  el.innerHTML = list.length ? `<div class="grid-4">${list.map(card).join('')}</div>` : `<div class="empty empty--page"><p>Nothing saved yet. Tap the heart on any piece to keep it here.</p><a class="btn" href="/collection.html?c=all">Browse the drop</a></div>`;
  $$('[data-wish]', el).forEach((b) => { b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); });
  gsap.set($$('.reveal', el), { autoAlpha: 1, y: 0 });
}

function renderAbout() {
  $('#about-body').innerHTML = `
    <div class="about__hero reveal"><img src="/img/lookbook.webp" alt="Three friends in bright Vybe jackets"></div>
    <div class="about__cols">
      <p class="lead reveal">Vybe started with one yellow puffer and a simple idea: clothes should feel like the best song on your playlist. We design in small drops, cut generous shapes and never apologise for color.</p>
      <div class="reveal"><h3>Small drops</h3><p>Every piece is made in a limited run. When it is gone, it is gone — until you ask loudly enough for a restock.</p></div>
      <div class="reveal"><h3>Built to last</h3><p>Heavy fabrics, real hardware and seams that hold. Wear it hard, wash it cold, keep it for years.</p></div>
      <div class="reveal"><h3>For every body</h3><p>Men, women and kids lines share the same palette, so the whole crew can match — or clash on purpose.</p></div>
    </div>
    <div class="stats">${[['120k+', 'orders shipped'], ['4.9', 'average rating'], ['38', 'countries'], ['30 days', 'free returns']].map(([a, b]) => `<div class="reveal"><b>${a}</b><span>${b}</span></div>`).join('')}</div>
    <div class="center reveal"><a class="btn" href="/collection.html?c=all">Shop the drop</a></div>`;
}

function renderContact() {
  const faqs = [
    ['How long does shipping take?', 'Orders ship in 1–2 business days. Standard delivery takes 3–5 days; express arrives in 1–2.'],
    ['What is your return policy?', 'Returns are free within 30 days of delivery, as long as the piece is unworn with tags attached.'],
    ['How do I use my discount code?', `Enter ${PROMO.code} in the promo field on the bag page. It takes ${PROMO.pct}% off and stacks with sale prices.`],
    ['Do you ship internationally?', 'Yes — we ship to 38 countries. Duties are shown at checkout before you pay.'],
  ];
  $('#contact-body').innerHTML = `<div class="contact">
    <form class="form reveal" id="contact-form">
      <label>Name<input required name="name" autocomplete="name"></label>
      <label>Email<input required type="email" name="email" autocomplete="email"></label>
      <label>Order number <span class="muted">(optional)</span><input name="order"></label>
      <label>Message<textarea required rows="5" name="msg"></textarea></label>
      <button class="btn">Send message</button>
    </form>
    <div id="faq" class="reveal"><h2 class="h-md">Quick answers</h2>${faqs.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}
      <p class="muted">Support hours: Mon–Fri, 9am–6pm.</p></div>
  </div>`;
  $('#contact-form').addEventListener('submit', (e) => { e.preventDefault(); e.target.reset(); toast('Message sent — we reply within a day'); });
}

/* ---------- boot ---------- */
renderLayout();
({ home: renderHome, collection: renderCollection, product: renderProduct, cart: renderCart, wishlist: renderWishlist, about: renderAbout, contact: renderContact })[page]?.();
bindGlobal();
syncCart();
syncWish();
initOffer({ applyPromo, toast, promoActive: () => store.promo, reduced });
marquees();
reveals();
document.documentElement.classList.add('ready');
