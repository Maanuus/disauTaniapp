import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/Text';
import { colors, corner, layout, radius, sizes, space } from '@/theme';
import {
  hideToast,
  showToast,
  TOAST_DURATION_MS,
  type Toast,
  type ToastInput,
} from '@/utils/toast';

type Show = (input: ToastInput & { onAction?: () => void }) => void;

const ToastContext = createContext<Show | null>(null);

/** Muestra un aviso abajo: `const show = useToast(); show({ message })`. */
export function useToast(): Show {
  const show = useContext(ToastContext);
  if (!show) {
    throw new Error('useToast va dentro de <ToastProvider>');
  }
  return show;
}

/** Un aviso a la vez, se va solo a los 5 s o al tocar su acción. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<Toast | null>(null);
  const [onAction, setOnAction] = useState<(() => void) | undefined>();

  const show = useCallback<Show>(({ onAction: action, ...input }) => {
    setToast((current) => showToast(current, input));
    // Se guarda dentro de una función para que React no la ejecute.
    setOnAction(() => action);
  }, []);

  const id = toast?.id;
  useEffect(() => {
    if (id === undefined) {
      return;
    }
    const timer = setTimeout(
      () => setToast((current) => hideToast(current, id)),
      TOAST_DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [id]);

  const pressAction = () => {
    onAction?.();
    if (toast) {
      setToast(hideToast(toast, toast.id));
    }
  };

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <View
          pointerEvents="box-none"
          style={[
            styles.host,
            { bottom: insets.bottom + layout.screenPadding },
          ]}
        >
          <Animated.View
            key={toast.id}
            entering={SlideInDown}
            exiting={SlideOutDown}
            accessibilityLiveRegion="polite"
            style={[styles.toast, corner]}
          >
            <Text variant="value" color="surface" style={styles.message}>
              {toast.message}
            </Text>
            {toast.actionLabel && (
              <Pressable
                accessibilityRole="button"
                onPress={pressAction}
                style={styles.action}
              >
                <Text variant="value" color="mint">
                  {toast.actionLabel}
                </Text>
              </Pressable>
            )}
          </Animated.View>
        </View>
      )}
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
  },
  toast: {
    backgroundColor: colors.ink,
    borderRadius: radius.button,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingLeft: space.lg,
    paddingRight: space.sm,
    minHeight: sizes.touchMin,
  },
  message: { flex: 1, paddingVertical: space.md },
  action: {
    minHeight: sizes.touchMin,
    paddingHorizontal: space.md,
    justifyContent: 'center',
  },
});
