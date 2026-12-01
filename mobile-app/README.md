# Bullring Fabrics — mobile app

Native iOS and Android shopping app for [bullringfabrics.co.uk](https://www.bullringfabrics.co.uk), built with Expo (SDK 58) and Expo Router. It reads live products from the Shopify store through the Storefront API, so anything you change in Shopify admin appears in the app straight away.

## What it does

| Tab / screen | Features |
| --- | --- |
| **Home** | Hero, the *Black Friday Fabric Sale* rail (falls back to best sellers when that collection is empty), "Shop by fabric" collections, new arrivals, contact link |
| **Shop** | Every collection in a grid |
| **Collection** | Product grid with sort (best selling, newest, price) and infinite scroll |
| **Product** | Photo gallery, colour/option picker (sold-out options struck through, gallery jumps to the chosen colour), length stepper in metres with running total, description, share |
| **Search** | Live search with popular-search chips |
| **Basket** | Edit lengths, remove lines, subtotal, **Checkout securely** opens Shopify's own checkout (payments, shipping, discount codes all work as on the website) |

The basket is a real Shopify cart and is remembered between app launches.

## Run it

```bash
cd mobile-app
npm install
npx expo start          # scan the QR code with Expo Go on your phone
npx expo start --web    # or preview in a browser
```

## Configuration

Everything lives in `app.json` → `expo.extra`:

- `shopDomain`: `www.bullringfabrics.co.uk`
- `storefrontApiVersion`: `2025-07`
- `storefrontToken`: **optional**. Left empty, the app uses Shopify's tokenless Storefront access, which covers products, collections, search and cart. For higher rate limits, install the **Headless** sales channel in Shopify admin, copy its *public* access token here, and enable product publishing to that channel.

The featured home collection is `FEATURED_HANDLE` in `src/app/(tabs)/index.tsx`. Change it to `christmas` (or any handle) when the sale ends. Brand colours and fonts are in `src/lib/theme.ts` and match the website theme.

## Publishing to the App Store and Google Play

You need an [Expo account](https://expo.dev), an Apple Developer account (£79/yr) and a Google Play developer account ($25 one-off).

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform all --profile production
npx eas-cli@latest submit --platform all
```

Bundle IDs are `uk.co.bullringfabrics.app` (iOS and Android). Before submitting, replace the placeholder Expo icon and splash images in `assets/` with the Bull Ring Fabrics logo (1024×1024 PNG).

## Project layout

```
src/app/            screens (file-based routes)
  (tabs)/           Home, Shop, Search, Basket
  product/[handle]  product detail
  collection/[handle]
src/components/     shared UI (ProductCard, Price, Button, QtyStepper…)
src/lib/            Shopify client, cart state, theme, helpers
```

`npm run typecheck` and `npm run lint` should both pass before you commit.
