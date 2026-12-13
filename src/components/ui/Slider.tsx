import React, { useRef, useState } from 'react';
import { View, ViewStyle, StyleSheet, PanResponder, Animated, Image } from 'react-native';
import Slider from '@react-native-community/slider';
import { Box } from './Box';
import { useTheme } from '../../hooks/useTheme';

interface SliderProps {
  value: number;
  onValueChange: (value: number) => void;
  onSlidingStart?: () => void;
  onSlidingComplete?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  trackColor?: string;
  thumbColor?: string;
  minTrackColor?: string;
  maxTrackColor?: string;
  thumbSize?: number;
  trackHeight?: number;
  showThumb?: boolean;
  testID?: string;
  style?: ViewStyle;
}

export const SliderComponent = React.forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      value,
      onValueChange,
      onSlidingStart,
      onSlidingComplete,
      min = 0,
      max = 100,
      step = 1,
      disabled = false,
      trackColor,
      thumbColor,
      minTrackColor,
      maxTrackColor,
      thumbSize = 16,
      trackHeight = 4,
      showThumb = true,
      style,
      testID,
    },
    ref
  ) => {
    const { colors } = useTheme();
    const [focused, setFocused] = useState(false);
    const thumbRef = useRef<Animated.Value>(new Animated.Value(0)).current;

    const trackBg = trackColor || colors.surfaceContainer;
    const activeTrackBg = minTrackColor || colors.primary;
    const inactiveTrackBg = maxTrackColor || colors.surfaceContainer;
    const thumbBg = thumbColor || colors.white;

    return (
      <Box
        style={style}
        testID={testID}
        py={2}
        px={-4}
        accessibilityRole="adjustable"
        accessibilityValue={{ min, max, now: value }}
        accessibilityLabel="Slider"
      >
        <Slider
          ref={ref as any}
          value={value}
          onValueChange={onValueChange}
          onSlidingStart={onSlidingStart}
          onSlidingComplete={onSlidingComplete}
          minimumValue={min}
          maximumValue={max}
          step={step}
          disabled={disabled}
          minimumTrackTintColor={activeTrackBg}
          maximumTrackTintColor={inactiveTrackBg}
          thumbTintColor={thumbBg}
          trackStyle={{ height: trackHeight, borderRadius: trackHeight / 2 }}
          thumbStyle={{
            width: thumbSize,
            height: thumbSize,
            borderRadius: thumbSize / 2,
            backgroundColor: thumbBg,
            ...(showThumb ? {} : { opacity: 0 }),
          }}
          style={{ height: trackHeight * 4 }}
        />
      </Box>
    );
  }
);

SliderComponent.displayName = 'Slider';

export const Scrubber = React.forwardRef<HTMLInputElement, SliderProps & { bufferProgress?: number; markers?: number[] }>(
  (
    {
      value,
      onValueChange,
      onSlidingStart,
      onSlidingComplete,
      min = 0,
      max = 100,
      bufferProgress = 0,
      markers = [],
      style,
      testID,
      ...props
    },
    ref
  ) => {
    const { colors } = useTheme();

    return (
      <Box style={style} testID={testID} py={2} px={-4}>
        <View style={{ position: 'relative', height: 28 }}>
          {bufferProgress > 0 && (
            <View
              style={{
                position: 'absolute',
                top: 12,
                left: 0,
                right: 0,
                height: 4,
                borderRadius: 2,
                backgroundColor: colors.primaryContainer,
                transform: [{ scaleX: bufferProgress / 100 }],
                transformOrigin: 'left center',
                zIndex: 1,
              }}
            />
          )}
          <Slider
            ref={ref as any}
            value={value}
            onValueChange={onValueChange}
            onSlidingStart={onSlidingStart}
            onSlidingComplete={onSlidingComplete}
            minimumValue={min}
            maximumValue={max}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor={colors.surfaceContainer}
            thumbTintColor={colors.white}
            trackStyle={{ height: 4, borderRadius: 2 }}
            thumbStyle={{
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: colors.white,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              elevation: 3,
            }}
            style={{ height: 28 }}
          />
          {markers.length > 0 &&
            markers.map((marker, index) => (
              <View
                key={index}
                style={{
                  position: 'absolute',
                  top: 10,
                  left: `${marker}%`,
                  width: 2,
                  height: 8,
                  backgroundColor: colors.primary,
                  borderRadius: 1,
                  transform: [{ translateX: -1 }],
                  zIndex: 2,
                }}
              />
            ))}
        </View>
      </Box>
    );
  }
);

Scrubber.displayName = 'Scrubber';