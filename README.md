# FORME® — Premium Sneaker Storefront

FORME is a responsive, frontend-only sneaker commerce experience for a fictional footwear brand. It presents a curated catalogue in a polished editorial storefront and supports the main shopping journey from product discovery through simulated payment and order confirmation.

## Project overview

### Storefront pages

- **Home (`/`)** — brand campaign, static hero image with a pointer hover zoom, editorial sections, and a small featured selection.
- **All sneakers (`/products`)** — searchable catalogue with colour and price filters, sorting, product cards, and quick view.
- **Running (`/running`) and Lifestyle (`/lifestyle`)** — category-specific product listings with the same discovery controls.
- **Wishlist (`/wishlist`)** — saved products.
- **Our story (`/about`)** — brand story and links into the catalogue.
- **Bag (`/bag`)** — selected sizes and colours, quantity controls, removal, coupon entry, delivery, and totals.
- **Checkout (`/checkout`)** — customer and delivery details, order summary, and simulated UPI, card, net banking, or cash-on-delivery payment options.
- **Order confirmation (`/success`)** — completed order summary and receipt actions.

The product and coupon catalogue is local TypeScript data in `src/products.ts`. The storefront currently contains 24 product styles. The checkout is a demo: it does not contact a payment processor or send customer details to a server. A UPI ID of `fail@upi` demonstrates a declined attempt; a successful demo order clears the active bag and coupon while retaining the confirmation details.

### Main interactions

- Global header search opens a searchable product overlay.
- Product quick view supports colour and size selection before adding an item to the bag.
- Listings support text search, colour and maximum-price filters, and price, rating, discount, or featured sorting where applicable.
- Bag, wishlist, coupon, and most recent order state persist in browser local storage.
- Prices and order totals use Indian rupees. The interface includes a delivery threshold and demo coupon codes.
- Layouts adapt for mobile screens and include keyboard focus styles and reduced-motion handling.

## Stack choices

- **React + TypeScript** — component-based UI with typed product, cart, and order data.
- **Vite** — development server and production bundler.
- **React Router** — client-side page routes.
- **Zustand with persist middleware** — lightweight commerce state stored in local storage.
- **TanStack Query** — product catalogue query/loading boundary, currently backed by local data.
- **Framer Motion** — page and product presentation transitions.
- **Lucide React** — interface icons.
- **canvas-confetti** — small confirmation effect after successful demo checkout.
- **CSS** — responsive layout, brand styling, native control styling, and the hero image hover zoom.

GSAP packages are present in the dependency manifest, but the current static hero does not use GSAP. Hero zoom is a CSS hover transition.

## Requirements

- Node.js 20 or later (use a current LTS release).
- npm.

## Run locally

From the project root:

```sh
npm install
npm run dev
```

Vite prints the local development URL in the terminal. To create and preview a production build:

```sh
npm run build
npm run preview
```

Available scripts:

- `npm run dev` — start the Vite development server.
- `npm run build` — type-check with TypeScript and build the production app into `dist/`.
- `npm run preview` — serve the production build locally.

## Project structure

```text
.
├── index.html          # document metadata, font loading, and app mount point
├── favicon.svg         # FORME brand icon
├── vercel.json         # SPA route rewrite for Vercel hosting
├── src/
│   ├── main.tsx        # React root, router, and query provider
│   ├── App.tsx         # routes, storefront components, and commerce flows
│   ├── products.ts     # product and coupon data
│   ├── store.ts        # persisted bag, wishlist, coupon, and order state
│   └── style.css       # brand styles, responsive rules, and motion preferences
├── package.json        # dependencies and npm scripts
└── README.md
```

## Demo checkout notes

Checkout validates the form in the browser and shows a short processing state before recording a local demo order. Payment logos and payment methods are for presentation only. No payment credentials are sent to a service or saved. Cash on delivery is restricted to orders below ₹5,000. This project has no backend, inventory service, authentication, or real payment integration.

## Deploy

The project can be deployed as a Vite single-page app. For Vercel, import the repository and use `npm run build` with `dist` as the output directory. `vercel.json` rewrites client routes to the app entry point. No environment variables are currently required.
