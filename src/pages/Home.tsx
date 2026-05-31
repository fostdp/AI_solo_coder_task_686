import { useRef } from 'react';
import Header from '@/components/Header';
import ControlPanel from '@/components/ControlPanel';
import RiceMillCanvas, { RiceMillCanvasHandle } from '@/components/RiceMillCanvas';
import DataPanel from '@/components/DataPanel';
import { createParameter, createSnapshot } from '@/services/api';
import { useSimulationStore } from '@/store/useSimulationStore';

export default function Home() {
  const canvasRef = useRef<RiceMillCanvasHandle>(null);
  const { gap, rotationSpeed, hullingRate, brokenRate, throughput,
          totalRice, totalHulled, totalBroken, wearPercent, operationTime,
          gapHullingRate, gapBrokenRate } = useSimulationStore();

  const handleSaveSnapshot = async (note: string) => {
    try {
      const imageData = canvasRef.current?.getScreenshot();
      if (!imageData) {
        alert('获取画布截图失败，请重试');
        return;
      }

      const fwSnapshot = canvasRef.current?.getFrameworkSnapshot();

      const parameter = await createParameter({
        gap,
        rotationSpeed,
        hullingRate: Math.round(hullingRate * 100),
        brokenRate: Math.round(brokenRate * 100),
        throughput,
        gapHullingRate: fwSnapshot?.gapHullingRate ?? gapHullingRate,
        gapBrokenRate: fwSnapshot?.gapBrokenRate ?? gapBrokenRate,
      });

      await createSnapshot({
        imageData,
        parameterId: parameter.id,
        hullingRate: Math.round(hullingRate * 100),
        brokenRate: Math.round(brokenRate * 100),
        note,
        totalRice,
        totalHulled,
        totalBroken,
        throughput,
        wearPercent,
        operationTime,
      });

      alert('快照保存成功！');
    } catch (error) {
      console.error('保存快照失败:', error);
      alert('保存快照失败，请重试');
      throw error;
    }
  };

  const handleRepairMillstone = () => {
    canvasRef.current?.repairMillstone();
  };

  return (
    <div className="min-h-screen bg-rice-paper">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-3 xl:col-span-3 order-2 lg:order-1">
            <ControlPanel onSaveSnapshot={handleSaveSnapshot} onRepairMillstone={handleRepairMillstone} />
          </aside>
          <section className="lg:col-span-6 xl:col-span-6 order-1 lg:order-2">
            <RiceMillCanvas ref={canvasRef} />
          </section>
          <aside className="lg:col-span-3 xl:col-span-3 order-3">
            <DataPanel />
          </aside>
        </div>
      </main>
    </div>
  );
}
