import type { ReactNode, Ref } from 'react';
import { FlatList, StyleSheet, View, type FlatListProps, type StyleProp, type ViewStyle } from 'react-native';

import { CONTENT_COLUMN_MAX, radius, spacing, useColors } from '../theme';
import { Divider } from './ui';

/**
 * Virtualized counterpart of `Screen`: same background and padding, but rows are rendered on demand.
 * Never nest it inside `Screen` (or any vertical ScrollView), that disables virtualization.
 * There is no `gap` here: FlatList would apply it between every row, so headers and sections space themselves.
 */
export function ListScreen<T>({ contentStyle, ref, ...rest }: FlatListProps<T> & { contentStyle?: StyleProp<ViewStyle>; ref?: Ref<FlatList<T>> }) {
  const c = useColors();
  return (
    <FlatList
      ref={ref}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[{ padding: spacing.lg, paddingBottom: spacing.xxl * 2, width: '100%', maxWidth: CONTENT_COLUMN_MAX, alignSelf: 'center' }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={12}
      maxToRenderPerBatch={10}
      windowSize={11}
      {...rest}
    />
  );
}

/** One row of a `Card` split across list cells, so a long card can be virtualized row by row. */
export function CardRow({ first, last, children }: { first: boolean; last: boolean; children: ReactNode }) {
  const c = useColors();
  const edge = StyleSheet.hairlineWidth;
  return (
    <View
      style={[
        { backgroundColor: c.surface, borderColor: c.border, borderLeftWidth: edge, borderRightWidth: edge, paddingHorizontal: spacing.lg },
        first && { borderTopWidth: edge, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingTop: spacing.xs },
        last && { borderBottomWidth: edge, borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg, paddingBottom: spacing.xs },
      ]}
    >
      {!first && <Divider />}
      {children}
    </View>
  );
}
