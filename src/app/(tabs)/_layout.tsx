import { Tabs } from 'expo-router';
import {
  CalendarDays,
  ChartColumn,
  House,
  Plus,
  type LucideIcon,
} from 'lucide-react-native';
import { StyleSheet, View, type ColorValue } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PuertaBaseDatos } from '@/db/PuertaBaseDatos';
import { AbrirDesdeAviso } from '@/features/recordatorios/AbrirDesdeAviso';
import { colors, radius, sizes, space, tabLabel } from '@/theme';

/** Ícono de pestaña: la activa lleva una píldora menta detrás. */
function tabIcon(Icon: LucideIcon) {
  return function TabIcon({
    focused,
    color,
  }: {
    focused: boolean;
    color: ColorValue;
  }) {
    return (
      <View style={[styles.pill, focused && styles.pillActive]}>
        <Icon size={sizes.icon} strokeWidth={sizes.iconStroke} color={color} />
      </View>
    );
  };
}

function Pestanas() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarStyle: [
          styles.bar,
          // El margen inferior seguro se suma: la barra no queda bajo los gestos.
          {
            height: sizes.tabBar + insets.bottom,
            paddingBottom: insets.bottom + space.sm,
          },
        ],
        tabBarLabelStyle: tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Hoy', tabBarIcon: tabIcon(House) }}
      />
      <Tabs.Screen
        name="registrar"
        options={{ title: 'Registrar', tabBarIcon: tabIcon(Plus) }}
      />
      <Tabs.Screen
        name="calendario"
        options={{ title: 'Calendario', tabBarIcon: tabIcon(CalendarDays) }}
      />
      <Tabs.Screen
        name="reportes"
        options={{ title: 'Reportes', tabBarIcon: tabIcon(ChartColumn) }}
      />
    </Tabs>
  );
}

export default function TabsLayout() {
  return (
    <PuertaBaseDatos>
      <AbrirDesdeAviso />
      <Pestanas />
    </PuertaBaseDatos>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: space.sm,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  pill: {
    width: sizes.tabPillWidth,
    height: sizes.tabPillHeight,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  pillActive: { backgroundColor: colors.mint },
});
