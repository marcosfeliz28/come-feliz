/// <reference types="jest" />
/*
 * Audit of 3 October 2026, batch 4 (screens): on the web, confirmations use the browser's dialogs
 * instead of doing nothing; legal links say so when they can't open; counts of one read in singular.
 */
const mockOpenBrowser = jest.fn();
jest.mock('expo-web-browser', () => ({ openBrowserAsync: (url: string) => mockOpenBrowser(url) }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { Alert } from 'react-native';

import i18n from '../../i18n';
import { openPage } from '../links';
import { browserAlert } from '../webAlert';
/* eslint-enable import/first */

function dialogs(answers: boolean[]) {
  const shown: string[] = [];
  return {
    shown,
    alert: (text: string) => void shown.push(`alert:${text}`),
    confirm: (text: string) => {
      shown.push(`confirm:${text}`);
      return answers.shift() ?? false;
    },
    later: (run: () => void) => run(),
  };
}

describe('confirmations on the web', () => {
  it('a delete asks with confirm and runs only what was chosen', () => {
    const remove = jest.fn();
    const cancel = jest.fn();
    const buttons = [
      { text: 'Cancelar', style: 'cancel' as const, onPress: cancel },
      { text: 'Eliminar', style: 'destructive' as const, onPress: remove },
    ];
    const yes = dialogs([true]);
    browserAlert(yes)('¿Eliminar?', 'No se puede deshacer.', buttons);
    expect(yes.shown).toEqual(['confirm:¿Eliminar?\n\nNo se puede deshacer.']);
    expect(remove).toHaveBeenCalledTimes(1);
    expect(cancel).not.toHaveBeenCalled();

    const no = dialogs([false]);
    browserAlert(no)('¿Eliminar?', undefined, buttons);
    expect(no.shown).toEqual(['confirm:¿Eliminar?']);
    expect(remove).toHaveBeenCalledTimes(1);
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it('a plain message is an alert, and its only button still runs', () => {
    const ok = jest.fn();
    const d = dialogs([]);
    browserAlert(d)('Listo');
    browserAlert(d)('Guardado', 'Tu respaldo está listo.', [{ text: 'OK', onPress: ok }]);
    browserAlert(d)('Aviso', undefined, [{ text: 'Entendido', style: 'cancel', onPress: ok }]);
    expect(d.shown).toEqual(['alert:Listo', 'alert:Guardado\n\nTu respaldo está listo.', 'alert:Aviso']);
    expect(ok).toHaveBeenCalledTimes(2);
  });

  it('with several actions, each is offered in turn and cancel runs if none is taken', () => {
    const first = jest.fn();
    const second = jest.fn();
    const cancel = jest.fn();
    const buttons = [
      { text: 'Cancelar', style: 'cancel' as const, onPress: cancel },
      { text: 'Seguir', onPress: first },
      { text: 'Descartar', onPress: second },
    ];
    const d = dialogs([false, true]);
    browserAlert(d)('Receta sin guardar', undefined, buttons);
    expect(d.shown).toEqual(['confirm:Receta sin guardar\n\nSeguir', 'confirm:Receta sin guardar\n\nDescartar']);
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
    browserAlert(dialogs([false, false]))('Receta sin guardar', undefined, buttons);
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it('the chosen handler runs after the dialog, not inside it', () => {
    const queued: (() => void)[] = [];
    const remove = jest.fn();
    browserAlert({ alert: () => {}, confirm: () => true, later: (run) => void queued.push(run) })('¿Salir?', undefined, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', onPress: remove },
    ]);
    expect(remove).not.toHaveBeenCalled();
    queued.forEach((run) => run());
    expect(remove).toHaveBeenCalledTimes(1);
  });
});

describe('legal links', () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  beforeEach(() => {
    alert.mockClear();
    mockOpenBrowser.mockReset();
  });

  it('without a server address the link is not a web page: says so', async () => {
    await openPage('/privacy');
    await openPage('undefined/terms');
    expect(mockOpenBrowser).not.toHaveBeenCalled();
    expect(alert).toHaveBeenCalledTimes(2);
    expect(alert).toHaveBeenCalledWith(i18n.t('common.linkFailed'));
  });

  it('opens a real address, and says so if the browser fails', async () => {
    mockOpenBrowser.mockResolvedValueOnce({ type: 'opened' });
    await openPage('https://api.example.com/privacy');
    expect(mockOpenBrowser).toHaveBeenCalledWith('https://api.example.com/privacy');
    expect(alert).not.toHaveBeenCalled();
    mockOpenBrowser.mockRejectedValueOnce(new Error('no browser'));
    await openPage('https://api.example.com/terms');
    expect(alert).toHaveBeenCalledWith(i18n.t('common.linkFailed'));
  });
});

describe('plurals', () => {
  it.each(['es', 'en'] as const)('a count of one reads in singular (%s)', async (lng) => {
    await i18n.changeLanguage(lng);
    const one = i18n.t('photo.remaining', { count: 1 });
    const two = i18n.t('photo.remaining', { count: 2 });
    expect(one).toBe(lng === 'es' ? 'Te queda 1 foto hoy' : '1 photo left today');
    expect(two).toBe(lng === 'es' ? 'Te quedan 2 fotos hoy' : '2 photos left today');
    expect(i18n.t('settings.importCacheSkipped', { count: 1 })).toMatch(lng === 'es' ? /^No se copia 1 producto / : /^1 product /);
    expect(i18n.t('settings.importCacheSkipped', { count: 3 })).toMatch(lng === 'es' ? /^No se copian 3 productos / : /^3 products /);
  });
});
