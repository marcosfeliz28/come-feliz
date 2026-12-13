import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Linking, Pressable, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import { Text } from '../../components/typography';

import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../../components/approvedObjects';
import { PAQUETE_OBJECTS } from '../../components/paqueteUnico';
import { CoachHero, CoachIdentity, CoachRows, ServicesButton } from '../../components/coachEditorial';
import { ED, EdScreen, EdSectionTitle } from '../../components/editorial';
import { Avatar, Button, DecorImage, ErrorNote, SectionTitle, StatusPill } from '../../components/ui';
import { applicationId } from 'expo-application';

import { BRAND, FEATURES } from '../../config';
import { listBoughtServices, type PlanService } from '../../db/planRepo';
import { kvGet } from '../../db/repo';
import { currentLocale } from '../../i18n';
import { getLinkedAccount } from '../../lib/accountState';
import { cardTextColumn, coachScrollBottomInset, shouldStackCard } from '../../lib/coachLayout';
import { toDateKey } from '../../lib/dates';
import { formatDateLong, formatDateLongInline } from '../../lib/format';
import { loadKeepingData } from '../../lib/loadGuard';
import { messagesRowAction, plansDestination, servicesDestination } from '../../lib/coachRoutes';
import { PlanProgress, type PlanProgressView } from '../../components/seguimientoEditorial';
import { planDueKey } from '../../lib/planDelivery';
import { planCoachKey, planFormTooOldKey, planRenewalKey } from '../../lib/planSyncRunner';
import { COACHES, maybeCoachId, teamNames, type CoachId } from '../../lib/coaches';
import { productKind } from '../../lib/plans';
import { coachTimeActive } from '../../lib/access';
import { useAccess } from '../../store/access';
import { useApp } from '../../store/app';
import { relief } from '../../lib/relief';
import { CONTENT_MAX_WIDTH, font, radius, spacing, useColors, useIsLight } from '../../theme';

/**
 * The coach (redesign of 2 October 2026, COA01 and COA02): who the coach is (initials until there
 * is an approved photo), what can be sent and how it's reviewed first, plans and codes. Nothing is
 * sent from here: every message goes through the review screen (src/app/coach-send.tsx).
 */
export default function CoachScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  // The retired «Coach» tier is never sold again (L2-16): the old WhatsApp path is decided by the access union, and stays
  // only for whoever already bought that tier (legacyCoachWhatsApp). A plan's follow-up is the app chat; with the chat off,
  // the «Mensajes» row offers WhatsApp to Marcos instead (owner, 8 Dec 2026; messagesRowAction).
  const access = useAccess();
  const coachUntil = useApp((s) => s.coachUntil);
  const [howOpen, setHowOpen] = useState(false);
  // Measured height of the fixed «Ver servicios» block (grows with large text): the scroll content ends that far plus a gap above it.
  const [servicesHeight, setServicesHeight] = useState<number | null>(null);
  const unlocked = access.legacyCoachWhatsApp;
  const messages = messagesRowAction(FEATURES, BRAND.whatsappNumber);
  const openMessages = () => {
    if (messages.kind === 'route') router.push(messages.href);
    else Linking.openURL(messages.url).catch(() => Alert.alert(t('common.linkFailed')));
  };
  const codeActive = !!coachUntil && coachTimeActive(coachUntil);
  const coachFirst = BRAND.coachName.split(' ')[0];
  // The role is in capitals: at narrow widths the avatar goes above the text so no word breaks in the middle («TRANSFORMACI/ÓN»).
  const { width, fontScale } = useWindowDimensions();
  const roleTracking = 1.4;
  const stackCoach = shouldStackCard(
    cardTextColumn(Math.min(width, CONTENT_MAX_WIDTH), ED.margin, spacing.xl, 56 * 2 + spacing.sm, spacing.lg),
    [{ text: t('coach.roleTeam'), size: font.meta, tracking: roleTracking }],
    fontScale,
  );

  return (
    <View style={{ flex: 1 }}>
    <EdScreen contentStyle={{ paddingTop: 0, paddingBottom: coachScrollBottomInset(servicesHeight, ED.group) }}>
      <CoachHero title={t('tabs.coach')} subtitle={t('editorial.coachSubtitleLight')} />

      {/* Coach is for follow-up; catalog browsing stays in Planes. */}
      <View style={{ paddingHorizontal: ED.margin, gap: ED.gap }}>
        <CoachIdentity />
        <CoachRows
          rows={[
            { icon: 'planes', photo: TANDA3_OBJECTS.inv25.row, title: t('tabs.plans'), text: t('coach.plansRowText'), onPress: () => router.push(plansDestination(unlocked, FEATURES)) },
            { icon: 'mensajes', photo: HIGGSFIELD_ICONS.mensajes, title: t('editorial.coachMessages'), text: messages.kind === 'whatsapp' ? t('coachS2.messagesWhatsApp', { coach: coachFirst }) : t('coachS2.messagesText'), onPress: openMessages },
            // «Enviar chequeo» (approved redesign; QA encargo 32 step 3): only where it can be sent (chat on) or in the
            // internal QA app, so a store build never offers an action that cannot work.
            ...(FEATURES.chat || applicationId === 'com.marcosfeliz.comefeliz.qa'
              ? [{ icon: 'mensajes' as const, photo: HIGGSFIELD_ICONS.resumenEnviar, title: t('checkin.open'), text: t('checkin.rowText', { coach: BRAND.coachName }), onPress: () => router.push({ pathname: '/checkin', params: { from: 'coach' } }) }]
              : []),
          ]}
        />
        <RoleNote />
      </View>

      {/* What the app already offered on this screen (who the coach is, plans, what is shared and how), kept below the design. */}
      <View style={{ paddingHorizontal: ED.margin, paddingTop: ED.group - ED.gap, gap: spacing.xl }}>
      <EdSectionTitle>
        {t('editorial.coachMore')}
      </EdSectionTitle>

      <View style={{ flexDirection: stackCoach ? 'column' : 'row', alignItems: stackCoach ? 'flex-start' : 'center', gap: spacing.lg, padding: spacing.xl, borderRadius: radius.xl, backgroundColor: c.inverse }}>
        {/* Audit point 65: the two coaches who attend the plans. */}
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Avatar initials={COACHES.marcos.initials} size={56} onDark />
          <Avatar initials={COACHES.genesis.initials} size={56} onDark />
        </View>
        <View style={stackCoach ? { alignSelf: 'stretch', gap: spacing.xs } : { flex: 1, gap: spacing.xs }}>
          <Text style={{ color: c.onInverse, fontSize: font.title, fontWeight: '600' }}>{teamNames(locale)}</Text>
          <Text style={{ color: c.onInverseMuted, fontSize: font.meta, fontWeight: '600', letterSpacing: roleTracking, textTransform: 'uppercase' }}>{t('coach.roleTeam')}</Text>
          <View style={{ marginTop: spacing.xs, paddingLeft: spacing.md, borderLeftWidth: 2, borderLeftColor: c.onInverseMuted }}>
            <Text style={{ color: c.onInverse, fontSize: font.body }}>{t('coach.tagline')}</Text>
          </View>
        </View>
      </View>


      <PersonalPlans />

      {unlocked && codeActive && <StatusPill tone="sage" icon="checkmark-circle-outline" label={t('coach.codeActive', { date: formatDateLong(toDateKey(new Date(coachUntil!)), locale) })} />}

      <View style={{ gap: spacing.sm }}>
        <SoftRow image={HIGGSFIELD_ICONS.resumenEnviar} title={t('coach.reviewTitle')} text={t('coach.reviewText')} href={{ pathname: '/coach-send', params: { kind: 'week' } }} />
        <SoftRow image={HIGGSFIELD_ICONS.eligesCompartir} title={t('coach.chooseTitle')} text={t('coach.chooseText')} href={{ pathname: '/coach-send', params: { kind: 'today' } }} />
        {/* A discreet way into Suplementos (audit point 43): food first, the catalog only informs. */}
        <SoftRow image={HIGGSFIELD_OBJECTS.supplements} title={t('supplements.title')} text={t('supplements.coachRowText')} href="/supplements" heavy />
      </View>

      {FEATURES.chat && <Button title={t('chat.title', { coach: BRAND.coachName })} icon="chatbubbles-outline" onPress={() => router.push('/chat')} />}
      {(FEATURES.chat || FEATURES.qaDemoPlan) && <Button title={t('myPlan.title')} icon="clipboard-outline" image={PAQUETE_OBJECTS.planPdf.row} variant="secondary" onPress={() => router.push('/my-plan')} />}

      {unlocked ? (
        <Button title={t('coach.chat', { coach: coachFirst })} icon="logo-whatsapp" onPress={() => router.push({ pathname: '/coach-send', params: { kind: 'hello' } })} />
      ) : (
        <Button title={t('common.seePlans')} icon="star" image={HIGGSFIELD_ICONS.verPlanes} onPress={() => router.push(servicesDestination(FEATURES))} />
      )}

      <View style={{ borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}>
        <Pressable
          onPress={() => setHowOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: howOpen }}
          accessibilityLabel={`${t('coach.howTitle')}. ${t('coach.howText')}`}
          accessibilityHint={t('editorial.coachHowHint')}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, opacity: pressed ? 0.7 : 1 })}
        >
          <DecorImage source={HIGGSFIELD_ICONS.comoFunciona} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('coach.howTitle')}</Text>
            <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('coach.howText')}</Text>
          </View>
          <Ionicons name={howOpen ? 'chevron-up' : 'chevron-down'} size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
        </Pressable>
        {howOpen && (
          <View style={{ gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
            {(t('coach.howSteps', { returnObjects: true, coach: BRAND.coachName }) as string[]).map((step, i) => (
              <View key={step} style={{ flexDirection: 'row', gap: spacing.md }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: c.brand, fontSize: font.small, fontWeight: '600' }}>{i + 1}</Text>
                </View>
                <Text style={{ flex: 1, color: c.text, fontSize: font.body }}>{step}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      </View>
    </EdScreen>
    <ServicesButton
      onPress={() => router.push(servicesDestination(FEATURES))}
      onLayout={(e) => { const h = Math.ceil(e.nativeEvent.layout.height); setServicesHeight((prev) => (prev === h ? prev : h)); }}
    />
    </View>
  );
}

/** What Marcos is and is not: a fitness and transformation coach, never a doctor or a dietitian. */
function RoleNote() {
  const { t } = useTranslation();
  const c = useColors();
  return <Text style={{ color: c.edMuted, fontSize: font.body, lineHeight: Math.round(font.body * 1.4) }}>{t('coachS2.roleNote')}</Text>;
}

/*
 * The personal plans bought (docs/FASE_C_PLAN_PERSONALIZADO.md): one card per plan, by where it is. The states come
 * from the server (planSync); this only shows them and opens the next step.
 */
function PersonalPlans() {
  const { t } = useTranslation();
  const [plans, setPlans] = useState<PlanService[]>([]);
  /** Reading the plans bought failed: they are not hidden as if there were none; the note offers to try again. */
  const [loadError, setLoadError] = useState(false);
  const focused = useRef(false);
  const load = useCallback(() => {
    void loadKeepingData(
      async () => {
        const account = await getLinkedAccount();
        return account ? listBoughtServices(account.appUserId) : [];
      },
      (list) => setPlans(list.filter((s) => productKind(s.product) === 'plan')),
      setLoadError,
      () => focused.current,
    );
  }, []);

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      load();
      return () => {
        focused.current = false;
      };
    }, [load]),
  );

  if (!(FEATURES.plansStore || FEATURES.plansPreview)) return null;
  if (plans.length === 0 && loadError) return <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />;
  if (plans.length === 0) return null;
  return (
    <View style={{ gap: spacing.sm }}>
      <SectionTitle>{t('planStatus.sectionTitle')}</SectionTitle>
      <StatusPill icon="person-outline" tone="sage" label={t('plans.hub.directCheck')} />
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
      {plans.map((p) => (
        <PersonalPlanCard key={p.id} service={p} />
      ))}
    </View>
  );
}

/** What each state of a plan says, and the one button it may have. No button for «not_viable» or «refunded». */
const PLAN_VIEW: Record<string, PlanProgressView> = {
  form_pending: 'formPending',
  in_review: 'inReview',
  delivered: 'delivered',
  active: 'delivered',
  paused: 'delivered',
  finished: 'finished',
  not_viable: 'notViable',
  refunded: 'refunded',
};

function PersonalPlanCard({ service }: { service: PlanService }) {
  const { t } = useTranslation();
  const { noAds } = useAccess();
  const view = PLAN_VIEW[service.state];
  // The date shown when the form was sent (src/app/intake.tsx): «Llega a más tardar el …».
  const [dueBy, setDueBy] = useState<string | null>(null);
  useEffect(() => {
    if (view !== 'inReview') return;
    let alive = true;
    kvGet<unknown>(planDueKey(service.id))
      .then((v) => {
        if (alive && typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) setDueBy(v);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [service.id, view]);
  // Who attends this plan (audit point 65), as the last sync said (src/lib/planSyncRunner.ts).
  const [coach, setCoach] = useState<CoachId | null>(null);
  useEffect(() => {
    let alive = true;
    kvGet<unknown>(planCoachKey(service.id))
      .then((v) => {
        if (alive) setCoach(maybeCoachId(v));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [service.id]);
  // A renewal reuses the earlier form; if that form was deleted the server asks for it again (form_pending): say why.
  // DM-03: a renewal whose last form is more than 6 months old asks for a new one: say that instead.
  const [renewal, setRenewal] = useState(false);
  const [formTooOld, setFormTooOld] = useState(false);
  useEffect(() => {
    if (view !== 'formPending') return;
    let alive = true;
    kvGet<unknown>(planRenewalKey(service.id))
      .then((v) => {
        if (alive) setRenewal(v === true);
      })
      .catch(() => undefined);
    kvGet<unknown>(planFormTooOldKey(service.id))
      .then((v) => {
        if (alive) setFormTooOld(v === true);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [service.id, view]);
  if (!view) return null;
  const form = { pathname: '/intake' as const, params: { serviceId: service.id } };
  const coachText = coach ? t('planStatus.coachLine', { name: COACHES[coach].name }) : undefined;
  const dueText = dueBy ? t('planStatus.inReview.dueBy', { date: formatDateLongInline(dueBy, currentLocale()) }) : undefined;
  // «Seguimiento» as approved on 27 Nov 2026 (aprobados/sesion-2-62-pantallas-27, 33, 34 and 60).
  const formAgainText = view !== 'formPending' ? undefined : formTooOld ? t('planStatus.formPending.formTooOld') : renewal ? t('planStatus.formPending.renewalAgain') : undefined;
  // L2-19: «Plan terminado» says what stays and what ends; the ads line only if nothing else keeps them off.
  const afterEndText = view === 'finished' ? [t('myPlan.run.afterEnd'), noAds ? '' : t('myPlan.run.afterEndAds')].filter(Boolean).join(' ') : undefined;
  return <PlanProgress view={view} dueText={dueText} coachText={coachText} noteText={formAgainText ?? afterEndText} onFillForm={() => router.push(form)} onOpenPlan={() => router.push('/my-plan')} />;
}

function SoftRow({ image, title, text, href, heavy = false }: { image: ImageSourcePropType; title: string; text: string; href: Href; heavy?: boolean }) {
  const c = useColors();
  const light = useIsLight();
  // QA 62 (L1-15): a cold open of a heavy screen (Suplementos) keeps the JS thread busy for seconds. The row shows progress
  // at once and ignores further taps meanwhile, so a second tap cannot land on the new screen and open something else.
  const [opening, setOpening] = useState(false);
  const hrefRef = useRef(href);
  useEffect(() => { hrefRef.current = href; });
  useEffect(() => {
    if (!opening) return;
    const go = setTimeout(() => router.push(hrefRef.current), 50);
    const reset = setTimeout(() => setOpening(false), 4000);
    return () => { clearTimeout(go); clearTimeout(reset); };
  }, [opening]);
  return (
    <Pressable
      onPress={() => { if (!heavy) router.push(href); else if (!opening) setOpening(true); }}
      accessibilityRole="button"
      accessibilityState={heavy ? { busy: opening } : undefined}
      accessibilityLabel={`${title}. ${text}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 64,
        padding: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: c.surfaceAlt,
        ...relief('neutral', pressed, light),
      })}
    >
      <DecorImage source={image} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.meta }}>{text}</Text>
      </View>
      {opening ? (
        <ActivityIndicator testID="soft-row-progress" size="small" color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
      ) : (
        <Ionicons name="chevron-forward" size={20} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
      )}
    </Pressable>
  );
}
