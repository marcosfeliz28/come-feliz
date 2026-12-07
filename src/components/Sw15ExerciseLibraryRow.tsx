import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { SELECTION_POSES } from '../data/higgsfieldSelection';
import { SW15_APPROVED_CATALOG_POSES } from '../data/sw15ApprovedCatalogPoses';
import { ESPALDA_V21_THUMBS } from '../data/espaldaV21Thumbs';
import type { OwnExercise } from '../lib/ownExercises';
import { font, spacing, type, typeSize, useColors } from '../theme';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

export function Sw15ExerciseLibraryRow({
  exercise,
  name,
  details,
  openLabel,
  onPress,
}: {
  exercise: OwnExercise;
  name: string;
  details: string;
  openLabel: string;
  onPress: () => void;
}) {
  const c = useColors();
  // Use individually approved photos only, with an exact own-catalog binding and a dedicated small thumbnail.
  // «superman» in that map was bound to a preview ID; do not borrow it from a different namespace.
  // Last, the owner-approved Higgsfield selection's start photo (src/data/higgsfieldSelection.ts).
  const image = exercise.id === 'superman'
    ? undefined
    : ESPALDA_V21_THUMBS[exercise.id] ?? SW15_APPROVED_CATALOG_POSES[exercise.id]?.thumb ?? SELECTION_POSES[exercise.id]?.thumb;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={openLabel}
      accessibilityHint={details}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 72,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: c.border,
        backgroundColor: pressed ? c.surfaceAlt : c.background,
      })}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ width: 52, height: 52, borderRadius: 12, justifyContent: 'center', alignItems: 'center', overflow: 'hidden', backgroundColor: c.primarySoft }}
      >
        {image ? (
          <ScreenImage resizeMethod="resize" source={image} accessible={false} resizeMode="cover" style={{ width: 52, height: 52 }} />
        ) : (
          <Ionicons name="barbell-outline" size={22} color={c.primary} accessible={false} importantForAccessibility="no" />
        )}
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{name}</Text>
        <Text style={{ color: c.textMuted, fontSize: typeSize('bodySmall'), lineHeight: type.bodySmall.lineHeight }}>{details}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={c.primary} accessible={false} importantForAccessibility="no" />
    </Pressable>
  );
}
