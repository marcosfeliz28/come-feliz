import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, G, Text as SvgText } from 'react-native-svg';
import { useState } from 'react';

import { edType, font, useColors, useIsLight } from '../theme';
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

const BUBBLE = 'M18 9h55c6 0 10 4 10 10v31c0 6-4 10-10 10H43L29 72V60H18c-6 0-10-4-10-10V19c0-6 4-10 10-10Z';

/** Two speech bubbles on a mat plate with a «−» badge: the design's emblem (146 box; 122 when compact). */
export function ChatEmblem({ size }: { size: number }) {
  const c = useColors();
  const light = useIsLight();
  const plate = light ? ['#faf5e7', '#e4e7d8', '#cbd4c4'] : ['#4a6153', '#263c33', '#1e322b'];
  const lip = light ? '#a1afa0' : '#10231b';
  const rim = light ? '#ffffffb8' : '#82938766';
  const rearFill = light ? '#e4e7d8' : '#263b32';
  const rearStroke = light ? '#75907b' : '#75907b';
  const k = 74 / 92; // the bubbles are drawn on a 92 x 78 grid and shown at 74 x 64
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ alignSelf: 'center', width: size, height: size + 6 }}>
      <Svg width={size} height={size + 6} viewBox="0 0 146 152">
        <Defs>
          <LinearGradient id="plate" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={plate[0]} />
            <Stop offset="0.64" stopColor={plate[1]} />
            <Stop offset="1" stopColor={plate[2]} />
          </LinearGradient>
        </Defs>
        <G rotation={-3} origin="73, 73">
          <Rect x="0" y="4" width="146" height="146" rx="42" fill={lip} />
          <Rect x="0.5" y="0.5" width="145" height="145" rx="41.5" fill="url(#plate)" stroke={rim} />
          {/* inner light, top left */}
          <Path d="M20 6h46" stroke="#ffffff" strokeOpacity={light ? 0.6 : 0.2} strokeWidth="2" strokeLinecap="round" />
          <G x="19" y="21.5">
            <G rotation={-8} origin={`${4 + 37}, ${9 + 32}`} x="4" y="9">
              <Path d={BUBBLE} transform={`scale(${k})`} fill={rearFill} stroke={rearStroke} strokeWidth={5} strokeLinejoin="round" />
            </G>
            <G x="34" y="26">
              <Path d={BUBBLE} transform={`translate(0 2) scale(${k})`} fill="#10271c" fillOpacity={0.2} />
              <Path d={BUBBLE} transform={`scale(${k})`} fill={c.edCard} stroke={c.text} strokeWidth={5} strokeLinejoin="round" />
            </G>
            <Circle cx="92" cy="72" r="14" fill={c.edPeach} stroke={c.edCard} strokeWidth="2" />
            <SvgText x="92" y="79" fontSize="21" fontWeight="700" fill={light ? c.edCard : c.edBackground} textAnchor="middle">
              −
            </SvgText>
          </G>
        </G>
      </Svg>
    </View>
  );
}

export function ChatUnavailable({ onServices }: { onServices: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width < 340;
  // The app's text size setting scales the two serif titles as it does every `edType` step (the design's sizes are at 1x).
  const k = font.body / 16;
  const sz = (n: number) => Math.round(n * k);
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
        <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('screenTitle'), { fontSize: sz(compact ? 37 : 43), lineHeight: sz(compact ? 38 : 45), letterSpacing: -1.3, paddingBottom: 0, marginBottom: 13 }]}>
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
          <DisplayText accessibilityRole="header" style={[{ color: c.text, marginBottom: 9 }, edType('sectionTitle'), { fontSize: sz(27), lineHeight: sz(29) }]}>
            {t('chatUnavailable.stateTitle')}
          </DisplayText>
          <Text style={[{ color: c.edMuted, marginBottom: 15 }, edType('note')]}>{t('chatUnavailable.detail')}</Text>
          <View style={{ height: 1, backgroundColor: c.edBorder, marginBottom: 12 }} />
          <View accessible style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12 }}>
            <Text style={[{ color: c.text }, edType('label')]}>{t('chatUnavailable.featureLabel')}</Text>
            <Text style={[{ color: c.edPeach, textAlign: 'right', fontWeight: '700' }, edType('label')]}>{t('chatUnavailable.featureValue')}</Text>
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
          <Text style={[{ color: buttonInk, textAlign: 'center', flexShrink: 1 }, edType('button'), { fontSize: 17, fontWeight: '700' }]}>{t('chatUnavailable.button')}</Text>
        </Pressable>
      </View>
    </View>
  );
}
