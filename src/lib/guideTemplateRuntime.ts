import { API_URL, PLANS_PUBLIC_KEY } from '../config';
import { kvGet, kvSet } from '../db/repo';
import { setPublishedTemplate, templateCatalog } from './guideExample';
import { verifyPublishedTemplate, type ServedTemplate } from './guideTemplateSync';

/*
 * Keeps the challenge Marcos published (docs/CENTRAL_COACH.md, batch C7) on the phone: the last good one is stored
 * and checked again on every start; a newer one is fetched when the challenge screens open. Without a published
 * one, or offline, the app keeps the example or the last good one.
 */

const KV = 'guideTemplate';
let loaded = false;

export async function loadStoredTemplate(): Promise<void> {
  if (loaded) return;
  loaded = true;
  const stored = await kvGet<ServedTemplate>(KV).catch(() => null);
  const t = verifyPublishedTemplate(stored, PLANS_PUBLIC_KEY, templateCatalog());
  if (t) setPublishedTemplate(t);
}

export async function refreshTemplate(): Promise<void> {
  await loadStoredTemplate();
  if (!API_URL || !PLANS_PUBLIC_KEY) return;
  try {
    const res = await fetch(`${API_URL}/v1/content/guide-template`, { headers: { Accept: 'application/json' } });
    if (!res.ok) return;
    const served = (await res.json()) as ServedTemplate;
    const t = verifyPublishedTemplate(served, PLANS_PUBLIC_KEY, templateCatalog());
    if (!t) return;
    setPublishedTemplate(t);
    await kvSet(KV, { body: served.body, signature: served.signature });
  } catch {
    // Offline: what the phone has stays.
  }
}
