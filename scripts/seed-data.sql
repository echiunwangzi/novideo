-- 測試資料 Seed 腳本
-- 請在 Supabase SQL 編輯器中執行此檔案
-- 注意：執行前請確保已建立所有資料表和 RLS 政策

-- 1. 建立測試群組
INSERT INTO groups (id, name, invite_code, created_by) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', '數位排毒挑戰群', 'DETOX001', '550e8400-e29b-41d4-a716-446655440001'),
  ('550e8400-e29b-41d4-a716-446655440002', '健康生活小組', 'HEALTH02', '550e8400-e29b-41d4-a716-446655440001'),
  ('550e8400-e29b-41d4-a716-446655440003', '學習成長群', 'LEARN03', '550e8400-e29b-41d4-a716-446655440001')
ON CONFLICT (id) DO NOTHING;

-- 2. 建立測試使用者（假設這些 UUID 已存在於 auth.users 中）
-- 注意：實際使用時，這些使用者會透過認證流程自動建立
INSERT INTO users (id, email, name, auth_provider, created_at) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'test1@example.com', '測試使用者1', 'email', NOW()),
  ('550e8400-e29b-41d4-a716-446655440002', 'test2@example.com', '測試使用者2', 'email', NOW()),
  ('550e8400-e29b-41d4-a716-446655440003', 'test3@example.com', '測試使用者3', 'email', NOW())
ON CONFLICT (id) DO NOTHING;

-- 3. 建立測試目標
INSERT INTO goals (id, user_id, daily_limit_minutes, challenge_days, start_date, status) VALUES
  ('550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440001', 60, 7, NOW() - INTERVAL '3 days', 'active'),
  ('550e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440002', 90, 14, NOW() - INTERVAL '5 days', 'active'),
  ('550e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440003', 45, 30, NOW() - INTERVAL '1 day', 'active')
ON CONFLICT (id) DO NOTHING;

-- 4. 建立群組成員關係
INSERT INTO group_members (user_id, group_id, joined_at) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', NOW() - INTERVAL '3 days'),
  ('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', NOW() - INTERVAL '2 days'),
  ('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440001', NOW() - INTERVAL '1 day'),
  ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', NOW() - INTERVAL '2 days'),
  ('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', NOW() - INTERVAL '1 day')
ON CONFLICT (user_id, group_id) DO NOTHING;

-- 5. 建立測試打卡記錄
INSERT INTO checkins (id, user_id, date, minutes_saved, alt_activity, streak) VALUES
  -- 使用者1的打卡記錄
  ('550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440001', NOW()::date - INTERVAL '3 days', 20, '閱讀書籍', 1),
  ('550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440001', NOW()::date - INTERVAL '2 days', 25, '運動健身', 2),
  ('550e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440001', NOW()::date - INTERVAL '1 day', 30, '學習新技能', 3),
  ('550e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440001', NOW()::date, 15, '與家人聊天', 4),
  
  -- 使用者2的打卡記錄
  ('550e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440002', NOW()::date - INTERVAL '5 days', 35, '戶外散步', 1),
  ('550e8400-e29b-41d4-a716-446655440026', '550e8400-e29b-41d4-a716-446655440002', NOW()::date - INTERVAL '4 days', 40, '繪畫創作', 2),
  ('550e8400-e29b-41d4-a716-446655440027', '550e8400-e29b-41d4-a716-446655440002', NOW()::date - INTERVAL '3 days', 30, '冥想放鬆', 3),
  ('550e8400-e29b-41d4-a716-446655440028', '550e8400-e29b-41d4-a716-446655440002', NOW()::date - INTERVAL '2 days', 25, '整理房間', 4),
  ('550e8400-e29b-41d4-a716-446655440029', '550e8400-e29b-41d4-a716-446655440002', NOW()::date - INTERVAL '1 day', 20, '聽音樂', 5),
  ('550e8400-e29b-41d4-a716-44665544002a', '550e8400-e29b-41d4-a716-446655440002', NOW()::date, 15, '寫日記', 6),
  
  -- 使用者3的打卡記錄
  ('550e8400-e29b-41d4-a716-44665544002b', '550e8400-e29b-41d4-a716-446655440003', NOW()::date - INTERVAL '1 day', 20, '閱讀書籍', 1),
  ('550e8400-e29b-41d4-a716-44665544002c', '550e8400-e29b-41d4-a716-446655440003', NOW()::date, 25, '運動健身', 2)
ON CONFLICT (id) DO NOTHING;

-- 6. 建立測試排行榜資料
INSERT INTO leaderboards (group_id, date, user_id, score) VALUES
  -- 今日排行榜
  ('550e8400-e29b-41d4-a716-446655440001', NOW()::date, '550e8400-e29b-41d4-a716-446655440001', 15),
  ('550e8400-e29b-41d4-a716-446655440001', NOW()::date, '550e8400-e29b-41d4-a716-446655440002', 0),
  ('550e8400-e29b-41d4-a716-446655440001', NOW()::date, '550e8400-e29b-41d4-a716-446655440003', 0),
  
  -- 昨日排行榜
  ('550e8400-e29b-41d4-a716-446655440001', NOW()::date - INTERVAL '1 day', '550e8400-e29b-41d4-a716-446655440001', 30),
  ('550e8400-e29b-41d4-a716-446655440001', NOW()::date - INTERVAL '1 day', '550e8400-e29b-41d4-a716-446655440002', 20),
  ('550e8400-e29b-41d4-a716-446655440001', NOW()::date - INTERVAL '1 day', '550e8400-e29b-41d4-a716-446655440003', 25),
  
  -- 前日排行榜
  ('550e8400-e29b-41d4-a716-446655440001', NOW()::date - INTERVAL '2 days', '550e8400-e29b-41d4-a716-446655440001', 25),
  ('550e8400-e29b-41d4-a716-446655440001', NOW()::date - INTERVAL '2 days', '550e8400-e29b-41d4-a716-446655440002', 40),
  ('550e8400-e29b-41d4-a716-446655440001', NOW()::date - INTERVAL '2 days', '550e8400-e29b-41d4-a716-446655440003', 0)
ON CONFLICT (group_id, date, user_id) DO NOTHING;

-- 7. 建立測試使用快照（模擬資料）
INSERT INTO usage_snapshots (id, user_id, platform, app_id, minutes, collected_at) VALUES
  ('550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440001', 'tiktok', 'com.zhiliaoapp.musically', 45, NOW() - INTERVAL '2 hours'),
  ('550e8400-e29b-41d4-a716-446655440032', '550e8400-e29b-41d4-a716-446655440001', 'youtube', 'com.google.android.youtube', 30, NOW() - INTERVAL '1 hour'),
  ('550e8400-e29b-41d4-a716-446655440033', '550e8400-e29b-41d4-a716-446655440002', 'tiktok', 'com.zhiliaoapp.musically', 60, NOW() - INTERVAL '3 hours'),
  ('550e8400-e29b-41d4-a716-446655440034', '550e8400-e29b-41d4-a716-446655440002', 'reels', 'com.facebook.katana', 25, NOW() - INTERVAL '2 hours'),
  ('550e8400-e29b-41d4-a716-446655440035', '550e8400-e29b-41d4-a716-446655440003', 'youtube', 'com.google.android.youtube', 40, NOW() - INTERVAL '4 hours')
ON CONFLICT (id) DO NOTHING;

-- 完成！測試資料已建立
-- 現在可以使用以下邀請碼加入群組：
-- 數位排毒挑戰群：DETOX001
-- 健康生活小組：HEALTH02
-- 學習成長群：LEARN03

-- 注意事項：
-- 1. 這些是測試資料，實際使用時會透過應用程式流程產生
-- 2. 使用者 ID 需要與實際的 auth.users 表中的 ID 匹配
-- 3. 執行此腳本前請確保已建立所有必要的資料表和索引


