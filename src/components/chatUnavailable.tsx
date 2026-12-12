import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useState } from 'react';

import { edType, type, typeSize, useColors, useIsLight } from '../theme';
import { DisplayText } from './editorial';
import { ServiceBackBar } from './coachServicesEditorial';
import { TANDA3_OBJECTS } from './approvedObjects';
import { Text } from './typography';
import { DecorImage } from './ui';

/**
 * «Chat no disponible»: the status screen /chat shows while FEATURES.chat is off. Design by ChatGPT, approved by Marcos
 * 28 Nov 2026 (assets/ui/editorial-premium-v1/chat-unavailable/). It promises no date, account, messages or purchase.
 * The emblem is drawn here (SVG), not an image and not a conversation. Colors are the `ed*` tokens; only the emblem plate
 * keeps the design's own mat greens.
 */

export function ChatUnavailable({ onServices }: { onServices: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width < 340;
  // The two serif titles are the h1 and h2 roles (h1 a little smaller on the narrowest phones).
  const h1 = typeSize('h1');
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const buttonBg = light ? c.text : c.edPeach;
  const buttonInk = light ? c.edCard : c.edBackground;
  const lip = light ? '#0d2a23' : '#a47362';

  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground, paddingTop: insets.top }}>
      <ServiceBackBar />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: compact ? 16 : 22, paddingTop: compact ? 21 : 28, paddingBottom: 26 }}
      >
        <Text accessible={false} style={[{ color: c.edPeach, textTransform: 'uppercase', marginBottom: 10 }, edType('overline')]}>
          {t('chatUnavailable.eyebrow')}
        </Text>
        <DisplayText accessibilityRole="header" style={[{ color: c.text }, type.h1, { fontSize: compact ? Math.round(h1 * (37 / 43)) : h1, paddingBottom: 0, marginBottom: 13 }]}>
          {t('chatUnavailable.title')}
        </DisplayText>
        <Text style={[{ color: c.edMuted, marginBottom: 27 }, edType('body')]}>{t('chatUnavailable.lede')}</Text>

        <View
          style={{
            borderRadius: 23,
            borderWidth: 1,
            borderColor: c.edBorder,
            backgroundColor: c.edCard,
            paddingTop: compact ? 18 : 22,
            paddingHorizontal: compact ? 17 : 21,
            paddingBottom: compact ? 17 : 18,
            minHeight: compact ? 383 : 392,
            overflow: 'hidden',
            boxShadow: light ? `inset 0 1px 0 #ffffff99, 0 2px 0 ${c.edBorder}, 0 11px 25px #183e3314` : 'inset 0 1px 0 #ffffff22, 0 2px 0 #0a1511, 0 12px 26px #0005',
          }}
        >
          <View style={{ marginTop: 2, marginBottom: compact ? 17 : 18 }}>
            <View style={{ alignSelf: 'center' }}>
              <DecorImage source={TANDA3_OBJECTS.inv27.empty.size2x} size={compact ? 122 : 146} />
            </View>
          </View>
          <Text style={[{ color: c.edPeach, textTransform: 'uppercase', marginBottom: 7 }, edType('overline')]}>{t('chatUnavailable.stateLabel')}</Text>
          <DisplayText accessibilityRole="header" style={[{ color: c.text, marginBottom: 9 }, type.h2]}>
            {t('chatUnavailable.stateTitle')}
          </DisplayText>
          <Text style={[{ color: c.edMuted, marginBottom: 15 }, edType('note')]}>{t('chatUnavailable.detail')}</Text>
          <View style={{ height: 1, backgroundColor: c.edBorder, marginBottom: 12 }} />
          <View accessible style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12 }}>
            <Text style={[{ color: c.text }, edType('label')]}>{t('chatUnavailable.featureLabel')}</Text>
            <Text style={[{ color: c.edPeach, textAlign: 'right', fontWeight: '600' }, edType('label')]}>{t('chatUnavailable.featureValue')}</Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: c.edBorder,
          backgroundColor: c.edBackground,
          paddingHorizontal: compact ? 16 : 22,
          paddingTop: compact ? 12 : 14,
          paddingBottom: (compact ? 15 : 19) + insets.bottom,
        }}
      >
        <Pressable
          onPress={onServices}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityRole="button"
          accessibilityLabel={t('chatUnavailable.button')}
          style={{
            minHeight: 56,
            borderRadius: 15,
            backgroundColor: buttonBg,
            borderWidth: 1,
            borderColor: lip,
            borderBottomWidth: pressed ? 2 : 4,
            marginTop: pressed ? 2 : 0,
            paddingHorizontal: 17,
            paddingVertical: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            outlineWidth: focused ? 3 : 0,
            outlineStyle: 'solid',
            outlineColor: c.edPeach,
            outlineOffset: 3,
          }}
        >
          <Svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke={buttonInk} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="m14 5-7 7 7 7" />
          </Svg>
          <Text style={[{ color: buttonInk, textAlign: 'center', flexShrink: 1 }, type.button, { fontWeight: '600' }]}>{t('chatUnavailable.button')}</Text>
        </Pressable>
      </View>
    </View>
  );
}
