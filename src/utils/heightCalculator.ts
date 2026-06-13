import type { BurgerLayer, ContainerType } from '@/types/burger';
import { CONTAINER_HEIGHTS } from '@/types/burger';

export function calculateTotalHeight(
  layers: BurgerLayer[],
  containerType: ContainerType
): number {
  const containerHeight = CONTAINER_HEIGHTS[containerType];
  const layersHeight = layers.reduce((sum, layer) => {
    return sum + (layer.visible ? layer.height : 0);
  }, 0);
  return layersHeight + containerHeight;
}

export function calculateLayerHeights(layers: BurgerLayer[]): Array<{
  layerId: string;
  layerName: string;
  height: number;
  visible: boolean;
  yStart: number;
  yEnd: number;
  color: number;
}> {
  const result: Array<{
    layerId: string;
    layerName: string;
    height: number;
    visible: boolean;
    yStart: number;
    yEnd: number;
    color: number;
  }> = [];

  let currentY = 0;
  for (const layer of layers) {
    if (layer.visible) {
      result.push({
        layerId: layer.id,
        layerName: layer.name,
        height: layer.height,
        visible: true,
        yStart: currentY,
        yEnd: currentY + layer.height,
        color: layer.color,
      });
      currentY += layer.height;
    } else {
      result.push({
        layerId: layer.id,
        layerName: layer.name,
        height: 0,
        visible: false,
        yStart: currentY,
        yEnd: currentY,
        color: layer.color,
      });
    }
  }

  return result;
}

export function formatHeight(height: number): string {
  return `${height.toFixed(0)} mm`;
}

export function getHeightChangePercentage(
  currentHeight: number,
  baseHeight: number
): number {
  if (baseHeight === 0) return 0;
  return ((currentHeight - baseHeight) / baseHeight) * 100;
}
