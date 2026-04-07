# Mobile App Update Strategy

## How Updates Work

### Overview

The Knowledge Hub mobile apps are **WebView wrappers** that load your web application. This means:

```
┌─────────────────────────────────────────────────────────────┐
│                    UPDATE FLOW                               │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Developer                Web Server              Mobile    │
│      │                        │                       │      │
│      │  1. Push changes       │                       │      │
│      │ ──────────────────────▶│                       │      │
│      │                        │                       │      │
│      │                        │  2. Serve updated     │      │
│      │                        │     content           │      │
│      │                        │ ◀─────────────────────│      │
│      │                        │                       │      │
│      │                        │  3. Users see         │      │
│      │                        │     changes           │      │
│      │                        │ ─────────────────────▶│      │
│      │                        │                       │      │
│                                                              │
│   Time: Instant (seconds)                                    │
│   App Store Update: NOT REQUIRED                             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Two Update Types

| Update Type | What Changes | Requires App Store? | Time to Users |
|-------------|--------------|---------------------|---------------|
| **Content/UI Update** | Web app changes | ❌ No | Instant |
| **Native Update** | App icon, plugins, shell | ✅ Yes | Days/Weeks |

### Content/UI Updates (90% of cases)
- UI changes, bug fixes, new features
- Users see changes **immediately** when you deploy
- **No App Store review needed**

### Native Updates (10% of cases)
- App icon changes
- New native plugins (camera, push notifications)
- Performance improvements to the shell
- Requires **App Store review** (1-7 days)

---

## Setup for Live Updates

### Step 1: Configure Server URL

Edit `out/index.html`:

```javascript
const CONFIG = {
  SERVER_URL: 'https://your-production-url.com',  // <-- Change this!
  // ...
};
```

### Step 2: Deploy to Production

```bash
# Option A: Self-hosted
bun run build
bun run start

# Option B: Deploy to cloud
vercel deploy
# or
netlify deploy
```

### Step 3: Build Mobile Apps (One-time)

```bash
# Sync configuration
bun run cap:sync

# Open in Xcode (iOS)
bun run ios:open

# Or open in Android Studio
bun run android:open

# Build and submit to stores
```

---

## Automatic Update Checking

The mobile app automatically:

1. **On Launch**: Connects to your server
2. **Periodically**: Checks for new version every 5 minutes
3. **On Update**: Clears cache and reloads

### Version API

Your server has `/api/version` endpoint:

```bash
curl https://your-server.com/api/version
# {"version":"0.2.0","buildTime":"2024-01-15T10:00:00.000Z"}
```

### Force Refresh All Users

When you want all users to refresh:

1. Version is checked automatically
2. If server version differs from app version
3. Cache is cleared and app reloads

---

## Best Practices

### 1. Server URL Configuration
Set the production URL before building the app:

```javascript
// out/index.html
const CONFIG = {
  SERVER_URL: 'https://api.knowledgehub.com',
  UPDATE_CHECK_INTERVAL: 5 * 60 * 1000, // 5 minutes
};
```

### 2. Graceful Offline Handling
The app shows an error if the server is unreachable:

```
┌──────────────────────┐
│   📚 Knowledge Hub   │
│                      │
│ Unable to connect    │
│ to server            │
│                      │
│   [ Retry ]          │
└──────────────────────┘
```

### 3. Version Checking
Inform users when they need to update:

```typescript
// In your app, check minimum version
const { minimumClientVersion } = await fetch('/api/version').then(r => r.json());

if (compareVersions(currentVersion, minimumClientVersion) < 0) {
  showUpdateRequiredDialog();
}
```

---

## Deployment Checklist

### First Release

- [ ] Set `SERVER_URL` in `out/index.html`
- [ ] Test on real iOS device
- [ ] Test on real Android device  
- [ ] Submit to App Store
- [ ] Submit to Play Store

### For Web Updates (Daily)

- [ ] Make changes to web app
- [ ] Deploy to production
- [ ] Users automatically see changes!
- [ ] Nothing else needed!

### For Native Updates (Rare)

- [ ] Update app icon or native code
- [ ] Run `bun run cap:sync`
- [ ] Build new version in Xcode/Android Studio
- [ ] Submit to App Store/Play Store

---

## Update Scenarios

| Scenario | What to Do |
|----------|------------|
| Fix a UI bug | Deploy web changes only |
| Add a new page type | Deploy web changes only |
| Add camera feature | Add plugin + App Store release |
| Change app icon | Update icons + App Store release |
| Update content | Deploy web changes only |

**90% of updates can be deployed instantly without App Store review!**

---

## Troubleshooting

### Users Not Seeing Updates

1. Check `SERVER_URL` is correct
2. Verify server is accessible from mobile networks
3. Clear app cache (users can reinstall)
4. Check CORS headers on server

### App Shows Old Content

1. Server caching - clear CDN/server cache
2. Service worker caching - update `sw.js` version
3. Browser cache - add cache-busting headers

### Update Check Fails

1. Verify `/api/version` endpoint works
2. Test network connectivity
3. Check console logs in app

---

## Summary

| Question | Answer |
|----------|--------|
| What type of apps? | WebView wrappers (hybrid) |
| Same codebase? | Yes - web + mobile share code |
| How do updates work? | Load from server = instant updates |
| App Store needed? | Only for native changes |
| Time to users? | Instant for content, days for native |
