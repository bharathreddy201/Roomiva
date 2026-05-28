import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { colors } from '../../theme/colors';
import { Header, Card, FAB, EmptyState, CardSkeleton } from '../../components/common';
import { useHostelStore } from '../../store/hostelStore';
import { HostelCard } from '../../components/hostel/HostelCard';

interface HostelListScreenProps {
  onBack: () => void;
  onAdd: () => void;
  onSelect: (hostelId: string) => void;
}

export const HostelListScreen: React.FC<HostelListScreenProps> = ({ onBack, onAdd, onSelect }) => {
  const { hostels, fetchHostels, isLoading } = useHostelStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHostels();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchHostels();
    setRefreshing(false);
  }, []);

  return (
    <View style={styles.container}>
      <Header title="My Hostels" onBack={onBack} />
      {isLoading && hostels.length === 0 ? (
        <View style={styles.content}>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : (
        <FlatList
          data={hostels}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <HostelCard hostel={item} onPress={() => onSelect(item.id)} />}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />}
          ListEmptyComponent={
            <EmptyState
              icon="business-outline"
              title="No Hostels"
              description="Add your first hostel to get started"
              actionLabel="Add Hostel"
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
  container: {
    flex: 1,
    backgroundColor: colors.dark[950],
  },
  content: {
    padding: 16,
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
});
