import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../hooks/useAuth';
import { checkinsRepo } from '../repositories/checkinsRepo';
import { CreateCheckinDto } from '../types';

interface CheckinScreenProps {
  onComplete: () => void;
}

export const CheckinScreen = ({ onComplete }: CheckinScreenProps) => {
  const { user } = useAuth();
  const [minutesSaved, setMinutesSaved] = useState('20');
  const [altActivity, setAltActivity] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('錯誤', '請先登入');
      return;
    }

    if (!altActivity.trim()) {
      Alert.alert('錯誤', '請描述您完成的替代任務');
      return;
    }

    const minutesNum = parseInt(minutesSaved);
    if (isNaN(minutesNum) || minutesNum < 0) {
      Alert.alert('錯誤', '請輸入有效的節省時間');
      return;
    }

    setIsSubmitting(true);
    try {
      const checkinData: CreateCheckinDto = {
        minutes_saved: minutesNum,
        alt_activity: altActivity.trim(),
      };

      await checkinsRepo.create(user.id, checkinData);
      Alert.alert('成功', '打卡完成！', [
        { text: '繼續', onPress: onComplete }
      ]);
    } catch (error) {
      Alert.alert('錯誤', '打卡時發生問題，請稍後再試');
    } finally {
      setIsSubmitting(false);
    }
  };

  const suggestedActivities = [
    '閱讀書籍',
    '運動健身',
    '學習新技能',
    '與家人聊天',
    '整理房間',
    '寫日記',
    '冥想放鬆',
    '戶外散步',
    '繪畫創作',
    '聽音樂',
  ];

  const selectActivity = (activity: string) => {
    setAltActivity(activity);
  };

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>今日打卡</Text>
            <Text style={styles.subtitle}>
              記錄您完成的替代任務，保持連勝！
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>節省的時間</Text>
              <TextInput
                style={styles.input}
                placeholder="例如：20"
                placeholderTextColor="#999"
                value={minutesSaved}
                onChangeText={setMinutesSaved}
                keyboardType="numeric"
                maxLength={3}
              />
              <Text style={styles.helpText}>分鐘</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>替代任務描述</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="描述您完成的替代任務..."
                placeholderTextColor="#999"
                value={altActivity}
                onChangeText={setAltActivity}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.suggestionsContainer}>
              <Text style={styles.suggestionsTitle}>建議活動</Text>
              <View style={styles.suggestionsGrid}>
                {suggestedActivities.map((activity, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.suggestionChip,
                      altActivity === activity && styles.suggestionChipSelected
                    ]}
                    onPress={() => selectActivity(activity)}
                  >
                    <Text style={[
                      styles.suggestionText,
                      altActivity === activity && styles.suggestionTextSelected
                    ]}>
                      {activity}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[styles.button, isSubmitting && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              <Text style={styles.buttonText}>
                {isSubmitting ? '打卡中...' : '完成打卡'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>💡 小提醒</Text>
            <Text style={styles.infoText}>
              • 每天打卡可以保持連勝記錄{'\n'}
              • 記錄真實的替代任務更有意義{'\n'}
              • 與朋友分享您的進步！
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  form: {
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
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: 'white',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  helpText: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  suggestionsContainer: {
    marginBottom: 24,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  suggestionChipSelected: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  suggestionText: {
    fontSize: 14,
    color: '#666',
  },
  suggestionTextSelected: {
    color: 'white',
  },
  button: {
    backgroundColor: '#27ae60',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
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


