import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { Header, Card, Badge, FAB, EmptyState, CardSkeleton } from '../../components/common';
import { paymentService } from '../../services/payment';
import type { Payment } from '../../types';

const statusVariant = {
  PAID: 'success' as const,
  PENDING: 'warning' as const,
  OVERDUE: 'danger' as const,
  PARTIAL: 'info' as const,
};

const methodLabel: Record<string, string> = {
  CASH: 'Cash',
  UPI: 'UPI',
  GOOGLE_PAY: 'GPay',
  PHONEPE: 'PhonePe',
  PAYTM: 'Paytm',
  BANK_TRANSFER: 'Bank',
};

interface PaymentListScreenProps {
  onBack: () => void;
  onAdd: () => void;
  onSelect: (paymentId: string) => void;
}

export const PaymentListScreen: React.FC<PaymentListScreenProps> = ({ onBack, onAdd, onSelect }) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await paymentService.list();
      setPayments(res.data);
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

  const renderPayment = ({ item }: { item: Payment }) => (
    <Card variant="elevated" onPress={() => onSelect(item.id)}>
      <View style={styles.paymentRow}>
        <View style={styles.paymentIcon}>
          <Ionicons name="cash-outline" size={22} color={colors.success} />
        </View>
        <View style={styles.paymentInfo}>
          <Text style={styles.paymentName}>{item.tenant?.user?.name ?? 'Tenant'}</Text>
          <Text style={styles.paymentMeta}>
            {item.month} {item.year} • {methodLabel[item.method] ?? item.method}
          </Text>
        </View>
        <View style={styles.paymentRight}>
          <Text style={styles.paymentAmount}>₹{item.amount.toLocaleString('en-IN')}</Text>
          <Badge label={item.status} variant={statusVariant[item.status]} size="sm" />
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Header title="Payments" onBack={onBack} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : (
        <FlatList
          data={payments}
          keyExtractor={(item) => item.id}
          renderItem={renderPayment}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />}
          ListEmptyComponent={
            <EmptyState
              icon="cash-outline"
              title="No Payments"
              description="Record your first payment entry"
              actionLabel="Add Payment"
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
  paymentRow: { flexDirection: 'row', alignItems: 'center' },
  paymentIcon: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: `${colors.success}20`,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  paymentInfo: { flex: 1 },
  paymentName: { fontSize: 15, fontWeight: '600', color: colors.white },
  paymentMeta: { fontSize: 12, color: colors.dark[400], marginTop: 2 },
  paymentRight: { alignItems: 'flex-end', gap: 4 },
  paymentAmount: { fontSize: 16, fontWeight: '700', color: colors.white },
});
