import React, { forwardRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  containerStyle?: ViewStyle;
  suffix?: string;
  required?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      hint,
      containerStyle,
      suffix,
      required,
      icon,
      style,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    const handleFocus = (e: any) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: any) => {
      setIsFocused(false);
      onBlur?.(e);
    };

    return (
      <View style={[styles.container, containerStyle]}>
        {label && (
          <Text style={styles.label}>
            {label}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
        )}
        <View style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          error && styles.inputWrapperError,
        ]}>
          {icon && (
            <View style={styles.iconContainer}>
              <Ionicons name={icon} size={20} color={isFocused ? '#0066CC' : '#9CA3AF'} />
            </View>
          )}
          <TextInput
            ref={ref}
            style={[
              styles.input,
              icon && styles.inputWithIcon,
              suffix && styles.inputWithSuffix,
              style,
            ]}
            placeholderTextColor="#9CA3AF"
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...props}
          />
          {suffix && (
            <View style={[styles.suffixContainer, isFocused && styles.suffixContainerFocused]}>
              <Text style={styles.suffix}>{suffix}</Text>
            </View>
          )}
        </View>
        {error && <Text style={styles.error}>{error}</Text>}
        {hint && !error && <Text style={styles.hint}>{hint}</Text>}
      </View>
    );
  }
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
  },
  required: {
    color: '#EF4444',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  inputWrapperFocused: {
    borderColor: '#0066CC',
    borderWidth: 2,
  },
  inputWrapperError: {
    borderColor: '#EF4444',
  },
  iconContainer: {
    paddingLeft: 12,
  },
  input: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: 'transparent',
  },
  inputWithIcon: {
    paddingLeft: 8,
  },
  inputWithSuffix: {
    paddingRight: 0,
  },
  suffixContainer: {
    height: 44,
    paddingHorizontal: 12,
    backgroundColor: '#F3F4F6',
    borderLeftWidth: 1,
    borderColor: '#D1D5DB',
    borderTopRightRadius: 7,
    borderBottomRightRadius: 7,
    justifyContent: 'center',
  },
  suffixContainerFocused: {
    borderColor: '#0066CC',
  },
  suffix: {
    fontSize: 14,
    color: '#6B7280',
  },
  error: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
});
