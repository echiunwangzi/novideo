import { useState, useEffect, useMemo } from 'react';
import { useSelectedApps } from './useSelectedApps';
import { checkPermission, requestPermission, fetchTodayUsageForPackages, resolvePlatformId, PermissionStatus } from '../lib/appUsageNative';

// 先提供一個可控的狀態容器，等接上原生 API 後直接寫入 usageMap
export const useAppUsage = () => {
  const { selectedApps } = useSelectedApps();
  const [usageMap, setUsageMap] = useState<Record<string, number>>({});
  const [isTracking, setIsTracking] = useState(false);
  const [permission, setPermission] = useState<PermissionStatus>('unknown');

  // 初始化所選 App 的鍵，讓 UI 立即顯示，預設 0 分鐘
  useEffect(() => {
    setUsageMap(prev => {
      const next = { ...prev };
      selectedApps.forEach(app => {
        if (typeof next[app.id] !== 'number') next[app.id] = 0;
      });
      // 清理不在選擇列表中的鍵
      Object.keys(next).forEach(key => {
        if (!selectedApps.some(a => a.id === key)) delete next[key];
      });
      return next;
    });
  }, [selectedApps]);

  const todayTotal = useMemo(() => Object.values(usageMap).reduce((a, b) => a + b, 0), [usageMap]);

  // 權限檢查與定時抓取
  useEffect(() => {
    let timer: any;
    (async () => {
      const status = await checkPermission();
      setPermission(status);
      if (status !== 'granted') return;
      await pullOnce();
      timer = setInterval(pullOnce, 60 * 1000); // 每分鐘刷新一次
    })();
    return () => timer && clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedApps.map(a => a.id).join(',')]);

  const pullOnce = async () => {
    const platformIds = selectedApps
      .map(a => resolvePlatformId(a.id))
      .filter((x): x is string => !!x);
    if (platformIds.length === 0) return;
    const nativeMap = await fetchTodayUsageForPackages(platformIds);
    // 對應回 trackedId
    const next: Record<string, number> = {};
    selectedApps.forEach(a => {
      const platformId = resolvePlatformId(a.id);
      next[a.id] = platformId ? (nativeMap[platformId] || 0) : 0;
    });
    setUsageMap(next);
  };

  // 對外提供更新單一 App 使用分鐘數的 API（未來原生層可直接呼叫）
  const setUsageForApp = (appId: string, minutes: number) => {
    setUsageMap(prev => ({ ...prev, [appId]: Math.max(0, Math.floor(minutes)) }));
  };

  const addUsage = (appId: string, minutes: number) => {
    setUsageMap(prev => ({ ...prev, [appId]: Math.max(0, Math.floor((prev[appId] || 0) + minutes)) }));
  };

  const resetUsage = () => {
    setUsageMap({});
  };

  const startTracking = () => setIsTracking(true);
  const stopTracking = () => setIsTracking(false);

  return {
    usageMap,
    todayTotal,
    isTracking,
    startTracking,
    stopTracking,
    resetUsage,
    addUsage,
    setUsageForApp,
    permission,
    requestPermission,
  };
};

