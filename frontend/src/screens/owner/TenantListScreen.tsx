import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { Header, Card, Badge, FAB, EmptyState, CardSkeleton } from '../../components/common';
import { tenantService } from '../../services/tenant';
import type { Tenant } from '../../types';

interface TenantListScreenProps {
  onBack: () => void;
  onAdd: () => void;
  onSelect: (tenantId: string) => void;
}

export const TenantListScreen: React.FC<TenantListScreenProps> = ({ onBack, onAdd, onSelect }) => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await tenantService.list();
      setTenants(res.data);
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

  const renderTenant = ({ item }: { item: Tenant }) => (
    <Card variant="elevated" onPress={() => onSelect(item.id)}>
      <View style={styles.tenantRow}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={24} color={colors.primary[400]} />
        </View>
        <View style={styles.tenantInfo}>
          <Text style={styles.tenantName}>{item.user?.name ?? 'Unknown'}</Text>
          <Text style={styles.tenantPhone}>{item.user?.phone}</Text>
          {item.bed && (
            <Text style={styles.tenantBed}>
              Room {item.bed.room?.floor?.hostel?.name} • Bed {item.bed.number}
            </Text>
          )}
        </View>
        <Badge label={item.isActive ? 'Active' : 'Inactive'} variant={item.isActive ? 'success' : 'default'} />
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Header title="Tenants" onBack={onBack} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : (
        <FlatList
          data={tenants}
          keyExtractor={(item) => item.id}
          renderItem={renderTenant}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />}
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title="No Tenants"
              description="Add your first tenant"
              actionLabel="Add Tenant"
              onAction={onAdd}
            />
          }
        />
      )}
      <FAB onPress={onAdd} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[950] },
  loadingContainer: { padding: 16 },
  list: { padding: 16, paddingBottom: 100 },
  tenantRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: `${colors.primary[600]}20`,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  tenantInfo: { flex: 1 },
  tenantName: { fontSize: 15, fontWeight: '600', color: colors.white },
  tenantPhone: { fontSize: 12, color: colors.dark[400], marginTop: 2 },
  tenantBed: { fontSize: 11, color: colors.dark[500], marginTop: 2 },
});
