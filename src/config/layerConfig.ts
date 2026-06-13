import type { LayerType, BurgerLayer } from '@/types/burger';
import { SEGMENTS } from '@/types/burger';

export interface LayerTemplate {
  type: LayerType;
  name: string;
  baseHeight: number;
  color: number;
  radius: number;
  roughness: number;
  metalness: number;
}

export const LAYER_TEMPLATES: Record<Exclude<LayerType, 'container'>, LayerTemplate> = {
  'bottom-bun': {
    type: 'bottom-bun',
    name: '底层面包',
    baseHeight: 12,
    color: 0xd4a574,
    radius: 4.5,
    roughness: 0.8,
    metalness: 0.1,
  },
  'patty': {
    type: 'patty',
    name: '牛肉饼',
    baseHeight: 8,
    color: 0x5d3a2e,
    radius: 4.2,
    roughness: 0.9,
    metalness: 0.0,
  },
  'cheese': {
    type: 'cheese',
    name: '芝士',
    baseHeight: 2,
    color: 0xffd54f,
    radius: 4.3,
    roughness: 0.3,
    metalness: 0.2,
  },
  'lettuce': {
    type: 'lettuce',
    name: '生菜',
    baseHeight: 4,
    color: 0x4caf50,
    radius: 4.4,
    roughness: 0.85,
    metalness: 0.0,
  },
  'tomato': {
    type: 'tomato',
    name: '番茄',
    baseHeight: 3,
    color: 0xf44336,
    radius: 4.0,
    roughness: 0.4,
    metalness: 0.1,
  },
  'bacon': {
    type: 'bacon',
    name: '培根',
    baseHeight: 2,
    color: 0x8b4513,
    radius: 4.1,
    roughness: 0.6,
    metalness: 0.1,
  },
  'sauce': {
    type: 'sauce',
    name: '酱料',
    baseHeight: 1,
    color: 0xffcc80,
    radius: 4.0,
    roughness: 0.2,
    metalness: 0.3,
  },
  'top-bun': {
    type: 'top-bun',
    name: '顶层面包',
    baseHeight: 10,
    color: 0xd4a574,
    radius: 4.5,
    roughness: 0.8,
    metalness: 0.1,
  },
};

export function createLayer(
  type: Exclude<LayerType, 'container'>,
  index: number = 0,
  yOffset: number = 0
): BurgerLayer {
  const template = LAYER_TEMPLATES[type];
  const id = index > 0 ? `layer-${type}-${index}` : `layer-${type}`;
  const name = index > 0 ? `${template.name} ${index}` : template.name;

  return {
    id,
    name,
    type,
    height: template.baseHeight,
    color: template.color,
    visible: true,
    segments: SEGMENTS,
    yOffset,
    radius: template.radius,
    roughness: template.roughness,
    metalness: template.metalness,
  };
}

export function calculateYOffsets(layers: BurgerLayer[], containerHeight: number): BurgerLayer[] {
  let currentY = containerHeight;
  
  return layers.map(layer => {
    const updatedLayer = { ...layer, yOffset: currentY };
    if (layer.visible) {
      currentY += layer.height;
    }
    return updatedLayer;
  });
}
