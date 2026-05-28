import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';

interface SplashScreenProps {
  onReady: (isAuth: boolean, onboardingDone: boolean) => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onReady }) => {
  const loadUser = useAuthStore((s) => s.loadUser);
  const loadPreferences = useUIStore((s) => s.loadPreferences);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isOnboardingComplete = useUIStore((s) => s.isOnboardingComplete);

  const logoScale = useSharedValue(0.5);
  const logoOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);

  useEffect(() => {
    logoScale.value = withTiming(1, { duration: 600 });
    logoOpacity.value = withTiming(1, { duration: 600 });
    textOpacity.value = withDelay(300, withTiming(1, { duration: 500 }));

    const init = async () => {
      await Promise.all([loadUser(), loadPreferences()]);
      setTimeout(() => onReady(isAuthenticated, isOnboardingComplete), 1500);
    };
    init();
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <Text style={styles.logo}>R</Text>
      </Animated.View>
      <Animated.View style={textStyle}>
        <Text style={styles.appName}>Roomiva</Text>
        <Text style={styles.tagline}>Smart Hostel Management</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark[950],
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logo: {
    fontSize: 40,
    fontWeight: '800',
    color: '#fff',
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.white,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 14,
    color: colors.dark[400],
    textAlign: 'center',
    marginTop: 4,
  },
});
