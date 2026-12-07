import type { ReactNode } from 'react';
import { View } from 'react-native';

import { GlobalBottomNav } from './GlobalBottomNav';

export function AppNavigationShell({ children, pathname, hasProfile }: { children: ReactNode; pathname: string; hasProfile: boolean }) {
  return (
    <View style={{ flex: 1 }}>
      {children}
      <GlobalBottomNav pathname={pathname} hasProfile={hasProfile} />
    </View>
  );
}
