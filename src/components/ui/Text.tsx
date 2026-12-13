import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';
import { useTheme, mergeStyles } from '../../hooks/useTheme';

type TypographyVariant = keyof typeof typography;

interface TextProps extends React.ComponentPropsWithoutRef<typeof Text> {
  children: React.ReactNode;
  variant?: TypographyVariant;
  color?: keyof typeof colors | string;
  opacity?: number;
  weight?: TextStyle['fontWeight'];
  italic?: boolean;
  uppercase?: boolean;
  lowercase?: boolean;
  capitalize?: boolean;
  underline?: boolean;
  lineThrough?: boolean;
  truncate?: boolean;
  numberOfLines?: number;
  selectable?: boolean;
  letterSpacing?: number;
  lineHeight?: number;
  fontSize?: number;
  mt?: number;
  mb?: number;
  ml?: number;
  mr?: number;
  textAlign?: TextStyle['textAlign'];
  style?: TextStyle;
}

const colors = (useTheme() as any).colors;
const typography = (useTheme() as any).typography;

const getColor = (val: keyof typeof colors | string | undefined) => {
  if (!val) return undefined;
  return colors[val as keyof typeof colors] ?? val;
};

const getVariantStyle = (variant: TypographyVariant | undefined): TextStyle => {
  if (!variant) return {};
  return typography[variant] as TextStyle;
};

export const TextComponent = React.forwardRef<Text, TextProps>(
  (
    {
      children,
      variant,
      color,
      opacity,
      weight,
      italic,
      uppercase,
      lowercase,
      capitalize,
      underline,
      lineThrough,
      truncate,
      numberOfLines,
      selectable,
      letterSpacing,
      lineHeight,
      fontSize,
      style,
      testID,
      ...props
    },
    ref
  ) => {
    const variantStyle = getVariantStyle(variant);
    const colorValue = getColor(color);

    const mergedStyle = mergeStyles(variantStyle, {
      color: colorValue,
      opacity,
      fontWeight: weight,
      fontStyle: italic ? 'italic' : undefined,
      textTransform: uppercase ? 'uppercase' : lowercase ? 'lowercase' : capitalize ? 'capitalize' : undefined,
      textDecorationLine: underline ? 'underline' : lineThrough ? 'line-through' : undefined,
      letterSpacing,
      lineHeight,
      fontSize,
    }, style);

    return (
      <Text
        ref={ref}
        style={mergedStyle}
        numberOfLines={truncate ? 1 : numberOfLines}
        selectable={selectable}
        testID={testID}
        {...props}
      >
        {children}
      </Text>
    );
  }
);

TextComponent.displayName = 'Text';

export const DisplayLarge = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="displayLarge" {...props}>{children}</TextComponent>
);
export const DisplayMedium = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="displayMedium" {...props}>{children}</TextComponent>
);
export const DisplaySmall = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="displaySmall" {...props}>{children}</TextComponent>
);
export const HeadlineLarge = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="headlineLarge" {...props}>{children}</TextComponent>
);
export const HeadlineMedium = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="headlineMedium" {...props}>{children}</TextComponent>
);
export const HeadlineSmall = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="headlineSmall" {...props}>{children}</TextComponent>
);
export const TitleLarge = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="titleLarge" {...props}>{children}</TextComponent>
);
export const TitleMedium = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="titleMedium" {...props}>{children}</TextComponent>
);
export const TitleSmall = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="titleSmall" {...props}>{children}</TextComponent>
);
export const BodyLarge = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="bodyLarge" {...props}>{children}</TextComponent>
);
export const BodyMedium = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="bodyMedium" {...props}>{children}</TextComponent>
);
export const BodySmall = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="bodySmall" {...props}>{children}</TextComponent>
);
export const LabelLarge = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="labelLarge" {...props}>{children}</TextComponent>
);
export const LabelMedium = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="labelMedium" {...props}>{children}</TextComponent>
);
export const LabelSmall = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="labelSmall" {...props}>{children}</TextComponent>
);
export const Eyebrow = ({ children, ...props }: Omit<TextProps, 'variant'>) => (
  <TextComponent variant="eyebrow" color="muted" {...props}>{children}</TextComponent>
);