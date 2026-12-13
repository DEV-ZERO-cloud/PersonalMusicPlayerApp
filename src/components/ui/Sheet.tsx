import React, { useEffect, useRef } from 'react';
import { View, ViewStyle, StyleSheet, Animated, Easing, Dimensions, Platform, Keyboard } from 'react-native';
import { Box } from './Box';
import { TextComponent } from './Text';
import { IconButton } from './IconButton';
import { useTheme } from '../../hooks/useTheme';
import { BlurView } from 'expo-blur';

const { height: screenHeight } = Dimensions.get('window');

type SheetSize = 'small' | 'medium' | 'large' | 'full' | number;
type SnapPoint = number | 'auto';

interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  snapPoints?: SnapPoint[];
  defaultIndex?: number;
  handleHeight?: number;
  handleIndicator?: boolean;
  title?: string;
  subtitle?: string;
  showClose?: boolean;
  closeOnOverlayPress?: boolean;
  closeOnSwipeDown?: boolean;
  keyboardBehavior?: 'extend' | 'resize' | 'none';
  testID?: string;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
}

const defaultSnapPoints: SnapPoint[] = ['auto', 0.5, 0.9];

export const Sheet = React.forwardRef<HTMLDivElement, SheetProps>(
  (
    {
      isOpen,
      onClose,
      children,
      snapPoints = defaultSnapPoints,
      defaultIndex = 1,
      handleHeight = 28,
      handleIndicator = true,
      title,
      subtitle,
      showClose = false,
      closeOnOverlayPress = true,
      closeOnSwipeDown = true,
      keyboardBehavior = 'extend',
      testID,
      style,
      contentStyle,
    },
    ref
  ) => {
    const { colors, spacing, radius, shadows, transitions } = useTheme();
    const [animatedPosition, setAnimatedPosition] = useRef(new Animated.Value(screenHeight)).current;
    const [currentSnapIndex, setCurrentSnapIndex] = useState(defaultIndex);
    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => closeOnSwipeDown,
        onMoveShouldSetPanResponder: () => closeOnSwipeDown,
        onPanResponderGrant: () => {
          animatedPosition.stopAnimation();
        },
        onPanResponderMove: (_, gesture) => {
          const newPosition = animatedPosition._value + gesture.dy;
          if (newPosition > 0) {
            animatedPosition.setValue(newPosition);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          const velocity = gesture.vy;
          const currentPos = animatedPosition._value;
          const snapHeights = snapPoints.map((p) => (typeof p === 'number' ? p * screenHeight : screenHeight * 0.1));
          const targetIndex = snapHeights.findIndex((h) => currentPos < h + (snapHeights[1] - snapHeights[0]) / 2);
          const targetPos = targetIndex >= 0 ? snapHeights[targetIndex] : snapHeights[snapHeights.length - 1];

          if (velocity > 500 || (velocity > 100 && currentPos > screenHeight * 0.3)) {
            onClose();
            return;
          }

          Animated.timing(animatedPosition, {
            toValue: targetPos,
            duration: 250,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }).start(() => {
            setCurrentSnapIndex(targetIndex);
          });
        },
      })
    ).current;

    useEffect(() => {
      if (isOpen) {
        const targetHeight = typeof snapPoints[defaultIndex] === 'number'
          ? snapPoints[defaultIndex] * screenHeight
          : screenHeight * 0.1;
        Animated.timing(animatedPosition, {
          toValue: targetHeight,
          duration: 350,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      } else {
        Animated.timing(animatedPosition, {
          toValue: screenHeight,
          duration: 250,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }).start(() => {
          setCurrentSnapIndex(defaultIndex);
        });
      }
    }, [isOpen]);

    const handleOverlayPress = () => closeOnOverlayPress && onClose();

    const handleKeyboardShow = () => {
      if (keyboardBehavior === 'resize') {
        // Handled by KeyboardAvoidingView
      }
    };

    useEffect(() => {
      const showSub = Keyboard.addListener('keyboardDidShow', handleKeyboardShow);
      return () => showSub.remove();
    }, []);

    if (!isOpen && animatedPosition._value === screenHeight) {
      return null;
    }

    const maxHeight = snapPoints[snapPoints.length - 1];
    const maxHeightValue = typeof maxHeight === 'number' ? maxHeight * screenHeight : screenHeight * 0.9;
    const contentHeight = screenHeight - maxHeightValue;

    return (
      <View
        ref={ref as any}
        style={StyleSheet.absoluteFill}
        pointerEvents={isOpen ? 'box-none' : 'none'}
        testID={testID}
      >
        <Animated.View
          style={{
            ...StyleSheet.absoluteFillObject,
            backgroundColor: colors.overlay,
            opacity: animatedPosition.interpolate({
              inputRange: [screenHeight, screenHeight * 0.5],
              outputRange: [0, 1],
              extrapolate: 'clamp',
            }),
          }}
          onTouchStart={handleOverlayPress}
        />
        <Animated.View
          {...panResponder.panHandlers}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            transform: [{ translateY: animatedPosition }],
            zIndex: 500,
          }}
        >
          <BlurView
            intensity={80}
            style={{
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              overflow: 'hidden',
              backgroundColor: colors.overlayStrong,
              maxHeight: maxHeightValue,
              minHeight: handleHeight,
              ...shadows.xl,
            }}
          >
            <Box
              style={{
                maxHeight: maxHeightValue,
                minHeight: handleHeight,
                ...contentStyle,
              }}
            >
              <Box px={4} py={2} row center>
                {handleIndicator && (
                  <Box
                    width={36}
                    height={4}
                    borderRadius="full"
                    bg="border"
                    style={{ marginBottom: title ? 0 : 4 }}
                  />
                )}
              </Box>
              {(title || showClose) && (
                <Box px={4} py={2} row justifyContent="between">
                  <Box>
                    {title && <TextComponent variant="headlineSmall">{title}</TextComponent>}
                    {subtitle && <TextComponent variant="bodySmall" color="muted">{subtitle}</TextComponent>}
                  </Box>
                  {showClose && (
                    <IconButton
                      variant="ghost"
                      size="md"
                      icon={<TextComponent variant="labelMedium" style={{ fontSize: 22 }}>x</TextComponent>}
                      onPress={onClose}
                      label="Cerrar"
                    />
                  )}
                </Box>
              )}
              <Box flex={1} style={{ maxHeight: contentHeight }}>
                {children}
              </Box>
            </Box>
          </BlurView>
        </Animated.View>
      </View>
    );
  }
);

Sheet.displayName = 'Sheet';