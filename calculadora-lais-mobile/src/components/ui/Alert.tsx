import React, { ReactNode } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type AlertVariant = 'info' | 'success' | 'warning' | 'error';

interface AlertProps {
  title?: string;
  message: string | ReactNode;
  variant?: AlertVariant;
  style?: ViewStyle;
}

const ICONS: Record<AlertVariant, keyof typeof Ionicons.glyphMap> = {
  info: 'information-circle',
  success: 'checkmark-circle',
  warning: 'warning',
  error: 'alert-circle',
};

const COLORS: Record<AlertVariant, { bg: string; border: string; text: string; icon: string }> = {
  info: {
    bg: '#EFF6FF',
    border: '#BFDBFE',
    text: '#1E40AF',
    icon: '#3B82F6',
  },
  success: {
    bg: '#F0FDF4',
    border: '#BBF7D0',
    text: '#166534',
    icon: '#22C55E',
  },
  warning: {
    bg: '#FFFBEB',
    border: '#FDE68A',
    text: '#92400E',
    icon: '#F59E0B',
  },
  error: {
    bg: '#FEF2F2',
    border: '#FECACA',
    text: '#991B1B',
    icon: '#EF4444',
  },
};

export function Alert({
  title,
  message,
  variant = 'info',
  style,
}: AlertProps) {
  const colors = COLORS[variant];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <View style={styles.iconContainer}>
        <Ionicons name={ICONS[variant]} size={24} color={colors.icon} />
      </View>
      <View style={styles.content}>
        {title && (
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        )}
        {typeof message === 'string' ? (
          <Text style={[styles.message, { color: colors.text }]}>{message}</Text>
        ) : (
          message
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  iconContainer: {
    marginRight: 12,
    paddingTop: 2,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
});
