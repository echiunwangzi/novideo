import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelectedApps } from '../hooks/useSelectedApps';

interface Props {
  onClose?: () => void;
}

export const SelectAppsScreen = ({ onClose }: Props) => {
  const { selectedApps, options, toggleApp } = useSelectedApps();
  const isSelected = (id: string) => selectedApps.some(a => a.id === id);

  return (
    <LinearGradient colors={['#667eea', '#764ba2']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>選擇要追蹤的 App</Text>
        <Text style={styles.subtitle}>可多選，未來會接入真實系統 API</Text>

        <View style={styles.grid}>
          {options.map(opt => (
            <TouchableOpacity
              key={opt.id}
              style={[styles.appItem, isSelected(opt.id) && styles.appItemSelected]}
              onPress={() => toggleApp(opt)}
            >
              <Text style={[styles.appText, isSelected(opt.id) && styles.appTextSelected]}>
                {opt.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Text style={styles.closeText}>完成</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24 },
  title: { color: 'white', fontSize: 22, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  subtitle: { color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  appItem: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)'
  },
  appItemSelected: { backgroundColor: 'white' },
  appText: { color: 'white', fontWeight: '600' },
  appTextSelected: { color: '#667eea' },
  closeBtn: {
    marginTop: 24,
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center'
  },
  closeText: { color: '#667eea', fontWeight: '700', fontSize: 16 }
});



