# Knowledge Hub - Mobile Development Guide

This document explains how to build and deploy the Knowledge Hub app to iOS and Android devices using Capacitor.

## Prerequisites

### For iOS Development
- macOS with Xcode 14+ installed
- Apple Developer Account (for App Store distribution)
- CocoaPods installed (`sudo gem install cocoapods`)

### For Android Development
- Android Studio installed
- Android SDK 21+ (Android 5.0 Lollipop or higher)
- Java JDK 11+

## Project Structure

```
├── android/           # Android native project
├── ios/               # iOS native project (Xcode)
├── out/               # Web assets for Capacitor
├── public/
│   └── icons/         # App icons (PWA and native)
├── resources/         # Source images for icons/splash
├── capacitor.config.ts # Capacitor configuration
└── package.json       # Build scripts
```

## Available Scripts

```bash
# Sync web assets to native projects
bun run cap:sync

# Copy web assets only
bun run cap:copy

# Update native plugins
bun run cap:update

# iOS specific
bun run ios:open      # Open in Xcode
bun run ios:build     # Sync and open Xcode
bun run ios:run       # Run on iOS simulator

# Android specific
bun run android:open  # Open in Android Studio
bun run android:build # Sync and open Android Studio
bun run android:run   # Run on Android emulator

# Mobile preparation
bun run mobile:prepare  # Prepare web assets
bun run mobile:sync     # Full sync
bun run mobile:icons    # Generate icons from resources/
```

## Development Workflow

### 1. Configure Server URL

Edit `capacitor.config.ts` to set your server URL:

```typescript
server: {
  // For development
  url: 'http://localhost:3000',
  cleartext: true,
  
  // For production (uncomment and update)
  // url: 'https://your-production-server.com',
}
```

### 2. Build and Sync

```bash
# Build web app (if using static export)
bun run build

# Sync to native projects
bun run cap:sync
```

### 3. Run on Device/Simulator

**iOS:**
```bash
bun run ios:open
# In Xcode: Select target device and press Run (Cmd+R)
```

**Android:**
```bash
bun run android:open
# In Android Studio: Select emulator/device and press Run
```

## Building for Production

### iOS (App Store)

1. Open the iOS project:
   ```bash
   bun run ios:open
   ```

2. In Xcode:
   - Select the "App" scheme
   - Choose "Any iOS Device (arm64)"
   - Go to Product > Archive
   - Once archived, click "Distribute App"
   - Follow the prompts to upload to App Store Connect

3. Configure in App Store Connect:
   - Add app screenshots
   - Set app description and keywords
   - Submit for review

### Android (Play Store)

1. Open the Android project:
   ```bash
   bun run android:open
   ```

2. In Android Studio:
   - Go to Build > Generate Signed Bundle/APK
   - Choose "Android App Bundle"
   - Create or use existing keystore
   - Select "release" build variant
   - Generate the `.aab` file

3. Upload to Play Console:
   - Create new app release
   - Upload the `.aab` file
   - Fill in store listing details
   - Submit for review

## App Configuration

### App ID and Name

In `capacitor.config.ts`:
```typescript
{
  appId: 'com.knowledgehub.app',  // Unique app identifier
  appName: 'Knowledge Hub',        // Display name
}
```

### Permissions

**iOS (`ios/App/App/Info.plist`):**
Already configured for basic web app functionality.

**Android (`android/app/src/main/AndroidManifest.xml`):**
Already configured with internet permission.

### Icons and Splash Screens

1. Place source images in `resources/`:
   - `icon.png` - App icon (1024x1024 recommended)
   - `splash.png` - Splash screen (2732x2732 for iOS)

2. Generate all sizes:
   ```bash
   bun run mobile:icons
   ```

3. Sync to native projects:
   ```bash
   bun run cap:sync
   ```

## Troubleshooting

### iOS Issues

**CocoaPods errors:**
```bash
cd ios/App && pod install --repo-update
```

**Xcode build errors:**
- Clean build folder: Product > Clean Build Folder
- Delete derived data: Xcode > Settings > Locations > Derived Data

### Android Issues

**Gradle sync failed:**
- File > Invalidate Caches / Restart
- Check internet connection for downloading dependencies

**App crashes on launch:**
- Check `capacitor.config.json` in `android/app/src/main/assets`
- Verify server URL is accessible

### Common Issues

**White screen on app launch:**
- Server URL is not reachable
- Check network configuration
- Verify CORS settings on server

**Plugins not working:**
```bash
bun run cap:update
```

## Environment Variables

For environment-specific configuration, create separate configs:

```typescript
// capacitor.config.ts
const isDev = process.env.NODE_ENV === 'development';

const config: CapacitorConfig = {
  server: {
    url: isDev ? 'http://localhost:3000' : 'https://api.knowledgehub.com',
    cleartext: isDev,
  },
  // ...
};
```

## CI/CD Integration

### GitHub Actions (Example)

```yaml
name: Mobile Build

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install -g bun
      - run: bun install
      - run: bun run cap:sync
      - run: bun run ios:build
      # Add upload to TestFlight/Play Store
```

## Additional Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [iOS App Store Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Android Play Store Guidelines](https://play.google.com/about/developer-content-policy/)
- [App Store Connect](https://appstoreconnect.apple.com/)
- [Google Play Console](https://play.google.com/console)
