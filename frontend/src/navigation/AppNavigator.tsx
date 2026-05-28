import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

// Auth Screens
import { SplashScreen } from '../screens/auth/SplashScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';

// Owner Screens
import { DashboardScreen } from '../screens/owner/DashboardScreen';
import { HostelListScreen } from '../screens/owner/HostelListScreen';
import { AddHostelScreen } from '../screens/owner/AddHostelScreen';
import { HostelDetailScreen } from '../screens/owner/HostelDetailScreen';
import { TenantListScreen } from '../screens/owner/TenantListScreen';
import { PaymentListScreen } from '../screens/owner/PaymentListScreen';
import { ComplaintListScreen } from '../screens/owner/ComplaintListScreen';
import { AnalyticsScreen } from '../screens/owner/AnalyticsScreen';
import { NotificationsScreen } from '../screens/owner/NotificationsScreen';
import { SettingsScreen } from '../screens/owner/SettingsScreen';

// Bottom Tab Bar
import { BottomTabBar } from './BottomTabBar';

type Screen =
  | 'Splash'
  | 'Onboarding'
  | 'Login'
  | 'Register'
  | 'Dashboard'
  | 'HostelList'
  | 'AddHostel'
  | 'HostelDetail'
  | 'TenantList'
  | 'AddTenant'
  | 'PaymentList'
  | 'AddPayment'
  | 'ComplaintList'
  | 'Analytics'
  | 'Notifications'
  | 'Settings';

export const AppNavigator: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('Splash');
  const [screenParams, setScreenParams] = useState<Record<string, unknown>>({});
  const [activeTab, setActiveTab] = useState('home');

  const navigate = useCallback((screen: string, params?: Record<string, unknown>) => {
    setScreenParams(params ?? {});
    setCurrentScreen(screen as Screen);
  }, []);

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
    const tabScreenMap: Record<string, Screen> = {
      home: 'Dashboard',
      hostels: 'HostelList',
      tenants: 'TenantList',
      payments: 'PaymentList',
      more: 'Settings',
    };
    navigate(tabScreenMap[tab] ?? 'Dashboard');
  }, []);

  const showTabs = !['Splash', 'Onboarding', 'Login', 'Register'].includes(currentScreen);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Splash':
        return (
          <SplashScreen
            onReady={(isAuth, onboardingDone) => {
              if (!onboardingDone) navigate('Onboarding');
              else if (isAuth) navigate('Dashboard');
              else navigate('Login');
            }}
          />
        );
      case 'Onboarding':
        return <OnboardingScreen onComplete={() => navigate('Login')} />;
      case 'Login':
        return <LoginScreen onLogin={() => navigate('Dashboard')} onRegister={() => navigate('Register')} />;
      case 'Register':
        return <RegisterScreen onRegister={() => navigate('Dashboard')} onLogin={() => navigate('Login')} />;
      case 'Dashboard':
        return <DashboardScreen onNavigate={navigate} />;
      case 'HostelList':
        return (
          <HostelListScreen
            onBack={() => navigate('Dashboard')}
            onAdd={() => navigate('AddHostel')}
            onSelect={(id) => navigate('HostelDetail', { hostelId: id })}
          />
        );
      case 'AddHostel':
        return <AddHostelScreen onBack={() => navigate('HostelList')} onSuccess={() => navigate('HostelList')} />;
      case 'HostelDetail':
        return (
          <HostelDetailScreen
            hostelId={screenParams.hostelId as string}
            onBack={() => navigate('HostelList')}
            onNavigate={navigate}
          />
        );
      case 'TenantList':
        return (
          <TenantListScreen
            onBack={() => navigate('Dashboard')}
            onAdd={() => navigate('AddTenant')}
            onSelect={(id) => navigate('TenantDetail', { tenantId: id })}
          />
        );
      case 'PaymentList':
        return (
          <PaymentListScreen
            onBack={() => navigate('Dashboard')}
            onAdd={() => navigate('AddPayment')}
            onSelect={(id) => navigate('PaymentDetail', { paymentId: id })}
          />
        );
      case 'ComplaintList':
        return <ComplaintListScreen onBack={() => navigate('Dashboard')} onSelect={() => {}} />;
      case 'Analytics':
        return <AnalyticsScreen onBack={() => navigate('Dashboard')} />;
      case 'Notifications':
        return <NotificationsScreen onBack={() => navigate('Dashboard')} />;
      case 'Settings':
        return <SettingsScreen onBack={() => navigate('Dashboard')} onLogout={() => navigate('Login')} />;
      default:
        return <DashboardScreen onNavigate={navigate} />;
    }
  };

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        {renderScreen()}
        {showTabs && <BottomTabBar activeTab={activeTab} onTabChange={handleTabChange} />}
      </View>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark[950],
  },
});
