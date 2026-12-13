import React, { useEffect, useRef, useState } from 'react';
import { View, ViewStyle, StyleSheet, Animated, Easing, Platform } from 'react-native';
import { Box } from './Box';
import { TextComponent } from './Text';
import { IconButton } from './IconButton';
import { useTheme } from '../../hooks/useTheme';

type ToastType = 'success' | 'error' | 'info' | 'warning' | 'default';

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  action?: { label: string; onPress: () => void };
  onClose?: () => void;
  testID?: string;
}

const typeStyles: Record<ToastType, { bg: string; icon: string; iconColor: string }> = {
  success: { bg: 'success', icon: 'check-circle', iconColor: 'white' },
  error: { bg: 'danger', icon: 'alert-circle', iconColor: 'white' },
  info: { bg: 'primary', icon: 'info', iconColor: 'white' },
  warning: { bg: 'warning', icon: 'alert-triangle', iconColor: 'bg' },
  default: { bg: 'surfaceHigh', icon: 'info', iconColor: 'mutedLight' },
};

export const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      message,
      type = 'default',
      duration = 3000,
      action,
      onClose,
      testID,
    },
    ref
  ) => {
    const { colors, spacing, radius, shadows } = useTheme();
    const [visible, setVisible] = useState(true);
    const translateY = useRef(new Animated.Value(-100)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        hide();
      }, duration);

      return () => clearTimeout(timer);
    }, []);

    const hide = () => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -100,
          duration: 250,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          setVisible(false);
          onClose?.();
        }
      });
    };

    if (!visible) return null;

    const t = typeStyles[type];
    const bgColor = colors[t.bg];

    return (
      <Animated.View
        ref={ref as any}
        style={{
          transform: [{ translateY }],
          opacity,
          position: 'absolute',
          bottom: 100,
          left: 16,
          right: 16,
          zIndex: 800,
        }}
        testID={testID}
        pointerEvents="box-none"
      >
        <Box
          row
          center
          gap={3}
          px={4}
          py={3}
          bg={t.bg}
          borderRadius="lg"
          shadow="lg"
          style={{ maxWidth: '100%' }}
        >
          <Box center style={{ width: 20, height: 20 }}>
            <TextComponent variant="labelMedium" color={t.iconColor} style={{ fontSize: 18 }}>
              {t.icon}
            </TextComponent>
          </Box>
          <TextComponent variant="bodyMedium" color="white" style={{ flex: 1, maxWidth: '80%' }}>
            {message}
          </TextComponent>
          {action && (
            <IconButton
              variant="ghost"
              size="sm"
              icon={<TextComponent variant="labelSmall" color="white" weight="600">{action.label}</TextComponent>}
              onPress={() => { action.onPress(); hide(); }}
              label={action.label}
            />
          )}
          <IconButton
            variant="ghost"
            size="sm"
            icon={<TextComponent variant="labelMedium" color="white" style={{ fontSize: 18 }}>x</TextComponent>}
            onPress={hide}
            label="Cerrar"
          />
        </Box>
      </Animated.View>
    );
  }
);

Toast.displayName = 'Toast';

interface ToastContainerProps {
  toasts: Array<{ id: string; message: string; type?: ToastType; duration?: number; action?: { label: string; onPress: () => void } }>;
  onRemove: (id: string) => void;
}

export const ToastContainer = ({ toasts, onRemove }: ToastContainerProps) => {
  return (
    <Box absolute bottom={100} left={16} right={16} zIndex={800} pointerEvents="box-none">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          action={toast.action}
          onClose={() => onRemove(toast.id)}
        />
      ))}
    </Box>
  );
};

export function useToast() {
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type?: ToastType; duration?: number; action?: { label: string; onPress: () => void } }>>([]);

  const show = (message: string, type?: ToastType, duration?: number, action?: { label: string; onPress: () => void }) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type, duration, action }]);
    return id;
  };

  const remove = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const success = (message: string, duration?: number, action?: { label: string; onPress: () => void }) => show(message, 'success', duration, action);
  const error = (message: string, duration?: number, action?: { label: string; onPress: () => void }) => show(message, 'error', duration, action);
  const info = (message: string, duration?: number, action?: { label: string; onPress: () => void }) => show(message, 'info', duration, action);
  const warning = (message: string, duration?: number, action?: { label: string; onPress: () => void }) => show(message, 'warning', duration, action);

  return { toasts, show, remove, success, error, info, warning };
}