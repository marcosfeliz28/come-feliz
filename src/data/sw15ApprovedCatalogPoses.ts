import type { ImageSourcePropType } from 'react-native';

import type { LocalizedText } from '../lib/types';

type Pose = { source: ImageSourcePropType; alt: LocalizedText; aspectRatio: number };
type Pair = { start: Pose; end: Pose; thumb: ImageSourcePropType };

// Exact SW-15 candidate set approved in docs/REVISION-PARES-SW15-2026-12-06.md (53db7222).
export const SW15_APPROVED_CATALOG_POSES: Readonly<Partial<Record<string, Pair>>> = {
  'cf-sw15-band-pull-apart': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-band-pull-apart-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-band-pull-apart-start.webp'), alt: { es: "Banda tensa delante del pecho, con los brazos al frente.", en: "Band held taut in front of the chest with the arms forward." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-band-pull-apart-end.webp'), alt: { es: "Brazos abiertos a ambos lados del pecho con la banda estirada.", en: "Arms open on either side of the chest with the band stretched." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-banded-fire-hydrant': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-banded-fire-hydrant-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-banded-fire-hydrant-start.webp'), alt: { es: "En cuatro apoyos, con una minibanda por encima de las rodillas.", en: "On hands and knees with a miniband above the knees." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-banded-fire-hydrant-end.webp'), alt: { es: "Una rodilla elevada hacia un lado, con los demás apoyos en el suelo.", en: "One knee raised out to the side with the other contact points on the floor." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-banded-lateral-walk': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-banded-lateral-walk-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-banded-lateral-walk-start.webp'), alt: { es: "En semisentadilla, con los pies próximos y la minibanda por encima de las rodillas.", en: "In a shallow squat with the feet close and a miniband above the knees." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-banded-lateral-walk-end.webp'), alt: { es: "Pies separados por un paso lateral, con las rodillas aún flexionadas.", en: "Feet separated by a side step with the knees still bent." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-banded-standing-curl': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-banded-standing-curl-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-banded-standing-curl-start.webp'), alt: { es: "De pie junto a un soporte, con ambas piernas bajas y la minibanda en los tobillos.", en: "Standing beside a support, both legs down and a miniband around the ankles." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-banded-standing-curl-end.webp'), alt: { es: "Una rodilla flexionada hacia atrás, con la banda tensa y el muslo estable.", en: "One knee bent back with the band taut and the thigh steady." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-banded-standing-hip-abduction': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-banded-standing-hip-abduction-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-banded-standing-hip-abduction-start.webp'), alt: { es: "De pie, con la mano en un soporte y la minibanda por encima de las rodillas.", en: "Standing with one hand on a support and a miniband above the knees." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-banded-standing-hip-abduction-end.webp'), alt: { es: "Una pierna separada hacia el lado con el tronco erguido.", en: "One leg moved out to the side with the torso upright." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-barbell-rear-delt-row': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-barbell-rear-delt-row-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-barbell-rear-delt-row-start.webp'), alt: { es: "Tronco inclinado y barra suspendida debajo del pecho.", en: "Torso hinged forward and the bar hanging below the chest." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-barbell-rear-delt-row-end.webp'), alt: { es: "Barra elevada hacia el torso con ambos codos abiertos.", en: "Bar raised toward the torso with both elbows out." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-bench-dips': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-bench-dips-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-bench-dips-start.webp'), alt: { es: "Manos apoyadas en el borde del banco, caderas por delante y brazos extendidos.", en: "Hands on the bench edge, hips in front, and arms extended." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-bench-dips-end.webp'), alt: { es: "Caderas más bajas y codos flexionados, con las manos en el mismo apoyo.", en: "Hips lowered and elbows bent with the hands on the same support." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-cable-curl': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-cable-curl-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-cable-curl-start.webp'), alt: { es: "De pie, con la barra recta de la polea baja junto a los muslos.", en: "Standing with the low cable straight bar near the thighs." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-cable-curl-end.webp'), alt: { es: "Codos flexionados junto al tronco y barra elevada.", en: "Elbows bent beside the torso and the bar raised." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-cable-lateral-raise': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-cable-lateral-raise-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-cable-lateral-raise-start.webp'), alt: { es: "Empuñadura baja frente a la cadera, con el cable cruzado desde la polea.", en: "Handle low in front of the hip with the cable crossing from the pulley." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-cable-lateral-raise-end.webp'), alt: { es: "Brazo elevado hacia un lado hasta cerca de la altura del hombro.", en: "Arm raised out to the side to about shoulder height." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-cable-pallof-press': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-cable-pallof-press-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-cable-pallof-press-start.webp'), alt: { es: "De pie de lado a la polea, con el agarre frente al esternón.", en: "Standing side-on to the pulley with the handle in front of the sternum." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-cable-pallof-press-end.webp'), alt: { es: "Ambos brazos extendidos al frente sin girar el tronco.", en: "Both arms extended straight forward without turning the torso." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-cable-tricep-kickback': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-cable-tricep-kickback-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-cable-tricep-kickback-start.webp'), alt: { es: "Tronco inclinado y codo doblado, con el brazo superior junto al torso.", en: "Hinged torso and bent elbow with the upper arm beside the torso." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-cable-tricep-kickback-end.webp'), alt: { es: "Brazo de trabajo extendido hacia atrás sin levantar el hombro.", en: "Working arm extended back without lifting the shoulder." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-chest-supported-db-row': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-chest-supported-db-row-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-chest-supported-db-row-start.webp'), alt: { es: "Pecho apoyado en el banco inclinado, con las mancuernas colgando.", en: "Chest supported by the incline bench with the dumbbells hanging." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-chest-supported-db-row-end.webp'), alt: { es: "Mancuernas elevadas a los lados del banco y codos flexionados.", en: "Dumbbells raised on either side of the bench and elbows bent." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-concentration-curl': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-concentration-curl-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-concentration-curl-start.webp'), alt: { es: "Sentado, con un brazo apoyado en la cara interna del muslo y la mancuerna baja.", en: "Seated with the upper arm braced against the inner thigh and the dumbbell low." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-concentration-curl-end.webp'), alt: { es: "Codo flexionado y mancuerna elevada, con el brazo aún apoyado en el muslo.", en: "Elbow bent and dumbbell raised while the upper arm stays braced against the thigh." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-dumbbell-calf-raise': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-dumbbell-calf-raise-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-dumbbell-calf-raise-start.webp'), alt: { es: "De pie con una mancuerna a cada lado y ambos talones en el suelo.", en: "Standing with one dumbbell on each side and both heels on the floor." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-dumbbell-calf-raise-end.webp'), alt: { es: "Ambos talones elevados y mancuernas aún junto al cuerpo.", en: "Both heels raised with the dumbbells still at the sides." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-front-squat': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-front-squat-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-front-squat-start.webp'), alt: { es: "De pie, con la barra sobre la parte frontal de los hombros y codos al frente.", en: "Standing with the bar across the front of the shoulders and the elbows forward." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-front-squat-end.webp'), alt: { es: "En la parte baja de la sentadilla, con la barra delante y ambos pies apoyados.", en: "At the bottom of the squat with the bar in front and both feet planted." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-hack-squat': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-hack-squat-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-hack-squat-start.webp'), alt: { es: "Con la espalda en el respaldo, ambos pies en la plataforma y rodillas casi extendidas.", en: "Back against the pad, both feet on the platform and knees nearly straight." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-hack-squat-end.webp'), alt: { es: "Carro más bajo, con las rodillas flexionadas y la espalda todavía apoyada.", en: "Sled lowered with the knees bent and the back still supported." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-leg-curl': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-leg-curl-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-leg-curl-start.webp'), alt: { es: "Boca abajo, con las piernas extendidas y el rodillo cerca de los tobillos.", en: "Face down with the legs extended and the roller near the ankles." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-leg-curl-end.webp'), alt: { es: "Rodillas flexionadas para elevar el rodillo, con la cadera en el banco.", en: "Knees bent to lift the roller with the hips on the bench." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-machine-calf-raise': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-machine-calf-raise-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-machine-calf-raise-start.webp'), alt: { es: "De pie bajo las hombreras, con los antepiés sobre el escalón y los talones bajos.", en: "Standing under the shoulder pads with the forefeet on the step and the heels lowered." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-machine-calf-raise-end.webp'), alt: { es: "Talones elevados con ambas manos en las asas y los hombros bajo los apoyos.", en: "Heels raised with the hands on the handles and the shoulders under the pads." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-one-arm-lat-pulldown': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-one-arm-lat-pulldown-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-one-arm-lat-pulldown-start.webp'), alt: { es: "Sentado, con un brazo extendido arriba hacia el agarre de la polea.", en: "Seated with one arm extended overhead toward the cable handle." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-one-arm-lat-pulldown-end.webp'), alt: { es: "Agarre junto al hombro con el codo de trabajo flexionado.", en: "Handle near the shoulder with the working elbow bent." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-plate-loaded-lateral-raise': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-plate-loaded-lateral-raise-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-plate-loaded-lateral-raise-start.webp'), alt: { es: "Sentada con los brazos bajos y en contacto con las almohadillas.", en: "Seated with the arms low and in contact with the pads." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-plate-loaded-lateral-raise-end.webp'), alt: { es: "Brazos abiertos hacia los lados, con las almohadillas elevadas.", en: "Arms lifted out to the sides with the pads raised." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-reverse-nordic-curl': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-reverse-nordic-curl-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-reverse-nordic-curl-start.webp'), alt: { es: "Arrodillado y erguido sobre una colchoneta, con los muslos y el tronco alineados.", en: "Kneeling upright on a mat with the thighs and torso aligned." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-reverse-nordic-curl-end.webp'), alt: { es: "Tronco y muslos inclinados hacia atrás como una unidad desde las rodillas.", en: "Torso and thighs leaning back as one unit from the knees." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-seated-dumbbell-lateral-raise': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-seated-dumbbell-lateral-raise-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-seated-dumbbell-lateral-raise-start.webp'), alt: { es: "Sentado con el torso erguido y una mancuerna a cada lado del banco.", en: "Seated upright with a dumbbell on each side of the bench." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-seated-dumbbell-lateral-raise-end.webp'), alt: { es: "Mancuernas elevadas hacia los lados hasta cerca de los hombros.", en: "Dumbbells raised to the sides to about shoulder height." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-seated-single-leg-dumbbell-calf-raise': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-seated-single-leg-dumbbell-calf-raise-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-seated-single-leg-dumbbell-calf-raise-start.webp'), alt: { es: "Sentado con una mancuerna apoyada cerca de la rodilla y el talón bajo.", en: "Seated with a dumbbell supported near the knee and the heel lowered." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-seated-single-leg-dumbbell-calf-raise-end.webp'), alt: { es: "Talón de trabajo elevado y antepié apoyado, con la mancuerna estable.", en: "Working heel raised with the forefoot planted and dumbbell steady." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-side-lying-hip-abduction': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-side-lying-hip-abduction-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-side-lying-hip-abduction-start.webp'), alt: { es: "Acostada de lado, con la cabeza apoyada y la pierna superior extendida.", en: "Lying on the side with the head supported and the top leg extended." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-side-lying-hip-abduction-end.webp'), alt: { es: "Pierna superior elevada hacia el lado, con la cadera aún alineada.", en: "Top leg raised to the side with the hips still stacked." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-side-lying-lateral-raise': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-side-lying-lateral-raise-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-side-lying-lateral-raise-start.webp'), alt: { es: "Acostada de lado en un banco con la mancuerna junto al muslo.", en: "Lying sideways on a bench with the dumbbell beside the thigh." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-side-lying-lateral-raise-end.webp'), alt: { es: "Mancuerna elevada con el brazo de trabajo hacia arriba.", en: "Dumbbell raised with the working arm pointing upward." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-single-leg-calf-raise': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-single-leg-calf-raise-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-single-leg-calf-raise-start.webp'), alt: { es: "Una mano en la pared, pierna libre flexionada y talón de apoyo abajo.", en: "One hand on the wall, free leg bent, and supporting heel down." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-single-leg-calf-raise-end.webp'), alt: { es: "Talón de apoyo levantado sin bajar la pierna libre.", en: "Supporting heel lifted without lowering the free leg." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-smith-machine-calf-raise': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-smith-machine-calf-raise-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-smith-machine-calf-raise-start.webp'), alt: { es: "Barra de la máquina Smith sobre los trapecios con los talones bajos.", en: "Smith machine bar across the upper traps with the heels lowered." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-smith-machine-calf-raise-end.webp'), alt: { es: "Ambos talones elevados con la barra en el mismo punto de los hombros.", en: "Both heels raised with the bar in the same position on the shoulders." }, aspectRatio: 3504 / 2336 },
  },
  'cf-sw15-step-ups': {
    thumb: require('../../assets/exercises/sw15-approved/cf-sw15-step-ups-thumb.webp'),
    start: { source: require('../../assets/exercises/sw15-approved/cf-sw15-step-ups-start.webp'), alt: { es: "Un pie completamente apoyado en el banco y el otro en el suelo.", en: "One foot fully planted on the bench and the other on the floor." }, aspectRatio: 3504 / 2336 },
    end: { source: require('../../assets/exercises/sw15-approved/cf-sw15-step-ups-end.webp'), alt: { es: "Persona erguida con ambos pies sobre el banco.", en: "Person upright with both feet on the bench." }, aspectRatio: 3504 / 2336 },
  },
};
