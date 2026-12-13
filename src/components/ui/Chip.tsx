import React, { useState } from 'react';
import { Pressable, PressableProps, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Box } from './Box';
import { TextComponent } from './Text';
import { useTheme, mergeStyles } from '../../hooks/useTheme';

type ChipVariant = 'default' | 'selected' | 'outline' | 'tinted' | 'ghost';
type ChipSize = 'sm' | 'md' | 'lg';

interface ChipProps extends Omit<PressableProps, 'children' | 'style'> {
  children: React.ReactNode;
  variant?: ChipVariant;
  size?: ChipSize;
  selected?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onPress?: () => void;
  testID?: string;
  style?: ViewStyle;
}

const sizeStyles: Record<ChipSize, { px: number; py: number; height: number; gap: number; fontSize: number; iconSize: number; borderRadius: number }> = {
  sm: { px: 10, py: 4, height: 28, gap: 4, fontSize: 10, iconSize: 12, borderRadius: 9999 },
  md: { px: 14, py: 6, height: 34, gap: 6, fontSize: 12, iconSize: 14, borderRadius: 9999 },
  lg: { px: 18, py: 8, height: 40, gap: 8, fontSize: 13, iconSize: 16, borderRadius: 9999 },
};

const variantStyles: Record<ChipVariant, { bg: string; border: string; text: string; pressedBg: string; disabledBg: string; disabledText: string }> = {
  default: {
    bg: 'surface',
    border: 'transparent',
    text: 'mutedLight',
    pressedBg: 'surfaceHigh',
    disabledBg: 'surface',
    disabledText: 'muted',
  },
  selected: {
    bg: 'white',
    border: 'transparent',
    text: 'bg',
    pressedBg: 'pressed',
    disabledBg: 'surfaceContainer',
    disabledText: 'muted',
  },
  outline: {
    bg: 'transparent',
    border: 'border',
    text: 'white',
    pressedBg: 'pressed',
    disabledBg: 'transparent',
    disabledText: 'muted',
  },
  tinted: {
    bg: 'primaryContainer',
    border: 'transparent',
    text: 'primary',
    pressedBg: 'primary',
    disabledBg: 'surfaceContainer',
    disabledText: 'muted',
  },
  ghost: {
    bg: 'transparent',
    border: 'transparent',
    text: 'mutedLight',
    pressedBg: 'pressed',
    disabledBg: 'transparent',
    disabledText: 'muted',
  },
};

export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  (
    {
      children,
      variant = 'default',
      size = 'md',
      selected = false,
      disabled = false,
      leftIcon,
      rightIcon,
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
    const effectiveVariant = selected ? 'selected' : variant;
    const v = variantStyles[effectiveVariant];
    const isDisabled = disabled;

    const bgColor = isDisabled
      ? colors[v.disabledBg]
      : pressed
      ? colors[v.pressedBg]
      : colors[v.bg];

    const textColor = isDisabled ? colors[v.disabledText] : colors[v.text];
    const borderColor = isDisabled ? colors.borderSubtle : colors[v.border];

    const containerStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      height: s.height,
      paddingHorizontal: s.px,
      gap: s.gap,
      borderRadius: s.borderRadius,
      backgroundColor: bgColor,
      borderWidth: variant === 'outline' ? 1 : 0,
      borderColor,
      opacity: isDisabled ? 0.5 : 1,
    };

    const textStyle: TextStyle = {
      fontSize: s.fontSize,
      fontWeight: '600',
      letterSpacing: 0.5,
      color: textColor,
      lineHeight: s.fontSize * 1.2,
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
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityState={{ selected, disabled: isDisabled }}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        style={({ pressed: pressablePressed }) => mergeStyles(containerStyle, pressablePressed && !isDisabled && { backgroundColor: colors[v.pressedBg] }, style)}
        {...props}
      >
        {leftIcon && <Box width={s.iconSize} height={s.iconSize} center>{leftIcon}</Box>}
        <TextComponent style={textStyle}>{children}</TextComponent>
        {rightIcon && <Box width={s.iconSize} height={s.iconSize} center>{rightIcon}</Box>}
      </Pressable>
    );
  }
);

Chip.displayName = 'Chip';