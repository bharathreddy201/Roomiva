import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { Header, Card, StatCard, Badge, FAB, CardSkeleton } from '../../components/common';
import { useHostelStore } from '../../store/hostelStore';
import type { Floor, Room } from '../../types';

interface HostelDetailScreenProps {
  hostelId: string;
  onBack: () => void;
  onNavigate: (screen: string, params?: Record<string, unknown>) => void;
}

export const HostelDetailScreen: React.FC<HostelDetailScreenProps> = ({ hostelId, onBack, onNavigate }) => {
  const { selectedHostel, fetchHostel, isLoading } = useHostelStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHostel(hostelId);
  }, [hostelId]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchHostel(hostelId);
    setRefreshing(false);
  }, [hostelId]);

  const hostel = selectedHostel;
  const floors = (hostel as unknown as { floors?: Floor[] })?.floors ?? [];
  const occupancy = hostel?.occupancy;

  return (
    <View style={styles.container}>
      <Header title={hostel?.name ?? 'Hostel'} subtitle={hostel ? `${hostel.city}, ${hostel.state}` : ''} onBack={onBack} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />}
        contentContainerStyle={styles.content}
      >
        {isLoading && !hostel ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <>
            <View style={styles.statsRow}>
              <StatCard title="Total Beds" value={occupancy?.totalBeds ?? 0} icon="bed-outline" color={colors.primary[500]} />
              <StatCard title="Occupied" value={occupancy?.occupiedBeds ?? 0} icon="people-outline" color={colors.success} />
            </View>
            <View style={styles.statsRow}>
              <StatCard title="Vacant" value={occupancy?.vacantBeds ?? 0} icon="cube-outline" color={colors.warning} />
              <StatCard
                title="Rate"
                value={`${occupancy && occupancy.totalBeds > 0 ? Math.round((occupancy.occupiedBeds / occupancy.totalBeds) * 100) : 0}%`}
                icon="trending-up-outline"
                color={colors.info}
              />
            </View>

            {hostel?.amenities && hostel.amenities.length > 0 && (
              <Card variant="glass">
                <Text style={styles.sectionLabel}>Amenities</Text>
                <View style={styles.amenitiesRow}>
                  {hostel.amenities.map((a) => (
                    <Badge key={a} label={a} variant="info" size="sm" />
                  ))}
                </View>
              </Card>
            )}

            <Text style={styles.sectionTitle}>
              Floors ({floors.length})
            </Text>
            {floors.map((floor: Floor) => (
              <Card
                key={floor.id}
                variant="elevated"
                onPress={() => onNavigate('FloorDetail', { floorId: floor.id, hostelId })}
              >
                <View style={styles.floorRow}>
                  <View style={styles.floorIcon}>
                    <Ionicons name="layers-outline" size={22} color={colors.primary[400]} />
                  </View>
                  <View style={styles.floorInfo}>
                    <Text style={styles.floorName}>{floor.name}</Text>
                    <Text style={styles.floorRooms}>{floor.rooms?.length ?? 0} rooms</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.dark[500]} />
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
      <FAB onPress={() => onNavigate('AddFloor', { hostelId })} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[950] },
  content: { padding: 16, paddingBottom: 100 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  sectionLabel: { fontSize: 13, fontWeight: '500', color: colors.dark[400], marginBottom: 8 },
  amenitiesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.white, marginVertical: 12 },
  floorRow: { flexDirection: 'row', alignItems: 'center' },
  floorIcon: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: `${colors.primary[600]}15`,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  floorInfo: { flex: 1 },
  floorName: { fontSize: 15, fontWeight: '600', color: colors.white },
  floorRooms: { fontSize: 12, color: colors.dark[400], marginTop: 2 },
});
