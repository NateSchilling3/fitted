# Fitted — iPhone style app (design)

Working name "Fitted"; rename any time.

## Intent
An iPhone app that learns a person's style, builds outfits from clothes they already own, and finds pieces to buy at the best price. First milestone: a working build the owner can test on their own phone and show friends and family. No money involved yet.

## Goals (milestone 1)
- **Onboarding quiz**: starts with a gender question (Men / Women / Non-binary / Prefer not to say). Men sees men's + unisex clothes and men's sizes; Women sees women's + unisex and women's sizes; Non-binary and Prefer not to say see everything and both size charts. Then style questions for each clothing category (tops, bottoms, outerwear, shoes, accessories), then measurements (skippable), sizes, location, price range (cheap / medium / expensive).
- **Discover tab**: swipe left/right on clothing cards. Each swipe adjusts tag weights (style, color, category, material). Quiz answers set starting weights. Price-range filter at top.
- **Closet tab**: photograph owned pieces; iOS subject lifting removes the background; user confirms tags (category, color, style). Generates outfits (top + bottom + shoes, optional layer) by matching style tags and compatible colors. Each outfit gets one "complete the look" suggestion from the catalog.
- **Search tab**: search the catalog; results sorted by price, each showing store, price, shipping estimate, and "nearby" badge when known.
- **Profile tab**: edit everything from onboarding, including gender.
- Tab bar at the bottom of the screen (standard iPhone tab bar).
- US only for now: US sizes, dollars, ZIP code.
- Data on-device, synced via iCloud. No accounts, no personal data on any server.

## Non-goals (milestone 1)
- **Subscription / paywall**: everything is free in milestone 1. No paywall code yet.
- **Real store data**: catalog is a bundled sample (JSON + images). Search and Discover read through one catalog interface so a real provider can be swapped in later.
- Backend server (only needed once real shopping APIs come in).
- Android, web.

## Later (recorded so the design doesn't block them)
- Real shopping data (e.g. Google Shopping via SerpApi, Amazon / ShopStyle affiliate feeds) behind a small server that holds API keys.
- "Pro" subscription (~$4.99/mo) via StoreKit 2: free = quiz, swipe, 20 closet items, 5 searches/day; Pro = unlimited closet, outfits, unlimited search, price-drop alerts.
- **Friends-and-family code that makes the app fully free.** Note: Apple's subscription offer codes give at most ~1 year free per code; "free forever" needs either re-issued codes or an in-app code checked by our server. Decide when the subscription is built.

## Anti-goals
- Don't fake real-world results: sample catalog items are clearly sample data; "nearby" and shipping only shown when the data has them.
- Don't feel like a website in a phone: native iOS look and gestures.

## Constraints
- Owner has an iPhone 16 and no Mac. Testing is via Expo Go (free). App Store release later needs the $99 Apple Developer Program and a cloud build.

## Approaches considered
1. **Native Swift/SwiftUI** (picked): best camera, background removal, iCloud and StoreKit support; native feel. iPhone only.
2. React Native / Expo: one codebase for iPhone + Android later, but camera/subject lifting need native modules; weaker native feel.
3. Web app in a wrapper: fastest to prototype, but Apple rejects thin wrappers and camera features are poor.

Owner approved the native SwiftUI design, then (no Mac, wants to test free on an iPhone 16) switched to **Expo / React Native running in the free Expo Go app** (approach 2). The SwiftUI build stays in git history on branch `fitted-milestone-1`.

## Amendment 2026-12-18: Expo Go
- Expo SDK 58 (what the App Store's Expo Go runs), TypeScript, expo-router, bottom tabs.
- Only libraries bundled in Expo Go (no custom native code).
- Storage: AsyncStorage on the phone; closet photos copied into the app's documents folder.
- **Background removal dropped for now** (Expo Go has no on-device subject lifting); photos get a square crop instead. Revisit with a custom build later.
- Getting it onto the phone: publish with EAS Update to the owner's free Expo account; open in Expo Go.

## Decided
- SwiftUI, SwiftData (+ iCloud sync), four tabs: Discover, Closet, Search, Profile; quiz on first launch.
- Preferences = weighted tags; swipes and quiz both write to them.
- Outfit generation is rule-based on-device (no AI service needed).
- Bundled sample catalog for milestone 1.

## Left to the builder
- Exact quiz questions, tag vocabulary, color-compatibility rules, swipe weight step size.
- Project layout, test approach (unit tests for preference scoring, outfit rules, catalog search).
- UI polish pass with the unslop-anything plugin (ios-native style).
