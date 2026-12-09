import i18n from '../../i18n';

// QA encargo 52, bajos: «1 pesos» (resumen de un respaldo) y «Se guardarán estas 1 fotos» (exportar fotos).
describe('counts take their singular', () => {
  afterAll(async () => {
    await i18n.changeLanguage('es');
  });

  it('es', async () => {
    await i18n.changeLanguage('es');
    expect(i18n.t('settings.importSummaryWeights', { count: 1 })).toBe('1 peso');
    expect(i18n.t('settings.importSummaryWeights', { count: 3 })).toBe('3 pesos');
    expect(i18n.t('settings.importSummaryEntries', { count: 1 })).toBe('1 alimento registrado');
    expect(i18n.t('settings.importSummaryRecipes', { count: 0 })).toBe('0 recetas');
    expect(i18n.t('exportData.photos.preview', { count: 1 })).toBe('Se guardará esta foto');
    expect(i18n.t('exportData.photos.preview', { count: 2 })).toBe('Se guardarán estas 2 fotos');
  });

  it('en', async () => {
    await i18n.changeLanguage('en');
    expect(i18n.t('settings.importSummaryWeights', { count: 1 })).toBe('1 weight');
    expect(i18n.t('settings.importSummaryFoods', { count: 2 })).toBe('2 custom foods');
    expect(i18n.t('exportData.photos.preview', { count: 1 })).toBe('This photo will be saved');
  });

  it('the text size help no longer promises a jump to Inicio (the navigator is not remounted, _layout.tsx)', async () => {
    await i18n.changeLanguage('es');
    expect(i18n.t('settings.textSizeHint')).not.toMatch(/inicio/i);
  });
});
