import React, { useState } from 'react';
import { Pressable, PressableProps, StyleSheet, ViewStyle, ActivityIndicator } from 'react-native';
import { Box } from './Box';
import { TextComponent } from './Text';
import { useTheme, mergeStyles } from '../../hooks/useTheme';

type IconButtonVariant = 'filled' | 'outlined' | 'ghost' | 'tinted';
type IconButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface IconButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  icon: React.ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  label?: string;
  loading?: boolean;
  disabled?: boolean;
  badge?: number | string;
  testID?: string;
  style?: ViewStyle;
}

const sizeStyles: Record<IconButtonSize, { size: number; iconSize: number; borderRadius: number }> = {
  sm: { size: 32, iconSize: 16, borderRadius: 16 },
  md: { size: 40, iconSize: 20, borderRadius: 20 },
  lg: { size: 48, iconSize: 24, borderRadius: 24 },
  xl: { size: 56, iconSize: 28, borderRadius: 28 },
};

const variantStyles: Record<IconButtonVariant, { bg: string; pressedBg: string; disabledBg: string; iconColor: string; disabledIcon: string }> = {
  filled: {
    bg: 'surfaceHigh',
    pressedBg: 'surfaceContainer',
    disabledBg: 'surface',
    iconColor: 'white',
    disabledIcon: 'muted',
  },
  outlined: {
    bg: 'transparent',
    pressedBg: 'pressed',
    disabledBg: 'transparent',
    iconColor: 'white',
    disabledIcon: 'muted',
  },
  ghost: {
    bg: 'transparent',
    pressedBg: 'pressed',
    disabledBg: 'transparent',
    iconColor: 'mutedLight',
    disabledIcon: 'muted',
  },
  tinted: {
    bg: 'primaryContainer',
    pressedBg: 'primary',
    disabledBg: 'surfaceContainer',
    iconColor: 'primary',
    disabledIcon: 'muted',
  },
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      variant = 'filled',
      size = 'md',
      label,
      loading = false,
      disabled = false,
      badge,
      onPress,
      style,
      testID,
      accessibilityLabel,
      ...props
    },
    ref
  ) => {
    const { colors } = useTheme();
    const [pressed, setPressed] = useState(false);

    const s = sizeStyles[size];
    const v = variantStyles[variant];
    const isDisabled = disabled || loading;

    const bgColor = isDisabled
      ? colors[v.disabledBg]
      : pressed
      ? colors[v.pressedBg]
      : colors[v.bg];

    const iconColor = isDisabled ? colors[v.disabledIcon] : colors[v.iconColor];
    const borderWidth = variant === 'outlined' ? 1 : 0;
    const borderColor = variant === 'outlined' ? (isDisabled ? colors.borderSubtle : colors.border) : 'transparent';

    const containerStyle: ViewStyle = {
      width: s.size,
      height: s.size,
      borderRadius: s.borderRadius,
      backgroundColor: bgColor,
      borderWidth,
      borderColor,
      alignItems: 'center',
      justifyContent: 'center',
      opacity: isDisabled ? 0.5 : 1,
    };

    const handlePressIn = () => !isDisabled && setPressed(true);
    const handlePressOut = () => setPressed(false);
    const handlePress = () => !isDisabled && onPress?.();

    return (
      <Pressable
        ref={ref as any}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={label || accessibilityLabel}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        testID={testID}
        style={({ pressed: pressablePressed }) => mergeStyles(containerStyle, pressablePressed && !isDisabled && { backgroundColor: colors[v.pressedBg] }, style)}
        {...props}
      >
        {loading ? (
          <Box center style={{ width: s.iconSize, height: s.iconSize }}>
            <ActivityIndicator size="small" color={iconColor} />
          </Box>
        ) : (
          <Box center style={{ width: s.iconSize, height: s.iconSize }}>{icon}</Box>
        )}
        {badge !== undefined && badge !== '' && (
          <Box
            absolute
            top={-2}
            right={-2}
            minWidth={14}
            height={14}
            px={4}
            center
            bg="danger"
            borderRadius="full"
            borderWidth={2}
            borderColor="bg"
          >
            <TextComponent variant="labelSmall" color="white" style={{ fontSize: 9 }}>
              {badge > 99 ? '99+' : badge}
            </TextComponent>
          </Box>
        )}
      </Pressable>
    );
  }
);

IconButton.displayName = 'IconButton';