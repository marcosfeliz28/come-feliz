/// <reference types="jest" />
/*
 * src/lib/guideTemplateSync.ts: the challenge the server publishes is used only if the signature, the size and
 * the content all check out; anything else gives null (the app keeps what it had). Signed here with a test key.
 */
import { ed25519 } from '@noble/curves/ed25519';

import { toBase64Url } from '../base64';
import { exampleTemplate, templateCatalog } from '../guideExample';
import { templateSignedText } from '../guideTemplate';
import { verifyPublishedTemplate, type ServedTemplate } from '../guideTemplateSync';

const secret = ed25519.utils.randomPrivateKey();
const KEY = toBase64Url(ed25519.getPublicKey(secret));
const catalog = templateCatalog();

const sign = (body: string, key = secret) => toBase64Url(ed25519.sign(new TextEncoder().encode(templateSignedText(body)), key));
const served = (body: string): ServedTemplate => ({ body, signature: sign(body) });
const body = () => JSON.stringify({ ...exampleTemplate(), id: 'marcos-9' });

describe('verifyPublishedTemplate', () => {
  it('accepts a well-signed, valid template', () => {
    expect(verifyPublishedTemplate(served(body()), KEY, catalog)?.id).toBe('marcos-9');
  });

  it('nothing served, or fields of the wrong type, gives null', () => {
    expect(verifyPublishedTemplate(null, KEY, catalog)).toBeNull();
    expect(verifyPublishedTemplate(undefined, KEY, catalog)).toBeNull();
    expect(verifyPublishedTemplate({ body: 5, signature: 'x' } as unknown as ServedTemplate, KEY, catalog)).toBeNull();
    expect(verifyPublishedTemplate({ body: body(), signature: null } as unknown as ServedTemplate, KEY, catalog)).toBeNull();
  });

  it('a body over 300,000 characters is refused before any check', () => {
    const huge = ' '.repeat(300_001);
    expect(verifyPublishedTemplate({ body: huge, signature: sign(huge) }, KEY, catalog)).toBeNull();
  });

  it('a public key or a signature that is not base64url of the right length gives null', () => {
    const s = served(body());
    expect(verifyPublishedTemplate(s, '', catalog)).toBeNull();
    expect(verifyPublishedTemplate(s, '***', catalog)).toBeNull();
    expect(verifyPublishedTemplate(s, toBase64Url(new Uint8Array(31)), catalog)).toBeNull();
    expect(verifyPublishedTemplate({ ...s, signature: '' }, KEY, catalog)).toBeNull();
    expect(verifyPublishedTemplate({ ...s, signature: toBase64Url(new Uint8Array(63)) }, KEY, catalog)).toBeNull();
    expect(verifyPublishedTemplate({ ...s, signature: '***' }, KEY, catalog)).toBeNull();
  });

  it('a signature by another key, or over a changed body, gives null', () => {
    const other = ed25519.utils.randomPrivateKey();
    expect(verifyPublishedTemplate({ body: body(), signature: sign(body(), other) }, KEY, catalog)).toBeNull();
    const s = served(body());
    expect(verifyPublishedTemplate({ ...s, body: s.body.replace('marcos-9', 'marcos-8') }, KEY, catalog)).toBeNull();
  });

  it('a signed body that is not JSON, or not a valid challenge, gives null instead of throwing', () => {
    expect(verifyPublishedTemplate(served('{not json'), KEY, catalog)).toBeNull();
    expect(verifyPublishedTemplate(served('{"v":1}'), KEY, catalog)).toBeNull();
    const fewDays = JSON.stringify({ ...exampleTemplate(), id: 'marcos-9', cut: exampleTemplate().cut.slice(0, 20) });
    expect(verifyPublishedTemplate(served(fewDays), KEY, catalog)).toBeNull();
  });
});
