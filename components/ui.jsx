import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Pressable
} from 'react-native';

// Design tokens
const tokens = {
  colors: {
    primary: '#007AFF',
    primaryDark: '#0056CC',
    background: '#FFFFFF',
    surface: '#F2F2F7',
    textPrimary: '#000000',
    textSecondary: '#8E8E93',
    border: '#C6C6C8',
    error: '#FF3B30',
    success: '#34C759',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
  },
  typography: {
    h1: {
      fontSize: 28,
      fontWeight: 'bold',
    },
    h2: {
      fontSize: 22,
      fontWeight: '600',
    },
    body: {
      fontSize: 16,
      fontWeight: '400',
    },
    caption: {
      fontSize: 14,
      fontWeight: '400',
      color: '#8E8E93',
    },
    button: {
      fontSize: 16,
      fontWeight: '600',
    },
  },
};

export const AppScreen = ({ title, children, right }) => {
  return (
    <SafeAreaView style={styles.appScreenContainer}>
      <View style={styles.appScreenHeader}>
        <Text style={styles.appScreenTitle}>{title}</Text>
        {right && <View>{right}</View>}
      </View>
      <View style={styles.appScreenContent}>
        {children}
      </View>
    </SafeAreaView>
  );
};

export const PrimaryButton = ({ label, onPress, style, icon }) => {
  return (
    <TouchableOpacity
      style={[styles.primaryButton, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {icon && <View style={styles.buttonIcon}>{icon}</View>}
      <Text style={styles.primaryButtonText}>{label}</Text>
    </TouchableOpacity>
  );
};

export const Card = ({ children, style }) => {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
};

export const TextField = ({ label, placeholder, value, onChangeText, secureTextEntry, right }) => {
  return (
    <View style={styles.textFieldContainer}>
      {label && <Text style={styles.textFieldLabel}>{label}</Text>}
      <View style={styles.textFieldInputContainer}>
        <TextInput
          style={styles.textFieldInput}
          placeholder={placeholder}
          placeholderTextColor={tokens.colors.textSecondary}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
        />
        {right && <View style={styles.textFieldRight}>{right}</View>}
      </View>
    </View>
  );
};

export const TokenRow = ({ symbol, name, amount, value, icon }) => {
  return (
    <View style={styles.tokenRow}>
      <View style={styles.tokenInfo}>
        {icon && <Image source={icon} style={styles.tokenIcon} />}
        <View style={styles.tokenText}>
          <Text style={styles.tokenSymbol}>{symbol}</Text>
          <Text style={styles.tokenName}>{name}</Text>
        </View>
      </View>
      <View style={styles.tokenAmounts}>
        <Text style={styles.tokenAmount}>{amount}</Text>
        <Text style={styles.tokenValue}>${value}</Text>
      </View>
    </View>
  );
};

export const SectionHeader = ({ title, actionLabel, onAction }) => {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderTitle}>{title}</Text>
      {actionLabel && (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionHeaderAction}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export const Keypad = ({ onKey }) => {
  const keys = [
    '1', '2', '3',
    '4', '5', '6',
    '7', '8', '9',
    '.', '0', '⌫'
  ];

  const handleKeyPress = (key) => {
    onKey?.(key);
  };

  return (
    <View style={styles.keypad}>
      {keys.map((key, index) => (
        <Pressable
          key={index}
          style={styles.keypadKey}
          onPress={() => handleKeyPress(key)}
        >
          <Text style={styles.keypadKeyText}>{key}</Text>
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  // AppScreen
  appScreenContainer: {
    flex: 1,
    backgroundColor: tokens.colors.background,
  },
  appScreenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border,
  },
  appScreenTitle: {
    ...tokens.typography.h2,
    color: tokens.colors.textPrimary,
  },
  appScreenContent: {
    flex: 1,
    padding: tokens.spacing.md,
  },

  // PrimaryButton
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: tokens.colors.primary,
    paddingVertical: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    borderRadius: tokens.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  primaryButtonText: {
    ...tokens.typography.button,
    color: 'white',
    textAlign: 'center',
  },
  buttonIcon: {
    marginRight: tokens.spacing.xs,
  },

  // Card
  card: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.borderRadius.md,
    padding: tokens.spacing.md,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },

  // TextField
  textFieldContainer: {
    marginBottom: tokens.spacing.md,
  },
  textFieldLabel: {
    ...tokens.typography.caption,
    marginBottom: tokens.spacing.xs,
    color: tokens.colors.textSecondary,
  },
  textFieldInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.border,
    borderRadius: tokens.borderRadius.sm,
    paddingHorizontal: tokens.spacing.sm,
  },
  textFieldInput: {
    flex: 1,
    paddingVertical: tokens.spacing.sm,
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
  },
  textFieldRight: {
    marginLeft: tokens.spacing.sm,
  },

  // TokenRow
  tokenRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.sm,
  },
  tokenInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tokenIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: tokens.spacing.sm,
  },
  tokenText: {
    marginLeft: tokens.spacing.sm,
  },
  tokenSymbol: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  tokenName: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },
  tokenAmounts: {
    alignItems: 'flex-end',
  },
  tokenAmount: {
    ...tokens.typography.body,
    fontWeight: '600',
    color: tokens.colors.textPrimary,
  },
  tokenValue: {
    ...tokens.typography.caption,
    color: tokens.colors.textSecondary,
  },

  // SectionHeader
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.sm,
  },
  sectionHeaderTitle: {
    ...tokens.typography.h2,
    color: tokens.colors.textPrimary,
  },
  sectionHeaderAction: {
    ...tokens.typography.caption,
    color: tokens.colors.primary,
  },

  // Keypad
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.borderRadius.md,
    padding: tokens.spacing.sm,
  },
  keypadKey: {
    width: '30%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    margin: tokens.spacing.xs,
    backgroundColor: tokens.colors.background,
    borderRadius: tokens.borderRadius.sm,
  },
  keypadKeyText: {
    ...tokens.typography.h2,
    color: tokens.colors.textPrimary,
  },
});