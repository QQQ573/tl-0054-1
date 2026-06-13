import BurgerScene from '@/components/BurgerScene';
import ControlPanel from '@/components/ControlPanel';

export default function Home() {
  return (
    <div className="h-screen w-screen flex flex-col lg:flex-row bg-[#0f0f1a] overflow-hidden">
      <div className="flex-1 min-h-0 lg:min-h-full">
        <BurgerScene />
      </div>
      <div className="w-full lg:w-80 xl:w-96 h-[45vh] lg:h-full flex-shrink-0 p-3 lg:p-4">
        <ControlPanel />
      </div>
    </div>
  );
}
