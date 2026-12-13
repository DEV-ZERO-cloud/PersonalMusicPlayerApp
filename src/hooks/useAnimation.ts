import { useRef, useEffect, useCallback } from 'react';
import { Animated, Easing, Dimensions, Platform } from 'react-native';

const { height: screenHeight } = Dimensions.get('window');

export function useSpring(value: number = 0, config?: { damping?: number; stiffness?: number; mass?: number }) {
  const animated = useRef(new Animated.Value(value)).current;
  const [, forceUpdate] = useRef(0);

  const start = useCallback((toValue: number, overrideConfig?: typeof config) => {
    Animated.spring(animated, {
      toValue,
      damping: overrideConfig?.damping ?? config?.damping ?? 20,
      stiffness: overrideConfig?.stiffness ?? config?.stiffness ?? 180,
      mass: overrideConfig?.mass ?? config?.mass ?? 1,
      useNativeDriver: true,
    }).start(() => forceUpdate((n) => n + 1));
  }, [animated, config, forceUpdate]);

  const stop = useCallback(() => {
    animated.stopAnimation();
  }, [animated]);

  const setValue = useCallback((value: number) => {
    animated.setValue(value);
    forceUpdate((n) => n + 1);
  }, [animated, forceUpdate]);

  return { animated, start, stop, setValue, value: animated._value };
}

export function useTiming(value: number = 0, duration: number = 250, easing = Easing.out(Easing.cubic)) {
  const animated = useRef(new Animated.Value(value)).current;
  const [, forceUpdate] = useRef(0);

  const start = useCallback((toValue: number, overrideDuration?: number, overrideEasing?: typeof easing) => {
    Animated.timing(animated, {
      toValue,
      duration: overrideDuration ?? duration,
      easing: overrideEasing ?? easing,
      useNativeDriver: true,
    }).start(() => forceUpdate((n) => n + 1));
  }, [animated, duration, easing, forceUpdate]);

  const stop = useCallback(() => {
    animated.stopAnimation();
  }, [animated]);

  const setValue = useCallback((value: number) => {
    animated.setValue(value);
    forceUpdate((n) => n + 1);
  }, [animated, forceUpdate]);

  return { animated, start, stop, setValue, value: animated._value };
}

export function useTransition(
  isOpen: boolean,
  config: { type: 'slide' | 'fade' | 'scale' | 'slide-fade'; direction?: 'up' | 'down' | 'left' | 'right'; duration?: number } = { type: 'slide-fade' }
) {
  const { type, direction = 'up', duration = 300 } = config;
  const translate = useRef(new Animated.Value(direction === 'up' ? screenHeight : direction === 'down' ? -screenHeight : direction === 'left' ? screenHeight : -screenHeight)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (isOpen) {
      const animations: Animated.CompositeAnimation[] = [];

      if (type === 'slide' || type === 'slide-fade') {
        animations.push(
          Animated.timing(translate, {
            toValue: 0,
            duration,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          })
        );
      }
      if (type === 'fade' || type === 'slide-fade') {
        animations.push(
          Animated.timing(opacity, {
            toValue: 1,
            duration: duration * 0.6,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          })
        );
      }
      if (type === 'scale') {
        animations.push(
          Animated.timing(scale, {
            toValue: 1,
            duration,
            easing: Easing.out(Easing.back(1.2)),
            useNativeDriver: true,
          })
        );
      }

      Animated.parallel(animations).start();
    } else {
      const animations: Animated.CompositeAnimation[] = [];

      if (type === 'slide' || type === 'slide-fade') {
        animations.push(
          Animated.timing(translate, {
            toValue: direction === 'up' ? screenHeight : direction === 'down' ? -screenHeight : direction === 'left' ? screenHeight : -screenHeight,
            duration: duration * 0.8,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          })
        );
      }
      if (type === 'fade' || type === 'slide-fade') {
        animations.push(
          Animated.timing(opacity, {
            toValue: 0,
            duration: duration * 0.5,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          })
        );
      }
      if (type === 'scale') {
        animations.push(
          Animated.timing(scale, {
            toValue: 0.9,
            duration: duration * 0.8,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          })
        );
      }

      Animated.parallel(animations).start();
    }
  }, [isOpen, type, direction, duration, translate, opacity, scale]);

  const animatedStyle = {
    transform: [
      ...(type === 'slide' || type === 'slide-fade' ? [{ translateY: translate }] : []),
      ...(type === 'slide' && (direction === 'left' || direction === 'right') ? [{ translateX: translate }] : []),
      ...(type === 'scale' ? [{ scale }] : []),
    ],
    opacity: type === 'fade' || type === 'slide-fade' ? opacity : 1,
  };

  return { animatedStyle, translate, opacity, scale };
}

export function usePressableScale(activeScale = 0.96) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = useCallback(() => {
    Animated.spring(scale, {
      toValue: activeScale,
      damping: 20,
      stiffness: 300,
      useNativeDriver: true,
    }).start();
  }, [scale, activeScale]);

  const onPressOut = useCallback(() => {
    Animated.spring(scale, {
      toValue: 1,
      damping: 20,
      stiffness: 300,
      useNativeDriver: true,
    }).start();
  }, [scale]);

  const animatedStyle = { transform: [{ scale }] };

  return { onPressIn, onPressOut, animatedStyle };
}

export function useSharedValue(initialValue: number) {
  const value = useRef({ current: initialValue }).current;
  return value;
}

export function withSpring(value: number, config?: { damping?: number; stiffness?: number; mass?: number; velocity?: number }) {
  return Animated.spring(value, {
    damping: config?.damping ?? 20,
    stiffness: config?.stiffness ?? 180,
    mass: config?.mass ?? 1,
    velocity: config?.velocity ?? 0,
    useNativeDriver: true,
  });
}

export function withTiming(value: number, duration: number = 250, easing = Easing.out(Easing.cubic)) {
  return Animated.timing(value, {
    toValue: value,
    duration,
    easing,
    useNativeDriver: true,
  });
}

export function withDelay(delay: number, animation: Animated.CompositeAnimation) {
  return Animated.sequence([Animated.delay(delay), animation]);
}

export function withSequence(...animations: Animated.CompositeAnimation[]) {
  return Animated.sequence(animations);
}

export function withParallel(...animations: Animated.CompositeAnimation[]) {
  return Animated.parallel(animations);
}

export function interpolate(
  value: Animated.Value,
  inputRange: number[],
  outputRange: number[],
  extrapolate: 'extend' | 'clamp' | 'identity' = 'clamp'
) {
  return value.interpolate({ inputRange, outputRange, extrapolate });
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useRef(false);
  // In a real app, this would use useReducedMotion from react-native-reanimated
  // or AccessibilityInfo.isReduceMotionEnabled()
  return reduced;
}