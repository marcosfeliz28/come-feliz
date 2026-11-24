import { atlasCommandScript, parseAtlasEvent } from '../atlasBridge';

describe('3D atlas bridge', () => {
  it('accepts only the three events, with a known muscle', () => {
    expect(parseAtlasEvent('{"type":"ready"}')).toEqual({ type: 'ready' });
    expect(parseAtlasEvent('{"type":"no3d"}')).toEqual({ type: 'no3d' });
    expect(parseAtlasEvent('{"type":"muscle","muscle":"quads"}')).toEqual({ type: 'muscle', muscle: 'quads' });
    expect(parseAtlasEvent('{"type":"muscle","muscle":"uterus"}')).toBeNull();
    expect(parseAtlasEvent('{"type":"navigate","url":"https://x"}')).toBeNull();
    expect(parseAtlasEvent('not json')).toBeNull();
    expect(parseAtlasEvent({ type: 'ready' })).toBeNull();
    expect(parseAtlasEvent('x'.repeat(600))).toBeNull();
  });

  it('builds commands as JSON only, safely quoted', () => {
    expect(atlasCommandScript({ type: 'side', side: 'back' })).toBe(`window.postMessage("{\\"type\\":\\"side\\",\\"side\\":\\"back\\"}", '*'); true;`);
    expect(atlasCommandScript({ type: 'select', muscle: null })).toContain('\\"muscle\\":null');
  });
});
