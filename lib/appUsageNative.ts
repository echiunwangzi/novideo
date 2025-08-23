import { NativeModules, Platform } from 'react-native';

type UsageMap = Record<string, number>; // key: package/bundle id, value: minutes

// 嘗試抓取 iOS ScreenTime 模組（可能不存在）
let ScreenTimeModule: any = null;
try {
  // 嘗試從社群套件載入（若未安裝則忽略）
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const lib = require('react-native-screen-time-api');
  ScreenTimeModule = lib?.ScreenTime || null;
} catch (_) {
  ScreenTimeModule = null;
}

const AppUsageModule = (NativeModules as any)?.AppUsageModule;

export type PermissionStatus = 'unknown' | 'granted' | 'denied' | 'unavailable';

export async function checkPermission(): Promise<PermissionStatus> {
  try {
    if (Platform.OS === 'android') {
      if (!AppUsageModule?.checkUsagePermission) return 'unavailable';
      const ok = await AppUsageModule.checkUsagePermission();
      return ok ? 'granted' : 'denied';
    }
    if (Platform.OS === 'ios') {
      if (!ScreenTimeModule?.getAuthorizationStatus) return 'unavailable';
      const status = await ScreenTimeModule.getAuthorizationStatus();
      return status === 'approved' ? 'granted' : 'denied';
    }
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

export async function requestPermission(): Promise<PermissionStatus> {
  try {
    if (Platform.OS === 'android') {
      if (!AppUsageModule?.openUsageAccessSettings) return 'unavailable';
      await AppUsageModule.openUsageAccessSettings();
      // 使用者返回後再檢查一次
      const ok = await AppUsageModule.checkUsagePermission?.();
      return ok ? 'granted' : 'denied';
    }
    if (Platform.OS === 'ios') {
      if (!ScreenTimeModule?.requestAuthorization) return 'unavailable';
      await ScreenTimeModule.requestAuthorization('individual');
      const status = await ScreenTimeModule.getAuthorizationStatus();
      return status === 'approved' ? 'granted' : 'denied';
    }
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

// 嘗試從原生抓取今天的使用時間（分鐘）。
// Android: 需要原生模組提供 API；iOS: 需要 Screen Time 套件支援。
export async function fetchTodayUsageForPackages(packages: string[]): Promise<UsageMap> {
  if (packages.length === 0) return {};
  try {
    if (Platform.OS === 'android') {
      if (!AppUsageModule) return {};
      // 嘗試各種常見方法名稱
      if (typeof AppUsageModule.getUsageStatsMap === 'function') {
        const m: Record<string, number> = await AppUsageModule.getUsageStatsMap(packages);
        // 假設回傳毫秒，轉分鐘
        return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Math.floor((v as number) / 60000)]));
      }
      if (typeof AppUsageModule.getUsageStatsFiltered === 'function') {
        const arr: { packageName: string; totalTimeInForeground: number }[] = await AppUsageModule.getUsageStatsFiltered(packages);
        const out: UsageMap = {};
        arr?.forEach(it => {
          out[it.packageName] = Math.floor((it.totalTimeInForeground || 0) / 60000);
        });
        return out;
      }
      if (typeof AppUsageModule.getUsageStats === 'function') {
        const res = await AppUsageModule.getUsageStats();
        // 可能是字串："App: com.xx, Time spent: HH:MM:SS\n" 逐行解析
        if (typeof res === 'string') {
          const out: UsageMap = {};
          const lines = res.split('\n');
          for (const line of lines) {
            const m = line.match(/App:\s([^,]+),\sTime spent:\s(\d+):(\d+):(\d+)/);
            if (m) {
              const pkg = m[1];
              const h = parseInt(m[2], 10) || 0;
              const min = parseInt(m[3], 10) || 0;
              const sec = parseInt(m[4], 10) || 0;
              const totalMin = Math.floor((h * 3600 + min * 60 + sec) / 60);
              out[pkg] = totalMin;
            }
          }
          // 僅保留我們需要的 package
          return Object.fromEntries(Object.entries(out).filter(([k]) => packages.includes(k)));
        }
        if (Array.isArray(res)) {
          const out: UsageMap = {};
          res.forEach((it: any) => {
            const pkg = it.packageName || it.package || it.id;
            const ms = it.totalTimeInForeground || it.totalForeground || it.ms || 0;
            if (pkg) out[pkg] = Math.floor(ms / 60000);
          });
          return Object.fromEntries(Object.entries(out).filter(([k]) => packages.includes(k)));
        }
      }
      return {};
    }

    if (Platform.OS === 'ios') {
      // 依賴社群套件，若無則回空
      if (!ScreenTimeModule) return {};
      if (typeof ScreenTimeModule.getUsageData === 'function') {
        const data = await ScreenTimeModule.getUsageData({ scope: 'today' });
        // 轉成 bundleId -> 分鐘
        const out: UsageMap = {};
        (data?.items || []).forEach((it: any) => {
          const id = it.bundleIdentifier || it.id || it.bundleId;
          const seconds = it.seconds || it.duration || 0;
          if (id) out[id] = Math.floor(seconds / 60);
        });
        return Object.fromEntries(Object.entries(out).filter(([k]) => packages.includes(k)));
      }
      return {};
    }
  } catch (_) {
    // ignore
  }
  return {};
}

// 依照我們的追蹤 ID 對應到各平台套件/Bundle ID
export function resolvePlatformId(trackedId: string): string | null {
  const androidMap: Record<string, string> = {
    'tiktok': 'com.zhiliaoapp.musically',
    'youtube': 'com.google.android.youtube',
    'instagram.reels': 'com.instagram.android',
    'facebook': 'com.facebook.katana',
    'x': 'com.twitter.android',
  };
  const iosMap: Record<string, string> = {
    'tiktok': 'com.zhiliaoapp.musically',
    'youtube': 'com.google.ios.youtube',
    'instagram.reels': 'com.burbn.instagram',
    'facebook': 'com.facebook.Facebook',
    'x': 'com.atebits.Tweetie2',
  };
  const isAndroid = Platform.OS === 'android';
  const table = isAndroid ? androidMap : iosMap;
  return table[trackedId] || null;
}



