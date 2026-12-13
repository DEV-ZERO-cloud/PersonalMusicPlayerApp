import React, { useState } from 'react';
import { Image, ImageSourcePropType, ViewStyle, StyleSheet } from 'react-native';
import { Box } from './Box';
import { useTheme } from '../../hooks/useTheme';

type AlbumArtSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | number;

interface AlbumArtProps {
  source?: ImageSourcePropType;
  size?: AlbumArtSize;
  borderRadius?: keyof typeof radius | number;
  fallback?: React.ReactNode;
  onLoad?: () => void;
  onError?: () => void;
  loading?: boolean;
  testID?: string;
  style?: ViewStyle;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  blurRadius?: number;
}

const sizeMap: Record<string, number> = {
  xs: 24,
  sm: 32,
  md: 48,
  lg: 64,
  xl: 96,
  xxl: 128,
};

export const AlbumArt = React.forwardRef<HTMLImageElement, AlbumArtProps>(
  (
    {
      source,
      size = 'md',
      borderRadius = 'md',
      fallback,
      onLoad,
      onError,
      loading = false,
      testID,
      style,
      resizeMode = 'cover',
      blurRadius = 0,
    },
    ref
  ) => {
    const { colors, radius, spacing } = useTheme();
    const [imageError, setImageError] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    const dimension = typeof size === 'string' ? sizeMap[size] ?? 48 : size;
    const radiusValue = typeof borderRadius === 'string' ? radius[borderRadius as keyof typeof radius] ?? 12 : borderRadius;

    const containerStyle: ViewStyle = {
      width: dimension,
      height: dimension,
      borderRadius: radiusValue,
      overflow: 'hidden',
      backgroundColor: colors.surfaceContainer,
    };

    const imageStyle: ViewStyle = {
      width: '100%',
      height: '100%',
      opacity: imageLoaded ? 1 : 0,
    };

    const shimmerStyle: ViewStyle = {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.skeletonBase,
    };

    const handleLoad = () => {
      setImageLoaded(true);
      onLoad?.();
    };

    const handleError = () => {
      setImageError(true);
      onError?.();
    };

    if (loading || (!source && !fallback)) {
      return (
        <Box style={[containerStyle, style]} testID={testID}>
          <Box style={shimmerStyle} />
        </Box>
      );
    }

    if (imageError || !source) {
      return (
        <Box style={[containerStyle, style]} testID={testID} center bg="surfaceContainer">
          {fallback || (
            <Box center style={{ width: dimension * 0.5, height: dimension * 0.5 }}>
              <TextComponent variant="labelSmall" color="muted">♪</TextComponent>
            </Box>
          )}
        </Box>
      );
    }

    return (
      <Box style={[containerStyle, style]} testID={testID}>
        <Image
          ref={ref as any}
          source={source}
          style={imageStyle}
          resizeMode={resizeMode}
          blurRadius={blurRadius}
          onLoad={handleLoad}
          onError={handleError}
          fadeDuration={200}
        />
        {!imageLoaded && <Box style={shimmerStyle} />}
      </Box>
    );
  }
);

AlbumArt.displayName = 'AlbumArt';

export const AlbumArtWithOverlay = ({
  source,
  size = 'md',
  borderRadius = 'md',
  overlay,
  overlayPosition = 'bottom-right',
  ...props
}: AlbumArtProps & {
  overlay?: React.ReactNode;
  overlayPosition?: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}) => {
  const { radius } = useTheme();
  const dimension = typeof size === 'string' ? sizeMap[size] ?? 48 : size;
  const radiusValue = typeof borderRadius === 'string' ? radius[borderRadius as keyof typeof radius] ?? 12 : borderRadius;

  const positionStyles: Record<string, ViewStyle> = {
    center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
    'top-left': { top: 4, left: 4 },
    'top-right': { top: 4, right: 4 },
    'bottom-left': { bottom: 4, left: 4 },
    'bottom-right': { bottom: 4, right: 4 },
  };

  return (
    <Box relative style={{ width: dimension, height: dimension }}>
      <AlbumArt source={source} size={size} borderRadius={borderRadius} {...props} />
      {overlay && (
        <Box absolute style={positionStyles[overlayPosition]}>{overlay}</Box>
      )}
    </Box>
  );
};