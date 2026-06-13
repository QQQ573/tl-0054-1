import type { BurgerPreset, BurgerLayer, ContainerType } from '@/types/burger';
import { createLayer, calculateYOffsets } from './layerConfig';
import { CONTAINER_HEIGHTS } from '@/types/burger';

function createKFCBurger(): BurgerLayer[] {
  const layers: BurgerLayer[] = [
    createLayer('bottom-bun'),
    createLayer('sauce'),
    createLayer('patty', 1),
    createLayer('lettuce'),
    createLayer('tomato'),
    createLayer('top-bun'),
  ];
  return calculateYOffsets(layers, CONTAINER_HEIGHTS.box);
}

function createMcDonaldsBigMac(): BurgerLayer[] {
  const layers: BurgerLayer[] = [
    createLayer('bottom-bun'),
    createLayer('sauce', 1),
    createLayer('patty', 1),
    createLayer('cheese', 1),
    createLayer('lettuce'),
    createLayer('sauce', 2),
    createLayer('patty', 2),
    createLayer('cheese', 2),
    createLayer('lettuce'),
    createLayer('top-bun'),
  ];
  return calculateYOffsets(layers, CONTAINER_HEIGHTS.box);
}

function createWallaceChickenBurger(): BurgerLayer[] {
  const layers: BurgerLayer[] = [
    createLayer('bottom-bun'),
    createLayer('sauce'),
    createLayer('patty', 1),
    createLayer('cheese'),
    createLayer('lettuce'),
    createLayer('tomato'),
    createLayer('bacon'),
    createLayer('top-bun'),
  ];
  return calculateYOffsets(layers, CONTAINER_HEIGHTS.plate);
}

export const PRESETS: BurgerPreset[] = [
  {
    id: 'kfc-chicken',
    name: '肯德基鸡腿堡',
    brand: 'KFC',
    baseLayers: createKFCBurger(),
    optionalLayers: {
      doublePatty: false,
      extraBacon: false,
      noLettuce: false,
    },
    containerType: 'box',
  },
  {
    id: 'mcd-bigmac',
    name: '麦当劳 Big Mac',
    brand: "McDonald's",
    baseLayers: createMcDonaldsBigMac(),
    optionalLayers: {
      doublePatty: false,
      extraBacon: false,
      noLettuce: false,
    },
    containerType: 'box',
  },
  {
    id: 'wallace-chicken',
    name: '华莱士全鸡堡',
    brand: 'Wallace',
    baseLayers: createWallaceChickenBurger(),
    optionalLayers: {
      doublePatty: false,
      extraBacon: false,
      noLettuce: false,
    },
    containerType: 'plate',
  },
];

export function getPresetById(id: string): BurgerPreset | undefined {
  return PRESETS.find(p => p.id === id);
}

export function getDefaultPreset(): BurgerPreset {
  return PRESETS[0];
}

export function applyOptionsToLayers(
  baseLayers: BurgerLayer[],
  options: { doublePatty: boolean; extraBacon: boolean; noLettuce: boolean },
  containerType: ContainerType
): BurgerLayer[] {
  let layers = [...baseLayers];

  if (options.noLettuce) {
    layers = layers.map(layer => 
      layer.type === 'lettuce' ? { ...layer, visible: false } : layer
    );
  } else {
    layers = layers.map(layer => 
      layer.type === 'lettuce' ? { ...layer, visible: true } : layer
    );
  }

  if (options.extraBacon) {
    const hasBacon = layers.some(l => l.type === 'bacon');
    if (!hasBacon) {
      const baconLayer = createLayer('bacon');
      const pattyIndex = layers.findIndex(l => l.type === 'patty');
      if (pattyIndex !== -1) {
        layers.splice(pattyIndex + 1, 0, baconLayer);
      }
    }
  } else {
    layers = layers.filter(l => !(l.type === 'bacon' && l.id === 'layer-bacon'));
  }

  if (options.doublePatty) {
    const pattyCount = layers.filter(l => l.type === 'patty').length;
    if (pattyCount === 1) {
      const existingPattyIndex = layers.findIndex(l => l.type === 'patty');
      if (existingPattyIndex !== -1) {
        const newPatty = createLayer('patty', pattyCount + 1);
        const cheeseAfter = layers[existingPattyIndex + 1]?.type === 'cheese';
        const insertIndex = cheeseAfter ? existingPattyIndex + 2 : existingPattyIndex + 1;
        layers.splice(insertIndex, 0, newPatty);
      }
    }
  } else {
    const pattyIds = layers.filter(l => l.type === 'patty').map(l => l.id);
    if (pattyIds.length > 1) {
      layers = layers.filter(l => l.id !== pattyIds[pattyIds.length - 1]);
    }
  }

  return calculateYOffsets(layers, CONTAINER_HEIGHTS[containerType]);
}
