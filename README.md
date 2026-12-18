# Fitted

An iPhone app that learns your style: a style quiz, a swipe deck, a closet that builds outfits from clothes you own, and price search. This version runs in the free **Expo Go** app and uses a **sample catalog** (made-up stores and products, labeled "Sample").

## Try it on your iPhone

1. Install **Expo Go** from the App Store (free).
2. Sign in to Expo Go with your Expo account.
3. Open the latest update link (from expo.dev → your Fitted project → Updates), and it opens in Expo Go.

## For developers

- `npm test`: logic tests (preferences, search, outfits, catalog, saved data) in `src/lib/`.
- `npx tsc --noEmit`: typecheck.
- `npx expo start`: dev server.
- `npx eas-cli@latest update --platform ios`: publish a new version to Expo Go.

Layout: `src/lib/` holds the plain TypeScript logic (tested). `src/app/` holds the screens (expo-router; tabs at the bottom). `src/state/store.tsx` saves everything on the phone.

Not in this version: removing the background from clothing photos (Expo Go can't), real store prices, and the subscription. The original SwiftUI version lives on the `fitted-milestone-1` branch.
