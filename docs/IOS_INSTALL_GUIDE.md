# Raoprime Talk — Apple iPhone (iOS) Install Guide

Raoprime Talk supports **two ways** to install on an Apple iPhone without needing an expensive paid Apple Developer account right away.

---

## Option 1: Instant iPhone App via Safari (Live Now — Recommended)

Because Apple iOS WebKit requires Safari's **Add to Home Screen** for instant zero-fee installation, this gives you a full-screen standalone app icon (`RaoTalk`) with the **Apple Liquid Glass UI** (frosted translucent navigation dock, specular crystal bubbles, iOS depth lighting, and iPhone mic resampling `16 kHz` / `24 kHz` fallback). You can also switch between **Auto (iOS)**, **Liquid Glass**, and **OLED** inside **Settings → Appearance → Apple Liquid Glass UI**.

1. Open **Safari** on your iPhone and go to:  
   `https://raoprime-talk.pages.dev/`
2. Tap the **Share** button (`⬆` box with up arrow) at the bottom of Safari.
3. Scroll down and tap **Add to Home Screen** → **Add**.
4. Open **RaoTalk** directly from your iPhone Home Screen!

---

## Option 2: Native iOS `.ipa` App (Capacitor + Xcode)

The native iOS Xcode project is generated inside `ios/` (`com.raoprime.talk`, Swift Package Manager, `AVAudioSession` configured for voice calls, camera/microphone permissions in `Info.plist`, opaque `1024x1024` RGB `AppIcon`, and `2732x2732` `Splash`).

### Why `.ipa` Cannot Be Compiled Directly on Windows
Apple's iOS compiler (`xcodebuild`) only runs on **macOS**. Since this development PC runs Windows, two clean paths are provided:

### Path A: Free Cloud `.ipa` Build via GitHub Actions
A workflow is ready at `.github/workflows/build-ios-ipa.yml`:
1. Push this repo to GitHub (`main` branch).
2. Open **Actions → Build iOS IPA → Run workflow**.
3. Wait ~4–6 minutes for the `macos-15` runner to finish, then download **`RaoprimeTalk-unsigned-ipa`** (`RaoprimeTalk-unsigned.ipa`).
4. Install `RaoprimeTalk-unsigned.ipa` onto your iPhone from Windows using **Sideloadly** (`https://sideloadly.io/`) or **AltStore** (`https://altstore.io/`) with your regular free Apple ID (valid 7 days per refresh, or 1 year with a \$99/yr Apple Developer account).
5. On iPhone: go to **Settings → General → VPN & Device Management**, tap your Apple ID, and tap **Trust**.

### Path B: Local Mac + Xcode (TestFlight / App Store)
1. On any Mac with Xcode installed, run:
   ```bash
   npm install
   npm run build
   npm run cap:sync:ios
   npm run cap:open:ios
   ```
2. In Xcode, select **App → Signing & Capabilities**, choose your Apple Team, connect your iPhone via USB, and press **Run (▶)** — or choose **Product → Archive** to upload to **TestFlight** / App Store.
