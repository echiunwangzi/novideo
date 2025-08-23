import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // 處理 CORS 預檢請求
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 檢查請求方法
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: '只允許 POST 請求' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // 解析請求內容
    const { group_id, date } = await req.json()
    
    if (!group_id) {
      return new Response(
        JSON.stringify({ error: '缺少必要參數：group_id' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // 使用目標日期或今日日期
    const targetDate = date || new Date().toISOString().split('T')[0]

    // 建立 Supabase 客戶端（使用 service role）
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    // 1. 獲取群組所有成員
    const { data: members, error: membersError } = await supabase
      .from('group_members')
      .select('user_id')
      .eq('group_id', group_id)

    if (membersError) {
      console.error('獲取群組成員時發生錯誤:', membersError)
      return new Response(
        JSON.stringify({ error: '獲取群組成員失敗' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!members || members.length === 0) {
      return new Response(
        JSON.stringify({ error: '群組沒有成員' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const userIds = members.map(m => m.user_id)

    // 2. 獲取指定日期的打卡記錄
    const { data: checkins, error: checkinsError } = await supabase
      .from('checkins')
      .select('user_id, minutes_saved')
      .eq('date', targetDate)
      .in('user_id', userIds)

    if (checkinsError) {
      console.error('獲取打卡記錄時發生錯誤:', checkinsError)
      return new Response(
        JSON.stringify({ error: '獲取打卡記錄失敗' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // 3. 計算每個使用者的積分
    const userScores = new Map<string, number>()
    
    // 初始化所有成員的積分為 0
    userIds.forEach(userId => {
      userScores.set(userId, 0)
    })

    // 累積打卡積分
    checkins?.forEach(checkin => {
      const currentScore = userScores.get(checkin.user_id) || 0
      userScores.set(checkin.user_id, currentScore + checkin.minutes_saved)
    })

    // 4. 更新或插入排行榜記錄
    const leaderboardUpdates = Array.from(userScores.entries()).map(([user_id, score]) => ({
      group_id,
      date: targetDate,
      user_id,
      score
    }))

    // 使用 upsert 來更新或插入排行榜記錄
    const { error: upsertError } = await supabase
      .from('leaderboards')
      .upsert(leaderboardUpdates, {
        onConflict: 'group_id,date,user_id'
      })

    if (upsertError) {
      console.error('更新排行榜時發生錯誤:', upsertError)
      return new Response(
        JSON.stringify({ error: '更新排行榜失敗' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // 5. 記錄分析事件
    console.log(`排行榜更新完成: 群組 ${group_id}, 日期 ${targetDate}, 更新了 ${leaderboardUpdates.length} 條記錄`)

    // 6. 返回成功結果
    return new Response(
      JSON.stringify({
        success: true,
        message: '排行榜更新成功',
        data: {
          group_id,
          date: targetDate,
          updated_records: leaderboardUpdates.length,
          total_members: userIds.length
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Edge Function 執行時發生錯誤:', error)
    return new Response(
      JSON.stringify({ 
        error: '內部伺服器錯誤',
        details: error.message 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})


