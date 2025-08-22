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

const Stack = createNativeStackNavigator();

export default function App() {
  const { user, loading } = useAuth();
  const [hasGoal, setHasGoal] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);

  useEffect(() => {
    initAuth();
  }, []);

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

