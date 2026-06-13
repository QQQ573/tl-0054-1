export type LayerType =
  | 'bottom-bun'
  | 'patty'
  | 'cheese'
  | 'lettuce'
  | 'tomato'
  | 'bacon'
  | 'sauce'
  | 'top-bun'
  | 'container';

export type ContainerType = 'box' | 'plate';

export interface BurgerLayer {
  id: string;
  name: string;
  type: LayerType;
  height: number;
  color: number;
  visible: boolean;
  segments: number;
  yOffset: number;
  radius?: number;
  roughness?: number;
  metalness?: number;
}

export interface BurgerPreset {
  id: string;
  name: string;
  brand: string;
  baseLayers: BurgerLayer[];
  optionalLayers: {
    doublePatty: boolean;
    extraBacon: boolean;
    noLettuce: boolean;
  };
  containerType: ContainerType;
}

export interface BurgerState {
  currentPresetId: string;
  layers: BurgerLayer[];
  containerType: ContainerType;
  options: {
    doublePatty: boolean;
    extraBacon: boolean;
    noLettuce: boolean;
  };
  totalHeight: number;
  polygonCount: number;
}

export interface BurgerActions {
  setPreset: (presetId: string) => void;
  toggleLayerVisibility: (layerId: string) => void;
  setDoublePatty: (enabled: boolean) => void;
  setExtraBacon: (enabled: boolean) => void;
  setNoLettuce: (enabled: boolean) => void;
  setContainerType: (type: ContainerType) => void;
  recalculateHeight: () => void;
  updatePolygonCount: (count: number) => void;
}

export const LAYER_ORDER: LayerType[] = [
  'bottom-bun',
  'patty',
  'cheese',
  'lettuce',
  'tomato',
  'bacon',
  'sauce',
  'top-bun',
];

export const CONTAINER_HEIGHTS: Record<ContainerType, number> = {
  box: 20,
  plate: 3,
};

export const SEGMENTS = 16;
