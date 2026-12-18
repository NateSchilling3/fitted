# Fitted

An iPhone app that learns your style: a style quiz, a swipe deck, a closet that makes outfits from clothes you own, and price search. Milestone 1 runs on a **sample catalog** (made-up stores and products, labeled "Sample").

## Run it on your iPhone (needs a Mac)

1. Install **Xcode 15 or newer** from the Mac App Store.
2. Install XcodeGen: `brew install xcodegen` (get Homebrew at brew.sh if needed).
3. In this folder: `xcodegen` and then `open Fitted.xcodeproj`.
4. In Xcode, click the **Fitted** target → **Signing & Capabilities** → choose your **Team** (a free Apple ID works for testing on your own phone). If it says the bundle ID is taken, change `com.example.fitted` to something unique like `com.yourname.fitted`.
5. Plug in your iPhone, pick it at the top of Xcode, press **Run** (▶). On the phone, trust the developer under Settings → General → VPN & Device Management.

The Simulator works too, but background removal on clothing photos only works on a real iPhone.

## iCloud sync (later)

Data is saved on the phone. To sync across devices you need a paid Apple Developer account ($99/yr): add the **iCloud** capability with **CloudKit** in Signing & Capabilities. The data models are already set up for it.

## Tests

The app's logic (preferences, search, outfits, catalog) lives in `Core/` and is tested with:

```
cd Core && swift test
```

## Layout

- `Core/` — pure Swift logic + `sample-catalog.json`, unit tested.
- `App/` — SwiftUI screens: Onboarding, Discover, Closet, Search, Profile.
- `docs/superpowers/` — design and plan.
