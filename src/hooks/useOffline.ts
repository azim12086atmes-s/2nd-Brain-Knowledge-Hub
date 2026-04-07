/**
 * useOffline Hook
 * Detects online/offline status and provides sync capabilities
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { getOfflineStorage, type SyncQueueItem } from '@/lib/offline-storage';

export interface OfflineState {
  isOnline: boolean;
  isOffline: boolean;
  pendingSyncCount: number;
  lastSyncTime: Date | null;
  syncQueue: SyncQueueItem[];
}

export function useOffline() {
  // Initialize state with current online status
  const [state, setState] = useState<OfflineState>(() => ({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
    pendingSyncCount: 0,
    lastSyncTime: null,
    syncQueue: [],
  }));

  // Load sync queue
  const loadSyncQueue = useCallback(async () => {
    try {
      const storage = getOfflineStorage();
      await storage.init();
      const queue = await storage.getSyncQueue();
      
      setState(prev => ({
        ...prev,
        pendingSyncCount: queue.length,
        syncQueue: queue,
      }));
    } catch (error) {
      console.error('[useOffline] Failed to load sync queue:', error);
    }
  }, []);

  // Process sync queue when coming online
  const processSyncQueue = useCallback(async () => {
    // This will be implemented in the sync manager
    console.log('[useOffline] Processing sync queue...');
  }, []);

  // Set up event listeners
  useEffect(() => {
    const updateOnlineStatus = () => {
      setState(prev => ({
        ...prev,
        isOnline: navigator.onLine,
        isOffline: !navigator.onLine,
      }));
    };

    // Listen for online/offline events
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    // Listen for service worker messages
    const handleSWMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SYNC_TRIGGERED') {
        loadSyncQueue();
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSWMessage);
    }

    // Load sync queue on mount (async, doesn't block)
    const timeoutId = setTimeout(loadSyncQueue, 0);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSWMessage);
      }
    };
  }, [loadSyncQueue]);

  // Process sync queue when coming online
  useEffect(() => {
    if (state.isOnline && state.pendingSyncCount > 0) {
      processSyncQueue();
    }
  }, [state.isOnline, state.pendingSyncCount, processSyncQueue]);

  // Add to sync queue
  const addToSyncQueue = useCallback(async (item: Omit<SyncQueueItem, 'id' | 'createdAt' | 'retryCount' | 'lastError'>) => {
    try {
      const storage = getOfflineStorage();
      await storage.init();
      await storage.addToSyncQueue(item);
      await loadSyncQueue();
    } catch (error) {
      console.error('[useOffline] Failed to add to sync queue:', error);
    }
  }, [loadSyncQueue]);

  // Register for background sync
  const registerBackgroundSync = useCallback(async (tag: string = 'sync-pages') => {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register(tag);
        console.log('[useOffline] Background sync registered:', tag);
      } catch (error) {
        console.error('[useOffline] Failed to register background sync:', error);
      }
    }
  }, []);

  return {
    ...state,
    addToSyncQueue,
    registerBackgroundSync,
    refreshSyncQueue: loadSyncQueue,
  };
}
