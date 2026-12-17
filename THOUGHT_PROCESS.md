# Design direction and thought process

## Design direction

FORME is designed to feel like a considered footwear label rather than a generic product grid. The warm paper background, near-black type, restrained coral accents, generous spacing, large editorial headlines, and shoe photography give the storefront a premium, magazine-like tone. Space Grotesk carries the brand voice; DM Sans keeps product details and shopping controls easy to scan.

## Key decisions and trade-offs

- **Editorial home, practical catalogue:** the home page establishes the brand and highlights a small selection. Dedicated category and all-product pages carry search, filters, sorting, and the larger catalogue. This keeps discovery tools close to the shopping task without crowding the hero.
- **Persistent local shopping state:** Zustand and local storage make bag and wishlist interactions survive a refresh without requiring a backend. This keeps the demo simple, but state is specific to one browser and device.
- **A complete demo checkout:** the checkout and confirmation pages show the expected shopping journey, including a processing state and a failure path. Simulated payment makes the flow demonstrable without implying a real transaction.
- **Motion used as feedback:** page and product transitions add a little life, while the hero stays on one campaign image. A restrained hover zoom gives the image depth on pointer devices without cycling or distracting from the headline. Reduced-motion preferences are respected.
- **Remote product photography:** image URLs keep the prototype lightweight and avoid bundling large assets. This depends on the image host and network, so it is less reliable than serving optimized local or managed assets.

## What I would improve with more time

I would connect the catalogue and checkout to a real API, add inventory and customer accounts, and integrate a payment provider in a secure server-side flow. I would move product photography to a managed image pipeline with responsive formats and dependable fallbacks. I would also add automated accessibility and end-to-end coverage, review the experience with keyboard and screen-reader users, and measure performance on slower mobile connections.
