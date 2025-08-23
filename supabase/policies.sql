-- 啟用 RLS 並設定政策
-- 請在 Supabase SQL 編輯器中執行此檔案

-- 1. 啟用所有資料表的 RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboards ENABLE ROW LEVEL SECURITY;

-- 2. users 表政策
-- 使用者只能讀寫自己的資料
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- 3. goals 表政策
-- 使用者只能讀寫自己的目標
CREATE POLICY "Users can view own goals" ON goals
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own goals" ON goals
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own goals" ON goals
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own goals" ON goals
    FOR DELETE USING (auth.uid() = user_id);

-- 4. usage_snapshots 表政策
-- 使用者只能讀寫自己的使用快照
CREATE POLICY "Users can view own usage" ON usage_snapshots
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own usage" ON usage_snapshots
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own usage" ON usage_snapshots
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own usage" ON usage_snapshots
    FOR DELETE USING (auth.uid() = user_id);

-- 5. checkins 表政策
-- 使用者只能讀寫自己的打卡記錄
CREATE POLICY "Users can view own checkins" ON checkins
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own checkins" ON checkins
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own checkins" ON checkins
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own checkins" ON checkins
    FOR DELETE USING (auth.uid() = user_id);

-- 6. groups 表政策
-- 公開讀取群組基本資訊，登入者可創建群組
CREATE POLICY "Anyone can view groups" ON groups
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create groups" ON groups
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Group creators can update groups" ON groups
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Group creators can delete groups" ON groups
    FOR DELETE USING (auth.uid() = created_by);

-- 7. group_members 表政策
-- 使用者只能管理自己的群組成員資格
CREATE POLICY "Users can view own memberships" ON group_members
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can join groups" ON group_members
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave groups" ON group_members
    FOR DELETE USING (auth.uid() = user_id);

-- 8. leaderboards 表政策
-- 使用者只能查看自己所在群組的排行榜
CREATE POLICY "Users can view group leaderboards" ON leaderboards
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM group_members 
            WHERE group_members.user_id = auth.uid() 
            AND group_members.group_id = leaderboards.group_id
        )
    );

-- 注意：leaderboards 的 INSERT/UPDATE 將透過 Edge Function 處理
-- 使用 service role 來確保資料完整性

-- 9. 建立必要的索引以提升查詢效能
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_checkins_user_id ON checkins(user_id);
CREATE INDEX IF NOT EXISTS idx_checkins_date ON checkins(date);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_leaderboards_group_date ON leaderboards(group_id, date);
CREATE INDEX IF NOT EXISTS idx_leaderboards_user_date ON leaderboards(user_id, date);

-- 10. 建立觸發器函數來自動更新 leaderboards
CREATE OR REPLACE FUNCTION update_leaderboard_score()
RETURNS TRIGGER AS $$
BEGIN
    -- 當 checkins 表有變更時，更新對應的 leaderboards 記錄
    -- 這裡只是預留，實際更新邏輯在 Edge Function 中處理
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 11. 建立觸發器
CREATE TRIGGER trigger_update_leaderboard
    AFTER INSERT OR UPDATE OR DELETE ON checkins
    FOR EACH ROW
    EXECUTE FUNCTION update_leaderboard_score();

-- 完成！所有 RLS 政策已設定完成
-- 請確保在 Supabase 專案設定中啟用 RLS 功能


