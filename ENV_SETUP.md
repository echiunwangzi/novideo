# 環境變數設定

## 建立 .env 檔案

在專案根目錄建立 `.env` 檔案，並填入以下內容：

```env
# Supabase 設定
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

## 如何取得這些值

### 1. Supabase URL
1. 登入 [Supabase](https://supabase.com)
2. 選擇您的專案
3. 在專案設定中找到 "API" 頁面
4. 複製 "Project URL"

### 2. Supabase Anon Key
1. 在同一個 "API" 頁面
2. 複製 "anon public" 金鑰

## 注意事項

- 這些變數會暴露在前端，請確保使用適當的 RLS 政策
- 不要將 `.env` 檔案提交到版本控制系統
- `.env` 檔案已加入 `.gitignore`

## 範例

```env
EXPO_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYzNjQ0NjQwMCwiZXhwIjoxOTUyMDIyNDAwfQ.example
```


