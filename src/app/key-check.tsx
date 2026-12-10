import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, Share, View } from 'react-native';

import { EdPanel, EdSubScreen } from '../components/edSubScreen';
import { Text } from '../components/typography';
import { Button, ErrorNote, InfoNote, SectionTitle } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { chatKeys } from '../lib/chatKeys';
import { keyCheckMessage, ownSafetyCode, safetyCodeParam } from '../lib/keyCheck';
import { whatsappUrl } from '../lib/summary';
import { spacing, type, useColors } from '../theme';

/**
 * «Comprobar tu llave con tu coach» (decision of 8 Dec 2026, L3-32, the phone's half of CL-039). When a client changes phone
 * the chat starts a new key, and the Central asks the coach to compare its safety code «by another channel» before accepting
 * it (coach-app/src/main.ts). Three steps for the client: the code of this phone, a text ready to copy or send by WhatsApp,
 * and what the coach does with it. If this phone warned that the coach's key changed (src/lib/coachKeyPin.ts), the code it
 * received comes along (`coach`), so the coach can confirm it too. The phone never accepts a new coach key from here.
 * Resending the plan after the coach accepts the new key is L1-17 (gate 1B), not this screen.
 */
export default function KeyCheckScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const params = useLocalSearchParams<{ coach?: string }>();
  const coachCode = safetyCodeParam(params.coach);
  const [code, setCode] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [openFailed, setOpenFailed] = useState(false);

  useEffect(() => {
    if (!FEATURES.chat) return;
    let alive = true;
    ownSafetyCode(chatKeys)
      .then((value) => alive && setCode(value))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  // Chat off: the same editorial frame, empty, instead of a bare screen under the stack bar.
  if (!FEATURES.chat) return <EdSubScreen fallback="/coach" title={t('keyCheck.title')} />;
  const message = code ? keyCheckMessage(t, code, coachCode) : '';
  const share = () => void Share.share({ message }).catch(() => undefined);
  const openWhatsApp = async () => {
    setOpenFailed(false);
    try {
      await Linking.openURL(whatsappUrl(BRAND.whatsappNumber.replace(/\D/g, ''), message));
    } catch {
      setOpenFailed(true);
    }
  };
  const step = (n: number, title: string) => (
    <SectionTitle>{t('keyCheck.step', { n, total: 3, title })}</SectionTitle>
  );

  return (
    <EdSubScreen fallback="/coach" title={t('keyCheck.title')} subtitle={t('keyCheck.subtitle')}>
      {failed && <ErrorNote text={t('keyCheck.error')} />}

      <EdPanel style={{ gap: spacing.sm }}>
        {step(1, t('keyCheck.step1'))}
        <Text style={{ color: c.edMuted, ...type.body }}>{t('keyCheck.step1Text')}</Text>
        <Text selectable style={{ color: c.text, ...type.title, letterSpacing: 1 }} accessibilityLabel={code ? t('keyCheck.codeA11y', { code: code.split('').join(' ') }) : undefined}>
          {code ?? '…'}
        </Text>
        {coachCode && <Text style={{ color: c.edMuted, ...type.bodySmall }}>{t('keyCheck.coachCode', { code: coachCode })}</Text>}
      </EdPanel>

      <EdPanel style={{ gap: spacing.sm }}>
        {step(2, t('keyCheck.step2'))}
        <Text style={{ color: c.edMuted, ...type.body }}>{t('keyCheck.step2Text')}</Text>
        {code && (
          <View style={{ padding: spacing.md, borderRadius: 12, backgroundColor: c.edTile }}>
            <Text selectable style={{ color: c.text, ...type.body }}>
              {message}
            </Text>
          </View>
        )}
        {Platform.OS !== 'web' && <Button title={t('keyCheck.whatsapp')} icon="logo-whatsapp" disabled={!code} onPress={() => void openWhatsApp()} />}
        <Button variant="secondary" title={t('keyCheck.share')} icon="share-outline" disabled={!code} onPress={share} />
        {openFailed && <ErrorNote text={t('keyCheck.openError')} />}
      </EdPanel>

      <EdPanel style={{ gap: spacing.sm }}>
        {step(3, t('keyCheck.step3'))}
        <Text style={{ color: c.edMuted, ...type.body }}>{t('keyCheck.step3Text')}</Text>
      </EdPanel>

      <InfoNote icon="shield-checkmark-outline" text={t('keyCheck.mismatch')} />
    </EdSubScreen>
  );
}
