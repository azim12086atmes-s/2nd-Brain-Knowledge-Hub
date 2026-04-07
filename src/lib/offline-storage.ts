/**
 * Offline Storage Manager
 * Handles IndexedDB storage for pages, media, and version history
 * with user-configurable storage modes (all, selected, limited)
 */

// Storage modes
export type StorageMode = 'all' | 'selected' | 'limited';

// Storage settings
export interface StorageSettings {
  mode: StorageMode;
  selectedPageIds: string[];
  maxTotalSizeMB: number;
  maxVersionsPerPage: number;
  autoSync: boolean;
}

// Default storage settings
const DEFAULT_SETTINGS: StorageSettings = {
  mode: 'selected',
  selectedPageIds: [],
  maxTotalSizeMB: 500,
  maxVersionsPerPage: 50,
  autoSync: true,
};

// Page cache entry
export interface CachedPage {
  id: string;
  title: string;
  icon: string | null;
  content: string; // JSON of blocks
  properties: string; // JSON of page properties
  lastSyncedAt: Date;
  isOfflineAvailable: boolean;
  size: number; // in bytes
}

// Version snapshot
export interface PageVersion {
  id: string;
  pageId: string;
  versionNumber: number;
  content: string;
  createdAt: Date;
  deviceName: string;
  checksum: string;
  size: number;
}

// Media file
export interface CachedMedia {
  id: string;
  type: 'image' | 'video' | 'audio';
  blob: Blob;
  filename: string;
  mimeType: string;
  size: number;
  pageId: string | null;
  createdAt: Date;
}

// Sync queue item
export interface SyncQueueItem {
  id: string;
  operation: 'create' | 'update' | 'delete';
  entityType: 'page' | 'block' | 'media';
  entityId: string;
  data: string;
  createdAt: Date;
  retryCount: number;
  lastError: string | null;
}

// Storage usage
export interface StorageUsage {
  appFiles: number;
  userPages: number;
  media: number;
  versions: number;
  syncQueue: number;
  total: number;
  quota: number;
  percentUsed: number;
}

// Database name and version
const DB_NAME = 'knowledge-hub-offline';
const DB_VERSION = 1;

// Store names
const STORES = {
  PAGES: 'pages',
  VERSIONS: 'versions',
  MEDIA: 'media',
  SYNC_QUEUE: 'sync_queue',
  SETTINGS: 'settings',
} as const;

// Device name for version tracking
function getDeviceName(): string {
  if (typeof window === 'undefined') return 'Server';
  
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua)) return 'iPad';
  if (/Android/.test(ua)) return 'Android';
  if (/Mac/.test(ua)) return 'Mac';
  if (/Windows/.test(ua)) return 'Windows';
  if (/Linux/.test(ua)) return 'Linux';
  return 'Device';
}

// Calculate checksum for version comparison
async function calculateChecksum(content: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(content);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  }
  // Fallback: simple hash
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).slice(0, 16);
}

/**
 * Offline Storage Manager Class
 */
export class OfflineStorageManager {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  /**
   * Initialize the IndexedDB database
   */
  async init(): Promise<void> {
    if (this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('[OfflineStorage] Failed to open database:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('[OfflineStorage] Database opened successfully');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Pages store
        if (!db.objectStoreNames.contains(STORES.PAGES)) {
          const pagesStore = db.createObjectStore(STORES.PAGES, { keyPath: 'id' });
          pagesStore.createIndex('byLastSynced', 'lastSyncedAt');
          pagesStore.createIndex('byOffline', 'isOfflineAvailable');
        }

        // Versions store
        if (!db.objectStoreNames.contains(STORES.VERSIONS)) {
          const versionsStore = db.createObjectStore(STORES.VERSIONS, { keyPath: 'id' });
          versionsStore.createIndex('byPageId', 'pageId');
          versionsStore.createIndex('byCreatedAt', 'createdAt');
        }

        // Media store
        if (!db.objectStoreNames.contains(STORES.MEDIA)) {
          const mediaStore = db.createObjectStore(STORES.MEDIA, { keyPath: 'id' });
          mediaStore.createIndex('byPageId', 'pageId');
          mediaStore.createIndex('byType', 'type');
        }

        // Sync queue store
        if (!db.objectStoreNames.contains(STORES.SYNC_QUEUE)) {
          const syncStore = db.createObjectStore(STORES.SYNC_QUEUE, { keyPath: 'id' });
          syncStore.createIndex('byCreatedAt', 'createdAt');
          syncStore.createIndex('byEntityType', 'entityType');
        }

        // Settings store
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        }

        console.log('[OfflineStorage] Database schema created/upgraded');
      };
    });

    return this.initPromise;
  }

  /**
   * Ensure database is initialized
   */
  private async ensureInit(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.init();
    }
    if (!this.db) {
      throw new Error('Failed to initialize database');
    }
    return this.db;
  }

  // ============================================
  // SETTINGS
  // ============================================

  async getSettings(): Promise<StorageSettings> {
    const db = await this.ensureInit();
    
    return new Promise((resolve) => {
      const transaction = db.transaction(STORES.SETTINGS, 'readonly');
      const store = transaction.objectStore(STORES.SETTINGS);
      const request = store.get('settings');

      request.onsuccess = () => {
        resolve(request.result?.value || DEFAULT_SETTINGS);
      };

      request.onerror = () => {
        resolve(DEFAULT_SETTINGS);
      };
    });
  }

  async updateSettings(updates: Partial<StorageSettings>): Promise<void> {
    const db = await this.ensureInit();
    const current = await this.getSettings();
    const updated = { ...current, ...updates };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.SETTINGS, 'readwrite');
      const store = transaction.objectStore(STORES.SETTINGS);
      const request = store.put({ key: 'settings', value: updated });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // ============================================
  // PAGES
  // ============================================

  async cachePage(page: {
    id: string;
    title: string;
    icon: string | null;
    content: string;
    properties?: string;
  }): Promise<void> {
    const db = await this.ensureInit();
    const settings = await this.getSettings();

    // Check if page should be cached based on settings
    if (settings.mode === 'selected' && !settings.selectedPageIds.includes(page.id)) {
      return;
    }

    const cachedPage: CachedPage = {
      id: page.id,
      title: page.title,
      icon: page.icon,
      content: page.content,
      properties: page.properties || '{}',
      lastSyncedAt: new Date(),
      isOfflineAvailable: true,
      size: new Blob([page.content]).size,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.PAGES, 'readwrite');
      const store = transaction.objectStore(STORES.PAGES);
      const request = store.put(cachedPage);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getCachedPage(pageId: string): Promise<CachedPage | null> {
    const db = await this.ensureInit();

    return new Promise((resolve) => {
      const transaction = db.transaction(STORES.PAGES, 'readonly');
      const store = transaction.objectStore(STORES.PAGES);
      const request = store.get(pageId);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }

  async getAllCachedPages(): Promise<CachedPage[]> {
    const db = await this.ensureInit();

    return new Promise((resolve) => {
      const transaction = db.transaction(STORES.PAGES, 'readonly');
      const store = transaction.objectStore(STORES.PAGES);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  }

  async removeCachedPage(pageId: string): Promise<void> {
    const db = await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.PAGES, 'readwrite');
      const store = transaction.objectStore(STORES.PAGES);
      const request = store.delete(pageId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async setPageOfflineAvailability(pageId: string, available: boolean): Promise<void> {
    const db = await this.ensureInit();
    const page = await this.getCachedPage(pageId);

    if (page) {
      page.isOfflineAvailable = available;
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORES.PAGES, 'readwrite');
        const store = transaction.objectStore(STORES.PAGES);
        const request = store.put(page);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    }
  }

  // ============================================
  // VERSIONS (Git-like Version Control)
  // ============================================

  async createVersion(pageId: string, content: string): Promise<PageVersion> {
    const db = await this.ensureInit();
    const settings = await this.getSettings();

    // Get current max version number for this page
    const versions = await this.getPageVersions(pageId);
    const maxVersion = versions.reduce((max, v) => Math.max(max, v.versionNumber), 0);

    const version: PageVersion = {
      id: `${pageId}-v${maxVersion + 1}-${Date.now()}`,
      pageId,
      versionNumber: maxVersion + 1,
      content,
      createdAt: new Date(),
      deviceName: getDeviceName(),
      checksum: await calculateChecksum(content),
      size: new Blob([content]).size,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.VERSIONS, 'readwrite');
      const store = transaction.objectStore(STORES.VERSIONS);
      const request = store.add(version);

      request.onsuccess = async () => {
        // Clean up old versions if we exceed the limit
        await this.cleanupOldVersions(pageId, settings.maxVersionsPerPage);
        resolve(version);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getPageVersions(pageId: string): Promise<PageVersion[]> {
    const db = await this.ensureInit();

    return new Promise((resolve) => {
      const transaction = db.transaction(STORES.VERSIONS, 'readonly');
      const store = transaction.objectStore(STORES.VERSIONS);
      const index = store.index('byPageId');
      const request = index.getAll(pageId);

      request.onsuccess = () => {
        const versions = request.result || [];
        // Sort by version number descending
        versions.sort((a, b) => b.versionNumber - a.versionNumber);
        resolve(versions);
      };
      request.onerror = () => resolve([]);
    });
  }

  async getVersion(versionId: string): Promise<PageVersion | null> {
    const db = await this.ensureInit();

    return new Promise((resolve) => {
      const transaction = db.transaction(STORES.VERSIONS, 'readonly');
      const store = transaction.objectStore(STORES.VERSIONS);
      const request = store.get(versionId);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }

  async deleteVersion(versionId: string): Promise<void> {
    const db = await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.VERSIONS, 'readwrite');
      const store = transaction.objectStore(STORES.VERSIONS);
      const request = store.delete(versionId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private async cleanupOldVersions(pageId: string, maxVersions: number): Promise<void> {
    const versions = await this.getPageVersions(pageId);
    
    if (versions.length > maxVersions) {
      const toDelete = versions.slice(maxVersions);
      const db = await this.ensureInit();

      return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORES.VERSIONS, 'readwrite');
        const store = transaction.objectStore(STORES.VERSIONS);

        toDelete.forEach(v => store.delete(v.id));

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
    }
  }

  // ============================================
  // MEDIA
  // ============================================

  async cacheMedia(media: {
    id: string;
    type: 'image' | 'video' | 'audio';
    blob: Blob;
    filename: string;
    mimeType: string;
    pageId?: string;
  }): Promise<void> {
    const db = await this.ensureInit();

    const cachedMedia: CachedMedia = {
      id: media.id,
      type: media.type,
      blob: media.blob,
      filename: media.filename,
      mimeType: media.mimeType,
      size: media.blob.size,
      pageId: media.pageId || null,
      createdAt: new Date(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.MEDIA, 'readwrite');
      const store = transaction.objectStore(STORES.MEDIA);
      const request = store.put(cachedMedia);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getCachedMedia(mediaId: string): Promise<CachedMedia | null> {
    const db = await this.ensureInit();

    return new Promise((resolve) => {
      const transaction = db.transaction(STORES.MEDIA, 'readonly');
      const store = transaction.objectStore(STORES.MEDIA);
      const request = store.get(mediaId);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }

  async getMediaUrl(mediaId: string): Promise<string | null> {
    const media = await this.getCachedMedia(mediaId);
    if (media) {
      return URL.createObjectURL(media.blob);
    }
    return null;
  }

  async deleteMedia(mediaId: string): Promise<void> {
    const db = await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.MEDIA, 'readwrite');
      const store = transaction.objectStore(STORES.MEDIA);
      const request = store.delete(mediaId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // ============================================
  // SYNC QUEUE
  // ============================================

  async addToSyncQueue(item: Omit<SyncQueueItem, 'id' | 'createdAt' | 'retryCount' | 'lastError'>): Promise<void> {
    const db = await this.ensureInit();

    const queueItem: SyncQueueItem = {
      id: `${item.entityType}-${item.entityId}-${Date.now()}`,
      ...item,
      createdAt: new Date(),
      retryCount: 0,
      lastError: null,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.SYNC_QUEUE, 'readwrite');
      const store = transaction.objectStore(STORES.SYNC_QUEUE);
      const request = store.add(queueItem);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getSyncQueue(): Promise<SyncQueueItem[]> {
    const db = await this.ensureInit();

    return new Promise((resolve) => {
      const transaction = db.transaction(STORES.SYNC_QUEUE, 'readonly');
      const store = transaction.objectStore(STORES.SYNC_QUEUE);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  }

  async removeSyncQueueItem(itemId: string): Promise<void> {
    const db = await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.SYNC_QUEUE, 'readwrite');
      const store = transaction.objectStore(STORES.SYNC_QUEUE);
      const request = store.delete(itemId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clearSyncQueue(): Promise<void> {
    const db = await this.ensureInit();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORES.SYNC_QUEUE, 'readwrite');
      const store = transaction.objectStore(STORES.SYNC_QUEUE);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // ============================================
  // STORAGE USAGE
  // ============================================

  async getStorageUsage(): Promise<StorageUsage> {
    const db = await this.ensureInit();

    // Get all store sizes
    const [pages, versions, media, syncQueue] = await Promise.all([
      this.getAllCachedPages(),
      this.getAllVersions(),
      this.getAllMedia(),
      this.getSyncQueue(),
    ]);

    const userPages = pages.reduce((sum, p) => sum + p.size, 0);
    const versionsSize = versions.reduce((sum, v) => sum + v.size, 0);
    const mediaSize = media.reduce((sum, m) => sum + m.size, 0);
    const syncQueueSize = syncQueue.reduce((sum, i) => sum + new Blob([i.data]).size, 0);

    // Get quota from Storage API if available
    let quota = 500 * 1024 * 1024; // Default 500MB
    let appFiles = 0;

    if (typeof navigator !== 'undefined' && 'storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        quota = estimate.quota || quota;
        appFiles = (estimate.usage || 0) - userPages - versionsSize - mediaSize - syncQueueSize;
        appFiles = Math.max(0, appFiles);
      } catch {
        // Storage API not available
      }
    }

    const total = appFiles + userPages + versionsSize + mediaSize + syncQueueSize;

    return {
      appFiles,
      userPages,
      media: mediaSize,
      versions: versionsSize,
      syncQueue: syncQueueSize,
      total,
      quota,
      percentUsed: quota > 0 ? (total / quota) * 100 : 0,
    };
  }

  private async getAllVersions(): Promise<PageVersion[]> {
    const db = await this.ensureInit();

    return new Promise((resolve) => {
      const transaction = db.transaction(STORES.VERSIONS, 'readonly');
      const store = transaction.objectStore(STORES.VERSIONS);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  }

  private async getAllMedia(): Promise<CachedMedia[]> {
    const db = await this.ensureInit();

    return new Promise((resolve) => {
      const transaction = db.transaction(STORES.MEDIA, 'readonly');
      const store = transaction.objectStore(STORES.MEDIA);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  }

  // ============================================
  // CLEANUP
  // ============================================

  async clearAllData(): Promise<void> {
    const db = await this.ensureInit();

    const storeNames = [STORES.PAGES, STORES.VERSIONS, STORES.MEDIA, STORES.SYNC_QUEUE];

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeNames, 'readwrite');
      
      storeNames.forEach(name => {
        transaction.objectStore(name).clear();
      });

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async clearOldData(options: {
    olderThanDays?: number;
    keepVersions?: number;
  } = {}): Promise<{ pagesRemoved: number; versionsRemoved: number; mediaRemoved: number }> {
    const { olderThanDays = 30, keepVersions = 10 } = options;
    const cutoffDate = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);

    const db = await this.ensureInit();
    const result = { pagesRemoved: 0, versionsRemoved: 0, mediaRemoved: 0 };

    // Remove old pages
    const pages = await this.getAllCachedPages();
    for (const page of pages) {
      if (new Date(page.lastSyncedAt) < cutoffDate && !page.isOfflineAvailable) {
        await this.removeCachedPage(page.id);
        result.pagesRemoved++;
      }
    }

    // Remove old versions (keep last N per page)
    const pageIds = new Set(pages.map(p => p.id));
    for (const pageId of pageIds) {
      const versions = await this.getPageVersions(pageId);
      const toRemove = versions.slice(keepVersions);
      for (const v of toRemove) {
        await this.deleteVersion(v.id);
        result.versionsRemoved++;
      }
    }

    // Remove orphaned media
    const media = await this.getAllMedia();
    const cachedPageIds = new Set((await this.getAllCachedPages()).map(p => p.id));
    for (const m of media) {
      if (m.pageId && !cachedPageIds.has(m.pageId)) {
        await this.deleteMedia(m.id);
        result.mediaRemoved++;
      }
    }

    return result;
  }
}

// Singleton instance
let instance: OfflineStorageManager | null = null;

export function getOfflineStorage(): OfflineStorageManager {
  if (!instance) {
    instance = new OfflineStorageManager();
  }
  return instance;
}

// Export types
export type { StorageMode, StorageSettings, CachedPage, PageVersion, CachedMedia, SyncQueueItem, StorageUsage };
