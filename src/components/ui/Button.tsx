import React, { useState } from 'react';
import { Pressable, PressableProps, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Box } from './Box';
import { TextComponent } from './Text';
import { useTheme, mergeStyles } from '../../hooks/useTheme';
import { ActivityIndicator } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  iconOnly?: boolean;
  testID?: string;
  style?: ViewStyle;
}

const variantStyles: Record<ButtonVariant, { bg: string; border: string; text: string; pressedBg: string; disabledBg: string; disabledText: string }> = {
  primary: {
    bg: 'primary',
    border: 'transparent',
    text: 'onPrimary',
    pressedBg: 'primaryContainer',
    disabledBg: 'surfaceContainer',
    disabledText: 'muted',
  },
  secondary: {
    bg: 'surfaceHigh',
    border: 'border',
    text: 'white',
    pressedBg: 'surfaceContainer',
    disabledBg: 'surface',
    disabledText: 'muted',
  },
  ghost: {
    bg: 'transparent',
    border: 'transparent',
    text: 'primary',
    pressedBg: 'pressed',
    disabledBg: 'transparent',
    disabledText: 'muted',
  },
  danger: {
    bg: 'danger',
    border: 'transparent',
    text: 'white',
    pressedBg: 'dangerContainer',
    disabledBg: 'surfaceContainer',
    disabledText: 'muted',
  },
  outline: {
    bg: 'transparent',
    border: 'primary',
    text: 'primary',
    pressedBg: 'pressed',
    disabledBg: 'transparent',
    disabledText: 'muted',
  },
};

const sizeStyles: Record<ButtonSize, { px: number; py: number; height: number; gap: number; fontSize: number; iconSize: number; borderRadius: number }> = {
  sm: { px: 12, py: 6, height: 32, gap: 6, fontSize: 11, iconSize: 14, borderRadius: 9999 },
  md: { px: 16, py: 10, height: 40, gap: 8, fontSize: 13, iconSize: 16, borderRadius: 9999 },
  lg: { px: 20, py: 12, height: 48, gap: 10, fontSize: 15, iconSize: 18, borderRadius: 9999 },
  xl: { px: 24, py: 14, height: 56, gap: 12, fontSize: 17, iconSize: 20, borderRadius: 9999 },
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      iconOnly = false,
      onPress,
      style,
      testID,
      accessibilityLabel,
      ...props
    },
    ref
  ) => {
    const { colors, spacing, radius } = useTheme();
    const [pressed, setPressed] = useState(false);

    const v = variantStyles[variant];
    const s = sizeStyles[size];
    const isDisabled = disabled || loading;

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
      borderWidth: variant === 'outline' || variant === 'secondary' ? 1 : 0,
      borderColor,
      width: fullWidth ? '100%' : undefined,
      opacity: isDisabled ? 0.6 : 1,
    };

    const contentStyle: TextStyle = {
      fontSize: s.fontSize,
      fontWeight: '700',
      letterSpacing: 0.1,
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
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        testID={testID}
        style={({ pressed: pressablePressed }) => mergeStyles(containerStyle, pressablePressed && !isDisabled && { backgroundColor: colors[v.pressedBg] }, style)}
        {...props}
      >
        {loading ? (
          <ActivityIndicator size="small" color={textColor} />
        ) : (
          <>
            {leftIcon && !iconOnly && <Box width={s.iconSize} height={s.iconSize} center>{leftIcon}</Box>}
            <TextComponent style={contentStyle}>{children}</TextComponent>
            {rightIcon && !iconOnly && <Box width={s.iconSize} height={s.iconSize} center>{rightIcon}</Box>}
            {iconOnly && (leftIcon || rightIcon) && <Box center>{leftIcon || rightIcon}</Box>}
          </>
        )}
      </Pressable>
    );
  }
);

Button.displayName = 'Button';

export const PrimaryButton = ({ children, ...props }: Omit<ButtonProps, 'variant'>) => (
  <Button variant="primary" {...props}>{children}</Button>
);
export const SecondaryButton = ({ children, ...props }: Omit<ButtonProps, 'variant'>) => (
  <Button variant="secondary" {...props}>{children}</Button>
);
export const GhostButton = ({ children, ...props }: Omit<ButtonProps, 'variant'>) => (
  <Button variant="ghost" {...props}>{children}</Button>
);
export const DangerButton = ({ children, ...props }: Omit<ButtonProps, 'variant'>) => (
  <Button variant="danger" {...props}>{children}</Button>
);
export const OutlineButton = ({ children, ...props }: Omit<ButtonProps, 'variant'>) => (
  <Button variant="outline" {...props}>{children}</Button>
);