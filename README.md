# VYBE — streetwear storefront (Shopify theme concept)

A client-facing demo of a fashion storefront: animated hero, product cards with offer badges,
an offer popup that unlocks a discount code, cart drawer, and all the supporting pages.

- **Stack:** Vite (multi-page, vanilla JS) + GSAP. Deployed on Vercel.
- **Pages:** Home, Collection (`?c=men|women|kids|featured|new|best|sale|all`), Product, Bag, Wishlist, About, Contact/FAQ.
- **Offer popup:** opens ~4.5s into a first visit, on exit intent, or from any "30% off" badge. Code `VYBE30`.
  Append `?nopopup` to a URL to suppress the automatic popup.
- **Photos:** generated with Higgsfield Soul Cinema, stored in `public/img`.

```bash
npm install
npm run dev
```

Cart, wishlist and promo state live in `localStorage`; checkout is switched off (demo store).

## Shopify theme

The same design as an installable Online Store 2.0 theme is in [`shopify-theme/`](./shopify-theme).
Install steps, a ready-to-upload zip and demo products are in [`shopify-demo/`](./shopify-demo/README.md).
