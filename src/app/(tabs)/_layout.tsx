import { Redirect, Stack, usePathname } from 'expo-router';

import { sanitizeReturnTo } from '../../lib/navigation';
import { FREEZE_ON_BLUR } from '../../lib/screenFreeze';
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
        // L2-17: off unless the build sets EXPO_PUBLIC_FREEZE_ON_BLUR=1 (memory measurement, docs/MEMORIA_ANDROID.md).
        freezeOnBlur: FREEZE_ON_BLUR,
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
