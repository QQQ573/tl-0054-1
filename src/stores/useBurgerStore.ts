import { create } from 'zustand';
import type { BurgerState, BurgerActions, ContainerType } from '@/types/burger';
import { CONTAINER_HEIGHTS } from '@/types/burger';
import { PRESETS, getPresetById, getDefaultPreset, applyOptionsToLayers } from '@/config/presets';
import { calculateYOffsets } from '@/config/layerConfig';
import { calculateTotalHeight } from '@/utils/heightCalculator';

const defaultPreset = getDefaultPreset();
const initialLayers = applyOptionsToLayers(
  defaultPreset.baseLayers,
  defaultPreset.optionalLayers,
  defaultPreset.containerType
);

interface BurgerStore extends BurgerState, BurgerActions {}

export const useBurgerStore = create<BurgerStore>((set, get) => ({
  currentPresetId: defaultPreset.id,
  layers: initialLayers,
  containerType: defaultPreset.containerType,
  options: { ...defaultPreset.optionalLayers },
  totalHeight: calculateTotalHeight(initialLayers, defaultPreset.containerType),
  polygonCount: 0,

  setPreset: (presetId: string) => {
    const preset = getPresetById(presetId);
    if (!preset) return;

    const layers = applyOptionsToLayers(
      preset.baseLayers,
      preset.optionalLayers,
      preset.containerType
    );

    set({
      currentPresetId: presetId,
      layers,
      containerType: preset.containerType,
      options: { ...preset.optionalLayers },
      totalHeight: calculateTotalHeight(layers, preset.containerType),
    });
  },

  toggleLayerVisibility: (layerId: string) => {
    const { layers, containerType } = get();
    const updatedLayers = layers.map((layer) =>
      layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
    );

    const repositionedLayers = calculateYOffsets(
      updatedLayers,
      CONTAINER_HEIGHTS[containerType]
    );

    set({
      layers: repositionedLayers,
      totalHeight: calculateTotalHeight(repositionedLayers, containerType),
    });
  },

  setDoublePatty: (enabled: boolean) => {
    const { currentPresetId, options, containerType } = get();
    const preset = getPresetById(currentPresetId);
    if (!preset) return;

    const newOptions = { ...options, doublePatty: enabled };
    const layers = applyOptionsToLayers(preset.baseLayers, newOptions, containerType);

    set({
      options: newOptions,
      layers,
      totalHeight: calculateTotalHeight(layers, containerType),
    });
  },

  setExtraBacon: (enabled: boolean) => {
    const { currentPresetId, options, containerType } = get();
    const preset = getPresetById(currentPresetId);
    if (!preset) return;

    const newOptions = { ...options, extraBacon: enabled };
    const layers = applyOptionsToLayers(preset.baseLayers, newOptions, containerType);

    set({
      options: newOptions,
      layers,
      totalHeight: calculateTotalHeight(layers, containerType),
    });
  },

  setNoLettuce: (enabled: boolean) => {
    const { currentPresetId, options, containerType } = get();
    const preset = getPresetById(currentPresetId);
    if (!preset) return;

    const newOptions = { ...options, noLettuce: enabled };
    const layers = applyOptionsToLayers(preset.baseLayers, newOptions, containerType);

    set({
      options: newOptions,
      layers,
      totalHeight: calculateTotalHeight(layers, containerType),
    });
  },

  setContainerType: (type: ContainerType) => {
    const { currentPresetId, options } = get();
    const preset = getPresetById(currentPresetId);
    if (!preset) return;

    const layers = applyOptionsToLayers(preset.baseLayers, options, type);

    set({
      containerType: type,
      layers,
      totalHeight: calculateTotalHeight(layers, type),
    });
  },

  recalculateHeight: () => {
    const { layers, containerType } = get();
    set({ totalHeight: calculateTotalHeight(layers, containerType) });
  },

  updatePolygonCount: (count: number) => {
    set({ polygonCount: count });
  },
}));

export { PRESETS };
