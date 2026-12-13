import React from 'react';
import { View, ViewStyle, StyleSheet, Pressable } from 'react-native';
import { useTheme, mergeStyles } from '../../hooks/useTheme';

export interface BoxProps extends React.ComponentPropsWithoutRef<typeof View> {
  children?: React.ReactNode;
  p?: keyof typeof spacing | number;
  px?: keyof typeof spacing | number;
  py?: keyof typeof spacing | number;
  pt?: keyof typeof spacing | number;
  pb?: keyof typeof spacing | number;
  pl?: keyof typeof spacing | number;
  pr?: keyof typeof spacing | number;
  m?: keyof typeof spacing | number;
  mx?: keyof typeof spacing | number;
  my?: keyof typeof spacing | number;
  mt?: keyof typeof spacing | number;
  mb?: keyof typeof spacing | number;
  ml?: keyof typeof spacing | number;
  mr?: keyof typeof spacing | number;
  gap?: keyof typeof spacing | number;
  row?: boolean;
  column?: boolean;
  center?: boolean;
  stretch?: boolean;
  between?: boolean;
  around?: boolean;
  wrap?: boolean;
  grow?: number;
  shrink?: number;
  basis?: string | number;
  absolute?: boolean;
  relative?: boolean;
  inset?: number | string;
  top?: number | string;
  right?: number | string;
  bottom?: number | string;
  left?: number | string;
  zIndex?: number;
  overflow?: 'visible' | 'hidden' | 'scroll';
  bg?: keyof typeof colors | string;
  borderRadius?: keyof typeof radius | number;
  borderWidth?: number;
  borderColor?: keyof typeof colors | string;
  shadow?: keyof typeof shadows;
  opacity?: number;
  width?: number | string;
  height?: number | string;
  minWidth?: number | string;
  maxWidth?: number | string;
  minHeight?: number | string;
  maxHeight?: number | string;
  aspectRatio?: number;
  testID?: string;
  flex?: number;
  justifyContent?: ViewStyle['justifyContent'];
  alignItems?: ViewStyle['alignItems'];
  onPress?: () => void;
  flexDirection?: ViewStyle['flexDirection'];
}

const spacing = (useTheme() as any).spacing;
const colors = (useTheme() as any).colors;
const radius = (useTheme() as any).radius;
const shadows = (useTheme() as any).shadows;

const getValue = (val: keyof typeof spacing | number | undefined, fallback = 0) => {
  if (val === undefined) return fallback;
  return typeof val === 'string' ? spacing[val as keyof typeof spacing] ?? 0 : val;
};

const getColor = (val: keyof typeof colors | string | undefined) => {
  if (!val) return undefined;
  return colors[val as keyof typeof colors] ?? val;
};

const getRadius = (val: keyof typeof radius | number | undefined) => {
  if (val === undefined) return undefined;
  return typeof val === 'string' ? radius[val as keyof typeof radius] ?? 0 : val;
};

const getShadow = (val: keyof typeof shadows | undefined) => {
  if (!val) return undefined;
  return shadows[val];
};

export const Box = React.forwardRef<View, BoxProps>(
  (
    {
      children,
      p, px, py, pt, pb, pl, pr,
      m, mx, my, mt, mb, ml, mr,
      gap,
      row, column, center, stretch, between, around, wrap,
      grow, shrink, basis,
      absolute, relative, inset, top, right, bottom, left, zIndex,
      overflow,
      bg, borderRadius, borderWidth, borderColor,
      shadow, opacity,
      width, height, minWidth, maxWidth, minHeight, maxHeight, aspectRatio,
      style,
      testID,
      flex,
      justifyContent,
      alignItems,
      onPress,
      flexDirection,
      ...props
    },
    ref
  ) => {
    const { spacing: s, colors: c, radius: r, shadows: sh } = useTheme();

    const layoutStyle: ViewStyle = {
      flexDirection: flexDirection ?? (row ? 'row' : column ? 'column' : undefined),
      alignItems: alignItems ?? (center ? 'center' : stretch ? 'stretch' : undefined),
      justifyContent: justifyContent ?? (center ? 'center' : between ? 'space-between' : around ? 'space-around' : undefined),
      flexWrap: wrap ? 'wrap' : undefined,
      flexGrow: grow,
      flexShrink: shrink,
      flexBasis: basis,
      flex,
      gap: gap !== undefined ? getValue(gap) : undefined,
      position: absolute ? 'absolute' : relative ? 'relative' : undefined,
      top: top !== undefined ? top : inset !== undefined ? inset : undefined,
      right: right !== undefined ? right : inset !== undefined ? inset : undefined,
      bottom: bottom !== undefined ? bottom : inset !== undefined ? inset : undefined,
      left: left !== undefined ? left : inset !== undefined ? inset : undefined,
      zIndex,
      overflow,
      width,
      height,
      minWidth,
      maxWidth,
      minHeight,
      maxHeight,
      aspectRatio,
      opacity,
    };

    const spacingStyle: ViewStyle = {
      padding: p !== undefined ? getValue(p) : undefined,
      paddingHorizontal: px !== undefined ? getValue(px) : undefined,
      paddingVertical: py !== undefined ? getValue(py) : undefined,
      paddingTop: pt !== undefined ? getValue(pt) : undefined,
      paddingBottom: pb !== undefined ? getValue(pb) : undefined,
      paddingLeft: pl !== undefined ? getValue(pl) : undefined,
      paddingRight: pr !== undefined ? getValue(pr) : undefined,
      margin: m !== undefined ? getValue(m) : undefined,
      marginHorizontal: mx !== undefined ? getValue(mx) : undefined,
      marginVertical: my !== undefined ? getValue(my) : undefined,
      marginTop: mt !== undefined ? getValue(mt) : undefined,
      marginBottom: mb !== undefined ? getValue(mb) : undefined,
      marginLeft: ml !== undefined ? getValue(ml) : undefined,
      marginRight: mr !== undefined ? getValue(mr) : undefined,
    };

    const appearanceStyle: ViewStyle = {
      backgroundColor: getColor(bg),
      borderRadius: getRadius(borderRadius),
      borderWidth,
      borderColor: getColor(borderColor),
      ...getShadow(shadow),
    };

    const mergedStyle = mergeStyles(layoutStyle, spacingStyle, appearanceStyle, style);

    const Component = onPress ? Pressable : View;

    return (
      <Component ref={ref} style={mergedStyle} testID={testID} onPress={onPress} {...props}>
        {children}
      </Component>
    );
  }
);

Box.displayName = 'Box';

export const Flex = Box;
export const Row = ({ children, ...props }: BoxProps) => <Box row {...props}>{children}</Box>;
export const Column = ({ children, ...props }: BoxProps) => <Box column {...props}>{children}</Box>;
export const Center = ({ children, ...props }: BoxProps) => <Box center {...props}>{children}</Box>;