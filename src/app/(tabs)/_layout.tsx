import { Tabs } from 'expo-router';
import {
  CalendarDays,
  ChartColumn,
  House,
  Plus,
  type LucideIcon,
} from 'lucide-react-native';
import { StyleSheet, View, type ColorValue } from 'react-native';

import { colors, font, radius, sizes, space } from '@/theme';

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

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarStyle: styles.bar,
        tabBarLabelStyle: styles.label,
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

const styles = StyleSheet.create({
  bar: {
    height: sizes.row,
    paddingTop: space.sm,
    paddingBottom: space.sm,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  label: { ...font.semibold, fontSize: 14 },
  pill: {
    width: 64,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  pillActive: { backgroundColor: colors.mint },
});
