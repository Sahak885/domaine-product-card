# Domaine — Front-End Technical Assessment: Product Card

A production-style **product card** built to the provided Figma spec, running in a **headed Shopify environment** (Dawn as the host theme) and styled with **TailwindCSS**. The card itself is built from scratch.

## 🔗 Links

- **Live prototype:** https://domaine-product-card-7p4rfylf.myshopify.com
  - The storefront is password-protected (Shopify requires this on development stores); the
    password is shared with the submission separately.
- **Repository:** this repo

## ✅ User stories

| Story | Where |
|---|---|
| See when a product is on sale — sale **badge** + **markdown pricing** | `snippets/product-card.liquid` |
| See alternate color imagery by **clicking variant swatches** | `assets/product-card.js` (`select()`) |
| See a **secondary image on hover** for the selected variant | `snippets/product-card.liquid` + JS |
| See **product title, brand name and pricing** | `snippets/product-card.liquid` |

## 🧱 Architecture

Markup lives in small presentational partials so there is a single source of truth,
shared by the real product card and the static demo:

- **`snippets/product-card.liquid`** — the component. Product-object-driven: reads a real
  Shopify `product` (variants, `compare_at_price`, variant images, `custom.hover_image` /
  `custom.swatch_color` metafields). Deduplicates variants by colour in a single pass that
  emits both the swatches and the JSON the JS reads. This is the primary deliverable.
- **`snippets/product-card-media.liquid`**, **`product-card-info.liquid`**,
  **`product-card-swatch.liquid`** — presentational partials (image stage + badge, text
  block, one swatch). Reused by both the card and the demo.
- **`assets/product-card.js`** — a `<product-card>` custom element handling swatch
  selection (image + price swap), hover secondary image, and keyboard navigation of
  swatches. Per-variant data is serialised to JSON so switching state needs no network call.
- **`sections/product-card-grid.liquid`** — renders a responsive grid of `product-card`
  snippets from a chosen collection (for real store data).
- **`sections/product-card-demo.liquid`** — the live storefront prototype. Renders the same
  partials + JS from static "Plain T-shirt" data + theme assets, so the card works without
  depending on admin-created products.

### Tailwind in a Shopify theme

Shopify themes have no native Tailwind step, so the standalone Tailwind v4 CLI compiles
`src/tailwind.css` → `assets/tailwind.css`, which is loaded from `layout/theme.liquid`.
Design tokens (accent red `#FF2121`, title blue `#00406E`, brand, font) live in
`src/tailwind.css` under `@theme`.

## 🎨 Design fidelity

Built to the Figma frame (measured at **369 × 508**): image box aspect ~0.9, 26px swatch
dots with 4px gaps, "On Sale!" outlined pill, exact sampled colors, Inter typography.

## 🛠️ Local development

Requires **Node 22+** (Shopify CLI) and the Shopify CLI.

```bash
nvm use 22
npm install

# Compile Tailwind (one-off) or watch
npm run build:css
npm run dev:css        # watch

# Preview against the store (dev stores need the store password)
shopify theme dev --store domaine-product-card-7p4rfylf.myshopify.com --store-password <password>

# Push / publish
shopify theme push --store <store> --unpublished
```

## 📁 Key files

```
snippets/product-card.liquid        # the card (product-object-driven)
snippets/product-card-media.liquid  # image stage + sale badge (partial)
snippets/product-card-info.liquid   # brand / title / price (partial)
snippets/product-card-swatch.liquid # one colour swatch (partial)
assets/product-card.js              # <product-card> interactions
sections/product-card-grid.liquid   # grid from a collection
sections/product-card-demo.liquid   # live storefront demo
src/tailwind.css                    # Tailwind entry + design tokens
```

## 📦 Notes

- Dawn is used only as the host theme (permitted by the brief); the product card, its
  section(s), JS and Tailwind setup are all built from scratch.
- `assets/tailwind.css` is committed so the theme renders without a build step; regenerate
  it with `npm run build:css`.
