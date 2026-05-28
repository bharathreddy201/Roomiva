import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { Header, Card, Badge, EmptyState, CardSkeleton } from '../../components/common';
import { complaintService } from '../../services/complaint';
import type { Complaint } from '../../types';

const statusVariant = {
  OPEN: 'danger' as const,
  IN_PROGRESS: 'warning' as const,
  RESOLVED: 'success' as const,
  CLOSED: 'default' as const,
};

const priorityColor = {
  LOW: colors.success,
  MEDIUM: colors.warning,
  HIGH: '#f97316',
  URGENT: colors.danger,
};

interface ComplaintListScreenProps {
  onBack: () => void;
  onSelect: (complaintId: string) => void;
}

export const ComplaintListScreen: React.FC<ComplaintListScreenProps> = ({ onBack, onSelect }) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await complaintService.list();
      setComplaints(res.data);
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

  const renderComplaint = ({ item }: { item: Complaint }) => (
    <Card variant="elevated" onPress={() => onSelect(item.id)}>
      <View style={styles.complaintHeader}>
        <View style={[styles.priorityDot, { backgroundColor: priorityColor[item.priority] }]} />
        <Text style={styles.complaintTitle} numberOfLines={1}>{item.title}</Text>
        <Badge label={item.status.replace('_', ' ')} variant={statusVariant[item.status]} />
      </View>
      <Text style={styles.complaintDesc} numberOfLines={2}>{item.description}</Text>
      <View style={styles.complaintFooter}>
        <Text style={styles.complaintMeta}>
          <Ionicons name="person-outline" size={11} color={colors.dark[500]} />
          {' '}{item.raisedBy?.name ?? 'Unknown'}
        </Text>
        <Text style={styles.complaintMeta}>
          <Ionicons name="business-outline" size={11} color={colors.dark[500]} />
          {' '}{item.hostel?.name ?? ''}
        </Text>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Header title="Complaints" onBack={onBack} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : (
        <FlatList
          data={complaints}
          keyExtractor={(item) => item.id}
          renderItem={renderComplaint}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />}
          ListEmptyComponent={
            <EmptyState
              icon="chatbubble-ellipses-outline"
              title="No Complaints"
              description="All clear! No complaints have been raised."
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
  complaintHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  complaintTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.white, marginRight: 8 },
  complaintDesc: { fontSize: 13, color: colors.dark[400], lineHeight: 18, marginBottom: 10 },
  complaintFooter: { flexDirection: 'row', gap: 16 },
  complaintMeta: { fontSize: 11, color: colors.dark[500] },
});
