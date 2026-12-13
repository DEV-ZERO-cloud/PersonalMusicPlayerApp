import React, { useState, useRef } from 'react';
import { TextInput, TextInputProps, ViewStyle, TextStyle, StyleSheet } from 'react-native';
import { Box } from './Box';
import { TextComponent } from './Text';
import { Icon } from './Icons';
import { useTheme, mergeStyles } from '../../hooks/useTheme';

type InputSize = 'sm' | 'md' | 'lg';

interface InputProps extends Omit<TextInputProps, 'style' | 'onChangeText' | 'value'> {
  label?: string;
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  size?: InputSize;
  disabled?: boolean;
  readonly?: boolean;
  multiline?: boolean;
  maxLength?: number;
  showCharacterCount?: boolean;
  clearable?: boolean;
  testID?: string;
}

const sizeStyles: Record<InputSize, { height: number; paddingHorizontal: number; fontSize: number; iconSize: number; borderRadius: number }> = {
  sm: { height: 40, paddingHorizontal: 12, fontSize: 13, iconSize: 18, borderRadius: 8 },
  md: { height: 48, paddingHorizontal: 14, fontSize: 15, iconSize: 20, borderRadius: 12 },
  lg: { height: 56, paddingHorizontal: 16, fontSize: 17, iconSize: 22, borderRadius: 16 },
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      value,
      onChangeText,
      placeholder,
      error,
      helperText,
      leftIcon,
      rightIcon,
      size = 'md',
      disabled = false,
      readonly = false,
      multiline = false,
      maxLength,
      showCharacterCount = false,
      clearable = false,
      style,
      testID,
      accessibilityLabel,
      ...props
    },
    ref
  ) => {
    const { colors, spacing, typography } = useTheme();
    const [focused, setFocused] = useState(false);
    const inputRef = useRef<TextInput>(null);

    const s = sizeStyles[size];
    const hasError = !!error;
    const isDisabled = disabled || readonly;

    const borderColor = hasError
      ? colors.danger
      : focused
      ? colors.primary
      : isDisabled
      ? colors.borderSubtle
      : colors.border;

    const bgColor = isDisabled ? colors.surface : colors.surfaceHigh;
    const textColor = isDisabled ? colors.muted : colors.white;
    const placeholderColor = colors.muted;
    const labelColor = hasError ? colors.danger : focused ? colors.primary : colors.muted;

    const containerStyle: ViewStyle = {
      gap: 6,
      width: '100%',
    };

    const inputContainerStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      height: multiline ? undefined : s.height,
      minHeight: multiline ? 100 : s.height,
      paddingHorizontal: s.paddingHorizontal,
      backgroundColor: bgColor,
      borderRadius: s.borderRadius,
      borderWidth: 1,
      borderColor,
      gap: 10,
    };

    const inputStyle: TextStyle = {
      flex: 1,
      fontSize: s.fontSize,
      color: textColor,
      paddingVertical: multiline ? 12 : 0,
      minHeight: multiline ? 80 : undefined,
    };

    const handleChange = (text: string) => {
      if (maxLength && text.length > maxLength) return;
      onChangeText?.(text);
    };

    const handleClear = () => {
      onChangeText?.('');
      inputRef.current?.focus();
    };

    const focus = () => inputRef.current?.focus();
    const blur = () => inputRef.current?.blur();

    return (
      <Box style={containerStyle} testID={testID}>
        {label && (
          <TextComponent
            variant="labelSmall"
            color={labelColor}
            style={{ marginLeft: 2 }}
          >
            {label}
          </TextComponent>
        )}
        <Box style={inputContainerStyle} row center>
          {leftIcon && (
            <Box width={s.iconSize} height={s.iconSize} center opacity={isDisabled ? 0.5 : 1}>
              {leftIcon}
            </Box>
          )}
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={handleChange}
            placeholder={placeholder}
            placeholderTextColor={placeholderColor}
            editable={!readonly}
            disabled={disabled}
            multiline={multiline}
            maxLength={maxLength}
            style={inputStyle}
            selectionColor={colors.primary}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            accessibilityLabel={accessibilityLabel || label}
            accessibilityState={{ disabled: isDisabled, invalid: hasError }}
            {...props}
          />
          {clearable && value && !isDisabled && (
            <Icon
              name="x"
              size={s.iconSize}
              color="muted"
              onPress={handleClear}
              style={{ padding: 4 }}
            />
          )}
          {rightIcon && !clearable && (
            <Box width={s.iconSize} height={s.iconSize} center opacity={isDisabled ? 0.5 : 1}>
              {rightIcon}
            </Box>
          )}
        </Box>
        {(error || helperText || (showCharacterCount && maxLength)) && (
          <Box row justifyContent="between" px={2}>
            {error && <TextComponent variant="labelSmall" color="danger">{error}</TextComponent>}
            {helperText && !error && <TextComponent variant="labelSmall" color="muted">{helperText}</TextComponent>}
            {showCharacterCount && maxLength && !error && (
              <TextComponent variant="labelSmall" color="muted">
                {value.length}/{maxLength}
              </TextComponent>
            )}
          </Box>
        )}
      </Box>
    );
  }
);

Input.displayName = 'Input';

Input.Icon = ({ name, size = 20, color, ...props }: { name: string; size?: number; color?: string }) => {
  return (
    <Box center {...props}>
      <TextComponent style={{ fontSize: size, color }}>{name}</TextComponent>
    </Box>
  );
};