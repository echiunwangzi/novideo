import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../hooks/useAuth';
import { groupsRepo } from '../repositories/groupsRepo';
import { Group } from '../types';

export const GroupsScreen = () => {
  const { user } = useAuth();
  const [inviteCode, setInviteCode] = useState('');
  const [userGroups, setUserGroups] = useState<Group[]>([]);
  const [isJoining, setIsJoining] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    if (user) {
      loadUserGroups();
    }
  }, [user]);

  const loadUserGroups = async () => {
    if (!user) return;
    
    try {
      const groups = await groupsRepo.getUserGroups(user.id);
      setUserGroups(groups);
    } catch (error) {
      console.error('載入群組時發生錯誤:', error);
    }
  };

  const handleJoinGroup = async () => {
    if (!user) {
      Alert.alert('錯誤', '請先登入');
      return;
    }

    if (!inviteCode.trim()) {
      Alert.alert('錯誤', '請輸入邀請碼');
      return;
    }

    setIsJoining(true);
    try {
      const group = await groupsRepo.joinByCode(user.id, inviteCode.trim());
      Alert.alert('成功', `已成功加入群組「${group.name}」`);
      setInviteCode('');
      loadUserGroups();
    } catch (error: any) {
      Alert.alert('錯誤', error.message || '加入群組時發生問題');
    } finally {
      setIsJoining(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!user) {
      Alert.alert('錯誤', '請先登入');
      return;
    }

    if (!newGroupName.trim()) {
      Alert.alert('錯誤', '請輸入群組名稱');
      return;
    }

    setIsCreating(true);
    try {
      const group = await groupsRepo.createGroup(user.id, newGroupName.trim());
      Alert.alert('成功', `群組「${group.name}」創建成功！邀請碼：${group.invite_code}`);
      setNewGroupName('');
      setShowCreateForm(false);
      loadUserGroups();
    } catch (error) {
      Alert.alert('錯誤', '創建群組時發生問題，請稍後再試');
    } finally {
      setIsCreating(false);
    }
  };

  const copyInviteCode = (code: string) => {
    // 在實際應用中，這裡會使用剪貼簿 API
    Alert.alert('邀請碼', `邀請碼：${code}\n\n請分享給朋友讓他們加入您的群組！`);
  };

  const renderGroupItem = ({ item }: { item: Group }) => (
    <View style={styles.groupCard}>
      <View style={styles.groupInfo}>
        <Text style={styles.groupName}>{item.name}</Text>
        <Text style={styles.groupCode}>邀請碼：{item.invite_code}</Text>
      </View>
      <TouchableOpacity
        style={styles.copyButton}
        onPress={() => copyInviteCode(item.invite_code)}
      >
        <Text style={styles.copyButtonText}>分享</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>群組管理</Text>
          <Text style={styles.subtitle}>
            與朋友一起挑戰，互相激勵！
          </Text>
        </View>

        {/* 加入群組 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>加入群組</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="輸入邀請碼"
              placeholderTextColor="#999"
              value={inviteCode}
              onChangeText={setInviteCode}
              autoCapitalize="characters"
              maxLength={10}
            />
            <TouchableOpacity
              style={[styles.button, isJoining && styles.buttonDisabled]}
              onPress={handleJoinGroup}
              disabled={isJoining}
            >
              <Text style={styles.buttonText}>
                {isJoining ? '加入中...' : '加入'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 創建群組 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>創建新群組</Text>
          {!showCreateForm ? (
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => setShowCreateForm(true)}
            >
              <Text style={styles.createButtonText}>+ 創建群組</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.createForm}>
              <TextInput
                style={styles.input}
                placeholder="輸入群組名稱"
                placeholderTextColor="#999"
                value={newGroupName}
                onChangeText={setNewGroupName}
                maxLength={20}
              />
              <View style={styles.formActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setShowCreateForm(false);
                    setNewGroupName('');
                  }}
                >
                  <Text style={styles.cancelButtonText}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, isCreating && styles.buttonDisabled]}
                  onPress={handleCreateGroup}
                  disabled={isCreating}
                >
                  <Text style={styles.buttonText}>
                    {isCreating ? '創建中...' : '創建'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* 我的群組 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>我的群組 ({userGroups.length})</Text>
          {userGroups.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>您還沒有加入任何群組</Text>
              <Text style={styles.emptySubtext}>
                輸入邀請碼加入朋友的群組，或創建新群組邀請朋友
              </Text>
            </View>
          ) : (
            <FlatList
              data={userGroups}
              renderItem={renderGroupItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>

        {/* 使用說明 */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>📱 如何使用群組功能</Text>
          <Text style={styles.infoText}>
            • 輸入朋友的邀請碼加入群組{'\n'}
            • 創建自己的群組並分享邀請碼{'\n'}
            • 在群組中查看排行榜，互相激勵{'\n'}
            • 一起完成數位排毒挑戰！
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
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: 'white',
  },
  button: {
    backgroundColor: '#667eea',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    minWidth: 80,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  createButton: {
    backgroundColor: '#27ae60',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  createForm: {
    gap: 16,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    backgroundColor: '#6c757d',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    flex: 1,
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
  groupCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  groupCode: {
    fontSize: 14,
    color: '#666',
  },
  copyButton: {
    backgroundColor: '#667eea',
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  copyButtonText: {
    color: 'white',
    fontSize: 14,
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


