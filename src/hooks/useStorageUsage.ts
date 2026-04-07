/**
 * useStorageUsage Hook
 * Provides storage quota and usage information
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { getOfflineStorage, type StorageUsage, type StorageSettings } from '@/lib/offline-storage';

export function useStorageUsage() {
  const [usage, setUsage] = useState<StorageUsage>({
    appFiles: 0,
    userPages: 0,
    media: 0,
    versions: 0,
    syncQueue: 0,
    total: 0,
    quota: 500 * 1024 * 1024,
    percentUsed: 0,
  });
  const [settings, setSettings] = useState<StorageSettings>({
    mode: 'selected',
    selectedPageIds: [],
    maxTotalSizeMB: 500,
    maxVersionsPerPage: 50,
    autoSync: true,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load storage usage
  const loadUsage = useCallback(async () => {
    try {
      const storage = getOfflineStorage();
      await storage.init();
      const [usageData, settingsData] = await Promise.all([
        storage.getStorageUsage(),
        storage.getSettings(),
      ]);
      setUsage(usageData);
      setSettings(settingsData);
    } catch (error) {
      console.error('[useStorageUsage] Failed to load usage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsage();
    // Refresh every 30 seconds
    const interval = setInterval(loadUsage, 30000);
    return () => clearInterval(interval);
  }, [loadUsage]);

  // Update settings
  const updateSettings = useCallback(async (updates: Partial<StorageSettings>) => {
    try {
      const storage = getOfflineStorage();
      await storage.init();
      await storage.updateSettings(updates);
      setSettings(prev => ({ ...prev, ...updates }));
    } catch (error) {
      console.error('[useStorageUsage] Failed to update settings:', error);
      throw error;
    }
  }, []);

  // Clear old data
  const clearOldData = useCallback(async (options?: {
    olderThanDays?: number;
    keepVersions?: number;
  }) => {
    try {
      const storage = getOfflineStorage();
      await storage.init();
      const result = await storage.clearOldData(options);
      await loadUsage();
      return result;
    } catch (error) {
      console.error('[useStorageUsage] Failed to clear old data:', error);
      throw error;
    }
  }, [loadUsage]);

  // Clear all data
  const clearAllData = useCallback(async () => {
    try {
      const storage = getOfflineStorage();
      await storage.init();
      await storage.clearAllData();
      await loadUsage();
    } catch (error) {
      console.error('[useStorageUsage] Failed to clear all data:', error);
      throw error;
    }
  }, [loadUsage]);

  // Format bytes for display
  const formatBytes = useCallback((bytes: number, decimals: number = 2): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }, []);

  return {
    usage,
    settings,
    isLoading,
    updateSettings,
    clearOldData,
    clearAllData,
    refreshUsage: loadUsage,
    formatBytes,
    // Convenience getters
    totalMB: usage.total / (1024 * 1024),
    quotaMB: usage.quota / (1024 * 1024),
    percentUsed: usage.percentUsed,
    isNearLimit: usage.percentUsed > 80,
    isOverLimit: usage.percentUsed > 95,
  };
}
