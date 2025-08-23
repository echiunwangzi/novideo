import { supabase } from '../lib/supabase';
import { Leaderboard } from '../types';
import dayjs from 'dayjs';

export const leaderboardRepo = {
  async listToday(groupId: string): Promise<Leaderboard[]> {
    const today = dayjs().format('YYYY-MM-DD');
    
    const { data, error } = await supabase
      .from('leaderboards')
      .select(`
        *,
        users (
          id,
          name
        )
      `)
      .eq('group_id', groupId)
      .eq('date', today)
      .order('score', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getWeeklyLeaderboard(groupId: string): Promise<Leaderboard[]> {
    const weekAgo = dayjs().subtract(7, 'day').format('YYYY-MM-DD');
    
    const { data, error } = await supabase
      .from('leaderboards')
      .select(`
        *,
        users (
          id,
          name
        )
      `)
      .eq('group_id', groupId)
      .gte('date', weekAgo)
      .order('score', { ascending: false });

    if (error) throw error;
    return data;
  },

  async subscribeToLeaderboard(groupId: string, callback: (data: Leaderboard[]) => void) {
    const today = dayjs().format('YYYY-MM-DD');
    
    return supabase
      .channel(`leaderboard:${groupId}:${today}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'leaderboards',
          filter: `group_id=eq.${groupId} AND date=eq.${today}`,
        },
        async () => {
          // 當資料變更時，重新獲取排行榜
          const data = await this.listToday(groupId);
          callback(data);
        }
      )
      .subscribe();
  },

  async getUserScore(groupId: string, userId: string, date?: string): Promise<number> {
    const targetDate = date || dayjs().format('YYYY-MM-DD');
    
    const { data, error } = await supabase
      .from('leaderboards')
      .select('score')
      .eq('group_id', groupId)
      .eq('user_id', userId)
      .eq('date', targetDate)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data?.score || 0;
  },
};


