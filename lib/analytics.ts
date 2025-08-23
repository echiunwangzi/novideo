// 分析追蹤模組
// 目前僅使用 console.log，未來可接入 Firebase Analytics、Mixpanel 等服務

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  userId?: string;
  timestamp?: number;
}

class Analytics {
  private userId?: string;

  setUserId(userId: string) {
    this.userId = userId;
  }

  track(event: AnalyticsEvent) {
    const eventData = {
      ...event,
      userId: event.userId || this.userId,
      timestamp: event.timestamp || Date.now(),
    };

    // 目前僅記錄到 console，未來可替換為實際的分析服務
    console.log('📊 Analytics Event:', eventData);

    // TODO: 接入實際的分析服務
    // 例如：Firebase Analytics、Mixpanel、Amplitude 等
    // this.firebaseAnalytics.track(eventData);
    // this.mixpanel.track(eventData);
  }

  // 預定義的事件追蹤方法
  trackLimitReached(userId: string, platform: string, minutes: number) {
    this.track({
      name: 'limit_reached',
      properties: {
        platform,
        minutes,
        limit_type: 'daily_limit',
      },
      userId,
    });
  }

  trackInterventionStarted(userId: string, activity: string, duration: number) {
    this.track({
      name: 'intervention_started',
      properties: {
        activity,
        duration,
        intervention_type: 'alternative_task',
      },
      userId,
    });
  }

  trackInterventionFinished(userId: string, activity: string, duration: number, completed: boolean) {
    this.track({
      name: 'intervention_finished',
      properties: {
        activity,
        duration,
        completed,
        intervention_type: 'alternative_task',
      },
      userId,
    });
  }

  trackCheckinCreated(userId: string, minutesSaved: number, activity: string) {
    this.track({
      name: 'checkin_created',
      properties: {
        minutes_saved: minutesSaved,
        activity,
        checkin_type: 'daily',
      },
      userId,
    });
  }

  trackShareCardGenerated(userId: string, cardType: string, stats: Record<string, any>) {
    this.track({
      name: 'share_card_generated',
      properties: {
        card_type: cardType,
        stats,
        share_platform: 'app',
      },
      userId,
    });
  }

  trackGroupJoined(userId: string, groupId: string, groupName: string) {
    this.track({
      name: 'group_joined',
      properties: {
        group_id: groupId,
        group_name: groupName,
        join_method: 'invite_code',
      },
      userId,
    });
  }

  trackGroupCreated(userId: string, groupId: string, groupName: string) {
    this.track({
      name: 'group_created',
      properties: {
        group_id: groupId,
        group_name: groupName,
      },
      userId,
    });
  }

  trackLeaderboardViewed(userId: string, groupId: string, timeFilter: string) {
    this.track({
      name: 'leaderboard_viewed',
      properties: {
        group_id: groupId,
        time_filter: timeFilter,
        view_type: 'group_ranking',
      },
      userId,
    });
  }

  trackGoalSet(userId: string, dailyLimit: number, challengeDays: number) {
    this.track({
      name: 'goal_set',
      properties: {
        daily_limit_minutes: dailyLimit,
        challenge_days: challengeDays,
        goal_type: 'digital_detox',
      },
      userId,
    });
  }

  trackGoalCompleted(userId: string, goalId: string, totalDays: number) {
    this.track({
      name: 'goal_completed',
      properties: {
        goal_id: goalId,
        total_days: totalDays,
        goal_type: 'digital_detox',
      },
      userId,
    });
  }

  // 使用者屬性追蹤
  setUserProperties(userId: string, properties: Record<string, any>) {
    console.log('👤 User Properties Set:', { userId, properties });

    // TODO: 設定使用者屬性到分析服務
    // this.mixpanel.people.set(userId, properties);
    // this.amplitude.setUserProperties(userId, properties);
  }

  // 頁面瀏覽追蹤
  trackPageView(pageName: string, properties?: Record<string, any>) {
    this.track({
      name: 'page_view',
      properties: {
        page_name: pageName,
        ...properties,
      },
    });
  }

  // 錯誤追蹤
  trackError(error: Error, context?: Record<string, any>) {
    this.track({
      name: 'error_occurred',
      properties: {
        error_message: error.message,
        error_stack: error.stack,
        error_name: error.name,
        ...context,
      },
    });
  }

  // 效能追蹤
  trackPerformance(metric: string, value: number, properties?: Record<string, any>) {
    this.track({
      name: 'performance_metric',
      properties: {
        metric,
        value,
        unit: 'milliseconds',
        ...properties,
      },
    });
  }
}

// 建立全域分析實例
export const analytics = new Analytics();

// 便捷的追蹤函數
export const track = (event: AnalyticsEvent) => analytics.track(event);
export const trackPageView = (pageName: string, properties?: Record<string, any>) => 
  analytics.trackPageView(pageName, properties);
export const trackError = (error: Error, context?: Record<string, any>) => 
  analytics.trackError(error, context);
export const trackPerformance = (metric: string, value: number, properties?: Record<string, any>) => 
  analytics.trackPerformance(metric, value, properties);


