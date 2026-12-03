import { Redirect, Stack, usePathname } from 'expo-router';

import { sanitizeReturnTo } from '../../lib/navigation';
import { useApp } from '../../store/app';
import { useColors } from '../../theme';

/**
 * Area screens share a stack, not a global bottom bar. Each area owns its local controls.
 * Guests are redirected before an area screen mounts, so no private diary, plan or message data renders.
 */
export default function AreaStackLayout() {
  const c = useColors();
  const pathname = usePathname();
  const hasProfile = useApp((state) => state.profile !== null);

  if (!hasProfile) {
    return <Redirect href={{ pathname: '/onboarding', params: { returnTo: sanitizeReturnTo(pathname) } }} />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: c.edBackground },
      }}
    >
      <Stack.Screen name="today" />
      <Stack.Screen name="training" />
      <Stack.Screen name="log" />
      <Stack.Screen name="plans" />
      <Stack.Screen name="coach" />
      <Stack.Screen name="progress" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}
