import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { initAuth } from './lib/supabase';
import { useAuth } from './hooks/useAuth';
import { AuthScreen } from './components/AuthScreen';
import { SetupGoalScreen } from './components/SetupGoalScreen';
import { HomeScreen } from './components/HomeScreen';
import { CheckinScreen } from './components/CheckinScreen';
import { GroupsScreen } from './components/GroupsScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { ShareCard } from './components/ShareCard';
import { goalsRepo } from './repositories/goalsRepo';
import { SelectAppsScreen } from './components/SelectAppsScreen';
import { loadLocalGoal, isLocalGoalActive } from './lib/localGoal';

const Stack = createNativeStackNavigator();

export default function App() {
  const { user, loading } = useAuth();
  const [hasGoal, setHasGoal] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const [checkingGoal, setCheckingGoal] = useState(true);

  useEffect(() => {
    initAuth();
  }, []);

  // 登入後檢查是否已有有效目標（若到期則要求重新設定）
  useEffect(() => {
    const checkGoal = async () => {
      try {
        if (!user) return;
        setCheckingGoal(true);
        // 先檢查本地快取，若仍有效則直接視為有目標
        const cached = await loadLocalGoal();
        if (cached && isLocalGoalActive(cached)) {
          setHasGoal(true);
          return;
        }

        const goal = await goalsRepo.getCurrentGoal(user.id);
        if (!goal) {
          setHasGoal(false);
          return;
        }

        const start = new Date((goal as any).start_date || (goal as any).created_at || Date.now());
        const end = new Date(start);
        end.setDate(end.getDate() + ((goal as any).challenge_days || 0));
        const today = new Date();

        if (today >= end) {
          // 已到期，更新為 completed 並要求重新設定
          if ((goal as any).id) {
            await goalsRepo.updateGoalStatus((goal as any).id, 'completed');
          }
          setHasGoal(false);
        } else {
          setHasGoal(true);
        }
      } catch (e) {
        setHasGoal(false);
      } finally {
        setCheckingGoal(false);
      }
    };
    checkGoal();
  }, [user]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (checkingGoal) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  if (!hasGoal) {
    return (
      <SetupGoalScreen
        onComplete={() => setHasGoal(true)}
      />
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Home">
          {(props) => (
            <HomeScreen
              {...props}
              onNavigateToCheckin={() => props.navigation.navigate('Checkin')}
              onNavigateToGroups={() => props.navigation.navigate('Groups')}
              onNavigateToLeaderboard={() => props.navigation.navigate('Leaderboard')}
              onNavigateToSelectApps={() => props.navigation.navigate('SelectApps')}
              onNavigateToSetupGoal={() => props.navigation.navigate('SetupGoal')}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="Checkin">
          {(props) => (
            <CheckinScreen
              {...props}
              onComplete={() => props.navigation.goBack()}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="Groups">
          {(props) => (
            <GroupsScreen
              {...props}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="Leaderboard">
          {(props) => (
            <LeaderboardScreen
              {...props}
              onNavigateToGroups={() => props.navigation.navigate('Groups')}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="SelectApps">
          {(props) => (
            <SelectAppsScreen
              {...props}
              onClose={() => props.navigation.goBack()}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="SetupGoal">
          {(props) => (
            <SetupGoalScreen
              {...props}
              onComplete={() => {
                setHasGoal(true);
                props.navigation.goBack();
              }}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>

      {/* 分享卡模態視窗 */}
      {showShareCard && (
        <ShareCard onClose={() => setShowShareCard(false)} />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#667eea',
  },
});

