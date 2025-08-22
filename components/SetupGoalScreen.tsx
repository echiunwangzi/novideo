import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../hooks/useAuth';
import { goalsRepo } from '../repositories/goalsRepo';
import { CreateGoalDto } from '../types';
import { saveLocalGoal } from '../lib/localGoal';

interface SetupGoalScreenProps {
  onComplete: () => void;
}

export const SetupGoalScreen = ({ onComplete }: SetupGoalScreenProps) => {
  const [dailyLimit, setDailyLimit] = useState('60');
  const [challengeDays, setChallengeDays] = useState('7');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('錯誤', '請先登入');
      return;
    }

    const dailyLimitNum = parseInt(dailyLimit);
    const challengeDaysNum = parseInt(challengeDays);

    if (isNaN(dailyLimitNum) || dailyLimitNum < 1 || dailyLimitNum > 1440) {
      Alert.alert('錯誤', '每日限制時間必須在 1-1440 分鐘之間');
      return;
    }

    if (isNaN(challengeDaysNum) || challengeDaysNum < 1 || challengeDaysNum > 365) {
      Alert.alert('錯誤', '挑戰天數必須在 1-365 天之間');
      return;
    }

    setIsSubmitting(true);
    try {
      const goalData: CreateGoalDto = {
        daily_limit_minutes: dailyLimitNum,
        challenge_days: challengeDaysNum,
      };

      const saved = await goalsRepo.setGoal(user.id, goalData);
      // 儲存本地快取，避免網路或查詢時造成誤判
      await saveLocalGoal({
        start_date: (saved as any)?.start_date || new Date().toISOString(),
        challenge_days: (saved as any)?.challenge_days || challengeDaysNum,
      });
      Alert.alert('成功', '目標設定完成！', [
        { text: '開始', onPress: onComplete }
      ]);
    } catch (error) {
      Alert.alert('錯誤', '設定目標時發生問題，請稍後再試');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>設定您的目標</Text>
          <Text style={styles.subtitle}>
            讓我們一起開始數位排毒之旅
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>每日短影音限制時間</Text>
            <TextInput
              style={styles.input}
              placeholder="例如：60"
              placeholderTextColor="#999"
              value={dailyLimit}
              onChangeText={setDailyLimit}
              keyboardType="numeric"
              maxLength={4}
            />
            <Text style={styles.helpText}>分鐘（1-1440）</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>挑戰天數</Text>
            <TextInput
              style={styles.input}
              placeholder="例如：7"
              placeholderTextColor="#999"
              value={challengeDays}
              onChangeText={setChallengeDays}
              keyboardType="numeric"
              maxLength={3}
            />
            <Text style={styles.helpText}>天（1-365）</Text>
          </View>

          <View style={styles.preview}>
            <Text style={styles.previewTitle}>您的目標摘要</Text>
            <Text style={styles.previewText}>
              每日限制：{dailyLimit || '0'} 分鐘
            </Text>
            <Text style={styles.previewText}>
              挑戰期間：{challengeDays || '0'} 天
            </Text>
            <Text style={styles.previewText}>
              總節省時間：{parseInt(dailyLimit || '0') * parseInt(challengeDays || '0')} 分鐘
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.button, isSubmitting && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.buttonText}>
              {isSubmitting ? '設定中...' : '開始挑戰'}
            </Text>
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
  },
  form: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 24,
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
  helpText: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  preview: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  previewText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  button: {
    backgroundColor: '#667eea',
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
});

