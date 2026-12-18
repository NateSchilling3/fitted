# Fitted on Expo Go — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** The same milestone-1 app, rebuilt to run in Expo Go on the owner's iPhone.
**Architecture:** Pure TypeScript logic in `lib/` (ported 1:1 from the tested Swift `FittedCore`, same rules and values) with `node:test` tests run via `tsx`; screens in `app/` with expo-router; one `StoreProvider` persisting profile + closet to AsyncStorage.
**Tech Stack:** Expo SDK 58, React Native, TypeScript, expo-router, react-native-gesture-handler + reanimated, expo-image-picker, expo-file-system, expo-haptics, @react-native-async-storage/async-storage.
**Spec:** `docs/superpowers/specs/2026-12-18-fitted-design.md` (see "Amendment: Expo Go"). Behavior rules = the milestone-1 plan `2026-12-18-fitted-milestone-1.md`, Tasks 1–4 and screen behavior in Tasks 5–8, unless the amendment says otherwise.

## Global Constraints
- Everything in milestone-1 plan's Global Constraints, except: no SwiftData/iCloud; no background removal (square crop instead).
- Only packages that Expo Go SDK 58 includes; install with `npx expo install`.
- Tabs at the bottom: Discover, Closet, Search, Profile.

## Review Focus
Same five as milestone 1, plus: 6. App killed and reopened → profile, swipes and closet are still there (storage round-trip test in Task 2).

### Task 1: Scaffold + logic port
- Remove Swift `App/`, `Core/`, `project.yml` (kept in history). `create-expo-app` (default template, SDK 58) at repo root; strip example screens.
- `lib/models.ts`, `lib/preferences.ts`, `lib/search.ts`, `lib/outfits.ts`, `lib/catalog.ts` (+ `lib/sample-catalog.json` moved from Core), `lib/sizes.ts`. Same names as Swift (camelCase functions: `tierOf`, `genderAllows`, `tags`, `fromQuiz`, `record`, `score`, `ranked`, `search`, `colorsCompatible`, `buildOutfits`, `parseCatalog`).
- Port all 27 Swift tests to `lib/*.test.ts`; `npm test` = `tsx --test lib/*.test.ts`. Watch them fail before each module, then pass.

### Task 2: Store
- `lib/store.ts`: `AppState = { profile, closet }`, `serialize/deserialize` (bad/missing JSON → defaults) with tests; `app/StoreProvider` context with AsyncStorage load/save.

### Task 3: Screens
- Onboarding (gender first, pushed pages, Skip on measurements), Discover (swipe + buttons + haptics), Closet (+ add via camera/library with square crop, long-press delete with confirm, Outfits screen), Search, Profile (retake quiz/reset confirmations). Verify: `npx tsc --noEmit` and `npx expo export --platform ios` succeed; web export screenshots of each tab.

### Task 4: Get it on the phone
- EAS Update to the owner's Expo account; README steps for opening in Expo Go.
