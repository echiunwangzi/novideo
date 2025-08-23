import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '../types';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 檢查初始認證狀態
    checkUser();
    
    // 監聽認證狀態變更
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await upsertUser(session.user);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await upsertUser(session.user);
      }
    } catch (error) {
      console.error('檢查使用者時發生錯誤:', error);
    } finally {
      setLoading(false);
    }
  };

  const upsertUser = async (authUser: any) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .upsert({
          id: authUser.id,
          email: authUser.email,
          name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || '使用者',
          auth_provider: authUser.app_metadata?.provider || 'email',
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      setUser(data);
    } catch (error) {
      console.error('更新使用者資料時發生錯誤:', error);
    }
  };

  const signInWithEmail = async (email: string) => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: 'exp://localhost:8081',
        },
      });
      
      if (error) throw error;
      
      return { success: true, message: '請檢查您的電子郵件以完成登入' };
    } catch (error: any) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
    } catch (error) {
      console.error('登出時發生錯誤:', error);
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    loading,
    signInWithEmail,
    signOut,
    isAuthenticated: !!user,
  };
};


