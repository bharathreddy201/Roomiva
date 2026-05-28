import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Badge } from '../common';
import { colors } from '../../theme/colors';
import type { Hostel } from '../../types';

interface HostelCardProps {
  hostel: Hostel;
  onPress: () => void;
}

export const HostelCard: React.FC<HostelCardProps> = ({ hostel, onPress }) => {
  return (
    <Card variant="elevated" onPress={onPress}>
      <View style={styles.row}>
        <View style={styles.iconContainer}>
          <Ionicons name="business" size={28} color={colors.primary[500]} />
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{hostel.name}</Text>
          <Text style={styles.location}>
            <Ionicons name="location-outline" size={12} color={colors.dark[400]} />
            {' '}{hostel.city}, {hostel.state}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.dark[500]} />
      </View>
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{hostel._count?.floors ?? 0}</Text>
          <Text style={styles.statLabel}>Floors</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{hostel.occupancy?.totalBeds ?? '-'}</Text>
          <Text style={styles.statLabel}>Beds</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.success }]}>
            {hostel.occupancy?.occupiedBeds ?? '-'}
          </Text>
          <Text style={styles.statLabel}>Occupied</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.warning }]}>
            {hostel.occupancy?.vacantBeds ?? '-'}
          </Text>
          <Text style={styles.statLabel}>Vacant</Text>
        </View>
      </View>
      {hostel.amenities.length > 0 && (
        <View style={styles.amenities}>
          {hostel.amenities.slice(0, 4).map((a) => (
            <Badge key={a} label={a} variant="info" size="sm" />
          ))}
          {hostel.amenities.length > 4 && (
            <Badge label={`+${hostel.amenities.length - 4}`} variant="default" size="sm" />
          )}
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: `${colors.primary[600]}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.white,
  },
  location: {
    fontSize: 13,
    color: colors.dark[400],
    marginTop: 3,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.dark[700],
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.white,
  },
  statLabel: {
    fontSize: 11,
    color: colors.dark[500],
    marginTop: 2,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
});
