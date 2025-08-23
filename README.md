# 數位排毒 MVP (Detox MVP)

一個幫助使用者減少短影音使用時間、培養健康數位習慣的 React Native 應用程式。

## 🚀 專案特色

- **魔法連結登入**：無密碼登入體驗
- **目標設定**：自訂每日使用時間限制和挑戰天數
- **替代任務計時器**：20分鐘替代活動計時器
- **打卡系統**：記錄完成的替代任務，追蹤連勝天數
- **群組功能**：邀請碼加入群組，與朋友一起挑戰
- **即時排行榜**：查看群組成員的積分排名
- **分享卡片**：生成成就分享圖，激勵朋友加入
- **Supabase 後端**：安全的資料儲存和即時同步

## 📱 技術架構

- **前端**：React Native (Expo)
- **後端**：Supabase (PostgreSQL + Auth + Realtime)
- **導覽**：React Navigation
- **狀態管理**：React Hooks
- **型別安全**：TypeScript + Zod
- **UI 組件**：React Native + Expo Linear Gradient + React Native SVG

## 🛠️ 安裝與設定

### 前置需求

- Node.js 18+
- npm 或 yarn
- Expo CLI
- Supabase 專案

### 1. 專案初始化

```bash
# 克隆專案
git clone <repository-url>
cd detox-mvp

# 安裝依賴
npm install

# 或使用 yarn
yarn install
```

### 2. 環境變數設定

建立 `.env` 檔案：

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 3. Supabase 設定

#### 3.1 建立資料表

在 Supabase SQL 編輯器中執行以下 SQL：

```sql
-- 建立使用者表
CREATE TABLE users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  auth_provider TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 建立目標表
CREATE TABLE goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) NOT NULL,
  daily_limit_minutes INTEGER NOT NULL CHECK (daily_limit_minutes > 0 AND daily_limit_minutes <= 1440),
  challenge_days INTEGER NOT NULL CHECK (challenge_days > 0 AND challenge_days <= 365),
  start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT CHECK (status IN ('active', 'completed', 'paused')) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 建立使用快照表
CREATE TABLE usage_snapshots (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) NOT NULL,
  platform TEXT CHECK (platform IN ('tiktok', 'youtube', 'reels', 'other')) NOT NULL,
  app_id TEXT NOT NULL,
  minutes INTEGER NOT NULL CHECK (minutes >= 0),
  collected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 建立打卡表
CREATE TABLE checkins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) NOT NULL,
  date DATE NOT NULL,
  minutes_saved INTEGER NOT NULL CHECK (minutes_saved >= 0),
  alt_activity TEXT NOT NULL,
  streak INTEGER NOT NULL CHECK (streak >= 0) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 建立群組表
CREATE TABLE groups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL CHECK (length(invite_code) >= 6 AND length(invite_code) <= 10),
  created_by UUID REFERENCES users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 建立群組成員表
CREATE TABLE group_members (
  user_id UUID REFERENCES users(id) NOT NULL,
  group_id UUID REFERENCES groups(id) NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user_id, group_id)
);

-- 建立排行榜表
CREATE TABLE leaderboards (
  group_id UUID REFERENCES groups(id) NOT NULL,
  date DATE NOT NULL,
  user_id UUID REFERENCES users(id) NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0) DEFAULT 0,
  PRIMARY KEY (group_id, date, user_id)
);
```

#### 3.2 啟用 RLS 並設定政策

執行 `supabase/policies.sql` 檔案中的所有 SQL 指令。

#### 3.3 部署 Edge Function

```bash
# 安裝 Supabase CLI
npm install -g supabase

# 登入 Supabase
supabase login

# 連結專案
supabase link --project-ref your-project-ref

# 部署 Edge Function
supabase functions deploy aggregate_leaderboard
```

### 4. 啟動應用程式

```bash
# 啟動開發伺服器
npx expo start

# 在 Android 模擬器上執行
npx expo run:android

# 在 iOS 模擬器上執行
npx expo run:ios

# 在網頁上執行
npx expo start --web
```

## 📊 資料庫結構

### 主要資料表

1. **users** - 使用者基本資料
2. **goals** - 使用者的數位排毒目標
3. **usage_snapshots** - 應用程式使用時間快照
4. **checkins** - 每日打卡記錄
5. **groups** - 群組資訊
6. **group_members** - 群組成員關係
7. **leaderboards** - 群組排行榜

### 外鍵關係

- `goals.user_id` → `users.id`
- `usage_snapshots.user_id` → `users.id`
- `checkins.user_id` → `users.id`
- `groups.created_by` → `users.id`
- `group_members.user_id` → `users.id`
- `group_members.group_id` → `groups.id`
- `leaderboards.group_id` → `groups.id`
- `leaderboards.user_id` → `users.id`

## 🔐 安全設定

### RLS (Row Level Security)

所有資料表都啟用了 RLS，確保使用者只能存取自己的資料：

- 使用者只能讀寫自己的 `user_id` 相關資料
- 群組資訊公開讀取，但只有群組創建者可以修改
- 排行榜只能查看自己所在群組的資料

### 認證流程

- 使用 Supabase Auth 的魔法連結登入
- 登入成功後自動在 `users` 表建立/更新使用者資料
- 所有 API 請求都需要有效的認證 token

## 📱 應用程式流程

### 1. 註冊與登入
- 使用者輸入電子郵件
- 系統發送魔法連結
- 點擊連結完成登入

### 2. 目標設定
- 設定每日短影音使用時間限制
- 選擇挑戰天數
- 建立個人數位排毒目標

### 3. 主要功能
- **首頁**：顯示今日使用時間、節省時間、連勝天數
- **替代任務**：20分鐘計時器，完成後可打卡
- **打卡系統**：記錄完成的替代任務，更新連勝記錄
- **群組管理**：加入或創建群組，分享邀請碼
- **排行榜**：查看群組成員的積分排名
- **分享卡片**：生成成就分享圖

### 4. 資料同步
- 使用 Supabase Realtime 即時同步排行榜
- Edge Function 自動彙總每日積分
- 本地狀態與後端資料保持同步

## 🧪 測試與驗收

### 測試資料

執行 `scripts/seed-data.sql` 建立測試資料：

```sql
-- 測試群組邀請碼
-- 數位排毒挑戰群：DETOX001
-- 健康生活小組：HEALTH02
-- 學習成長群：LEARN03
```

### E2E 使用者流程

#### 流程 1：新使用者註冊
1. 開啟應用程式
2. 輸入電子郵件地址
3. 檢查郵件並點擊登入連結
4. 設定每日限制時間（如：60分鐘）
5. 設定挑戰天數（如：7天）
6. 進入主畫面

#### 流程 2：完成替代任務
1. 在主畫面點擊「開始 20 分鐘替代任務」
2. 完成替代活動（如：閱讀、運動）
3. 點擊「打卡」按鈕
4. 輸入節省時間和活動描述
5. 提交打卡記錄
6. 查看更新的連勝天數

#### 流程 3：加入群組與查看排行榜
1. 點擊「群組」按鈕
2. 輸入朋友的邀請碼（如：DETOX001）
3. 成功加入群組
4. 點擊「排行榜」查看排名
5. 切換今日/本週排行榜
6. 查看自己的排名位置

## 🔧 開發指南

### 專案結構

```
detox-mvp/
├── components/          # React 組件
│   ├── AuthScreen.tsx
│   ├── SetupGoalScreen.tsx
│   ├── HomeScreen.tsx
│   ├── CheckinScreen.tsx
│   ├── GroupsScreen.tsx
│   ├── LeaderboardScreen.tsx
│   └── ShareCard.tsx
├── hooks/              # 自訂 Hooks
│   ├── useAuth.ts
│   └── useAppUsage.ts
├── lib/                # 工具函數
│   ├── supabase.ts
│   └── analytics.ts
├── repositories/       # 資料存取層
│   ├── goalsRepo.ts
│   ├── checkinsRepo.ts
│   ├── groupsRepo.ts
│   └── leaderboardRepo.ts
├── types/              # TypeScript 型別定義
│   └── index.ts
├── supabase/           # Supabase 設定
│   ├── policies.sql
│   └── functions/
│       └── aggregate_leaderboard/
└── scripts/            # 腳本檔案
    └── seed-data.sql
```

### 新增功能

1. **新增畫面**：在 `components/` 目錄建立新組件
2. **新增 Hook**：在 `hooks/` 目錄建立自訂 Hook
3. **新增資料存取**：在 `repositories/` 目錄建立新的 repository
4. **新增型別**：在 `types/index.ts` 定義新的型別

### 樣式指南

- 使用 `StyleSheet.create()` 建立樣式
- 主要色彩：`#667eea`（藍色）、`#764ba2`（紫色）
- 圓角：8px（小）、16px（中）、20px（大）
- 陰影：使用 `shadowColor`、`shadowOffset`、`shadowOpacity`、`shadowRadius`

## 🚧 待辦事項

### 短期目標
- [ ] 完善錯誤處理和載入狀態
- [ ] 新增推播通知功能
- [ ] 實作分享卡片的圖片儲存功能
- [ ] 新增使用者設定頁面

### 中期目標
- [ ] 接入真實的應用程式使用時間追蹤
- [ ] 新增更多替代任務建議
- [ ] 實作成就系統和徽章
- [ ] 新增資料匯出功能

### 長期目標
- [ ] 支援多語言
- [ ] 新增進階分析報表
- [ ] 實作機器學習推薦系統
- [ ] 建立管理員後台

## 📱 平台特定設定

### Android

#### 權限設定

在 `app.json` 中新增：

```json
{
  "expo": {
    "android": {
      "permissions": [
        "PACKAGE_USAGE_STATS",
        "BIND_ACCESSIBILITY_SERVICE"
      ]
    }
  }
}
```

#### 使用時間追蹤

```typescript
// TODO: 實作 Android UsageStatsManager
// 需要 AccessibilityService 權限
// 參考：https://developer.android.com/reference/android/app/usage/UsageStatsManager
```

### iOS

#### 權限設定

在 `app.json` 中新增：

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSUserDefaults": {
          "ScreenTime": true
        }
      }
    }
  }
}
```

#### Screen Time API

```typescript
// TODO: 實作 iOS Screen Time API
// 需要特殊的權限和設定
// 參考：https://developer.apple.com/documentation/familycontrols
```

## 🐛 常見問題

### Q: 無法連接到 Supabase
A: 檢查 `.env` 檔案中的 URL 和 API Key 是否正確

### Q: 認證失敗
A: 確保 Supabase 專案已啟用 Email 認證，並設定正確的 redirect URL

### Q: RLS 政策不生效
A: 確保已執行 `policies.sql` 中的所有 SQL 指令

### Q: Edge Function 部署失敗
A: 檢查 Supabase CLI 是否正確安裝和登入

## 📄 授權

本專案採用 MIT 授權條款。

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

## 📞 支援

如有問題，請：
1. 查看 [Issues](../../issues) 頁面
2. 建立新的 Issue 描述問題
3. 聯繫開發團隊

---

**注意**：這是一個 MVP 版本，部分功能（如應用程式使用時間追蹤）目前使用模擬資料。在生產環境使用前，請確保實作所有必要的權限和 API 整合。


