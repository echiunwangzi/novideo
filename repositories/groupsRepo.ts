import { supabase } from '../lib/supabase';
import { Group, GroupMember, JoinGroupDto } from '../types';

export const groupsRepo = {
  async joinByCode(userId: string, inviteCode: string): Promise<Group> {
    // 先查找群組
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .select('*')
      .eq('invite_code', inviteCode)
      .single();

    if (groupError) throw new Error('邀請碼無效');
    if (!group) throw new Error('群組不存在');

    // 檢查是否已經是成員
    const { data: existingMember } = await supabase
      .from('group_members')
      .select('*')
      .eq('user_id', userId)
      .eq('group_id', group.id)
      .single();

    if (existingMember) throw new Error('您已經是此群組的成員');

    // 加入群組
    const { error: memberError } = await supabase
      .from('group_members')
      .insert({
        user_id: userId,
        group_id: group.id,
        joined_at: new Date().toISOString(),
      });

    if (memberError) throw memberError;

    return group;
  },

  async getUserGroups(userId: string): Promise<Group[]> {
    const { data, error } = await supabase
      .from('group_members')
      .select(`
        group_id,
        groups (
          id,
          name,
          invite_code,
          created_by
        )
      `)
      .eq('user_id', userId);

    if (error) throw error;
    
    return data.map(item => item.groups as Group);
  },

  async createGroup(userId: string, name: string): Promise<Group> {
    const inviteCode = this.generateInviteCode();
    
    const { data, error } = await supabase
      .from('groups')
      .insert({
        name,
        invite_code: inviteCode,
        created_by: userId,
      })
      .select()
      .single();

    if (error) throw error;

    // 自動加入創建者
    await supabase
      .from('group_members')
      .insert({
        user_id: userId,
        group_id: data.id,
        joined_at: new Date().toISOString(),
      });

    return data;
  },

  private generateInviteCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },
};


