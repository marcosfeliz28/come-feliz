import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { BRAND } from '../config';
import { ED_RADIUS, edType, useColors, useIsLight } from '../theme';
import { CardTitle, CoverPhoto, DisplayText, ED, EdBrand, EdButton, EdCard, EdPill, Fade } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { Text } from './typography';

/**
 * The top of «Coach»: brand and rule, the title with «Tu acompañamiento, a tu ritmo.», the cream circle that keeps the
 * «Foto del coach pendiente» slot (no portrait, as ChatGPT specified) and ChatGPT's approved photo of a coach session (09,
 * generic people, never the coach).
 */
export function CoachHero({ title, subtitle }: { title: string; subtitle: string }) {
  const c = useColors();
  const SIZE = 132;
  return (
    <View>
      <EdBrand leafFirst />
      <View style={{ height: 1, backgroundColor: c.edMint, marginHorizontal: ED.margin, opacity: 0.7 }} />
      <View style={{ minHeight: 330, justifyContent: 'flex-start', overflow: 'hidden', marginTop: 8 }}>
        <CoverPhoto source={ED_PHOTOS.coach.large} ratio={ED_PHOTOS.coach.ratio} focusX={0.5} focusY={0.4} style={{ top: 150 }} />
        <Fade color={c.edBackground} from={1} to={0} style={{ top: 150, height: 110 }} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: ED.inset, gap: 12 }}>
          <View style={{ flex: 1, gap: 6, paddingTop: 4 }}>
            <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, edType('screenTitle')]}>
              {title}
            </DisplayText>
            <Text style={[{ color: c.text }, edType('cardTitle'), { fontStyle: 'italic', fontWeight: '400' }]}>{subtitle}</Text>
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
  const light = useIsLight();
  return (
    <View
      accessible
      accessibilityLabel={t('editorial.coachPhotoPending')}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: light ? c.edTile : c.edCream, alignItems: 'center', justifyContent: 'center', padding: 8 }}
    >
      <DisplayText style={[{ color: '#183E33' }, edType('screenTitle')]}>{BRAND.coachInitials.charAt(0)}</DisplayText>
      <Text numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.7} style={[{ color: c.edOnCream, textAlign: 'center' }, edType('note')]}>
        {t('editorial.coachPhotoPending')}
      </Text>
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
        <EdCard key={tile.title} accessible={!tile.action} accessibilityLabel={tile.action ? undefined : `${tile.title}. ${t('editorial.comingSoon')}`} style={{ backgroundColor: c.edTile, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, padding: ED.padCompact, minHeight: 56 }}>
          <MaterialCommunityIcons name={tile.icon} size={36} color={c.edMint} />
          <CardTitle style={{ flex: 1, minWidth: 140 }}>{tile.title}</CardTitle>
          {tile.action ? (
            <EdButton title={tile.action.label} tone="mint" onPress={tile.action.onPress} />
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
    <View style={{ minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.edCream, borderRadius: ED_RADIUS.card, paddingHorizontal: 20, paddingVertical: 16 }}>
      <MaterialCommunityIcons name="message-processing-outline" size={36} color={c.edOnCream} />
      <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: c.edOnCreamMuted, opacity: 0.5 }} />
      <Text style={[{ flex: 1, color: c.edOnCream }, edType('cardTitle')]}>{t('editorial.coachChatSoon')}</Text>
    </View>
  );
}

/**
 * The top of the light «Coach»: the title, the short terracotta rule, «Acompañamiento a tu ritmo.» and ChatGPT's approved
 * photo (09) in a rounded card with the «Escena ilustrativa» label (the people are generic, not the coach).
 */
export function CoachHeroLight({ title, subtitle }: { title: string; subtitle: string }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ gap: ED.gap }}>
      <View style={{ paddingHorizontal: ED.inset, gap: 8 }}>
        <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, edType('screenTitle')]}>
          {title}
        </DisplayText>
        <View style={{ width: 52, height: 3, borderRadius: 2, backgroundColor: c.edPeach }} />
        <Text style={[{ color: c.text }, edType('cardTitle'), { fontWeight: '400' }]}>{subtitle}</Text>
      </View>
      <View style={{ height: 220, marginHorizontal: ED.margin, borderRadius: ED.photoRadius, overflow: 'hidden', backgroundColor: c.edTile }}>
        <CoverPhoto source={ED_PHOTOS.coach.large} ratio={ED_PHOTOS.coach.ratio} focusX={0.4} focusY={0.4} />
        <View style={{ position: 'absolute', left: 12, bottom: 12, minHeight: 32, paddingHorizontal: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.88)' }}>
          <Text style={[{ color: '#183E33' }, edType('label')]}>{t('editorial.coachScene')}</Text>
        </View>
      </View>
    </View>
  );
}

/** «Tu coach» (light): the photo slot (initial and «Foto del coach pendiente»), a rule and what the coach offers. */
export function CoachIntroCard() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <EdCard style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: ED.padCompact }}>
      <CoachPhotoSlot size={132} />
      <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: c.edBorder }} />
      <View style={{ flex: 1, gap: 6 }}>
        <CardTitle>{t('editorial.coachCardTitle')}</CardTitle>
        <Text style={[{ color: c.text }, edType('body')]}>{t('editorial.coachCardText')}</Text>
      </View>
    </EdCard>
  );
}

type Row = { icon: keyof typeof MaterialCommunityIcons.glyphMap; title: string; text: string; onPress: (() => void) | null };

/** «Planes» (opens the plan), «Retos» and «Mensajes» («Próximamente», not buttons) as in the light design. */
export function CoachRowsLight({ rows }: { rows: Row[] }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ gap: ED.gap }}>
      {rows.map((r) => {
        const body = (
          <EdCard style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 72, paddingVertical: 12, paddingHorizontal: ED.padCompact }}>
            <MaterialCommunityIcons name={r.icon} size={36} color={c.edPeach} />
            <View style={{ flex: 1, gap: 2 }}>
              <CardTitle>{r.title}</CardTitle>
              <Text style={[{ color: c.text }, edType('body')]}>{r.text}</Text>
            </View>
            {r.onPress ? <MaterialCommunityIcons name="chevron-right" size={28} color={c.text} /> : <EdPill label={t('editorial.comingSoon')} />}
          </EdCard>
        );
        return r.onPress ? (
          <Pressable key={r.title} onPress={r.onPress} accessibilityRole="button" accessibilityLabel={`${r.title}. ${r.text}`} accessibilityHint={t('editorial.opensScreen')} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
            {body}
          </Pressable>
        ) : (
          <View key={r.title} accessible accessibilityLabel={`${r.title}. ${t('editorial.comingSoon')}`}>
            {body}
          </View>
        );
      })}
    </View>
  );
}

/** «Ver servicios →»: the wide deep green button at the end of the light «Coach». */
export function ServicesButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('editorial.coachServices')}
      style={({ pressed }) => ({ minHeight: 56, borderRadius: ED_RADIUS.button, backgroundColor: c.edMint, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 16, opacity: pressed ? 0.85 : 1 })}
    >
      <Text style={[{ color: c.edOnMint }, edType('button')]}>{t('editorial.coachServices')}</Text>
      <MaterialCommunityIcons name="arrow-right" size={26} color={c.edOnMint} />
    </Pressable>
  );
}
