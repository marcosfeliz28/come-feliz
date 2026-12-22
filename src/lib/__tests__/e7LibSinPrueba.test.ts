/*
 * Encargo 7 (B01-B05): pruebas para 5 módulos de src/lib que ninguna prueba importaba
 * (docs/nemotron/scripts/e7-evidencia.mjs b01). Prueba nueva; no cambia ninguna existente.
 */
import { Alert, Linking, Platform } from 'react-native';

import { creditSourceParts, sanitizeCreditSources } from '../creditSources';
import { MANUAL_ART, MEAL_ART } from '../mealIcons';
import { showPermissionsInfo } from '../permissionsInfo';
import { relief } from '../relief';
import { openLastRetoTipTap } from '../retoTipTaps';

const mockPush = jest.fn();
const mockNavigate = jest.fn();
jest.mock('expo-router', () => ({ router: { push: (...a: unknown[]) => mockPush(...a), navigate: (...a: unknown[]) => mockNavigate(...a) } }));
let mockLast: unknown = null;
jest.mock('expo-notifications', () => ({ getLastNotificationResponseAsync: async () => mockLast, addNotificationResponseReceivedListener: () => ({ remove: () => undefined }) }));
const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({ kvGet: async (k: string) => mockKv.get(k) ?? null, kvSet: async (k: string, v: unknown) => void mockKv.set(k, v) }));
jest.mock('../retoTips', () => ({ retoTipRoute: (d: { day?: number } | null) => (d && typeof d.day === 'number' ? `/reto?day=${d.day}` : null) }));
jest.mock('../planNotices', () => ({ planNoticeRoute: () => null }));

describe('B01 creditSources', () => {
  it('acepta un reparto que suma el total y lo ordena sin ceros', () => {
    const s = sanitizeCreditSources({ macros: 10, pack: 0, legacy: 2 }, 12);
    expect(s).toEqual({ macros: 10, pack: 0, legacy: 2 });
    expect(creditSourceParts(s!)).toEqual([{ key: 'macros', count: 10 }, { key: 'legacy', count: 2 }]);
  });
  it('rechaza lo que no suma, negativos, decimales, textos y vacíos', () => {
    expect(sanitizeCreditSources({ macros: 1, pack: 1, legacy: 1 }, 4)).toBeNull();
    expect(sanitizeCreditSources({ macros: -1, pack: 1, legacy: 0 }, 0)).toBeNull();
    expect(sanitizeCreditSources({ macros: 1.5, pack: 0, legacy: 0 }, 1.5)).toBeNull();
    expect(sanitizeCreditSources({ macros: '1', pack: 0, legacy: 0 }, 1)).toBeNull();
    expect(sanitizeCreditSources(null, 0)).toBeNull();
    expect(sanitizeCreditSources('x', 0)).toBeNull();
  });
});

describe('B02 relief', () => {
  it('pulsado baja 3 y acorta la sombra; transform siempre es una lista', () => {
    const up = relief('primary', false, true);
    const down = relief('primary', true, true);
    expect(up.transform).toEqual([{ translateY: 0 }]);
    expect(down.transform).toEqual([{ translateY: 3 }]);
    expect(String(up.boxShadow)).toContain('4px');
    expect(String(down.boxShadow)).toContain('1px');
  });
  it('claro y oscuro usan colores distintos', () => {
    expect(relief('neutral', false, true).boxShadow).not.toEqual(relief('neutral', false, false).boxShadow);
  });
});

describe('B03 mealIcons', () => {
  it('hay arte para las 4 comidas y para el registro manual', () => {
    expect(Object.keys(MEAL_ART).sort()).toEqual(['breakfast', 'dinner', 'lunch', 'snack']);
    for (const v of Object.values(MEAL_ART)) expect(v).toBeTruthy();
    expect(MANUAL_ART).toBeTruthy();
  });
});

describe('B04 permissionsInfo', () => {
  const t = (k: string) => k;
  afterEach(() => jest.restoreAllMocks());
  it('en el teléfono abre un aviso con cerrar, privacidad y ajustes', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const open = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    showPermissionsInfo(t);
    const buttons = alert.mock.calls[0]![2]!;
    expect(buttons.map((b) => b.text)).toEqual(['common.close', 'settings.privacyInfo', 'editorial.permissionsOpen']);
    buttons[1]!.onPress!();
    expect(mockPush).toHaveBeenCalledWith('/privacy-info');
    buttons[2]!.onPress!();
    expect(open).toHaveBeenCalled();
  });
  it('si abrir los ajustes falla, no lanza', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    jest.spyOn(Linking, 'openSettings').mockRejectedValue(new Error('no'));
    showPermissionsInfo(t);
    expect(() => alert.mock.calls[0]![2]![2]!.onPress!()).not.toThrow();
  });
});

describe('B05 retoTipTaps.openLastRetoTipTap', () => {
  const NOW = 1_800_000_000_000;
  const tap = (id: string, date: number, data: unknown) => ({ notification: { date, request: { identifier: id, content: { data } } } });
  beforeEach(() => {
    mockKv.clear();
    mockNavigate.mockClear();
    expect(Platform.OS).not.toBe('web');
  });
  it('abre el día del reto una sola vez', async () => {
    mockLast = tap('n1', NOW - 1000, { day: 3 });
    await openLastRetoTipTap(NOW);
    await openLastRetoTipTap(NOW);
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/reto?day=3');
  });
  it('no abre toques de hace más de un día, del futuro, sin fecha o sin ruta', async () => {
    for (const last of [tap('a', NOW - 25 * 3600_000, { day: 1 }), tap('b', NOW + 120_000, { day: 1 }), tap('c', Number.NaN, { day: 1 }), tap('d', NOW, { otro: 1 }), null]) {
      mockLast = last;
      await openLastRetoTipTap(NOW);
    }
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
