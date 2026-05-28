import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, Dimensions, ViewToken } from 'react-native';
import { colors } from '../../theme/colors';
import { Button } from '../../components/common';
import { Ionicons } from '@expo/vector-icons';
import { useUIStore } from '../../store/uiStore';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    icon: 'business-outline' as const,
    title: 'Manage Your Hostels',
    description: 'Add and manage multiple hostels, floors, rooms and beds from one place.',
  },
  {
    id: '2',
    icon: 'people-outline' as const,
    title: 'Track Tenants',
    description: 'Complete tenant management with documents, payments and history tracking.',
  },
  {
    id: '3',
    icon: 'cash-outline' as const,
    title: 'Payment Tracking',
    description: 'Manual payment entry with UPI, cash and bank transfer support.',
  },
  {
    id: '4',
    icon: 'analytics-outline' as const,
    title: 'Smart Analytics',
    description: 'Occupancy rates, revenue stats and complaint tracking at a glance.',
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const completeOnboarding = useUIStore((s) => s.completeOnboarding);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]) {
      setCurrentIndex(viewableItems[0].index ?? 0);
    }
  }).current;

  const handleNext = async () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      await completeOnboarding();
      onComplete();
    }
  };

  const handleSkip = async () => {
    await completeOnboarding();
    onComplete();
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.iconWrapper}>
              <Ionicons name={item.icon} size={64} color={colors.primary[500]} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        )}
      />
      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentIndex && styles.activeDot]} />
          ))}
        </View>
        <View style={styles.buttons}>
          {currentIndex < slides.length - 1 && (
            <Button title="Skip" variant="secondary" onPress={handleSkip} size="sm" />
          )}
          <Button
            title={currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
            onPress={handleNext}
            size="md"
            style={{ flex: 1, marginLeft: currentIndex < slides.length - 1 ? 12 : 0 }}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark[950],
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  iconWrapper: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: `${colors.primary[600]}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: colors.dark[400],
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.dark[700],
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: colors.primary[500],
    width: 24,
  },
  buttons: {
    flexDirection: 'row',
  },
});
