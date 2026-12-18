# Fitted Milestone 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A free, testable iPhone app with onboarding quiz, swipe deck, closet + outfits, catalog search and profile, running on a bundled sample catalog.

**Architecture:** All logic (models, preference scoring, search, outfit rules, catalog loading) lives in a pure-Swift package `FittedCore` with no Apple-only imports, so `swift test` runs on Linux. The SwiftUI app (`App/`) is thin: SwiftData storage + views that call `FittedCore`. The Xcode project is generated from `project.yml` with XcodeGen on the owner's Mac.

**Tech Stack:** Swift 5.10+, SwiftUI, SwiftData (CloudKit sync), Vision (subject lifting), PhotosUI, XcodeGen, XCTest.

**Spec:** `docs/superpowers/specs/2026-12-18-fitted-design.md`

## Global Constraints

- iOS 17.0 minimum; iPhone only.
- No subscription, paywall or StoreKit code in this milestone. Everything free.
- No network calls; catalog is bundled `sample-catalog.json`. Every catalog card/result shows a "Sample" label.
- "Nearby" badge and shipping text shown only when the offer has the value (non-nil).
- `FittedCore` imports only `Foundation`.
- No personal data leaves the device except via the user's own iCloud.
- Location = ZIP code typed by the user (no location permission). US only: US sizes, USD.
- Onboarding's first page is the gender question: Men / Women / Non-binary / Prefer not to say.
- Gender filter everywhere products appear (Discover, Search, outfit suggestions): men → men + unisex; women → women + unisex; non-binary / prefer not to say → all.
- Tab bar at the bottom (standard SwiftUI `TabView`).
- Measurements are optional; every measurement field is nullable and the quiz step has a "Skip" button.

## Review Focus

1. Empty or tiny closet (no shoes, one top) → Outfits screen shows "Add a top, bottom and shoes to get outfits", never crashes. Test: `testNoOutfitsWithoutRequiredCategories` (Task 4).
2. User swipes through every product → Discover shows an "You've seen everything" state with a "Start over" button. Test: `testRankedExcludesSeen` returns `[]` when all seen (Task 2).
3. Search with odd input (mixed case, extra spaces, punctuation, empty) → case-insensitive token match; empty/whitespace query returns `[]`. Test: `testSearchNormalizesQuery` (Task 3).
4. Malformed or missing catalog JSON → `BundledCatalog.load` throws; app shows an error message, not a crash. Test: `testMalformedCatalogThrows` (Task 1).
5. Extreme swiping on one tag → weights clamp to [-10, 10] so one tag can't dominate forever. Test: `testWeightsClamp` (Task 2).

---

### Task 1: FittedCore package, models, sample catalog

**Files:**
- Create: `Core/Package.swift` (package `FittedCore`, library + test target, platforms iOS 17 / macOS 14)
- Create: `Core/Sources/FittedCore/Models.swift`
- Create: `Core/Sources/FittedCore/Catalog.swift`
- Create: `Core/Sources/FittedCore/Resources/sample-catalog.json` (≥ 60 products: ≥ 8 per category, each `Fit` present in every category, spread across all three tiers, 1–3 offers each from fictional stores e.g. "Sample Store A"; some offers with `shippingDays`/`inStockNearby` null)
- Test: `Core/Tests/FittedCoreTests/CatalogTests.swift`

**Interfaces:**
- Produces:
  - `enum Category: String, Codable, CaseIterable { case top, bottom, outerwear, shoes, accessory }`
  - `enum Fit: String, Codable, CaseIterable { case men, women, unisex }`
  - `enum Gender: String, Codable, CaseIterable { case men, women, nonbinary, unspecified; func allows(_ f: Fit) -> Bool; var label: String }` — labels "Men", "Women", "Non-binary", "Prefer not to say"
  - `enum PriceTier: String, Codable, CaseIterable { case cheap, medium, expensive; static func of(_ price: Decimal) -> PriceTier }` — cheap `< 40`, medium `40...120`, expensive `> 120` (USD)
  - `struct Offer: Codable, Hashable { store: String; price: Decimal; shippingDays: Int?; inStockNearby: Bool?; url: URL? }`
  - `struct Product: Codable, Hashable, Identifiable { id: String; name: String; category: Category; fit: Fit; colors: [String]; styles: [String]; offers: [Offer] }` with `var bestPrice: Decimal` (min offer price), `var tier: PriceTier`, `var tags: [String]` = `["category:<c>"] + colors.map{"color:<x>"} + styles.map{"style:<x>"}` (all lowercased)
  - `struct ClosetItem: Codable, Hashable, Identifiable { id: UUID; category: Category; colors: [String]; styles: [String] }` with the same `tags`
  - `protocol CatalogProvider { func allProducts() throws -> [Product] }`
  - `struct BundledCatalog: CatalogProvider { init(url: URL); static var sample: BundledCatalog }` (`sample` uses `Bundle.module`)
  - `static let styleVocabulary = ["casual","streetwear","classic","minimal","sporty","boho","preppy","edgy"]`, `colorVocabulary = ["black","white","gray","navy","beige","brown","denim","red","green","blue","pink","yellow","purple","orange"]`, `neutralColors: Set = ["black","white","gray","navy","beige","brown","denim"]` on an `enum Vocabulary`

- [ ] **Step 1: Write failing tests** `testSampleCatalogLoads` (≥ 60 products, every `Category` present, every `Fit` present in every category, every `PriceTier` present, every product has ≥ 1 offer, all colors/styles in `Vocabulary`), `testTierBoundaries` (`of(39.99)==.cheap`, `of(40)==.medium`, `of(120)==.medium`, `of(120.01)==.expensive`), `testMalformedCatalogThrows` (temp file `"{oops"` → `XCTAssertThrowsError`), `testGenderAllows` (men allows men+unisex not women; women mirror; nonbinary and unspecified allow all), `testTagsLowercased` (product with `colors:["Black"]` → `tags` contains `"color:black"`).
- [ ] **Step 2:** `cd Core && swift test` → FAIL (types undefined).
- [ ] **Step 3:** Implement the interfaces above; write the JSON.
- [ ] **Step 4:** `swift test` → PASS.
- [ ] **Step 5:** Commit `Add FittedCore models and sample catalog`.

### Task 2: Preferences (quiz seed + swipes + ranking)

**Files:**
- Create: `Core/Sources/FittedCore/Preferences.swift`
- Test: `Core/Tests/FittedCoreTests/PreferencesTests.swift`

**Interfaces:**
- Consumes: `Product`, `Category`, `PriceTier` (Task 1)
- Produces:
  - `struct QuizAnswers: Codable { var likedStyles: [Category: [String]]; var likedColors: [String]; var dislikedColors: [String] }`
  - `struct TagWeights: Codable, Equatable { var weights: [String: Double]; static let limit = 10.0; static let step = 1.0 }`
  - `static func fromQuiz(_ a: QuizAnswers) -> TagWeights` — each liked style `"style:x"` +3 (once per style, even if liked in several categories), liked color +3, disliked color −3
  - `mutating func record(_ p: Product, liked: Bool)` — every tag ± `step`, clamped to ±`limit`
  - `func score(_ p: Product) -> Double` — sum of weights of `p.tags` (missing = 0)
  - `func ranked(_ products: [Product], excluding seen: Set<String>, tier: PriceTier?, gender: Gender) -> [Product]` — filter by tier (nil = all), `gender.allows(fit)` and unseen, sort by score desc then `id` asc

- [ ] **Step 1: Failing tests** `testQuizSeedsWeights` (styles `[.top:["streetwear"], .shoes:["streetwear"]]` → `weights["style:streetwear"] == 3`), `testSwipeAdjustsAllTags`, `testWeightsClamp` (record liked 15× → 10), `testRankedOrdersByScoreThenId`, `testRankedFiltersTier`, `testRankedFiltersGender`, `testRankedExcludesSeen` (all ids seen → `[]`).
- [ ] **Step 2:** `swift test` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `swift test` → PASS.
- [ ] **Step 5:** Commit `Add preference scoring`.

### Task 3: Catalog search

**Files:**
- Create: `Core/Sources/FittedCore/Search.swift`
- Test: `Core/Tests/FittedCoreTests/SearchTests.swift`

**Interfaces:**
- Consumes: `Product`, `Offer`, `PriceTier`
- Produces:
  - `struct SearchResult: Hashable, Identifiable { product: Product; offer: Offer; var id: String }` (id = `product.id + "|" + offer.store`)
  - `enum CatalogSearch { static func search(_ query: String, in products: [Product], tier: PriceTier?, gender: Gender) -> [SearchResult] }` — only products `gender.allows(fit)`; lowercase, strip non-alphanumerics to spaces, split on whitespace; a product matches when every token is a substring of its name, a color, a style, or its category; one result per offer; tier filter applies to the offer's price; sort by price asc then store asc. Empty token list → `[]`.

- [ ] **Step 1: Failing tests** `testSearchMatchesAllTokens` ("black boots" hits a black shoes product named "Chelsea Boots", not a black top), `testSearchNormalizesQuery` (`"  BLACK,  boots! "` == `"black boots"` results; `"   "` → `[]`), `testOneResultPerOfferSortedByPrice`, `testTierFiltersByOfferPrice`, `testSearchFiltersGender`.
- [ ] **Step 2:** `swift test` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `swift test` → PASS.
- [ ] **Step 5:** Commit `Add catalog search`.

### Task 4: Outfit builder

**Files:**
- Create: `Core/Sources/FittedCore/Outfits.swift`
- Test: `Core/Tests/FittedCoreTests/OutfitTests.swift`

**Interfaces:**
- Consumes: `ClosetItem`, `Product`, `TagWeights`, `Vocabulary.neutralColors`
- Produces:
  - `struct Outfit: Hashable, Identifiable { pieces: [ClosetItem]; suggestion: Product?; score: Double; var id: String }` (id = piece ids joined)
  - `enum OutfitBuilder { static func colorsCompatible(_ a: [String], _ b: [String]) -> Bool; static func outfits(from closet: [ClosetItem], catalog: [Product], prefs: TagWeights, gender: Gender, limit: Int = 10) -> [Outfit] }`
- Rules:
  - `colorsCompatible`: true if either side is all neutral, or they share a non-neutral color.
  - Candidates: every top × bottom × shoes whose pieces are pairwise compatible; add the best compatible outerwear piece if one exists.
  - `score` = 2 × (number of styles shared by all pieces) + sum of `prefs.weights` over every piece's tags.
  - `suggestion`: highest `prefs.score` catalog product allowed by `gender` whose category is missing from the outfit (outerwear first if missing, else accessory) and is color-compatible with every piece; nil if none.
  - Sort by score desc then id asc; return first `limit`.

- [ ] **Step 1: Failing tests** `testNoOutfitsWithoutRequiredCategories` (no shoes → `[]`; empty closet → `[]`), `testClashingColorsExcluded` (red top + green bottom → none), `testNeutralsMatchAnything`, `testSharedStyleScoresHigher`, `testSuggestionFillsMissingCategory` (no outerwear in closet → suggestion category `.outerwear`), `testSuggestionRespectsGender`, `testLimit`.
- [ ] **Step 2:** `swift test` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `swift test` → PASS.
- [ ] **Step 5:** Commit `Add outfit builder`.

### Task 5: App shell, storage, onboarding quiz

**Files:**
- Create: `project.yml` (XcodeGen: app target `Fitted`, iOS 17, depends on local package `Core`; Info.plist keys `NSCameraUsageDescription` = "Take photos of clothes you own.", `NSPhotoLibraryUsageDescription` = "Pick photos of clothes you own."; iCloud/CloudKit entitlement with container `iCloud.$(PRODUCT_BUNDLE_IDENTIFIER)`; `DEVELOPMENT_TEAM` left empty for the owner)
- Create: `App/FittedApp.swift` (`@main`, `.modelContainer(for: [Profile.self, OwnedItem.self])`; shows `OnboardingView` until `profile.onboarded`, then `RootTabView`)
- Create: `App/Storage.swift`
- Create: `App/RootTabView.swift` (tabs: Discover `sparkles`, Closet `hanger`, Search `magnifyingglass`, Profile `person.crop.circle`)
- Create: `App/Onboarding/OnboardingView.swift` (paged: **first page gender** (four choices); then one page per `Category` with style chips from `Vocabulary.styleVocabulary`; colors liked/disliked; sizes as pickers from US charts by gender — women: tops XS–XL, bottoms 0–16 even, shoes 5–12 half sizes; men: tops XS–XXL, bottoms waist 28–40 × inseam 30/32/34, shoes 7–14 half sizes; non-binary / prefer not to say: a Men's/Women's chart toggle per size; measurements with **Skip** (chest field labeled "Chest" for men, "Bust" for women, "Chest / bust" otherwise); ZIP; price tier)

**Interfaces:**
- Consumes: `QuizAnswers`, `TagWeights.fromQuiz`, `Vocabulary`, `PriceTier`, `ClosetItem`
- Produces (SwiftData; every stored property has a default so CloudKit sync works):
  - `@Model final class Profile { var onboarded = false; var genderRaw = Gender.unspecified.rawValue; var topSize = ""; var bottomSize = ""; var shoeSize = ""; var chestIn: Double?; var waistIn: Double?; var hipsIn: Double?; var inseamIn: Double?; var zip = ""; var tierRaw = PriceTier.medium.rawValue; var weightsJSON = Data(); var seenIDs: [String] = [] }` with computed `gender: Gender`, `tier: PriceTier` and `weights: TagWeights` (get/set via JSON; empty data → empty weights)
  - `@Model final class OwnedItem { var id = UUID(); var categoryRaw = "top"; var colors: [String] = []; var styles: [String] = []; @Attribute(.externalStorage) var imageData: Data? }` with `var closetItem: ClosetItem`
  - `func currentProfile(_ ctx: ModelContext) -> Profile` — fetch first or insert one

- [ ] **Step 1:** Write files. Verification: `swift test` in `Core` still PASSES (app code can't build on Linux; owner verifies Step 2).
- [ ] **Step 2 (owner, Mac):** `brew install xcodegen && xcodegen && open Fitted.xcodeproj`, set Team, run on iPhone: quiz opens on the gender question on first launch, Men shows men's size charts, Skip on measurements works, after finishing the tab bar shows; relaunch skips the quiz.
- [ ] **Step 3:** Commit `Add app shell and onboarding`.

### Task 6: Discover (swipe deck)

**Files:**
- Create: `App/Discover/DiscoverView.swift`, `App/Discover/ProductCard.swift`

**Interfaces:**
- Consumes: `BundledCatalog.sample`, `TagWeights.ranked/record`, `Profile.seenIDs/weights/tier`
- Behavior: top card from `ranked(…, excluding: Set(seenIDs), tier: profile.tier, gender: profile.gender)`; drag > 120 pt right = like, left = pass, plus ♥ / ✕ buttons (accessibility); on swipe call `record`, append id to `seenIDs`, save. Tier picker (segmented, All/Cheap/Medium/Expensive) at top, defaulting to the profile tier. Card: SF Symbol for category on a color swatch, name, best price, styles, "Sample" label. Empty deck → "You've seen everything" + "Start over" (clears `seenIDs`). Catalog load error → error message.

- [ ] **Step 1:** Write views; `swift test` still passes.
- [ ] **Step 2 (owner):** swipe right on several "streetwear" items → more streetwear cards rise to the top; VoiceOver can like/pass with buttons.
- [ ] **Step 3:** Commit `Add Discover swipe deck`.

### Task 7: Closet + outfits

**Files:**
- Create: `App/Closet/ClosetView.swift` (grid of owned items, + button, Outfits button), `App/Closet/AddItemView.swift`, `App/Closet/SubjectLifter.swift`, `App/Closet/OutfitsView.swift`

**Interfaces:**
- Consumes: `OwnedItem`, `OutfitBuilder.outfits`, `Vocabulary`, `BundledCatalog.sample`, `Profile.weights`
- Produces: `enum SubjectLifter { static func lift(_ image: UIImage) async -> UIImage }` — `VNGenerateForegroundInstanceMaskRequest`, returns the masked cut-out; on any failure returns the original image.
- Behavior: Add = camera (`UIImagePickerController` wrapper) or `PhotosPicker` → lift → form (category picker, color + style chips, at least one color required) → save PNG to `imageData`. Swipe-to-delete in grid. Outfits view lists `OutfitBuilder` results, showing piece images side by side plus "Complete the look: <name> · $<price> · Sample"; empty → "Add a top, bottom and shoes to get outfits".

- [ ] **Step 1:** Write views; `swift test` still passes.
- [ ] **Step 2 (owner):** photograph a shirt on a bed → background removed; add top/bottom/shoes → outfits appear with a suggestion.
- [ ] **Step 3:** Commit `Add closet and outfits`.

### Task 8: Search + Profile

**Files:**
- Create: `App/Search/SearchView.swift`, `App/Profile/ProfileView.swift`

**Interfaces:**
- Consumes: `CatalogSearch.search`, `SearchResult`, `Profile`
- Behavior: Search: `.searchable`, tier picker, list rows = name, store, price, "Ships in N days" only if `shippingDays != nil`, "In stock near <zip>" badge only if `inStockNearby == true`, "Sample" label; no results → `ContentUnavailableView.search`. Profile: `Form` editing gender, sizes, measurements (empty field = nil), ZIP, tier, a "Retake style quiz" button (re-presents onboarding, overwrites weights), and "Reset swipe history".

- [ ] **Step 1:** Write views; `swift test` still passes.
- [ ] **Step 2 (owner):** search "black boots" → sorted results; edit waist, relaunch → value kept.
- [ ] **Step 3:** Commit `Add search and profile`.

### Task 9: Native polish + README

**Files:**
- Modify: views from Tasks 5–8 as the review dictates
- Create: `README.md` (Mac setup: Xcode 15+, `brew install xcodegen`, `xcodegen`, set Team, enable iCloud capability, run; `cd Core && swift test`)

- [ ] **Step 1:** Run the `unslop-anything` skill (`review`, style `ios-native`) over `App/`; apply its fixes that stay within this milestone's scope.
- [ ] **Step 2:** `swift test` → PASS.
- [ ] **Step 3:** Commit `Polish UI and add README`.
