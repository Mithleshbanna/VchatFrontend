import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, Button, StyleSheet } from 'react-native';

// Design tokens (simplified for this example)
const Colors = {
  primary: '#0062FF',
  background: '#FFFFFF',
  surface: '#F8F9FA',
  textPrimary: '#212529',
  textSecondary: '#6C757D',
  border: '#DEE2E6',
};

const Typography = {
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  tabLabel: {
    fontSize: 12,
  },
};

const Spacing = {
  padding: 16,
  margin: 16,
};

// Dummy screen components
const SplashScreen = ({ navigation }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Splash Screen</Text>
    <Button title="Continue" onPress={() => navigation.navigate('LanguageSelect')} />
  </View>
);

const LanguageSelectScreen = ({ navigation }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Language Select</Text>
    <Button title="Continue" onPress={() => navigation.navigate('CreateWallet')} />
  </View>
);

const CreateWalletScreen = ({ navigation }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Create Wallet</Text>
    <Button title="Continue" onPress={() => navigation.navigate('BackupVerify')} />
  </View>
);

const ImportWalletScreen = ({ navigation }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Import Wallet</Text>
    <Button title="Continue" onPress={() => navigation.navigate('BackupVerify')} />
  </View>
);

const BackupVerifyScreen = ({ navigation }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Backup Verify</Text>
    <Button title="Continue" onPress={() => navigation.navigate('SecuritySetup')} />
  </View>
);

const SecuritySetupScreen = ({ navigation }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Security Setup</Text>
    <Button title="Finish Setup" onPress={() => navigation.navigate('MainTabs')} />
  </View>
);

const HomeScreen = ({ navigation }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Home Screen</Text>
    <Button title="Open QR Scanner" onPress={() => navigation.navigate('QRScanner')} />
  </View>
);

const MarketScreen = () => (
  <View style={styles.container}>
    <Text style={styles.title}>Market Screen</Text>
  </View>
);

const BrowserScreen = () => (
  <View style={styles.container}>
    <Text style={styles.title}>Browser Screen</Text>
  </View>
);

const ActivityScreen = () => (
  <View style={styles.container}>
    <Text style={styles.title}>Activity Screen</Text>
  </View>
);

const SettingsScreen = ({ navigation }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Settings Screen</Text>
    <Button title="Open WalletConnect" onPress={() => navigation.navigate('WalletConnectModal')} />
  </View>
);

const QRScannerScreen = () => (
  <View style={styles.container}>
    <Text style={styles.title}>QR Scanner</Text>
  </View>
);

const ConfirmTxScreen = () => (
  <View style={styles.container}>
    <Text style={styles.title}>Confirm Transaction</Text>
  </View>
);

const WalletConnectModalScreen = () => (
  <View style={styles.container}>
    <Text style={styles.title}>WalletConnect Modal</Text>
  </View>
);

// Stack Navigators
const OnboardingStack = createStackNavigator();
const OnboardingStackScreen = () => (
  <OnboardingStack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: Colors.background,
        shadowColor: Colors.border,
      },
      headerTintColor: Colors.textPrimary,
      headerTitleStyle: Typography.headerTitle,
      cardStyle: { backgroundColor: Colors.background },
    }}
  >
    <OnboardingStack.Screen 
      name="Splash" 
      component={SplashScreen}
      options={{ headerShown: false }}
    />
    <OnboardingStack.Screen 
      name="LanguageSelect" 
      component={LanguageSelectScreen}
      options={{ title: 'Select Language' }}
    />
    <OnboardingStack.Screen 
      name="CreateWallet" 
      component={CreateWalletScreen}
      options={{ title: 'Create Wallet' }}
    />
    <OnboardingStack.Screen 
      name="ImportWallet" 
      component={ImportWalletScreen}
      options={{ title: 'Import Wallet' }}
    />
    <OnboardingStack.Screen 
      name="BackupVerify" 
      component={BackupVerifyScreen}
      options={{ title: 'Backup Verification' }}
    />
    <OnboardingStack.Screen 
      name="SecuritySetup" 
      component={SecuritySetupScreen}
      options={{ title: 'Security Setup' }}
    />
  </OnboardingStack.Navigator>
);

// Main Tabs Navigator
const MainTabs = createBottomTabNavigator();
const MainTabsScreen = () => (
  <MainTabs.Navigator
    screenOptions={{
      tabStyle: {
        backgroundColor: Colors.background,
      },
      labelStyle: Typography.tabLabel,
      activeTintColor: Colors.primary,
      inactiveTintColor: Colors.textSecondary,
      headerStyle: {
        backgroundColor: Colors.background,
        shadowColor: Colors.border,
      },
      headerTintColor: Colors.textPrimary,
      headerTitleStyle: Typography.headerTitle,
    }}
  >
    <MainTabs.Screen 
      name="Home" 
      component={HomeScreen}
      options={{ title: 'Home' }}
    />
    <MainTabs.Screen 
      name="Market" 
      component={MarketScreen}
      options={{ title: 'Market' }}
    />
    <MainTabs.Screen 
      name="Browser" 
      component={BrowserScreen}
      options={{ title: 'Browser' }}
    />
    <MainTabs.Screen 
      name="Activity" 
      component={ActivityScreen}
      options={{ title: 'Activity' }}
    />
    <MainTabs.Screen 
      name="Settings" 
      component={SettingsScreen}
      options={{ title: 'Settings' }}
    />
  </MainTabs.Navigator>
);

// Modal Stack Navigator
const ModalStack = createStackNavigator();
const ModalStackScreen = () => (
  <ModalStack.Navigator
    mode="modal"
    screenOptions={{
      headerStyle: {
        backgroundColor: Colors.background,
        shadowColor: Colors.border,
      },
      headerTintColor: Colors.textPrimary,
      headerTitleStyle: Typography.headerTitle,
      cardStyle: { backgroundColor: Colors.background },
    }}
  >
    <ModalStack.Screen 
      name="QRScanner" 
      component={QRScannerScreen}
      options={{ title: 'QR Scanner' }}
    />
    <ModalStack.Screen 
      name="ConfirmTx" 
      component={ConfirmTxScreen}
      options={{ title: 'Confirm Transaction' }}
    />
    <ModalStack.Screen 
      name="WalletConnectModal" 
      component={WalletConnectModalScreen}
      options={{ title: 'WalletConnect' }}
    />
  </ModalStack.Navigator>
);

// Root Stack Navigator
const RootStack = createStackNavigator();
const AppNavigator = () => {
  return (
    <RootStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.background,
          shadowColor: Colors.border,
        },
        headerTintColor: Colors.textPrimary,
        headerTitleStyle: Typography.headerTitle,
        cardStyle: { backgroundColor: Colors.background },
      }}
    >
      <RootStack.Screen 
        name="OnboardingStack" 
        component={OnboardingStackScreen}
        options={{ headerShown: false }}
      />
      <RootStack.Screen 
        name="MainTabs" 
        component={MainTabsScreen}
        options={{ headerShown: false }}
      />
      <RootStack.Screen 
        name="ModalStack" 
        component={ModalStackScreen}
        options={{ headerShown: false, presentation: 'modal' }}
      />
    </RootStack.Navigator>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.padding,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: Spacing.margin,
    color: Colors.textPrimary,
  },
});

export default AppNavigator;