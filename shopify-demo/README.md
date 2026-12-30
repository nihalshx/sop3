# VYBE Shopify theme — install guide

The theme lives in [`../shopify-theme`](../shopify-theme). A ready-to-upload copy is in [`vybe-theme.zip`](./vybe-theme.zip).

## 1. Install the theme

**Option A — upload the zip (fastest)**
Shopify admin → Online Store → Themes → Add theme → Upload zip file → choose `vybe-theme.zip`.

**Option B — Shopify CLI**

```bash
cd shopify-theme
```

```bash
shopify theme push --unpublished --store your-store.myshopify.com
```

**Option C — GitHub integration**
Shopify's GitHub connection needs the theme files at the root of a branch. Create a branch that contains only the
contents of `shopify-theme/`, then connect it under Online Store → Themes → Add theme → Connect from GitHub.

## 2. Load the demo products (optional)

Products → Import → upload `products.csv` (13 products, 5 sizes each, photos included by URL).

Then create these **automated collections** so the home page fills itself:

| Collection title | Handle | Condition |
| --- | --- | --- |
| New Arrival | `new-arrival` | Product tag is equal to `new` |
| Best Seller | `best-seller` | Product tag is equal to `best-seller` |
| Women | `women` | Product tag is equal to `women` |
| Men | `men` | Product tag is equal to `men` |
| Kids | `kids` | Product tag is equal to `kids` |
| Sale | `sale` | Product tag is equal to `sale` |

The same tags drive the card badges: `new` shows **New**, `best-seller` shows **Best Seller**;
a compare-at price shows the **-N%** sale badge automatically.

## 3. Set up the offer popup

1. Discounts → Create discount → Amount off order → code `VYBE30`, 30%, (optionally) first-time customers only.
2. Theme editor → Theme settings → **Offer popup**: change the code, percentage, texts, image, delay.

When a shopper enters their email the theme subscribes them (Shopify customer form, tagged `newsletter, offer-popup`),
shows the code and applies it to their session, so it comes off at checkout.
The popup opens once per visit after the delay or on exit intent, and never auto-opens inside the theme editor.

## 4. Pages and menus

- **Main menu** (`main-menu`): add Men, Women, Kids, Featured links to your collections.
- **Wishlist**: Pages → Add page "Wishlist" → Theme template `wishlist`. Then in the theme editor pick that page in
  Header → Wishlist page (this turns on the heart icon).
- **About / Contact**: create pages and choose the `about` and `contact` templates.
- Star ratings appear when a reviews app fills the standard `reviews.rating` product metafields.

## What is in the theme

Online Store 2.0, every section editable in the theme editor: hero (title, marquee, cut-out model image, slides,
floating thumbnails, offer sticker), featured collection (tall or wide cards), promo banner, category tiles, perks,
stats, newsletter, collection with sorting and pagination, product with variant picker and sticky buy bar,
recommendations, cart drawer + cart page, search, wishlist, contact + FAQ, blog, 404, password, gift card.
Animations use GSAP (bundled in `assets/`).
