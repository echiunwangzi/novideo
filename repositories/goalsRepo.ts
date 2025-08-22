import { supabase } from '../lib/supabase';
import { Goal, CreateGoalDto } from '../types';

export const goalsRepo = {
  async setGoal(userId: string, goalData: CreateGoalDto): Promise<Goal> {
    // 先找現有 active 目標，若有則更新避免新增重複紀錄
    const { data: active } = await supabase
      .from('goals')
      .select('id,status')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (active?.id) {
      const { data, error } = await supabase
        .from('goals')
        .update({
          daily_limit_minutes: goalData.daily_limit_minutes,
          challenge_days: goalData.challenge_days,
          start_date: new Date().toISOString(),
          status: 'active',
        })
        .eq('id', active.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    // 若沒有 active，將其他殘留 active 改為 completed 後插入新的一筆
    await supabase
      .from('goals')
      .update({ status: 'completed' })
      .eq('user_id', userId)
      .eq('status', 'active');

    const { data, error } = await supabase
      .from('goals')
      .insert({
        user_id: userId,
        daily_limit_minutes: goalData.daily_limit_minutes,
        challenge_days: goalData.challenge_days,
        start_date: new Date().toISOString(),
        status: 'active',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getCurrentGoal(userId: string): Promise<Goal | null> {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .order('start_date', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async updateGoalStatus(goalId: string, status: 'active' | 'completed' | 'paused'): Promise<void> {
    const { error } = await supabase
      .from('goals')
      .update({ status })
      .eq('id', goalId);

    if (error) throw error;
  },
};

