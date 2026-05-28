import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { StatCard, Card, CardSkeleton } from '../../components/common';
import { useAuthStore } from '../../store/authStore';
import { useHostelStore } from '../../store/hostelStore';
import type { DashboardAnalytics } from '../../types';

interface DashboardScreenProps {
  onNavigate: (screen: string, params?: Record<string, unknown>) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ onNavigate }) => {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const { dashboard, fetchDashboard, hostels, fetchHostels, isLoading } = useHostelStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboard();
    fetchHostels();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchDashboard(), fetchHostels()]);
    setRefreshing(false);
  }, []);

  const stats = dashboard;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.name}>{user?.name || 'Owner'}</Text>
        </View>
        <View style={styles.headerActions}>
          <Ionicons
            name="notifications-outline"
            size={24}
            color={colors.white}
            onPress={() => onNavigate('Notifications')}
            style={styles.headerIcon}
          />
          <Ionicons
            name="settings-outline"
            size={24}
            color={colors.white}
            onPress={() => onNavigate('Settings')}
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />}
        contentContainerStyle={styles.scrollContent}
      >
        {isLoading && !stats ? (
          <View>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </View>
        ) : (
          <>
            <View style={styles.statsRow}>
              <StatCard
                title="Total Beds"
                value={stats?.totalBeds ?? 0}
                icon="bed-outline"
                color={colors.primary[500]}
              />
              <StatCard
                title="Occupied"
                value={stats?.occupiedBeds ?? 0}
                icon="people-outline"
                color={colors.success}
                subtitle={`${stats?.occupancyRate ?? 0}% rate`}
              />
            </View>
            <View style={styles.statsRow}>
              <StatCard
                title="Revenue"
                value={`₹${stats?.monthlyRevenue?.toLocaleString('en-IN') ?? 0}`}
                icon="cash-outline"
                color={colors.info}
                subtitle="This month"
              />
              <StatCard
                title="Pending"
                value={`₹${stats?.pendingDues?.toLocaleString('en-IN') ?? 0}`}
                icon="alert-circle-outline"
                color={colors.warning}
                subtitle="Dues"
              />
            </View>
            <View style={styles.statsRow}>
              <StatCard
                title="Vacant"
                value={stats?.vacantBeds ?? 0}
                icon="cube-outline"
                color={colors.danger}
              />
              <StatCard
                title="Complaints"
                value={stats?.openComplaints ?? 0}
                icon="chatbubble-ellipses-outline"
                color="#f97316"
                subtitle="Open"
              />
            </View>

            <Text style={styles.sectionTitle}>Your Hostels</Text>
            {hostels.length === 0 ? (
              <Card variant="glass">
                <Text style={styles.emptyText}>No hostels added yet. Tap + to add one.</Text>
              </Card>
            ) : (
              hostels.map((hostel) => (
                <Card
                  key={hostel.id}
                  variant="elevated"
                  onPress={() => onNavigate('HostelDetail', { hostelId: hostel.id })}
                >
                  <View style={styles.hostelRow}>
                    <View style={styles.hostelIcon}>
                      <Ionicons name="business" size={24} color={colors.primary[500]} />
                    </View>
                    <View style={styles.hostelInfo}>
                      <Text style={styles.hostelName}>{hostel.name}</Text>
                      <Text style={styles.hostelCity}>{hostel.city}, {hostel.state}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.dark[500]} />
                  </View>
                </Card>
              ))
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark[950],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  greeting: {
    fontSize: 14,
    color: colors.dark[400],
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 16,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
    marginTop: 12,
    marginBottom: 12,
  },
  emptyText: {
    color: colors.dark[400],
    textAlign: 'center',
    padding: 20,
  },
  hostelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hostelIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: `${colors.primary[600]}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  hostelInfo: {
    flex: 1,
  },
  hostelName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
  hostelCity: {
    fontSize: 13,
    color: colors.dark[400],
    marginTop: 2,
  },
});
