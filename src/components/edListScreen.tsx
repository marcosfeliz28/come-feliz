import type { ReactNode, Ref } from 'react';
import { View, type FlatList, type FlatListProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, useColors } from '../theme';
import { ED } from './editorial';
import { EdBackBar, EdSubTitle } from './edSubScreen';
import { ListScreen } from './ListScreen';
import { TopInsetCover } from './TopInsetCover';

/**
 * The virtualized counterpart of EdSubScreen (long histories, lists of ideas): the page color, the status bar strip and the rows
 * in the 20 pt column; the end clears the phone's navigation bar. Its list header is EdListHeader (back bar and title). The
 * route hides the stack bar in src/app/_layout.tsx. Never nested in a ScrollView.
 */
export function EdListScreen<T>({ contentStyle, ref, ...rest }: FlatListProps<T> & { contentStyle?: StyleProp<ViewStyle>; ref?: Ref<FlatList<T>> }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground }}>
      <TopInsetCover color={c.edBackground} />
      <ListScreen<T>
        ref={ref}
        style={{ flex: 1, backgroundColor: c.edBackground }}
        contentStyle={[{ paddingTop: insets.top, paddingHorizontal: ED.margin, paddingBottom: ED.group + insets.bottom }, contentStyle]}
        {...rest}
      />
    </View>
  );
}

/** The top of an EdListScreen: the back bar across the whole width, the serif title, then the screen's own header blocks. */
export function EdListHeader({ title, subtitle, eyebrow, children, gap = spacing.lg }: { title: string; subtitle?: string; eyebrow?: string; children?: ReactNode; gap?: number }) {
  return (
    <View style={{ gap, paddingBottom: gap }}>
      <View style={{ marginHorizontal: -ED.margin }}>
        <EdBackBar />
      </View>
      <View style={{ paddingTop: 20 - gap }}>
        <EdSubTitle eyebrow={eyebrow} title={title} subtitle={subtitle} />
      </View>
      {children}
    </View>
  );
}
