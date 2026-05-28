import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { Header, Card, EmptyState, CardSkeleton } from '../../components/common';
import { notificationService } from '../../services/notification';
import type { Notification } from '../../types';

interface NotificationsScreenProps {
  onBack: () => void;
}

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ onBack }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await notificationService.list();
      setNotifications(res.data);
    } catch {
      // fail silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, []);

  const markAllRead = async () => {
    await notificationService.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const typeIcon: Record<string, keyof typeof Ionicons.glyphMap> = {
    payment: 'cash-outline',
    complaint: 'chatbubble-outline',
    billing: 'receipt-outline',
    tenant: 'person-outline',
  };

  const renderNotification = ({ item }: { item: Notification }) => (
    <Card variant={item.isRead ? 'default' : 'glass'}>
      <View style={styles.notifRow}>
        <View style={[styles.notifIcon, !item.isRead && styles.unreadIcon]}>
          <Ionicons name={typeIcon[item.type] ?? 'notifications-outline'} size={20} color={colors.primary[400]} />
        </View>
        <View style={styles.notifContent}>
          <Text style={styles.notifTitle}>{item.title}</Text>
          <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
          <Text style={styles.notifTime}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
        {!item.isRead && <View style={styles.unreadDot} />}
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Header
        title="Notifications"
        onBack={onBack}
        rightAction={{ icon: 'checkmark-done-outline', onPress: markAllRead }}
      />
      {loading ? (
        <View style={styles.loadingContainer}>
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderNotification}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />}
          ListEmptyComponent={
            <EmptyState
              icon="notifications-off-outline"
              title="No Notifications"
              description="You're all caught up!"
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[950] },
  loadingContainer: { padding: 16 },
  list: { padding: 16, paddingBottom: 40 },
  notifRow: { flexDirection: 'row', alignItems: 'flex-start' },
  notifIcon: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: `${colors.primary[600]}15`,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  unreadIcon: { backgroundColor: `${colors.primary[600]}25` },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 14, fontWeight: '600', color: colors.white },
  notifBody: { fontSize: 13, color: colors.dark[400], marginTop: 2, lineHeight: 18 },
  notifTime: { fontSize: 11, color: colors.dark[600], marginTop: 4 },
  unreadDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.primary[500], marginTop: 6,
  },
});
