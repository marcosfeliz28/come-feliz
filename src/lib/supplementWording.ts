/**
 * Owner's decision (Marcos, 7 Dec 2026): «elimíname la palabra no evidencia científica o nada que tenga que ver con cosas así».
 * No text a person sees in the supplements area may say there is no, little, limited, weak or insufficient evidence, or that
 * something is unproven, in Spanish or English. Pure module (no React): the patterns are checked by tests over every visible
 * string of the catalog and of the translations.
 *
 * Two sets:
 *   - CORE applies to every visible string, safety texts included («No se ha establecido que sea segura en el embarazo» is a
 *     safety message and is not matched: only evidence wording is);
 *   - EFFICACY adds wording that is evidence talk in a description or a note but a safety message in a caution («no hay
 *     información fiable sobre su seguridad en el embarazo»), so it applies only to the descriptive fields.
 */

const W = '(?:[\\p{L}\\d-]+\\s+)';

export const NEGATIVE_EVIDENCE_CORE: Record<'es' | 'en', RegExp> = {
  es: new RegExp(
    [
      `\\b(?:sin|no hay|tampoco hay|no existe|no existen|no tiene|no da|no aporta|no ofrece|no cita|no encontr[oó]|faltan?|falta de|poca|muy poca|escasa|ninguna)\\s+${W}{0,3}evidencias?\\b`,
      `\\bevidencias?\\s+${W}{0,12}(?:insuficientes?|limitadas?|escasas?|d[eé]bil(?:es)?|incierta|poco clara|no (?:es |son )?concluyentes?|contradictorias?|mixtas?|pobres?|menor|acotada|no basta|no (?:es|son) (?:suficientes?|clara|buena|s[oó]lida))`,
      `\\bno\\s+${W}{0,3}(?:evidencias?|pruebas?)\\b`,
      '\\b(?:no hay|sin|no existe) (?:una |ninguna )?revisi[oó]n oficial\\b',
      `\\bno tiene\\s+${W}{0,2}revisi[oó]n oficial\\b`,
      '\\bno (?:son|es|fueron|fue|resultan?) concluyentes?\\b',
      '\\bno (?:prueba|demuestra|demuestran) que\\b',
      '\\bno hay respaldo\\b',
      `\\bningun[oa]\\s+${W}{0,4}(?:ha|han)\\s+(?:mostrado|demostrado|probado)`,
      '\\binsuficientes?\\b',
      `\\bno (?:est[aá]n?|est[eé]n?|ha sido|han sido|se ha|se han|queda|qued[oó]|fue|ha|han) ${W}?(?:demostrad|probad|comprobad|confirmad)[oa]s?`,
      '\\bsin (?:demostrar|probar|comprobar)\\b',
      `\\b(?:no hay|no existen?|sin|faltan?|falta de)\\s+${W}{0,2}pruebas?\\b`,
      `\\b(?:pruebas|estudios|datos|investigaci[oó]n|evidencias?)\\s+${W}{0,4}(?:son|es|est[aá]n?|resulta|resultan|sigue siendo|siguen siendo)\\s+(?:muy\\s+)?(?:limitad|escas|insuficient|mixt|contradictori|poc[oa]s)`,
      `\\b(?:con|de)\\s+(?:muy\\s+)?(?:poca|limitada|escasa)\\s+evidencia`,
    ].join('|'),
    'iu',
  ),
  en: new RegExp(
    [
      `\\b(?:no|without|lack(?:s|ing)?(?: of)?|little|scant|insufficient|limited|weak|not enough|any|lacks|conflicting|sparse|mixed|enough|sufficient)\\s+${W}{0,3}evidence\\b`,
      `\\bevidence\\s+${W}{0,12}(?:is|are|was|were|remains|has been)\\s+(?:\\w+\\s+)?(?:limited|weak|unclear|inconclusive|lacking|scarce|sparse|mixed|conflicting|insufficient|poor|uncertain|smaller|not (?:enough|conclusive|clear|strong|good|sufficient))`,
      `\\bevidence\\s+(?:still\\s+|remains\\s+)?(?:limited|weak|lacking|scarce|sparse|mixed|insufficient|unclear)\\b`,
      `\\b(?:no|not|n't)\\s+${W}{0,3}evidence\\b`,
      '\\bno official review\\b',
      '\\b(?:not |in)conclusive\\b',
      `\\b(?:not|n't)\\s+prove\\b`,
      '\\bno support for\\b',
      `\\bno\\s+${W}{0,2}source confirms\\b`,
      '\\bnot (?:definite|confirmed)\\b',
      '\\binsufficient(?:ly)?\\b',
      `\\b(?:not|never|n't)\\s+(?:been\\s+)?(?:\\w+ly\\s+)?(?:proven|proved|demonstrated|shown)\\b`,
      '\\bunproven\\b',
      `\\b(?:no|not|without)\\s+${W}?proof\\b`,
      `\\b(?:studies|research|data|evidence)\\s+${W}{0,4}(?:is|are|remain|remains)\\s+(?:very\\s+)?(?:limited|scarce|insufficient|mixed|few)`,
    ].join('|'),
    'iu',
  ),
};

export const NEGATIVE_EVIDENCE_EFFICACY: Record<'es' | 'en', RegExp> = {
  es: new RegExp(
    [
      `\\bno hay\\s+${W}{0,3}(?:informaci[oó]n|datos|investigaci[oó]n|estudios)\\b`,
      '\\bpocos estudios\\b',
      `\\bno (?:est[aá]|queda) claro\\b`,
      '\\bque lo demuestren?\\b',
      '\\bno basta\\b',
      '\\b(?:resultados (?:mixtos|mezclados|inconsistentes|contradictorios))\\b',
      '\\bpocos datos\\b',
      '\\bpocas investigaciones\\b',
      `\\bno hay\\s+${W}{0,2}ensayos\\b`,
      `\\bresultados\\s+${W}{0,4}(?:son|fueron|siguen siendo)?\\s*(?:inconsistentes|contradictorios|mixtos|dispares|no (?:son )?uniformes)`,
      `\\bno (?:encontr[oó]|hall[oó])\\s+${W}{0,2}estudios\\b`,
      '\\bno se sabe con (?:claridad|certeza)\\b',
      '\\bpoco clar[oa]s?\\b',
    ].join('|'),
    'iu',
  ),
  en: new RegExp(
    [
      '\\bno reliable (?:information|data)\\b',
      '\\bnot enough (?:reliable\\s+)?(?:information|research|studies|data)\\b',
      `\\bfew\\s+${W}{0,2}studies\\b`,
      `\\b(?:no|few)\\s+${W}{0,2}(?:data|studies|patients)\\b`,
      '\\b(?:unclear|not clear)\\b',
      '\\bnot (?:been )?tested\\b',
      '\\bnot enough to\\b',
      '\\blittle data\\b',
      `\\bno\\s+${W}{0,2}trials\\b`,
      '\\b(?:mixed|inconsistent|conflicting)\\b[^.;]{0,30}\\bresults\\b',
      `\\bresults\\s+${W}{0,4}(?:are|were|remain)?\\s*(?:inconsistent|conflicting|mixed|not consistent)`,
    ].join('|'),
    'iu',
  ),
};

/** The first negative-evidence phrase in `text`, or null. `efficacy` adds the descriptive-field patterns. */
export function negativeEvidencePhrase(text: string, lang: 'es' | 'en', efficacy: boolean): string | null {
  const m = NEGATIVE_EVIDENCE_CORE[lang].exec(text) ?? (efficacy ? NEGATIVE_EVIDENCE_EFFICACY[lang].exec(text) : null);
  return m ? m[0] : null;
}
