import { Eye, EyeOff, Box, UtensilsCrossed } from 'lucide-react';
import { useBurgerStore } from '@/stores/useBurgerStore';
import { PRESETS } from '@/config/presets';
import { formatHeight } from '@/utils/heightCalculator';

function ControlPanel() {
  const {
    currentPresetId,
    layers,
    containerType,
    options,
    totalHeight,
    setPreset,
    toggleLayerVisibility,
    setDoublePatty,
    setExtraBacon,
    setNoLettuce,
    setContainerType,
  } = useBurgerStore();

  return (
    <div className="bg-black/30 backdrop-blur-md rounded-2xl overflow-y-auto max-h-full p-4 space-y-4">
      <div className="bg-black/40 backdrop-blur rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">品牌预设</h3>
        <div className="flex gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => setPreset(preset.id)}
              className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                currentPresetId === preset.id
                  ? 'border-orange-500 text-orange-400 bg-orange-500/10'
                  : 'border-gray-600 text-gray-300 bg-white/5 hover:border-gray-400'
              }`}
            >
              {preset.brand}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-black/40 backdrop-blur rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">配料选项</h3>
        <div className="space-y-2">
          {[
            { label: '双层肉饼', checked: options.doublePatty, onChange: () => setDoublePatty(!options.doublePatty) },
            { label: '加培根', checked: options.extraBacon, onChange: () => setExtraBacon(!options.extraBacon) },
            { label: '去生菜', checked: options.noLettuce, onChange: () => setNoLettuce(!options.noLettuce) },
          ].map((item) => (
            <label
              key={item.label}
              className="flex items-center justify-between cursor-pointer"
            >
              <span className="text-gray-200 text-sm">{item.label}</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={item.onChange}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-600 rounded-full peer-checked:bg-orange-500 transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="bg-black/40 backdrop-blur rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">容器类型</h3>
        <div className="flex gap-2">
          {[
            { type: 'box' as const, label: '外卖盒', icon: Box },
            { type: 'plate' as const, label: '堂食盘', icon: UtensilsCrossed },
          ].map((item) => (
            <button
              key={item.type}
              onClick={() => setContainerType(item.type)}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                containerType === item.type
                  ? 'border-orange-500 text-orange-400 bg-orange-500/10'
                  : 'border-gray-600 text-gray-300 bg-white/5 hover:border-gray-400'
              }`}
            >
              <item.icon size={16} />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-black/40 backdrop-blur rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">图层控制</h3>
        <div className="space-y-1">
          {layers.map((layer) => (
            <div
              key={layer.id}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg transition-opacity ${
                layer.visible ? 'opacity-100' : 'opacity-50'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: `#${layer.color.toString(16).padStart(6, '0')}` }}
              />
              <span className="text-gray-200 text-sm flex-1 truncate">{layer.name}</span>
              <span className="text-gray-400 text-xs">{layer.height} mm</span>
              <button
                onClick={() => toggleLayerVisibility(layer.id)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                {layer.visible ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-black/40 backdrop-blur rounded-xl p-4 space-y-2">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">高度信息</h3>
        <div className="text-center">
          <span className="text-3xl font-bold text-orange-400">{formatHeight(totalHeight)}</span>
        </div>
      </div>
    </div>
  );
}

export default ControlPanel;
