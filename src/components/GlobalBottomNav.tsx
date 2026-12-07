import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import {
  ALL_TAB_ROUTES,
  activeGlobalTab,
  globalTabDestination,
  showsGlobalTabBar,
  type AppTabRoute,
} from '../lib/bottomTabs';
import { EdTabBar } from './EdTabBar';

type GlobalBottomNavProps = {
  pathname: string;
  hasProfile: boolean;
};

/**
 * Mounts SW-16 under the root Stack without turning area-owned routes into tabs.
 * The synthetic tab state is intentional: route files and their history stay in
 * the root Stack, while the global shell remains a small, route-gated control.
 */
export function GlobalBottomNav({ pathname, hasProfile }: GlobalBottomNavProps) {
  const { t } = useTranslation();
  if (!showsGlobalTabBar(pathname)) return null;

  const active = activeGlobalTab(pathname);
  const names = active ? ALL_TAB_ROUTES : (['home', ...ALL_TAB_ROUTES] as const);
  const routes = names.map((name) => ({ key: `global-${name}`, name }));
  const activeName = active ?? 'home';
  const index = routes.findIndex((route) => route.name === activeName);
  const title = (name: string) => {
    if (name === 'home') return t('common.home');
    if (name === 'index') return t('tabs.macros');
    if (name === 'training') return t('tabs.exercises');
    // «Añadir» is the compact label approved for SW-16; screen readers retain «Registrar».
    if (name === 'log') return t('tabs.log');
    return t(`tabs.${name}` as 'tabs.plans' | 'tabs.coach' | 'tabs.progress' | 'tabs.settings');
  };
  const descriptors = Object.fromEntries(
    routes.map((route) => [
      route.key,
      {
        options: {
          title: title(route.name),
          tabBarAccessibilityLabel: title(route.name),
        },
      },
    ]),
  );
  const navigation = {
    emit: () => ({ defaultPrevented: false }),
    navigate: (name: string, params?: Record<string, unknown>) => {
      if ((ALL_TAB_ROUTES as readonly string[]).includes(name)) {
        const destination = globalTabDestination(name as AppTabRoute, hasProfile);
        if (typeof destination === 'string' && params) router.navigate({ pathname: destination, params } as never);
        else router.navigate(destination as never);
      }
    },
  };

  const props = {
    state: {
      stale: false,
      type: 'tab',
      key: 'global-bottom-nav',
      index: Math.max(0, index),
      routeNames: routes.map((route) => route.name),
      history: [],
      routes,
    },
    descriptors,
    navigation,
    insets: { top: 0, right: 0, bottom: 0, left: 0 },
  } as unknown as BottomTabBarProps;

  return <EdTabBar {...props} />;
}
