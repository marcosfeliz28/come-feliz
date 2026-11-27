import type { ImageSourcePropType } from 'react-native';

import type { SupplementCategory } from '../lib/supplements';
import type { IconName } from './ui';

/*
 * Pictures for the supplements area (owner's decision, 24 November 2026: �tiene que tener imagen�).
 * Every supplement always shows its category's icon; a generic illustration (no brands, no text, no
 * hands, no pills with doses) replaces it when one is delivered. ChatGPT makes them
 * (docs/GUIA_AUDITORIA_CHATGPT.md, �Im�genes�): first one per category, then one per supplement,
 * as WebP in two sizes like the food photos (thumbs/ 384 px, webp/ 1024 px). Add each file here.
 */
export type SupplementPhotoFiles = { small: ImageSourcePropType; large: ImageSourcePropType };

export const SUPPLEMENT_CATEGORY_ICONS: Record<SupplementCategory, IconName> = {
  proteinas: 'barbell-outline',
  aminoacidos: 'git-network-outline',
  vitaminas: 'sunny-outline',
  minerales: 'diamond-outline',
  acidos_grasos: 'water-outline',
  rendimiento: 'flash-outline',
  plantas: 'leaf-outline',
  probioticos: 'flask-outline',
  otros: 'ellipse-outline',
};

/** One illustration per category (assets/supplements/category/), when delivered. */
export const SUPPLEMENT_CATEGORY_PHOTOS: Partial<Record<SupplementCategory, SupplementPhotoFiles>> = {
  'proteinas': { small: require('../../assets/supplements/category/thumbs/proteinas.webp'), large: require('../../assets/supplements/category/webp/proteinas.webp') },
  'aminoacidos': { small: require('../../assets/supplements/category/thumbs/aminoacidos.webp'), large: require('../../assets/supplements/category/webp/aminoacidos.webp') },
  'vitaminas': { small: require('../../assets/supplements/category/thumbs/vitaminas.webp'), large: require('../../assets/supplements/category/webp/vitaminas.webp') },
  'minerales': { small: require('../../assets/supplements/category/thumbs/minerales.webp'), large: require('../../assets/supplements/category/webp/minerales.webp') },
  'acidos_grasos': { small: require('../../assets/supplements/category/thumbs/acidos_grasos.webp'), large: require('../../assets/supplements/category/webp/acidos_grasos.webp') },
  'rendimiento': { small: require('../../assets/supplements/category/thumbs/rendimiento.webp'), large: require('../../assets/supplements/category/webp/rendimiento.webp') },
  'plantas': { small: require('../../assets/supplements/category/thumbs/plantas.webp'), large: require('../../assets/supplements/category/webp/plantas.webp') },
  'probioticos': { small: require('../../assets/supplements/category/thumbs/probioticos.webp'), large: require('../../assets/supplements/category/webp/probioticos.webp') },
  'otros': { small: require('../../assets/supplements/category/thumbs/otros.webp'), large: require('../../assets/supplements/category/webp/otros.webp') },
};

/** One illustration per supplement id (assets/supplements/<id>), when delivered. */
export const SUPPLEMENT_PHOTOS: Record<string, SupplementPhotoFiles> = {
  'artichoke-leaf': { small: require('../../assets/supplements/thumbs/artichoke-leaf.webp'), large: require('../../assets/supplements/webp/artichoke-leaf.webp') },
  'bee-pollen': { small: require('../../assets/supplements/thumbs/bee-pollen.webp'), large: require('../../assets/supplements/webp/bee-pollen.webp') },
  'black-pepper': { small: require('../../assets/supplements/thumbs/black-pepper.webp'), large: require('../../assets/supplements/webp/black-pepper.webp') },
  'bromelain': { small: require('../../assets/supplements/thumbs/bromelain.webp'), large: require('../../assets/supplements/webp/bromelain.webp') },
  'citrulline': { small: require('../../assets/supplements/thumbs/citrulline.webp'), large: require('../../assets/supplements/webp/citrulline.webp') },
  'dandelion': { small: require('../../assets/supplements/thumbs/dandelion.webp'), large: require('../../assets/supplements/webp/dandelion.webp') },
  'eucalyptus': { small: require('../../assets/supplements/thumbs/eucalyptus.webp'), large: require('../../assets/supplements/webp/eucalyptus.webp') },
  'fennel': { small: require('../../assets/supplements/thumbs/fennel.webp'), large: require('../../assets/supplements/webp/fennel.webp') },
  'fucus': { small: require('../../assets/supplements/thumbs/fucus.webp'), large: require('../../assets/supplements/webp/fucus.webp') },
  'ginkgo': { small: require('../../assets/supplements/thumbs/ginkgo.webp'), large: require('../../assets/supplements/webp/ginkgo.webp') },
  'hops': { small: require('../../assets/supplements/thumbs/hops.webp'), large: require('../../assets/supplements/webp/hops.webp') },
  'horse-chestnut': { small: require('../../assets/supplements/thumbs/horse-chestnut.webp'), large: require('../../assets/supplements/webp/horse-chestnut.webp') },
  'juniper': { small: require('../../assets/supplements/thumbs/juniper.webp'), large: require('../../assets/supplements/webp/juniper.webp') },
  'passionflower': { small: require('../../assets/supplements/thumbs/passionflower.webp'), large: require('../../assets/supplements/webp/passionflower.webp') },
  'potato-protein': { small: require('../../assets/supplements/thumbs/potato-protein.webp'), large: require('../../assets/supplements/webp/potato-protein.webp') },
  'red-clover': { small: require('../../assets/supplements/thumbs/red-clover.webp'), large: require('../../assets/supplements/webp/red-clover.webp') },
  'rosemary': { small: require('../../assets/supplements/thumbs/rosemary.webp'), large: require('../../assets/supplements/webp/rosemary.webp') },
  'wheat-protein': { small: require('../../assets/supplements/thumbs/wheat-protein.webp'), large: require('../../assets/supplements/webp/wheat-protein.webp') },
  'capsicum': { small: require('../../assets/supplements/thumbs/capsicum.webp'), large: require('../../assets/supplements/webp/capsicum.webp') },
  'carrot': { small: require('../../assets/supplements/thumbs/carrot.webp'), large: require('../../assets/supplements/webp/carrot.webp') },
  'clove': { small: require('../../assets/supplements/thumbs/clove.webp'), large: require('../../assets/supplements/webp/clove.webp') },
  'coconut-water': { small: require('../../assets/supplements/thumbs/coconut-water.webp'), large: require('../../assets/supplements/webp/coconut-water.webp') },
  'grape': { small: require('../../assets/supplements/thumbs/grape.webp'), large: require('../../assets/supplements/webp/grape.webp') },
  'grapefruit': { small: require('../../assets/supplements/thumbs/grapefruit.webp'), large: require('../../assets/supplements/webp/grapefruit.webp') },
  'honey': { small: require('../../assets/supplements/thumbs/honey.webp'), large: require('../../assets/supplements/webp/honey.webp') },
  'mangosteen': { small: require('../../assets/supplements/thumbs/mangosteen.webp'), large: require('../../assets/supplements/webp/mangosteen.webp') },
  'oats': { small: require('../../assets/supplements/thumbs/oats.webp'), large: require('../../assets/supplements/webp/oats.webp') },
  'papaya': { small: require('../../assets/supplements/thumbs/papaya.webp'), large: require('../../assets/supplements/webp/papaya.webp') },
  'pomegranate': { small: require('../../assets/supplements/thumbs/pomegranate.webp'), large: require('../../assets/supplements/webp/pomegranate.webp') },
  'white-kidney-bean': { small: require('../../assets/supplements/thumbs/white-kidney-bean.webp'), large: require('../../assets/supplements/webp/white-kidney-bean.webp') },
  'acai': { small: require('../../assets/supplements/thumbs/acai.webp'), large: require('../../assets/supplements/webp/acai.webp') },
  'apple-cider-vinegar': { small: require('../../assets/supplements/thumbs/apple-cider-vinegar.webp'), large: require('../../assets/supplements/webp/apple-cider-vinegar.webp') },
  'ashwagandha': { small: require('../../assets/supplements/thumbs/ashwagandha.webp'), large: require('../../assets/supplements/webp/ashwagandha.webp') },
  'bilberry': { small: require('../../assets/supplements/thumbs/bilberry.webp'), large: require('../../assets/supplements/webp/bilberry.webp') },
  'black-tea': { small: require('../../assets/supplements/thumbs/black-tea.webp'), large: require('../../assets/supplements/webp/black-tea.webp') },
  'blueberry': { small: require('../../assets/supplements/thumbs/blueberry.webp'), large: require('../../assets/supplements/webp/blueberry.webp') },
  'caffeine': { small: require('../../assets/supplements/thumbs/caffeine.webp'), large: require('../../assets/supplements/webp/caffeine.webp') },
  'caffeine-anhydrous': { small: require('../../assets/supplements/thumbs/caffeine-anhydrous.webp'), large: require('../../assets/supplements/webp/caffeine-anhydrous.webp') },
  'calendula': { small: require('../../assets/supplements/thumbs/calendula.webp'), large: require('../../assets/supplements/webp/calendula.webp') },
  'casein': { small: require('../../assets/supplements/thumbs/casein.webp'), large: require('../../assets/supplements/webp/casein.webp') },
  'chamomile': { small: require('../../assets/supplements/thumbs/chamomile.webp'), large: require('../../assets/supplements/webp/chamomile.webp') },
  'cinnamon': { small: require('../../assets/supplements/thumbs/cinnamon.webp'), large: require('../../assets/supplements/webp/cinnamon.webp') },
  'coconut-oil': { small: require('../../assets/supplements/thumbs/coconut-oil.webp'), large: require('../../assets/supplements/webp/coconut-oil.webp') },
  'cranberry': { small: require('../../assets/supplements/thumbs/cranberry.webp'), large: require('../../assets/supplements/webp/cranberry.webp') },
  'creatine': { small: require('../../assets/supplements/thumbs/creatine.webp'), large: require('../../assets/supplements/webp/creatine.webp') },
  'creatine-hcl': { small: require('../../assets/supplements/thumbs/creatine-hcl.webp'), large: require('../../assets/supplements/webp/creatine-hcl.webp') },
  'dha': { small: require('../../assets/supplements/thumbs/dha.webp'), large: require('../../assets/supplements/webp/dha.webp') },
  'echinacea': { small: require('../../assets/supplements/thumbs/echinacea.webp'), large: require('../../assets/supplements/webp/echinacea.webp') },
  'egg-protein': { small: require('../../assets/supplements/thumbs/egg-protein.webp'), large: require('../../assets/supplements/webp/egg-protein.webp') },
  'elderberry': { small: require('../../assets/supplements/thumbs/elderberry.webp'), large: require('../../assets/supplements/webp/elderberry.webp') },
  'flaxseed': { small: require('../../assets/supplements/thumbs/flaxseed.webp'), large: require('../../assets/supplements/webp/flaxseed.webp') },
  'garlic': { small: require('../../assets/supplements/thumbs/garlic.webp'), large: require('../../assets/supplements/webp/garlic.webp') },
  'garlic-oil': { small: require('../../assets/supplements/thumbs/garlic-oil.webp'), large: require('../../assets/supplements/webp/garlic-oil.webp') },
  'ginger': { small: require('../../assets/supplements/thumbs/ginger.webp'), large: require('../../assets/supplements/webp/ginger.webp') },
  'green-coffee': { small: require('../../assets/supplements/thumbs/green-coffee.webp'), large: require('../../assets/supplements/webp/green-coffee.webp') },
  'green-tea-extract': { small: require('../../assets/supplements/thumbs/green-tea-extract.webp'), large: require('../../assets/supplements/webp/green-tea-extract.webp') },
  'hemp-protein': { small: require('../../assets/supplements/thumbs/hemp-protein.webp'), large: require('../../assets/supplements/webp/hemp-protein.webp') },
  'hibiscus': { small: require('../../assets/supplements/thumbs/hibiscus.webp'), large: require('../../assets/supplements/webp/hibiscus.webp') },
  'lavender': { small: require('../../assets/supplements/thumbs/lavender.webp'), large: require('../../assets/supplements/webp/lavender.webp') },
  'lemon-balm': { small: require('../../assets/supplements/thumbs/lemon-balm.webp'), large: require('../../assets/supplements/webp/lemon-balm.webp') },
  'lions-mane': { small: require('../../assets/supplements/thumbs/lions-mane.webp'), large: require('../../assets/supplements/webp/lions-mane.webp') },
  'lycopene': { small: require('../../assets/supplements/thumbs/lycopene.webp'), large: require('../../assets/supplements/webp/lycopene.webp') },
  'maca': { small: require('../../assets/supplements/thumbs/maca.webp'), large: require('../../assets/supplements/webp/maca.webp') },
  'maitake': { small: require('../../assets/supplements/thumbs/maitake.webp'), large: require('../../assets/supplements/webp/maitake.webp') },
  'omega-3': { small: require('../../assets/supplements/thumbs/omega-3.webp'), large: require('../../assets/supplements/webp/omega-3.webp') },
  'pea-protein': { small: require('../../assets/supplements/thumbs/pea-protein.webp'), large: require('../../assets/supplements/webp/pea-protein.webp') },
  'peanut-oil': { small: require('../../assets/supplements/thumbs/peanut-oil.webp'), large: require('../../assets/supplements/webp/peanut-oil.webp') },
  'peppermint-oil': { small: require('../../assets/supplements/thumbs/peppermint-oil.webp'), large: require('../../assets/supplements/webp/peppermint-oil.webp') },
  'probiotics': { small: require('../../assets/supplements/thumbs/probiotics.webp'), large: require('../../assets/supplements/webp/probiotics.webp') },
  'reishi': { small: require('../../assets/supplements/thumbs/reishi.webp'), large: require('../../assets/supplements/webp/reishi.webp') },
  'rice-protein': { small: require('../../assets/supplements/thumbs/rice-protein.webp'), large: require('../../assets/supplements/webp/rice-protein.webp') },
  'sage': { small: require('../../assets/supplements/thumbs/sage.webp'), large: require('../../assets/supplements/webp/sage.webp') },
  'shiitake': { small: require('../../assets/supplements/thumbs/shiitake.webp'), large: require('../../assets/supplements/webp/shiitake.webp') },
  'soy-protein': { small: require('../../assets/supplements/thumbs/soy-protein.webp'), large: require('../../assets/supplements/webp/soy-protein.webp') },
  'spearmint': { small: require('../../assets/supplements/thumbs/spearmint.webp'), large: require('../../assets/supplements/webp/spearmint.webp') },
  'spirulina': { small: require('../../assets/supplements/thumbs/spirulina.webp'), large: require('../../assets/supplements/webp/spirulina.webp') },
  'turmeric': { small: require('../../assets/supplements/thumbs/turmeric.webp'), large: require('../../assets/supplements/webp/turmeric.webp') },
  'vitamin-c': { small: require('../../assets/supplements/thumbs/vitamin-c.webp'), large: require('../../assets/supplements/webp/vitamin-c.webp') },
  'whey-hydrolysate': { small: require('../../assets/supplements/thumbs/whey-hydrolysate.webp'), large: require('../../assets/supplements/webp/whey-hydrolysate.webp') },
  'whey-isolate': { small: require('../../assets/supplements/thumbs/whey-isolate.webp'), large: require('../../assets/supplements/webp/whey-isolate.webp') },
  'whey-protein': { small: require('../../assets/supplements/thumbs/whey-protein.webp'), large: require('../../assets/supplements/webp/whey-protein.webp') },
};

/*
 * Which individual photographs the entry may show. Marcos approved 62 composed PNGs on 27 Nov 2026 (aprobados/sesion-2-62-pantallas-27/,
 * manifiesto.json); that decision "no añade aprobación individual" of loose photographs. The only entry photograph that appears in
 * an approved design is spirulina (39, 40, 54; its WebP is in sesion-2-v2/SHA256SUMS.txt). All the other files in SUPPLEMENT_PHOTOS
 * came from ChatGPT deliveries (B1 and H7 batches, docs/diseno/suplementos-manifest.json lists hashes, not approval) and no approved
 * manifest includes them, so the entry shows the approved «Sin fotografía individual.» line instead. The files stay for a later approval:
 * to approve one, add its id here with the manifest that approves it.
 */
export const APPROVED_SUPPLEMENT_PHOTO_IDS: readonly string[] = ['spirulina'];

/** The individual photograph an entry may show: only an approved one, else null (the approved «no individual photograph» line). */
export function approvedSupplementPhoto(id: string): SupplementPhotoFiles | null {
  return APPROVED_SUPPLEMENT_PHOTO_IDS.includes(id) ? (SUPPLEMENT_PHOTOS[id] ?? null) : null;
}

/** The picture for a supplement: its own approved one, else its category's, else none (the icon is shown). */
export function supplementPhoto(id: string, category: SupplementCategory): SupplementPhotoFiles | null {
  return approvedSupplementPhoto(id) ?? SUPPLEMENT_CATEGORY_PHOTOS[category] ?? null;
}
