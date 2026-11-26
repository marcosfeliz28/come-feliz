import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { BRAND } from '../config';
import { font, useColors } from '../theme';
import { CardTitle, DisplayText, ED, EdBrand, EdButton, EdCard, EdPill, Fade, PhotoReserve } from './editorial';
import { Text } from './typography';

/**
 * The top of «Coach»: brand and rule, the title with «Tu acompañamiento, a tu ritmo.», the cream circle that keeps the
 * «Foto del coach pendiente» slot (no portrait, as ChatGPT specified) and the reserved space of the big photo
 * (not delivered as a separate file yet).
 */
export function CoachHero({ title, subtitle }: { title: string; subtitle: string }) {
  const c = useColors();
  const SIZE = 132;
  return (
    <View>
      <EdBrand leafFirst />
      <View style={{ height: 1, backgroundColor: c.edMint, marginHorizontal: ED.margin + 4, opacity: 0.7 }} />
      <View style={{ minHeight: 330, justifyContent: 'flex-start', overflow: 'hidden', marginTop: 8 }}>
        <PhotoReserve style={{ top: 150 }} />
        <Fade color={c.edBackground} from={1} to={0} style={{ top: 150, height: 110 }} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: ED.inset, gap: 12 }}>
          <View style={{ flex: 1, gap: 6, paddingTop: 4 }}>
            <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: 52, lineHeight: 58 }}>
              {title}
            </DisplayText>
            <Text style={{ color: c.text, fontFamily: font.display, fontSize: 22, lineHeight: 28 }}>{subtitle}</Text>
          </View>
          <CoachPhotoSlot size={SIZE} />
        </View>
      </View>
    </View>
  );
}

/** The slot for the coach's photo: the letter and «Foto del coach pendiente». Nothing is invented here. */
export function CoachPhotoSlot({ size }: { size: number }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View
      accessible
      accessibilityLabel={t('editorial.coachPhotoPending')}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.edCream, alignItems: 'center', justifyContent: 'center', padding: 8 }}
    >
      <DisplayText style={{ color: '#183E33', fontSize: 52, lineHeight: 56 }}>{BRAND.coachInitials.charAt(0)}</DisplayText>
      <Text style={{ color: c.edOnCream, fontSize: font.small, lineHeight: 18, textAlign: 'center' }}>{t('editorial.coachPhotoPending')}</Text>
    </View>
  );
}

type Tile = { icon: keyof typeof MaterialCommunityIcons.glyphMap; title: string; action: { label: string; onPress: () => void } | null };

/**
 * «Plan de entrenamiento», «Retos» and «Mensajes». Retos and Mensajes are «Próximamente» (a label, not a button), as in the design.
 * At 16 pt the three titles don't fit side by side on a phone, so each tile is a row (reported to ChatGPT).
 */
export function CoachTiles({ tiles }: { tiles: Tile[] }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ gap: ED.gap }}>
      {tiles.map((tile) => (
        <EdCard key={tile.title} style={{ backgroundColor: c.edTile, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
          <MaterialCommunityIcons name={tile.icon} size={36} color={c.edMint} />
          <CardTitle style={{ flex: 1, minWidth: 140, fontSize: 22, lineHeight: 26 }}>{tile.title}</CardTitle>
          {tile.action ? (
            <EdButton title={tile.action.label} tone="mint" height={48} onPress={tile.action.onPress} />
          ) : (
            <EdPill label={t('editorial.comingSoon')} />
          )}
        </EdCard>
      ))}
    </View>
  );
}

/** «El chat estará disponible pronto.»: static, as in the design (the chat is not part of the app yet). */
export function ChatSoonCard() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.edCream, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12 }}>
      <MaterialCommunityIcons name="message-processing-outline" size={36} color={c.edOnCream} />
      <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: c.edOnCreamMuted, opacity: 0.5 }} />
      <Text style={{ flex: 1, color: c.edOnCream, fontFamily: font.display, fontWeight: '700', fontSize: 20, lineHeight: 26 }}>{t('editorial.coachChatSoon')}</Text>
    </View>
  );
}
