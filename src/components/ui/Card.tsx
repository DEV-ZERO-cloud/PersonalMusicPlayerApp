import React, { useState } from 'react';
import { Pressable, PressableProps, StyleSheet, ViewStyle } from 'react-native';
import { Box } from './Box';
import { useTheme, mergeStyles } from '../../hooks/useTheme';
import { spacing, shadows } from '../../constants/design';

type CardVariant = 'default' | 'elevated' | 'outlined' | 'filled';
type CardSize = 'sm' | 'md' | 'lg';

interface CardProps extends Omit<PressableProps, 'children' | 'style'> {
  children: React.ReactNode;
  variant?: CardVariant;
  size?: CardSize;
  padding?: keyof typeof spacing | number;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
  style?: ViewStyle;
}

const variantStyles: Record<CardVariant, { bg: string; border: string; pressedBg: string; disabledBg: string; shadow?: keyof typeof shadows }> = {
  default: { bg: 'surface', border: 'transparent', pressedBg: 'surfaceHigh', disabledBg: 'surface' },
  elevated: { bg: 'surface', border: 'transparent', pressedBg: 'surfaceHigh', disabledBg: 'surface', shadow: 'md' },
  outlined: { bg: 'surface', border: 'border', pressedBg: 'surfaceHigh', disabledBg: 'surface' },
  filled: { bg: 'surfaceHigh', border: 'transparent', pressedBg: 'surfaceContainer', disabledBg: 'surfaceHigh' },
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      children,
      variant = 'default',
      padding = 4,
      onPress,
      disabled = false,
      style,
      testID,
      accessibilityLabel,
      ...props
    },
    ref
  ) => {
    const { colors, spacing, shadows } = useTheme();
    const [pressed, setPressed] = useState(false);

    const v = variantStyles[variant];
    const isDisabled = disabled;

    const bgColor = isDisabled
      ? colors[v.disabledBg]
      : pressed && onPress
      ? colors[v.pressedBg]
      : colors[v.bg];

    const borderColor = isDisabled ? colors.borderSubtle : colors[v.border];

    const containerStyle: ViewStyle = {
      backgroundColor: bgColor,
      borderWidth: variant === 'outlined' ? 1 : 0,
      borderColor,
      borderRadius: 16,
      ...(v.shadow ? shadows[v.shadow] : {}),
      opacity: isDisabled ? 0.6 : 1,
    };

    const paddingValue = typeof padding === 'string' ? spacing[padding] : padding;

    const handlePressIn = () => !isDisabled && onPress && setPressed(true);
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
        accessibilityState={{ disabled: isDisabled }}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        style={({ pressed: pressablePressed }) => mergeStyles(containerStyle, pressablePressed && onPress && !isDisabled && { backgroundColor: colors[v.pressedBg] }, style)}
        {...props}
      >
        <Box p={paddingValue}>{children}</Box>
      </Pressable>
    );
  }
);

Card.displayName = 'Card';

import { BoxProps } from './Box';

export const CardHeader = ({ children, ...props }: BoxProps) => <Box {...props}>{children}</Box>;
export const CardContent = ({ children, ...props }: BoxProps) => <Box {...props}>{children}</Box>;
export const CardFooter = ({ children, ...props }: BoxProps) => <Box row center gap={3} {...props}>{children}</Box>;