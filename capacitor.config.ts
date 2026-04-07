import type { CapacitorConfig } from '@capacitor/cli';

// Environment-based configuration
const isDevelopment = process.env.NODE_ENV === 'development';
const PRODUCTION_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://your-production-url.com';

const config: CapacitorConfig = {
  appId: 'com.knowledgehub.app',
  appName: 'Knowledge Hub',
  webDir: 'out',
  
  // Server configuration
  // Strategy: Load from server for instant updates, fallback to local assets offline
  server: {
    // Set to your production URL for live updates
    // Comment out for embedded/offline-first mode
    // url: PRODUCTION_URL,
    // cleartext: !PRODUCTION_URL.startsWith('https'),
    
    androidScheme: 'https',
  },
  
  // iOS specific configuration
  ios: {
    contentInset: 'automatic',
    allowsLinkPreview: false,
    allowsBackForwardNavigationGestures: true,
    // Enable WebView debugging in development
    webContentsDebuggingEnabled: isDevelopment,
  },
  
  // Android specific configuration
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: isDevelopment,
  },
  
  // Plugins configuration
  plugins: {
    // SplashScreen configuration
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#2563eb',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: true,
      spinnerColor: '#ffffff',
      splashFullScreen: true,
      splashImmersive: true,
    },
    // Status bar configuration
    StatusBar: {
      style: 'dark',
      backgroundColor: '#ffffff',
    },
    // Keyboard configuration
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true,
    },
    // App update configuration
    App: {
      // Log app launch events
      launchShowDuration: 500,
    },
  },
  
  // Native plugins to install
  includePlugins: [
    '@capacitor/status-bar',
    '@capacitor/splash-screen',
    '@capacitor/keyboard',
    '@capacitor/app',
    '@capacitor/haptics',
  ],
};

export default config;
