# Implementation Plan: Update Narendra Modi Profile Photo

Update the profile avatar for Prime Minister Narendra Modi in the applet to the official high-resolution Tricolour Flag portrait, as selected.

## Proposed Changes

### 1. Persona Configuration (`constants.ts`)
- Update the `modi` persona definition:
  - `avatar`: Set to `/modi_avatar.jpg` (bundled in public directory for ultra-fast, offline-capable loading).
  - `fallbackAvatar`: Set to `https://upload.wikimedia.org/wikipedia/commons/9/9e/Prime_Minister_of_Bharat%2C_Shri_Narendra_Damodardas_Modi_with_the_tricolour.jpg` for reliable remote fallback.

### 2. Assets & Sync
- Verified high-resolution portrait saved in `/public/modi_avatar.jpg`.
- Run production build and Capacitor sync (`npm run cap:sync`) so the Android app and web client both receive the updated portrait asset.

## Verification Plan
1. Run `compile_applet` to confirm zero build errors.
2. Synchronize web and Android assets with `npm run cap:sync`.
3. Verify avatar appearance in persona cards, call screens, and chat headers.
