# ClassSync Android APK Build Guide (Capacitor + Firebase)

This guide explains how to package **ClassSync** as an installable Android `.apk` file using **Capacitor** (`@capacitor/android`) and optionally connect **Firebase Cloud Sync** so students and professors sync in real time across phones.

---

## Prerequisites

1. **Node.js (LTS 18+ or 20+)** — [https://nodejs.org](https://nodejs.org)
2. **Android Studio** (with Android SDK Platform 34+ & Android SDK Build-Tools installed) — [https://developer.android.com/studio](https://developer.android.com/studio)
3. **Java JDK 17** (bundled with modern Android Studio)

---

## Step 1: (Optional) Enable Live Cloud Sync with Firebase

If you leave `src/config/firebaseConfig.js` empty, the APK works offline in **Demo Mode**. To enable real-time multi-phone sync:

1. Create a project at [https://console.firebase.google.com](https://console.firebase.google.com).
2. Go to **Authentication → Sign-in method** and enable:
   - **Email/Password** (for Professors)
   - **Anonymous** (for fast Student/CR join with Name, Roll No., and Class Code)
3. Go to **Firestore Database → Create database** (Production mode), then paste the contents of `firestore.rules` into the **Rules** tab and click **Publish**.
4. Go to **Project Settings → Your apps → Add Web App**, copy `firebaseConfig`, and paste the keys into `src/config/firebaseConfig.js`.

---

## Step 2: Install Dependencies & Prepare the Web Bundle

Open a terminal inside the project directory (`classsync/`):

```bash
npm install
npm run build:web
```

`npm run build:web` runs `scripts/prepare-www.mjs`, copying `index.html`, `manifest.json`, `sw.js`, `icons/`, and `src/` into `./www` (matching `"webDir": "www"` in `capacitor.config.json`).

---

## Step 3: Initialize Capacitor Android Project

Run once to generate the `android/` native project:

```bash
npm run cap:add:android
```

Whenever you edit files inside `src/`, `index.html`, or `src/config/firebaseConfig.js`, re-sync into Android:

```bash
npm run cap:sync
```

---

## Step 4: Build a Downloadable Debug APK (Fastest for Sharing in Class)

### Option A — Command Line (No GUI needed once Android SDK is set)

```bash
cd android
./gradlew assembleDebug
```
*(On Windows PowerShell, use `.\gradlew.bat assembleDebug`)*

Your installable APK will be generated at:
```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### Option B — Android Studio GUI

```bash
npm run cap:open
```
In Android Studio:
1. Wait for Gradle sync to finish.
2. Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
3. Click **locate** in the popup to grab `app-debug.apk` and share it with students or install via `adb install app-debug.apk`.

---

## Step 5: Build a Signed Release APK (Production / Play Store)

1. Generate a signing keystore (keep it safe):
   ```bash
   keytool -genkey -v -keystore classsync-release.keystore -alias classsync -keyalg RSA -keysize 2048 -validity 10000
   ```
2. In Android Studio: **Build → Generate Signed Bundle / APK → APK → Next**, select your keystore, choose **release**, and click **Finish**.
3. Output path: `android/app/build/outputs/apk/release/app-release.apk`.

---

## PWA Install Alternative (Zero APK Install)

Because `manifest.json` and `sw.js` are configured, hosting `classsync/` over HTTPS (e.g., Firebase Hosting, Vercel, or Netlify) also allows Android & iOS users to tap **"Add to Home Screen" / "Install App"** directly from Chrome or Safari.
