// Mapa corporal de 21 zonas (10 frente + 11 espalda). Sistema de coordenadas = imagen exportada 1440x2560.
// Cada zona tiene un trazo por lado (izquierda y derecha de la imagen). Los trazos se verifican en docs/medios/humanoide-21-zonas/overlay-*.jpg.
import type { OwnZone } from '../lib/ownExercises';

export const BODY_MAP_WIDTH = 1440;
export const BODY_MAP_HEIGHT = 2560;

export type BodyMapSide = 'front' | 'back';
export type BodyZone = {
  id: string;
  side: BodyMapSide;
  es: string;
  en: string;
  /** Categoría de fuerza existente (OWN_ZONES) a la que pertenece la zona. */
  ownZone: OwnZone;
  /** Id de la región del atlas SW15 (lista de ejercicios verificados). */
  regionId: string;
  regional?: boolean;
  /** Trazos SVG de los dos lados, en coordenadas de la imagen. */
  paths: readonly [string, string];
  /** Punto de anclaje de la etiqueta, en milésimas del ancho y del alto de la imagen. */
  x: number;
  y: number;
};

export const BODY_ZONES: readonly BodyZone[] = [
  { id: 'neck', side: 'front', es: 'Cuello', en: 'Neck', ownZone: 'back', regionId: 'cuello',
    paths: ['M645 377 L720 386 L720 516 L634 501 L569 480 L547 472 L605 446 L641 418 Z',
      'M795 377 L720 386 L720 516 L806 501 L871 480 L893 472 L835 446 L799 418 Z'],
    x: 460, y: 176 },
  { id: 'frontDelts', side: 'front', es: 'Deltoide frontal', en: 'Anterior deltoid', ownZone: 'shoulders', regionId: 'deltoide-frontal',
    paths: ['M507 494 L464 504 L420 550 L399 619 L397 677 L432 660 L498 648 L498 605 L498 554 Z',
      'M933 494 L976 504 L1020 550 L1041 619 L1043 677 L1008 660 L942 648 L942 605 L942 554 Z'],
    x: 316, y: 230 },
  { id: 'pecs', side: 'front', es: 'Pectoral', en: 'Pectoral', ownZone: 'chest', regionId: 'pectoral',
    paths: ['M513 504 L706 521 L708 727 L648 737 L569 717 L507 665 L498 605 L501 554 Z',
      'M927 504 L734 521 L732 727 L792 737 L871 717 L933 665 L942 605 L939 554 Z'],
    x: 423, y: 241 },
  { id: 'biceps', side: 'front', es: 'Bíceps', en: 'Biceps', ownZone: 'arms', regionId: 'biceps',
    paths: ['M402 672 L498 650 L500 800 L486 850 L452 900 L450 936 L342 925 L347 900 L360 850 L375 800 L398 720 Z',
      'M1038 672 L942 650 L940 800 L954 850 L988 900 L990 936 L1098 925 L1093 900 L1080 850 L1065 800 L1042 720 Z'],
    x: 700, y: 312 },
  { id: 'forearms', side: 'front', es: 'Antebrazo', en: 'Forearm', ownZone: 'arms', regionId: 'antebrazo',
    paths: ['M342 925 L450 938 L448 950 L432 1000 L406 1050 L386 1100 L350 1150 L338 1212 L256 1212 L286 1100 L306 1000 L337 950 Z',
      'M1098 925 L990 938 L992 950 L1008 1000 L1034 1050 L1054 1100 L1090 1150 L1102 1212 L1184 1212 L1154 1100 L1134 1000 L1103 950 Z'],
    x: 242, y: 414 },
  { id: 'obliques', side: 'front', es: 'Oblicuos', en: 'Obliques', ownZone: 'core', regionId: 'oblicuos',
    paths: ['M498 665 L569 720 L619 737 L613 864 L622 994 L641 1138 L605 1152 L547 1116 L530 1008 L516 864 L504 778 Z',
      'M942 665 L871 720 L821 737 L827 864 L818 994 L799 1138 L835 1152 L893 1116 L910 1008 L924 864 L936 778 Z'],
    x: 604, y: 356 },
  { id: 'abs', side: 'front', es: 'Abdomen', en: 'Abdominals', ownZone: 'core', regionId: 'abdomen',
    paths: ['M720 720 L619 740 L615 864 L621 994 L639 1138 L677 1217 L720 1224 Z',
      'M720 720 L821 740 L825 864 L819 994 L801 1138 L763 1217 L720 1224 Z'],
    x: 533, y: 373 },
  { id: 'quads', side: 'front', es: 'Cuádriceps', en: 'Quadriceps', ownZone: 'legs', regionId: 'cuadriceps',
    paths: ['M497 1172 L547 1114 L619 1201 L684 1273 L706 1388 L698 1532 L677 1676 L641 1705 L583 1690 L540 1633 L526 1532 L490 1388 L487 1273 Z',
      'M943 1172 L893 1114 L821 1201 L756 1273 L734 1388 L742 1532 L763 1676 L799 1705 L857 1690 L900 1633 L914 1532 L950 1388 L953 1273 Z'],
    x: 586, y: 553 },
  { id: 'shins', side: 'front', es: 'Tibial anterior', en: 'Tibialis anterior', ownZone: 'calves', regionId: 'tibial',
    paths: ['M518 1817 L573 1824 L582 1906 L588 1993 L593 2000 L593 2144 L576 2216 L564 2259 L547 2202 L536 2144 L527 2058 L524 2000 L513 1964 L510 1878 Z',
      'M922 1817 L867 1824 L858 1906 L852 1993 L847 2000 L847 2144 L864 2216 L876 2259 L893 2202 L904 2144 L913 2058 L916 2000 L927 1964 L930 1878 Z'],
    x: 385, y: 785 },
  { id: 'soleus', side: 'front', es: 'Sóleo', en: 'Soleus', ownZone: 'calves', regionId: 'soleo', regional: true,
    paths: ['M616 1832 L645 1863 L665 1950 L665 2000 L660 2029 L651 2144 L634 2216 L612 2216 L605 2144 L605 2000 L608 1964 L612 1878 Z',
      'M824 1832 L795 1863 L775 1950 L775 2000 L780 2029 L789 2144 L806 2216 L828 2216 L835 2144 L835 2000 L832 1964 L828 1878 Z'],
    x: 561, y: 792 },
  { id: 'traps', side: 'back', es: 'Trapecio', en: 'Trapezius', ownZone: 'back', regionId: 'trapecio',
    paths: ['M655 300 L716 300 L716 826 L670 754 L622 682 L612 560 L569 516 L504 485 L554 459 L619 408 L644 358 Z',
      'M785 300 L724 300 L724 826 L770 754 L818 682 L828 560 L871 516 L936 485 L886 459 L821 408 L796 358 Z'],
    x: 457, y: 207 },
  { id: 'sideDelts', side: 'back', es: 'Deltoide lateral', en: 'Lateral deltoid', ownZone: 'shoulders', regionId: 'deltoide-lateral',
    paths: ['M504 488 L458 509 L410 560 L396 632 L400 682 L432 668 L468 639 L482 560 Z',
      'M936 488 L982 509 L1030 560 L1044 632 L1040 682 L1008 668 L972 639 L958 560 Z'],
    x: 300, y: 245 },
  { id: 'rearDelts', side: 'back', es: 'Deltoide posterior', en: 'Posterior deltoid', ownZone: 'shoulders', regionId: 'deltoide-posterior',
    paths: ['M491 492 L585 545 L541 575 L487 621 L437 594 L425 540 L456 505 Z',
      'M949 492 L855 545 L899 575 L953 621 L1003 594 L1015 540 L984 505 Z'],
    x: 638, y: 214 },
  { id: 'triceps', side: 'back', es: 'Tríceps', en: 'Triceps', ownZone: 'arms', regionId: 'triceps',
    paths: ['M410 682 L475 656 L501 682 L504 768 L487 855 L449 927 L377 927 L372 869 L377 783 L392 711 Z',
      'M1030 682 L965 656 L939 682 L936 768 L953 855 L991 927 L1063 927 L1068 869 L1063 783 L1048 711 Z'],
    x: 304, y: 311 },
  { id: 'lats', side: 'back', es: 'Dorsal ancho', en: 'Latissimus dorsi', ownZone: 'back', regionId: 'dorsal',
    paths: ['M501 689 L569 702 L622 696 L677 747 L716 826 L677 872 L622 970 L593 1020 L540 1002 L521 956 L507 855 L501 754 Z',
      'M939 689 L871 702 L818 696 L763 747 L724 826 L763 872 L818 970 L847 1020 L900 1002 L919 956 L933 855 L939 754 Z'],
    x: 590, y: 327 },
  { id: 'lowerBack', side: 'back', es: 'Zona lumbar', en: 'Lower back', ownZone: 'back', regionId: 'lumbar', regional: true,
    paths: ['M716 833 L677 872 L622 970 L593 1020 L634 1039 L716 1100 Z',
      'M724 833 L763 872 L818 970 L847 1020 L806 1039 L724 1100 Z'],
    x: 531, y: 382 },
  { id: 'glutes', side: 'back', es: 'Glúteos', en: 'Glutes', ownZone: 'glutes', regionId: 'gluteos',
    paths: ['M521 1172 L532 1191 L564 1138 L611 1102 L653 1078 L716 1121 L716 1323 L634 1340 L547 1323 L516 1258 Z',
      'M919 1172 L908 1191 L876 1138 L829 1102 L787 1078 L724 1121 L724 1323 L806 1340 L893 1323 L924 1258 Z'],
    x: 429, y: 469 },
  { id: 'hipAbductors', side: 'back', es: 'Abductores (zona lateral)', en: 'Abductor region (lateral)', ownZone: 'glutes', regionId: 'abductores', regional: true,
    paths: ['M535 1049 L600 1044 L653 1078 L611 1102 L564 1138 L532 1191 L521 1133 Z',
      'M905 1049 L840 1044 L787 1078 L829 1102 L876 1138 L908 1191 L919 1133 Z'],
    x: 606, y: 424 },
  { id: 'innerThigh', side: 'back', es: 'Aductores (zona interna)', en: 'Adductor region (medial)', ownZone: 'legs', regionId: 'aductores', regional: true,
    paths: ['M680 1329 L706 1322 L706 1682 L677 1725 L655 1682 L665 1466 Z',
      'M760 1329 L734 1322 L734 1682 L763 1725 L785 1682 L775 1466 Z'],
    x: 475, y: 599 },
  { id: 'hamstrings', side: 'back', es: 'Isquiotibiales', en: 'Hamstrings', ownZone: 'legs', regionId: 'isquiotibiales',
    paths: ['M536 1351 L665 1336 L660 1538 L651 1682 L612 1732 L562 1732 L536 1682 L536 1538 Z',
      'M904 1351 L775 1336 L780 1538 L789 1682 L828 1732 L878 1732 L904 1682 L904 1538 Z'],
    x: 585, y: 597 },
  { id: 'calves', side: 'back', es: 'Pantorrillas', en: 'Calves', ownZone: 'calves', regionId: 'pantorrillas',
    paths: ['M576 1732 L634 1740 L665 1855 L670 1970 L648 2028 L593 2056 L547 2035 L511 1999 L504 1884 L521 1797 Z',
      'M864 1732 L806 1740 L775 1855 L770 1970 L792 2028 L847 2056 L893 2035 L929 1999 L936 1884 L919 1797 Z'],
    x: 408, y: 741 },
];
