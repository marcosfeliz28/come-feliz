# C55 · Cierre de PlanRunCard en Jest

**FALLA el original. PASA la corrección en copia aislada.** El cambio afecta solo a la prueba. No se cambió el código del proyecto ni se repitió la batería completa con el parche.

## Qué ocurrió

En `src/components/__tests__/PlanRunCard.test.tsx`, el auxiliar render deja componentes suscritos entre casos. La última prueba de PlanProgress también deja un árbol montado. Los cambios de idioma (44, 97 y 100) y de estado (104, 111 y 119) provocaron avisos de actualizaciones fuera de act. React siguió trabajando al finalizar la suite. Jest registró «ReferenceError: You are trying to import a file after the Jest environment has been torn down». La pila llegó a PlanRunCard.tsx:27 y src/theme/index.ts:295 (useColorScheme). Es el punto donde aparece la importación tardía. No hay evidencia que justifique modificar el tema o el producto.

La propuesta desmonta todos los árboles dentro de act antes de restablecer el idioma, espera a que el cambio de idioma finalice y agrupa las modificaciones de permisos que alcanzan componentes montados. Se conservan nombres y aserciones. El ensayo compara el paquete de cambios, sin atribuir el resultado a una sola línea.

## Comparación

Se verificó que la copia original es idéntica byte a byte a la de c59b17ebdf95875097f91d941f9ff776e101525a. Ambas ejecuciones usaron el mismo directorio externo, un resolver que remite sus importaciones al directorio original, Node 24.21.0, Jest en serie, CI y bloqueo de conexiones Node. Las dos listas de ocho casos coinciden. Las dos últimas columnas cuentan apariciones literales en la salida, no pruebas individuales.

| Variante | Casos | Salida | ReferenceError | not wrapped in act |
|---|---|---|---|---|
| base | 8/8 | 1 | 2 | 62 |
| fix | 8/8 | 0 | 0 | 0 |

## Diff propuesto para revisión

```diff
--- a/src/components/__tests__/PlanRunCard.test.tsx
+++ b/src/components/__tests__/PlanRunCard.test.tsx
@@ -15,6 +15,15 @@
 
 const texts = (r: ReactTestRenderer) => r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));
 
+const mounted: ReactTestRenderer[] = [];
+
+afterEach(async () => {
+  act(() => {
+    for (const r of mounted.splice(0)) r.unmount();
+  });
+  await i18n.changeLanguage('es');
+});
+
 function render(view: PlanRunView, handlers: Partial<Record<'onStart' | 'onPause' | 'onResume' | 'onPickTomorrow', jest.Mock>> = {}, tomorrow = false) {
   let r!: ReactTestRenderer;
   act(() => {
@@ -31,6 +40,7 @@
       />,
     );
   });
+  mounted.push(r);
   return r;
 }
 
@@ -41,7 +51,6 @@
 };
 
 beforeAll(() => i18n.changeLanguage('es'));
-afterAll(() => i18n.changeLanguage('es'));
 
 describe('PlanRunCard (point 47)', () => {
   it('a delivered plan offers day 1 today or tomorrow and starts it', () => {
@@ -93,11 +102,10 @@
     expect(texts(none).join(' ')).not.toContain('ajuste');
   });
 
-  it('finished, in English too', () => {
-    i18n.changeLanguage('en');
+  it('finished, in English too', async () => {
+    await i18n.changeLanguage('en');
     const r = render({ kind: 'finished', endDate: '2026-11-28' });
     expect(texts(r)).toContain('Plan finished');
-    i18n.changeLanguage('es');
   });
 
   it('finished: history and routines stay; ads come back only if nothing else removes them (L2-19)', () => {
@@ -108,15 +116,15 @@
     // No chat days in the new lines (DM-02 is still open).
     expect(`${i18n.t('myPlan.run.afterEnd')} ${i18n.t('myPlan.run.afterEndAds')}`).not.toMatch(/\d|chat/);
     // Macros Avanzada bought apart keeps the ads off: no «vuelven los anuncios».
-    useApp.setState({ toolEntitlements: ['macros_avanzada'] } as never);
+    act(() => {
+      useApp.setState({ toolEntitlements: ['macros_avanzada'] } as never);
+    });
     const own = render({ kind: 'finished', endDate: '2026-11-28' });
     expect(texts(own)).toContain(i18n.t('myPlan.run.afterEnd'));
     expect(texts(own)).not.toContain(i18n.t('myPlan.run.afterEndAds'));
     act(() => {
-      r.unmount();
-      own.unmount();
+      useApp.setState({ toolEntitlements: [] } as never);
     });
-    useApp.setState({ toolEntitlements: [] } as never);
   });
 });
 
@@ -127,6 +135,7 @@
     act(() => {
       r = create(<PlanProgress view="inReview" dueText="Llega a más tardar el miércoles, 9 de diciembre." onFillForm={jest.fn()} onOpenPlan={onOpenPlan} />);
     });
+    mounted.push(r);
     expect(texts(r)).toContain('Llega a más tardar el miércoles, 9 de diciembre.');
     act(() => {
       r.update(<PlanProgress view="finished" onFillForm={jest.fn()} onOpenPlan={onOpenPlan} />);
```

Para integrar, repetir `node node_modules/jest/bin/jest.js --ci --runInBand --runTestsByPath src/components/__tests__/PlanRunCard.test.tsx` y después la selección del informe local. Exigir código 0 sin errores posteriores al cierre ni avisos de act asociados a este componente.

## SHA-256 en la estación de QA

- base.txt · `6ddee40b54181b67c844c45352b9dc45ff5e5297cfb79245c9a20bc2d276c676`
- fix.txt · `efa93c505e7bb7ce4a7b5461e67ed4ae88c91ebec98c99a6d1d0b000f21d752d`
- base.log · `f4f631e32a1e7b98c8c52db9320f9b498ddfa707ce2b760af30b797798b2be7a`
- fix.log · `81caa65d016705efd85b4e9037122fc8e3dbf688074c9ab5d57c2ead8b8e06b5`
- solo-test.diff · `2024b31c5418a4d38c645cc86277aac1178aa253d6531fafee8f27a4da5e1674`
