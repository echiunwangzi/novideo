import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../hooks/useAuth';
import { useAppUsage } from '../hooks/useAppUsage';
import { useSelectedApps } from '../hooks/useSelectedApps';
import { goalsRepo } from '../repositories/goalsRepo';
import { checkinsRepo } from '../repositories/checkinsRepo';
import { Goal } from '../types';

interface HomeScreenProps {
  onNavigateToCheckin: () => void;
  onNavigateToGroups: () => void;
  onNavigateToLeaderboard: () => void;
  onNavigateToSelectApps?: () => void;
  onNavigateToSetupGoal?: () => void;
}

export const HomeScreen = ({
  onNavigateToCheckin,
  onNavigateToGroups,
  onNavigateToLeaderboard,
}: HomeScreenProps) => {
  const { user } = useAuth();
  const { usageMap, todayTotal, permission, requestPermission } = useAppUsage();
  const { selectedApps } = useSelectedApps();
  const [currentGoal, setCurrentGoal] = useState<Goal | null>(null);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [weeklyStats, setWeeklyStats] = useState({ totalMinutesSaved: 0, daysCompleted: 0 });
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setIsTimerActive(false);
            Alert.alert('完成！', '20分鐘替代任務已完成！');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timerSeconds]);

  const loadUserData = async () => {
    if (!user) return;
    
    try {
      const [goal, streak, stats] = await Promise.all([
        goalsRepo.getCurrentGoal(user.id),
        checkinsRepo.getCurrentStreak(user.id),
        checkinsRepo.getWeeklyStats(user.id),
      ]);
      
      setCurrentGoal(goal);
      setCurrentStreak(streak);
      setWeeklyStats(stats);
    } catch (error) {
      console.error('載入使用者資料時發生錯誤:', error);
    }
  };

  const startAlternativeTask = () => {
    setTimerSeconds(20 * 60); // 20分鐘
    setIsTimerActive(true);
  };

  const stopTimer = () => {
    setIsTimerActive(false);
    setTimerSeconds(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!currentGoal) return 0;
    return Math.min((todayTotal / currentGoal.daily_limit_minutes) * 100, 100);
  };

  const getProgressColor = () => {
    const percentage = getProgressPercentage();
    if (percentage >= 100) return '#e74c3c';
    if (percentage >= 80) return '#f39c12';
    return '#27ae60';
  };

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.greeting}>
            您好，{user?.name || '使用者'}！
          </Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString('zh-TW', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              weekday: 'long',
            })}
          </Text>
        </View>

        {/* 今日使用時間卡片 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>今日短影音使用時間</Text>
          {permission !== 'granted' && (
            <View style={[styles.usageItem, { borderBottomWidth: 0, marginBottom: 8 }] }>
              <Text style={[styles.usageLabel, { flex: 1 }]}>需要使用存取權限以讀取真實使用時間</Text>
              <TouchableOpacity style={styles.actionButton} onPress={requestPermission}>
                <Text style={styles.actionButtonText}>開啟權限</Text>
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.usageStats}>
            {selectedApps.map(app => (
              <View key={app.id} style={styles.usageItem}>
                <Text style={styles.usageLabel}>{app.name}</Text>
                <Text style={styles.usageValue}>{usageMap[app.id] || 0} 分</Text>
              </View>
            ))}
          </View>
          
          {currentGoal && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${getProgressPercentage()}%`, backgroundColor: getProgressColor() }
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {todayTotal} / {currentGoal.daily_limit_minutes} 分鐘
              </Text>
            </View>
          )}
          <View style={{ marginTop: 12 }}>
            <TouchableOpacity style={styles.actionButton} onPress={onNavigateToSelectApps}>
              <Text style={styles.actionButtonText}>選擇 App</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 統計卡片 */}
        <View style={styles.statsRow}>
          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardTitle}>本週節省</Text>
            <Text style={styles.statValue}>{weeklyStats.totalMinutesSaved}</Text>
            <Text style={styles.statLabel}>分鐘</Text>
          </View>
          
          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.cardTitle}>連勝天數</Text>
            <Text style={styles.statValue}>{currentStreak}</Text>
            <Text style={styles.statLabel}>天</Text>
          </View>
        </View>

        {/* 替代任務計時器 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>替代任務計時器</Text>
          {isTimerActive ? (
            <View style={styles.timerContainer}>
              <Text style={styles.timerText}>{formatTime(timerSeconds)}</Text>
              <TouchableOpacity style={styles.stopButton} onPress={stopTimer}>
                <Text style={styles.stopButtonText}>停止</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.startButton} onPress={startAlternativeTask}>
              <Text style={styles.startButtonText}>開始 20 分鐘替代任務</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 快速操作 */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionButton} onPress={onNavigateToCheckin}>
            <Text style={styles.actionButtonText}>打卡</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={onNavigateToGroups}>
            <Text style={styles.actionButtonText}>群組</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={onNavigateToLeaderboard}>
            <Text style={styles.actionButtonText}>排行榜</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={onNavigateToSetupGoal}>
            <Text style={styles.actionButtonText}>重新設定目標</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  date: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  usageStats: {
    marginBottom: 16,
  },
  usageItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  usageLabel: {
    fontSize: 16,
    color: '#666',
  },
  usageValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  progressContainer: {
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  halfCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#667eea',
    textAlign: 'center',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  timerContainer: {
    alignItems: 'center',
  },
  timerText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 16,
  },
  stopButton: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  stopButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  startButton: {
    backgroundColor: '#27ae60',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

