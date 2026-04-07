# 📱 Knowledge Hub - Deployment Guide

Complete guide to deploy Knowledge Hub to production and mobile app stores.

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Deploy to Vercel](#deploy-to-vercel)
3. [Deploy to Netlify](#deploy-to-netlify)
4. [Mobile App Build](#mobile-app-build)
5. [App Store Submission](#app-store-submission)
6. [Environment Variables](#environment-variables)

---

## Quick Start

### 1. Deploy Web App (Required First Step)

The mobile apps load content from your web server. Deploy first:

```bash
# Option A: Vercel (Recommended)
bun run build
vercel --prod

# Option B: Netlify
bun run build
netlify deploy --prod
```

### 2. Configure Mobile App

Update `out/index.html` with your production URL:

```javascript
// In out/index.html, update line 71:
return 'https://your-actual-url.vercel.app';
```

### 3. Build Mobile Apps

```bash
# Sync to native projects
bun run mobile:sync

# Open and build for iOS
bun run ios:open

# Open and build for Android
bun run android:open
```

---

## Deploy to Vercel

### Prerequisites
- Vercel account (free tier available)
- Git repository

### Step-by-Step

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login to Vercel
vercel login

# 3. Build the project
bun run build

# 4. Deploy to production
vercel --prod

# 5. Set environment variables in Vercel dashboard
# Go to your project → Settings → Environment Variables
# Add:
# - DATABASE_URL (if using external DB)
# - NEXTAUTH_SECRET
# - NEXTAUTH_URL
```

### Vercel Configuration

The `vercel.json` file is already configured with:
- Proper caching headers for static assets
- Service worker headers
- Rewrites for SPA routing

### Deploy URL

After deployment, you'll get a URL like:
- `https://knowledge-hub-xyz.vercel.app`

**Important:** Update this URL in `out/index.html` before building mobile apps!

---

## Deploy to Netlify

### Step-by-Step

```bash
# 1. Install Netlify CLI
npm i -g netlify-cli

# 2. Login
netlify login

# 3. Build
bun run build

# 4. Deploy
netlify deploy --prod --dir=.next

# Or link existing site
netlify link
netlify deploy --prod
```

### Netlify Configuration

Create `netlify.toml`:

```toml
[build]
  command = "bun run build"
  publish = ".next"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"

[[headers]]
  for = "/manifest.json"
  [headers.values]
    Content-Type = "application/manifest+json"
```

---

## Mobile App Build

### Prerequisites

| Platform | Requirements |
|----------|--------------|
| **iOS** | Mac + Xcode 14+ + Apple Developer Account ($99/year) |
| **Android** | Any OS + Android Studio + Google Play Account ($25 one-time) |

### Build Process

#### Step 1: Update Production URL

Edit `out/index.html`:

```javascript
// Find this line (around line 71):
return 'https://your-production-url.com';

// Change to your actual deployed URL:
return 'https://knowledge-hub-xyz.vercel.app';
```

#### Step 2: Sync to Native Projects

```bash
# This copies web assets to ios/ and android/ folders
bun run mobile:sync
```

#### Step 3: Build iOS App

```bash
# Open in Xcode
bun run ios:open

# Or via command line:
cd ios/App
pod install
```

**In Xcode:**
1. Select "App" scheme (top-left)
2. Choose "Any iOS Device (arm64)"
3. Product → Archive
4. Wait for archive to complete
5. Click "Distribute App"
6. Select "App Store Connect"
7. Upload

#### Step 4: Build Android App

```bash
# Open in Android Studio
bun run android:open

# Or via command line:
cd android
./gradlew assembleRelease      # Creates .apk
./gradlew bundleRelease        # Creates .aab (for Play Store)
```

**In Android Studio:**
1. Build → Generate Signed Bundle/APK
2. Select "Android App Bundle"
3. Create new keystore (SAVE THIS FILE!)
4. Select "release" build variant
5. Click "Finish"
6. Find `.aab` in `android/app/build/outputs/bundle/release/`

---

## App Store Submission

### iOS (App Store)

1. **Upload to App Store Connect**
   - Open Xcode
   - Product → Archive → Distribute App
   - Select App Store Connect → Upload

2. **Configure in App Store Connect**
   - Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
   - Click "+" → "New App"
   - Fill in details:
     - App Name: Knowledge Hub
     - Bundle ID: com.knowledgehub.app
     - Language: English

3. **Add Required Assets**
   - Screenshots (required for each device size)
   - App icon (1024x1024)
   - Description (up to 4000 characters)
   - Keywords (up to 100 characters)
   - Support URL
   - Privacy Policy URL

4. **Submit for Review**
   - Click "Submit for Review"
   - Wait 1-3 days for review

### Android (Google Play)

1. **Create App in Play Console**
   - Go to [play.google.com/console](https://play.google.com/console)
   - Click "Create app"
   - Fill in details

2. **Upload AAB**
   - Go to "Release" → "Production"
   - Click "Create new release"
   - Upload your `.aab` file

3. **Complete Store Listing**
   - App name
   - Short description (80 characters)
   - Full description (4000 characters)
   - Screenshots (at least 2)
   - App icon (512x512)
   - Feature graphic (1024x500)
   - Category
   - Privacy Policy URL

4. **Submit for Review**
   - Click "Start rollout to Production"
   - Wait 1-7 days for review

---

## Environment Variables

### Required for Production

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_APP_URL` | Your production URL | `https://knowledge-hub.vercel.app` |
| `NEXTAUTH_SECRET` | Auth secret key | Random 32+ character string |
| `NEXTAUTH_URL` | Auth callback URL | Same as APP_URL |
| `DATABASE_URL` | Database connection | `file:./data.db` (or external) |

### Optional

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_GA_ID` | Google Analytics ID |
| `NEXT_PUBLIC_SENTRY_DSN` | Error tracking |

### Setting in Vercel

```bash
# Via CLI
vercel env add NEXT_PUBLIC_APP_URL

# Or in dashboard:
# Project → Settings → Environment Variables → Add
```

---

## Build Commands Reference

| Task | Command |
|------|---------|
| Build web app | `bun run build` |
| Start production | `bun run start` |
| Run linter | `bun run lint` |
| Sync to mobile | `bun run mobile:sync` |
| Open iOS in Xcode | `bun run ios:open` |
| Open Android Studio | `bun run android:open` |
| Run on iOS simulator | `bun run ios:run` |
| Run on Android emulator | `bun run android:run` |

---

## Troubleshooting

### Web Deployment Issues

**Build fails:**
```bash
# Clear cache and rebuild
rm -rf .next node_modules
bun install
bun run build
```

**Environment variables not loading:**
- Ensure they're set in Vercel/Netlify dashboard
- Prefix with `NEXT_PUBLIC_` for client-side access

### Mobile App Issues

**White screen on launch:**
- Check SERVER_URL in `out/index.html`
- Verify server is accessible from mobile network
- Check CORS settings

**App not updating:**
- Clear app cache
- Reinstall the app
- Check `/api/version` endpoint

**iOS build fails:**
```bash
cd ios/App
pod install --repo-update
```

**Android build fails:**
```bash
cd android
./gradlew clean
./gradlew assembleRelease
```

---

## File Locations

| File/Folder | Purpose |
|-------------|---------|
| `vercel.json` | Vercel configuration |
| `capacitor.config.ts` | Mobile app configuration |
| `out/` | Web assets for mobile apps |
| `ios/` | iOS native project |
| `android/` | Android native project |
| `public/icons/` | App icons |
| `public/manifest.json` | PWA manifest |
| `public/sw.js` | Service worker |

---

## Support

For issues or questions:
- Check the documentation in `/docs`
- Review the error log in `/docs/ERROR_LOG.md`
- Check the dev server logs

---

*Last updated: Current Session*
