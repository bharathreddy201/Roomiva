import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

interface BadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'default';
  size?: 'sm' | 'md';
}

const variantColors = {
  success: { bg: 'rgba(16, 185, 129, 0.15)', text: colors.success },
  warning: { bg: 'rgba(245, 158, 11, 0.15)', text: colors.warning },
  danger: { bg: 'rgba(239, 68, 68, 0.15)', text: colors.danger },
  info: { bg: 'rgba(59, 130, 246, 0.15)', text: colors.info },
  default: { bg: 'rgba(148, 163, 184, 0.15)', text: colors.dark[400] },
};

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'default', size = 'sm' }) => {
  const colorSet = variantColors[variant];

  return (
    <View style={[styles.badge, { backgroundColor: colorSet.bg }, size === 'md' && styles.md]}>
      <Text style={[styles.text, { color: colorSet.text }, size === 'md' && styles.textMd]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  md: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  textMd: {
    fontSize: 13,
  },
});
