import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/Text';
import { Touch } from '@/components/Touch';
import { colors, corner, layout, radius, sizes, space } from '@/theme';
import {
  hideToast,
  showToast,
  TOAST_DURATION_MS,
  type Toast,
  type ToastInput,
} from '@/utils/toast';

type Show = (
  input: ToastInput & { onAction?: () => void; onSecondary?: () => void },
) => void;

const ToastContext = createContext<Show | null>(null);

/** Muestra un aviso abajo: `const show = useToast(); show({ message })`. */
export function useToast(): Show {
  const show = useContext(ToastContext);
  if (!show) {
    throw new Error('useToast va dentro de <ToastProvider>');
  }
  return show;
}

/** Un aviso a la vez, se va solo a los 10 s o al tocar su acción. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<Toast | null>(null);
  const onAction = useRef<(() => void) | undefined>(undefined);
  const onSecondary = useRef<(() => void) | undefined>(undefined);

  const show = useCallback<Show>(
    ({ onAction: action, onSecondary: secondary, ...input }) => {
      onAction.current = action;
      onSecondary.current = secondary;
      setToast((current) => showToast(current, input));
    },
    [],
  );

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

  const pressAction = (
    accion: React.MutableRefObject<(() => void) | undefined>,
  ) => {
    accion.current?.();
    if (id !== undefined) {
      setToast((current) => hideToast(current, id));
    }
  };

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <View
          // Queda sobre la barra de pestañas; en otras pantallas flota igual.
          pointerEvents="box-none"
          style={[
            styles.host,
            { bottom: insets.bottom + sizes.tabBar + space.sm },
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
            {/* El secundario va a la izquierda y la acción principal, a la derecha. */}
            {toast.secondaryLabel && (
              <Touch
                accessibilityRole="button"
                onPress={() => pressAction(onSecondary)}
                style={styles.action}
              >
                <Text variant="value" color="mint">
                  {toast.secondaryLabel}
                </Text>
              </Touch>
            )}
            {toast.actionLabel && (
              <Touch
                accessibilityRole="button"
                onPress={() => pressAction(onAction)}
                style={styles.action}
              >
                <Text variant="value" color="mint">
                  {toast.actionLabel}
                </Text>
              </Touch>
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
