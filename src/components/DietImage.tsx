import { useRef, useState } from 'react';
import { View } from 'react-native';
import { BRAND } from '../config';
import { addDays } from '../lib/dates';
import { formatDateFull } from '../lib/format';
import type { PreviewDay } from '../lib/preview21';
import { preview21Copy } from '../lib/preview21Copy';
import { FormBadge, FormButton, FormField, FormSectionTitle, FormText, useFormTokens } from './formEditorial';

type Props = { day: PreviewDay; firstDay: string; en: boolean; hideNumbers: boolean };

/** Only the document is captured. Its actual rendered text remains selectable by assistive technology. */
export function DietImage({ day, firstDay, en, hideNumbers }: Props) {
  const copy = preview21Copy(en);
  const k = useFormTokens();
  const ref = useRef<View>(null);
  const pending = useRef(false);
  const [alias, setAlias] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ date: string; text: string }>();
  const date = addDays(firstDay, day.day - 1);

  const download = async () => {
    if (pending.current || !ref.current) return;
    pending.current = true;
    setBusy(true);
    setNotice(undefined);
    try {
      // Native modules are loaded only on an explicit export from this preview.
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- preview-only native export
      const { saveDietImage } = require('../lib/saveDietImage') as typeof import('../lib/saveDietImage');
      const result = await saveDietImage(ref.current, date, copy.download);
      if (result !== 'handedOff') setNotice({ date, text: copy[result] });
    } catch {
      setNotice({ date, text: copy.exportError });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  return <View style={{ gap: 16 }}>
    <FormField label={copy.alias} value={alias} placeholder={copy.sampleName} editable={!busy} maxLength={32}
      autoComplete="off" autoCorrect={false} onChangeText={value => { setAlias(value); setNotice(undefined); }} />
    <View ref={ref} collapsable={false} testID="diet-image"
      style={{ backgroundColor: k.surface, borderWidth: 1, borderColor: k.line }}>
      <View style={{ backgroundColor: k.raised, padding: 18, gap: 8 }}>
        <FormText style={{ color: k.onRaised, letterSpacing: 1.5, fontWeight: '700' }}>{BRAND.appName.toUpperCase()}</FormText>
        <View style={{ height: 3, width: 48, backgroundColor: k.action }} />
        <FormText style={{ color: k.onRaised }}>{copy.dayLabel(day.day)}</FormText>
        <FormText style={{ color: k.onRaised }}>{formatDateFull(date, en ? 'en' : 'es')}</FormText>
      </View>
      <View style={{ padding: 16, gap: 6 }}>
        <FormBadge label={copy.badge} />
        <FormSectionTitle size={26}>{copy.menu(alias.trim() || copy.sampleName)}</FormSectionTitle>
      </View>
      {day.meals.map(m => (
        <View key={m.time} style={{ marginHorizontal: 16, paddingVertical: 16, borderTopWidth: 1, borderColor: k.line, gap: 8 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <View style={{ backgroundColor: k.soft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }}>
              <FormText style={{ fontWeight: '700' }}>{m.time}</FormText>
            </View>
            <View style={{ flexShrink: 1 }}><FormSectionTitle>{m.name}</FormSectionTitle></View>
          </View>
          <FormText>{m.detail}</FormText>
          {!hideNumbers && <FormText muted>{copy.nutrition(m)}</FormText>}
        </View>
      ))}
      {!hideNumbers && <View style={{ backgroundColor: k.soft, padding: 16, gap: 8 }}>
        <FormSectionTitle>{copy.daily}</FormSectionTitle>
        <FormText>{copy.nutrition(day.macros)}</FormText>
      </View>}
      <View style={{ padding: 16 }}><FormText muted>{copy.disclaimer}</FormText></View>
    </View>
    <FormText muted>{copy.downloadHint}</FormText>
    <FormButton icon="download-outline" title={copy.download} busy={busy} disabled={busy} onPress={download} />
    {notice?.date === date && <View accessibilityLiveRegion="polite"><FormText>{notice.text}</FormText></View>}
  </View>;
}
