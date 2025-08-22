import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../hooks/useAuth';
import { groupsRepo } from '../repositories/groupsRepo';
import { leaderboardRepo } from '../repositories/leaderboardRepo';
import { Group, Leaderboard } from '../types';

interface LeaderboardScreenProps {
  onNavigateToGroups: () => void;
}

export const LeaderboardScreen = ({ onNavigateToGroups }: LeaderboardScreenProps) => {
  const { user } = useAuth();
  const [userGroups, setUserGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [timeFilter, setTimeFilter] = useState<'today' | 'week'>('today');

  useEffect(() => {
    if (user) {
      loadUserGroups();
    }
  }, [user]);

  useEffect(() => {
    if (selectedGroup) {
      loadLeaderboard();
    }
  }, [selectedGroup, timeFilter]);

  // 即時訂閱：當群組排行榜發生變動時自動刷新
  useEffect(() => {
    if (!selectedGroup) return;
    try {
      leaderboardRepo.subscribeToLeaderboard((selectedGroup as any).id, () => {
        loadLeaderboard();
      });
    } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [(selectedGroup as any)?.id]);

  const loadUserGroups = async () => {
    if (!user) return;
    
    try {
      const groups = await groupsRepo.getUserGroups(user.id);
      setUserGroups(groups);
      if (groups.length > 0) {
        setSelectedGroup(groups[0]);
      }
    } catch (error) {
      console.error('載入群組時發生錯誤:', error);
    }
  };

  const loadLeaderboard = async () => {
    if (!selectedGroup) return;
    
    setIsLoading(true);
    try {
      let data;
      if (timeFilter === 'today') {
        data = await leaderboardRepo.listToday(selectedGroup.id);
      } else {
        data = await leaderboardRepo.getWeeklyLeaderboard(selectedGroup.id);
      }
      setLeaderboardData(data);
    } catch (error) {
      console.error('載入排行榜時發生錯誤:', error);
      Alert.alert('錯誤', '載入排行榜時發生問題');
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToUpdates = () => {
    if (!selectedGroup) return;
    
    try {
      leaderboardRepo.subscribeToLeaderboard(selectedGroup.id, (data) => {
        setLeaderboardData(data);
      });
    } catch (error) {
      console.error('訂閱排行榜更新時發生錯誤:', error);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return `${rank}`;
    }
  };

  const renderLeaderboardItem = ({ item, index }: { item: any; index: number }) => {
    const rank = index + 1;
    const isCurrentUser = item.user_id === user?.id;
    
    return (
      <View style={[
        styles.leaderboardItem,
        isCurrentUser && styles.currentUserItem
      ]}>
        <View style={styles.rankContainer}>
          <Text style={styles.rankText}>{getRankIcon(rank)}</Text>
        </View>
        
        <View style={styles.userInfo}>
          <Text style={[
            styles.userName,
            isCurrentUser && styles.currentUserName
          ]}>
            {item.users?.name || '未知使用者'}
            {isCurrentUser && ' (您)'}
          </Text>
          <Text style={styles.userScore}>
            得分：{item.score} 分
          </Text>
        </View>
        
        <View style={styles.scoreContainer}>
          <Text style={[
            styles.scoreText,
            isCurrentUser && styles.currentUserScore
          ]}>
            {item.score}
          </Text>
        </View>
      </View>
    );
  };

  if (userGroups.length === 0) {
    return (
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.container}
      >
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>還沒有加入群組</Text>
          <Text style={styles.emptySubtitle}>
            加入群組後才能查看排行榜
          </Text>
          <TouchableOpacity
            style={styles.joinGroupButton}
            onPress={onNavigateToGroups}
          >
            <Text style={styles.joinGroupButtonText}>加入群組</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>排行榜</Text>
          <Text style={styles.subtitle}>
            看看誰是今天的冠軍！
          </Text>
        </View>

        {/* 群組選擇器 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>選擇群組</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.groupSelector}
          >
            {userGroups.map((group) => (
              <TouchableOpacity
                key={group.id}
                style={[
                  styles.groupChip,
                  selectedGroup?.id === group.id && styles.groupChipSelected
                ]}
                onPress={() => setSelectedGroup(group)}
              >
                <Text style={[
                  styles.groupChipText,
                  selectedGroup?.id === group.id && styles.groupChipTextSelected
                ]}>
                  {group.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 時間篩選器 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>時間範圍</Text>
          <View style={styles.timeFilterContainer}>
            <TouchableOpacity
              style={[
                styles.timeFilterButton,
                timeFilter === 'today' && styles.timeFilterButtonActive
              ]}
              onPress={() => setTimeFilter('today')}
            >
              <Text style={[
                styles.timeFilterText,
                timeFilter === 'today' && styles.timeFilterTextActive
              ]}>
                今日
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.timeFilterButton,
                timeFilter === 'week' && styles.timeFilterButtonActive
              ]}
              onPress={() => setTimeFilter('week')}
            >
              <Text style={[
                styles.timeFilterText,
                timeFilter === 'week' && styles.timeFilterTextActive
              ]}>
                本週
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 排行榜 */}
        {selectedGroup && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {selectedGroup.name} - {timeFilter === 'today' ? '今日' : '本週'}排行榜
            </Text>
            
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>載入中...</Text>
              </View>
            ) : leaderboardData.length === 0 ? (
              <View style={styles.emptyLeaderboard}>
                <Text style={styles.emptyLeaderboardText}>
                  還沒有排行榜資料
                </Text>
                <Text style={styles.emptyLeaderboardSubtext}>
                  完成打卡後就會出現在排行榜上
                </Text>
              </View>
            ) : (
              <FlatList
                data={leaderboardData}
                renderItem={renderLeaderboardItem}
                keyExtractor={(item) => `${item.user_id}-${item.date}`}
                scrollEnabled={false}
              />
            )}
          </View>
        )}

        {/* 說明 */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>🏆 排行榜規則</Text>
          <Text style={styles.infoText}>
            • 今日排行榜：顯示今天的打卡積分{'\n'}
            • 本週排行榜：顯示本週累積積分{'\n'}
            • 積分計算：替代任務節省的時間{'\n'}
            • 排名每小時更新一次
          </Text>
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
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  groupSelector: {
    paddingHorizontal: 4,
  },
  groupChip: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  groupChipSelected: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  groupChipText: {
    fontSize: 14,
    color: '#666',
  },
  groupChipTextSelected: {
    color: 'white',
  },
  timeFilterContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  timeFilterButton: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  timeFilterButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  timeFilterText: {
    fontSize: 14,
    color: '#666',
  },
  timeFilterTextActive: {
    color: 'white',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyLeaderboard: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyLeaderboardText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  emptyLeaderboardSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  currentUserItem: {
    backgroundColor: '#e3f2fd',
    borderWidth: 2,
    borderColor: '#2196f3',
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
    marginRight: 16,
  },
  rankText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  currentUserName: {
    color: '#1976d2',
  },
  userScore: {
    fontSize: 14,
    color: '#666',
  },
  scoreContainer: {
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#667eea',
  },
  currentUserScore: {
    color: '#1976d2',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  joinGroupButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  joinGroupButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 12,
    padding: 20,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

