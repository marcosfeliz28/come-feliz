import { ed25519 } from '@noble/curves/ed25519';

import { fromBase64Url } from './base64';
import { parseGuideTemplate, templateSignedText, type GuideTemplate, type TemplateCatalog } from './guideTemplate';

/*
 * Checking the challenge the server publishes (routes/content.ts): the signature with PLANS_PUBLIC_KEY over the body
 * exactly as served, then every food and exercise. Anything off → null, and the app keeps what it had (the example or
 * the last good one). Pure; the network and storage side is guideTemplateRuntime.ts.
 */

export type ServedTemplate = { body: string; signature: string; publishedAt?: number };

export function verifyPublishedTemplate(served: ServedTemplate | null | undefined, publicKey: string, catalog: TemplateCatalog): GuideTemplate | null {
  if (!served || typeof served.body !== 'string' || typeof served.signature !== 'string' || served.body.length > 300_000) return null;
  const key = fromBase64Url(publicKey);
  const sig = fromBase64Url(served.signature);
  if (!key || key.length !== 32 || !sig || sig.length !== 64) return null;
  try {
    if (!ed25519.verify(sig, new TextEncoder().encode(templateSignedText(served.body)), key)) return null;
    return parseGuideTemplate(JSON.parse(served.body), catalog);
  } catch {
    return null;
  }
}
