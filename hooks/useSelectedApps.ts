import { useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

const STORAGE_KEY = 'selected_apps_v1';

export type TrackedApp = {
  id: string;
  name: string;
};

export const DEFAULT_APP_OPTIONS: TrackedApp[] = [
  { id: 'tiktok', name: 'TikTok' },
  { id: 'youtube', name: 'YouTube' },
  { id: 'instagram.reels', name: 'Instagram Reels' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'x', name: 'X (Twitter)' },
];

async function loadSelectedAppsFromStorage(): Promise<TrackedApp[] | null> {
  try {
    const raw = await SecureStore.getItemAsync(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function saveSelectedAppsToStorage(apps: TrackedApp[]): Promise<void> {
  try {
    await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(apps));
  } catch {
    // ignore
  }
}

// 簡易全域狀態與事件訂閱，確保多元件之間即時同步
type Store = {
  apps: TrackedApp[];
  loaded: boolean;
  listeners: Set<() => void>;
};

const store: Store = {
  apps: [],
  loaded: false,
  listeners: new Set(),
};

function emit() {
  store.listeners.forEach(fn => fn());
}

async function ensureLoaded() {
  if (store.loaded) return;
  const saved = await loadSelectedAppsFromStorage();
  store.apps = saved && saved.length > 0 ? saved : DEFAULT_APP_OPTIONS.slice(0, 3);
  store.loaded = true;
  emit();
}

function setGlobalApps(next: TrackedApp[]) {
  store.apps = next;
  saveSelectedAppsToStorage(next);
  emit();
}

export function useSelectedApps() {
  const [selectedApps, setSelectedApps] = useState<TrackedApp[]>(store.apps);
  const [loading, setLoading] = useState(!store.loaded);

  useEffect(() => {
    let mounted = true;
    const onChange = () => {
      if (!mounted) return;
      setSelectedApps(store.apps);
      setLoading(!store.loaded);
    };
    store.listeners.add(onChange);
    ensureLoaded();
    return () => {
      mounted = false;
      store.listeners.delete(onChange);
    };
  }, []);

  const toggleApp = (app: TrackedApp) => {
    const exists = store.apps.some(a => a.id === app.id);
    const next = exists ? store.apps.filter(a => a.id !== app.id) : [...store.apps, app];
    setGlobalApps(next);
  };

  const setApps = (apps: TrackedApp[]) => {
    setGlobalApps(apps);
  };

  return { selectedApps, loading, toggleApp, setApps, options: DEFAULT_APP_OPTIONS };
}


