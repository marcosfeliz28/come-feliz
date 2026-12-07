import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '../components/typography';

import { Card, ErrorNote, InfoNote, PageHeader, Screen } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { getLinkedAccount } from '../lib/accountState';
import { ApiError, chatFile, chatInfo, chatList, chatPlans, chatRead, chatRegisterKey, chatSend } from '../lib/api';
import { chatKeys, chatRandom, coachKeyPin } from '../lib/chatKeys';
import { coachKeyNotice } from '../lib/coachKeyPin';
import { openCoachPlans, planSession, type ChatDeps, type CoachPlan } from '../lib/chatClient';
import { font, spacing, useColors } from '../theme';

/*
 * «Mi plan» (docs/CENTRAL_COACH.md, batch C6): the diets and routines Marcos sent to this client from his program,
 * end-to-end encrypted and checked (src/lib/planContent.ts). Plain text only. Off with FEATURES.chat.
 */

const deps: ChatDeps = { random: chatRandom, keys: chatKeys, info: chatInfo, registerKey: chatRegisterKey, send: chatSend, list: chatList, read: chatRead, file: chatFile, coachKeyPin };

export default function MyPlanScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const [state, setState] = useState<'loading' | 'no_account' | 'off' | 'ready' | 'error' | 'key_changed'>('loading');
  const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
  const [plans, setPlans] = useState<CoachPlan[]>([]);

  const load = useCallback(async () => {
    try {
      if (!(await getLinkedAccount())) return setState('no_account');
      // The diets already delivered don't need the chat: only the keys. A lapsed plan (403 plan_required) still reads them.
      const session = await planSession(deps);
      setPlans(openCoachPlans((await chatPlans()).plans, session));
      setState('ready');
    } catch (e) {
      // A coach key this phone does not trust: no plan is opened with it.
      const notice = coachKeyNotice(e);
      if (notice) {
        setKeyNotice(notice);
        return setState('key_changed');
      }
      setState(e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured') ? 'off' : 'error');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (!FEATURES.chat) return null;
  const strong = { color: c.text, fontSize: font.body, fontWeight: '700' as const };
  const body = { color: c.text, fontSize: font.body };
  const muted = { color: c.textMuted, fontSize: font.small };

  return (
    <Screen>
      <PageHeader title={t('myPlan.title')} subtitle={t('myPlan.subtitle', { coach: BRAND.coachName })} />
      {state === 'no_account' && <InfoNote text={t('chat.needAccount')} />}
      {state === 'off' && <InfoNote text={t('chat.off')} />}
      {state === 'error' && <ErrorNote text={t('chat.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />}
      {state === 'key_changed' && keyNotice && (
        <ErrorNote
          text={[t('coachKey.title'), t(keyNotice.text), keyNotice.code ? t('coachKey.code', { code: keyNotice.code }) : ''].filter(Boolean).join('\n')}
          onRetry={() => void load()}
          retryLabel={t('common.retry')}
        />
      )}
      {state === 'ready' && plans.length === 0 && <InfoNote text={t('myPlan.empty', { coach: BRAND.coachName })} />}
      {state === 'ready' &&
        plans.map((p) =>
          !p.ok || !p.plan ? (
            <InfoNote key={p.id} text={t('myPlan.unreadable')} />
          ) : (
            <Card key={p.id} style={{ borderTopWidth: 4, borderTopColor: c.brand, gap: spacing.md }}>
              <Text style={{ ...strong, fontSize: font.title }} accessibilityRole="header">
                {`${p.plan.kind === 'diet' ? t('myPlan.diet') : p.plan.kind === 'routine' ? t('myPlan.routine') : t('myPlan.full')}: ${p.plan.title}`}
              </Text>
              {p.plan.notes ? <Text style={body}>{p.plan.notes}</Text> : null}
              {p.plan.days.map((d, i) => (
                <View key={i} style={{ gap: spacing.md, padding: spacing.md, borderRadius: 12, backgroundColor: c.surfaceAlt }}>
                  <Text style={strong}>{d.label}</Text>
                  {d.meals?.map((m, j) => (
                    <View key={j} style={{ gap: 2 }}>
                      <Text style={{ ...body, fontWeight: '600' }}>{m.name}</Text>
                      {m.items.map((it, k) => (
                        <Text key={k} style={body}>{`• ${it.food}${it.amount ? ` — ${it.amount}` : ''}`}</Text>
                      ))}
                      {m.note ? <Text style={muted}>{m.note}</Text> : null}
                    </View>
                  ))}
                  {d.exercises?.map((e, j) => (
                    <View key={j} style={{ gap: 2 }}>
                      <Text style={body}>{`• ${e.name}: ${e.sets} × ${e.reps}${e.rest ? ` · ${t('myPlan.rest', { rest: e.rest })}` : ''}`}</Text>
                      {/* An exercise of the app's library: its sets go to the workout log, marked as from the plan. */}
                      {e.exercise ? (
                        <Pressable
                          onPress={() => router.push({ pathname: '/workout-exercise', params: { id: e.exercise!, source: 'plan' } })}
                          accessibilityRole="button"
                          accessibilityLabel={t('myPlan.logSetsA11y', { name: e.name })}
                          style={{ minHeight: 48, justifyContent: 'center' }}
                        >
                          <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '700' }}>{t('myPlan.logSets')}</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  ))}
                  {d.note ? <Text style={muted}>{d.note}</Text> : null}
                </View>
              ))}
              <Text style={muted}>{t('myPlan.updated', { date: new Date(p.updatedAt).toLocaleDateString() })}</Text>
            </Card>
          ),
        )}
    </Screen>
  );
}
