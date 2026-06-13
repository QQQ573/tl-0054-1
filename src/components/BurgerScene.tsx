import { useRef } from "react";
import { useThreeScene } from "@/hooks/useThreeScene";
import { usePerformance } from "@/hooks/usePerformance";
import { useBurgerStore } from "@/stores/useBurgerStore";
import { formatHeight } from "@/utils/heightCalculator";

export default function BurgerScene() {
  const containerRef = useRef<HTMLDivElement>(null!);
  const { fps } = usePerformance();
  const totalHeight = useBurgerStore((s) => s.totalHeight);
  const polygonCount = useBurgerStore((s) => s.polygonCount);

  useThreeScene(containerRef);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      <div className="absolute top-3 left-3 bg-black/40 text-white/70 text-xs px-2 py-0.5 rounded">
        {fps} FPS
      </div>

      <div className="absolute top-3 right-3 bg-black/40 text-white/70 text-xs px-2 py-0.5 rounded">
        面数: {polygonCount}
      </div>

      <div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-lg font-semibold tracking-wide"
        style={{ color: "#FF6B35" }}
      >
        总高度: {formatHeight(totalHeight)}
      </div>
    </div>
  );
}
