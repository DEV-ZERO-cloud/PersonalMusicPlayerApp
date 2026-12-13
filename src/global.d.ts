declare module '@react-native-async-storage/async-storage';
declare module '@react-native-community/slider';
declare module '@tanstack/react-query-devtools';
declare module 'music-metadata';

declare global {
  namespace ReactNative {
    interface StyleSheet {
      hairlineWidth: number;
      absoluteFill: ViewStyle;
      absoluteFillObject: ViewStyle;
    }
  }
}

interface ViewStyle {
  flexDirection?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
  position?: 'absolute' | 'relative';
  overflow?: 'visible' | 'hidden' | 'scroll';
}

interface ImageStyle {
  overflow?: 'visible' | 'hidden';
}