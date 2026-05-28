import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { colors } from '../../theme/colors';
import { Header, Card, StatCard, CardSkeleton } from '../../components/common';
import { analyticsService } from '../../services/analytics';

interface AnalyticsScreenProps {
  onBack: () => void;
}

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ onBack }) => {
  const [occupancy, setOccupancy] = useState<Array<{
    hostelId: string; hostelName: string;
    totalBeds: number; occupiedBeds: number; vacantBeds: number; rate: number;
  }>>([]);
  const [complaintStats, setComplaintStats] = useState<{
    total: number; open: number; inProgress: number; resolved: number; closed: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [occ, complaints] = await Promise.all([
          analyticsService.getOccupancy(),
          analyticsService.getComplaintStats(),
        ]);
        setOccupancy(occ);
        setComplaintStats(complaints);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <View style={styles.container}>
      <Header title="Analytics" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Occupancy by Hostel</Text>
            {occupancy.map((h) => (
              <Card key={h.hostelId} variant="elevated">
                <Text style={styles.hostelName}>{h.hostelName}</Text>
                <View style={styles.occupancyBar}>
                  <View style={[styles.occupancyFill, { width: `${h.rate}%` }]} />
                </View>
                <View style={styles.occupancyStats}>
                  <Text style={styles.occupancyStat}>{h.occupiedBeds}/{h.totalBeds} beds</Text>
                  <Text style={[styles.occupancyRate, { color: h.rate >= 80 ? colors.success : h.rate >= 50 ? colors.warning : colors.danger }]}>
                    {h.rate}%
                  </Text>
                </View>
              </Card>
            ))}

            {complaintStats && (
              <>
                <Text style={styles.sectionTitle}>Complaints</Text>
                <View style={styles.statsRow}>
                  <StatCard title="Open" value={complaintStats.open} icon="alert-circle-outline" color={colors.danger} />
                  <StatCard title="In Progress" value={complaintStats.inProgress} icon="time-outline" color={colors.warning} />
                </View>
                <View style={styles.statsRow}>
                  <StatCard title="Resolved" value={complaintStats.resolved} icon="checkmark-circle-outline" color={colors.success} />
                  <StatCard title="Closed" value={complaintStats.closed} icon="close-circle-outline" color={colors.dark[400]} />
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[950] },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.white, marginVertical: 12 },
  hostelName: { fontSize: 15, fontWeight: '600', color: colors.white, marginBottom: 10 },
  occupancyBar: {
    height: 6, borderRadius: 3, backgroundColor: colors.dark[700], marginBottom: 8,
  },
  occupancyFill: {
    height: '100%', borderRadius: 3, backgroundColor: colors.primary[500],
  },
  occupancyStats: { flexDirection: 'row', justifyContent: 'space-between' },
  occupancyStat: { fontSize: 12, color: colors.dark[400] },
  occupancyRate: { fontSize: 14, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
});
