import gsap from 'gsap';
import { PROMO, FREE_SHIP } from './data.js';

const SEEN = 'vybe-offer-seen';
let api; let opened = false; let tick; let lastFocus;
const $ = (s, r = document) => r.querySelector(s);

const spark = '<svg viewBox="0 0 32 32" class="spark"><path fill="currentColor" d="M16 0l3 10.500L27.300 4.700 21.500 13 32 16l-10.500 3 5.800 8.300-8.300-5.800L16 32l-3-10.500-8.300 5.800L10.500 19 0 16l10.500-3-5.800-8.300L13 10.500z"/></svg>';

function template() {
  return `
  <div class="offer" id="offer" aria-hidden="true">
    <div class="offer__backdrop" data-close-offer></div>
    <div class="offer__card" role="dialog" aria-modal="true" aria-labelledby="offer-title">
      <button class="offer__x" data-close-offer aria-label="Close offer">×</button>
      <div class="offer__media">
        <img src="/img/offer.webp" alt="Happy shopper in a yellow hoodie holding shopping bags">
        <div class="offer__burst">${spark}<span><b>${PROMO.pct}%</b>OFF</span></div>
        <div class="offer__strip"><div class="announce__track">${Array.from({ length: 8 }, () => `<span>FIRST ORDER OFFER</span>${spark}`).join('')}</div></div>
      </div>
      <div class="offer__body">
        <div id="offer-step-1">
          <p class="eyebrow">Welcome gift · today only</p>
          <h2 id="offer-title">Your first order is <em>${PROMO.pct}% off</em></h2>
          <p class="offer__sub">It even stacks on sale pieces. Drop your email and the code is yours instantly.</p>
          <div class="offer__timer" aria-label="Offer ends in"><span>Ends in</span><div><b id="t-h">00</b><i>hrs</i></div><div><b id="t-m">00</b><i>min</i></div><div><b id="t-s">00</b><i>sec</i></div></div>
          <form class="offer__form" id="offer-form" novalidate>
            <label class="sr" for="offer-email">Email address</label>
            <input id="offer-email" type="email" placeholder="Enter your email" autocomplete="email">
            <button class="btn btn--full">Unlock my ${PROMO.pct}% off</button>
            <p class="offer__err" id="offer-err" role="alert"></p>
          </form>
          <ul class="offer__perks"><li>Free shipping over $${FREE_SHIP}</li><li>Free 30-day returns</li><li>Unsubscribe anytime</li></ul>
          <button class="offer__no" data-close-offer>Maybe later</button>
        </div>
        <div id="offer-step-2" hidden>
          <p class="eyebrow">You’re in</p>
          <h2>Here’s your code</h2>
          <p class="offer__sub">We applied it to your bag already. Tap to copy if you want to keep it.</p>
          <button class="offer__code" id="offer-copy" aria-label="Copy code ${PROMO.code}"><b>${PROMO.code}</b><span>Copy</span></button>
          <a class="btn btn--full" href="/collection.html?c=sale">Shop the sale with ${PROMO.pct}% off</a>
          <button class="offer__no" data-close-offer>Keep browsing</button>
        </div>
      </div>
    </div>
  </div>
  <button class="fab" id="offer-fab" aria-label="Open ${PROMO.pct}% off offer">${spark}<span><b>${PROMO.pct}%</b>OFF</span></button>`;
}

function countdown() {
  const end = new Date(); end.setHours(23, 59, 59, 999);
  const pad = (n) => String(n).padStart(2, '0');
  const run = () => {
    const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    $('#t-h').textContent = pad(Math.floor(s / 3600));
    $('#t-m').textContent = pad(Math.floor((s % 3600) / 60));
    const sec = $('#t-s'); sec.textContent = pad(s % 60);
    if (!api.reduced) gsap.fromTo(sec, { y: -6, autoAlpha: 0.4 }, { y: 0, autoAlpha: 1, duration: 0.3 });
  };
  run(); clearInterval(tick); tick = setInterval(run, 1000);
}

function showStep(n) {
  $('#offer-step-1').hidden = n !== 1;
  $('#offer-step-2').hidden = n !== 2;
}

export function openOffer() {
  if (opened) return;
  opened = true;
  sessionStorage.setItem(SEEN, '1');
  lastFocus = document.activeElement;
  const el = $('#offer');
  showStep(api.promoActive() ? 2 : 1);
  el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('lock');
  countdown();
  gsap.to('#offer-fab', { scale: 0, duration: 0.2 });
  if (api.reduced) { gsap.set('.offer__backdrop, .offer__card', { autoAlpha: 1 }); }
  else {
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo('.offer__backdrop', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
      .fromTo('.offer__card', { autoAlpha: 0, y: 60, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.4)' }, 0.05)
      .fromTo('.offer__media img', { scale: 1.25 }, { scale: 1, duration: 1.2 }, 0.05)
      .fromTo('.offer__burst', { scale: 0, rotate: -90 }, { scale: 1, rotate: -12, duration: 0.7, ease: 'back.out(2)' }, 0.35)
      .fromTo('.offer__body [id^=offer-step]:not([hidden]) > *', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.06 }, 0.25);
    gsap.to('.offer__burst .spark', { rotate: 360, duration: 12, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
  }
  setTimeout(() => (api.promoActive() ? $('#offer-copy') : $('#offer-email'))?.focus({ preventScroll: true }), 350);
}

export function closeOffer() {
  if (!opened) return;
  opened = false;
  clearInterval(tick);
  const el = $('#offer');
  const done = () => {
    el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('lock');
    gsap.to('#offer-fab', { scale: 1, duration: 0.5, ease: 'back.out(2)' });
    lastFocus?.focus?.({ preventScroll: true });
  };
  if (api.reduced) return done();
  gsap.timeline({ onComplete: done })
    .to('.offer__card', { autoAlpha: 0, y: 40, scale: 0.95, duration: 0.25, ease: 'power2.in' })
    .to('.offer__backdrop', { autoAlpha: 0, duration: 0.2 }, 0.05);
}

function confetti() {
  if (api.reduced) return;
  const card = $('.offer__card');
  const colors = ['#ff7a3c', '#ffd400', '#0b0b0b', '#c23a4a', '#ffffff'];
  for (let i = 0; i < 36; i += 1) {
    const d = document.createElement('i');
    d.className = 'confetti';
    d.style.background = colors[i % colors.length];
    card.appendChild(d);
    const a = Math.random() * Math.PI * 2; const r = 120 + Math.random() * 260;
    gsap.fromTo(d, { x: 0, y: 0, scale: 1, rotate: 0 }, { x: Math.cos(a) * r, y: Math.sin(a) * r + 120, rotate: Math.random() * 720, scale: 0, duration: 1.1 + Math.random() * 0.6, ease: 'power2.out', onComplete: () => d.remove() });
  }
}

export function initOffer(deps) {
  api = deps;
  document.body.insertAdjacentHTML('beforeend', template());
  const el = $('#offer');

  el.addEventListener('click', (e) => { if (e.target.closest('[data-close-offer]')) closeOffer(); });
  $('#offer-fab').addEventListener('click', openOffer);
  document.addEventListener('keydown', (e) => {
    if (!opened) return;
    if (e.key === 'Escape') closeOffer();
    if (e.key === 'Tab') {
      const f = [...el.querySelectorAll('button, a[href], input')].filter((n) => n.offsetParent !== null);
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  $('#offer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#offer-email');
    if (!/^\S+@\S+\.\S+$/.test(input.value)) {
      $('#offer-err').textContent = 'Enter a valid email to unlock your code.';
      input.setAttribute('aria-invalid', 'true');
      if (!api.reduced) gsap.fromTo(input, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
      return;
    }
    api.applyPromo(PROMO.code);
    showStep(2);
    confetti();
    if (!api.reduced) gsap.fromTo('#offer-step-2 > *', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08 });
    $('#offer-copy').focus({ preventScroll: true });
  });
  $('#offer-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(PROMO.code); } catch { /* clipboard unavailable */ }
    $('#offer-copy span').textContent = 'Copied';
    api.toast(`${PROMO.code} copied`);
  });

  // floating badge idle wiggle
  if (!api.reduced) {
    gsap.to('#offer-fab .spark', { rotate: 360, duration: 10, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
    gsap.to('#offer-fab', { y: -8, duration: 1.400, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }

  // auto triggers: timed (first visit this session) + exit intent (once)
  const auto = () => { if (!sessionStorage.getItem(SEEN) && !api.promoActive() && !document.querySelector('.is-open[aria-hidden="false"]')) openOffer(); };
  if (!new URLSearchParams(location.search).has('nopopup')) {
    setTimeout(auto, 4500);
    document.addEventListener('mouseout', (e) => { if (!e.relatedTarget && e.clientY <= 0) auto(); });
  }
}
