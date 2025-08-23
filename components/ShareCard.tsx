import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import Svg, { Rect, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useAuth } from '../hooks/useAuth';
import { checkinsRepo } from '../repositories/checkinsRepo';
import { useState, useEffect } from 'react';

interface ShareCardProps {
  onClose: () => void;
}

export const ShareCard = ({ onClose }: ShareCardProps) => {
  const { user } = useAuth();
  const [weeklyStats, setWeeklyStats] = useState({ totalMinutesSaved: 0, daysCompleted: 0 });
  const [currentStreak, setCurrentStreak] = useState(0);

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user]);

  const loadStats = async () => {
    if (!user) return;
    
    try {
      const [streak, stats] = await Promise.all([
        checkinsRepo.getCurrentStreak(user.id),
        checkinsRepo.getWeeklyStats(user.id),
      ]);
      
      setCurrentStreak(streak);
      setWeeklyStats(stats);
    } catch (error) {
      console.error('載入統計資料時發生錯誤:', error);
    }
  };

  const handleShare = () => {
    // TODO: 實際實作分享功能
    // 1. 將 SVG 轉換為圖片
    // 2. 使用原生分享 API
    Alert.alert('分享功能', '分享功能開發中，敬請期待！');
  };

  const handleSave = () => {
    // TODO: 實際實作儲存功能
    // 1. 將 SVG 轉換為圖片
    // 2. 儲存到相簿
    Alert.alert('儲存功能', '儲存功能開發中，敬請期待！');
  };

  if (!user) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>分享您的成就</Text>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.cardContainer}>
        {/* SVG 分享卡 */}
        <Svg width={300} height={400} style={styles.svg}>
          <Defs>
            <LinearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#667eea" />
              <Stop offset="100%" stopColor="#764ba2" />
            </LinearGradient>
          </Defs>
          
          {/* 背景 */}
          <Rect width="300" height="400" fill="url(#gradient)" rx="16" />
          
          {/* 標題 */}
          <SvgText
            x="150"
            y="60"
            fontSize="24"
            fontWeight="bold"
            fill="white"
            textAnchor="middle"
          >
            數位排毒成就
          </SvgText>
          
          {/* 使用者名稱 */}
          <SvgText
            x="150"
            y="90"
            fontSize="18"
            fill="rgba(255, 255, 255, 0.9)"
            textAnchor="middle"
          >
            {user.name}
          </SvgText>
          
          {/* 統計資料 */}
          <SvgText
            x="150"
            y="140"
            fontSize="16"
            fill="white"
            textAnchor="middle"
          >
            本週節省時間
          </SvgText>
          
          <SvgText
            x="150"
            y="170"
            fontSize="32"
            fontWeight="bold"
            fill="white"
            textAnchor="middle"
          >
            {weeklyStats.totalMinutesSaved} 分鐘
          </SvgText>
          
          <SvgText
            x="150"
            y="200"
            fontSize="16"
            fill="white"
            textAnchor="middle"
          >
            連勝天數
          </SvgText>
          
          <SvgText
            x="150"
            y="230"
            fontSize="32"
            fontWeight="bold"
            fill="white"
            textAnchor="middle"
          >
            {currentStreak} 天
          </SvgText>
          
          {/* 完成天數 */}
          <SvgText
            x="150"
            y="270"
            fontSize="16"
            fill="white"
            textAnchor="middle"
          >
            本週完成
          </SvgText>
          
          <SvgText
            x="150"
            y="300"
            fontSize="24"
            fontWeight="bold"
            fill="white"
            textAnchor="middle"
          >
            {weeklyStats.daysCompleted} 天
          </SvgText>
          
          {/* 底部文字 */}
          <SvgText
            x="150"
            y="350"
            fontSize="14"
            fill="rgba(255, 255, 255, 0.8)"
            textAnchor="middle"
          >
            一起數位排毒，健康生活
          </SvgText>
          
          {/* 應用名稱 */}
          <SvgText
            x="150"
            y="380"
            fontSize="12"
            fill="rgba(255, 255, 255, 0.6)"
            textAnchor="middle"
          >
            Detox MVP
          </SvgText>
        </Svg>
      </View>

      {/* 操作按鈕 */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
          <Text style={styles.actionButtonText}>分享</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton} onPress={handleSave}>
          <Text style={styles.actionButtonText}>儲存</Text>
        </TouchableOpacity>
      </View>

      {/* 說明文字 */}
      <View style={styles.info}>
        <Text style={styles.infoText}>
          💡 分享您的成就，激勵朋友一起加入數位排毒的行列！
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
  },
  cardContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  svg: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  actionButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  info: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});


