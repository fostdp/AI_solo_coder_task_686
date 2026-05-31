import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, RotateCcw, Camera, History, Settings2, Sparkles, Loader2, Wrench } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { cn } from '@/lib/utils';

interface ControlPanelProps {
  onSaveSnapshot?: (note: string) => Promise<void>;
  onRepairMillstone?: () => void;
}

interface Preset {
  name: string;
  gap: number;
  rotationSpeed: number;
  description: string;
}

const presets: Preset[] = [
  { name: '糙米', gap: 1.0, rotationSpeed: 400, description: '保留部分谷皮' },
  { name: '精米', gap: 0.6, rotationSpeed: 550, description: '完全脱壳' },
  { name: '快速脱壳', gap: 0.4, rotationSpeed: 700, description: '高效快速' },
];

export default function ControlPanel({ onSaveSnapshot, onRepairMillstone }: ControlPanelProps) {
  const navigate = useNavigate();
  const [note, setNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const {
    isRunning,
    gap,
    rotationSpeed,
    wearPercent,
    start,
    stop,
    setGap,
    setRotationSpeed,
    reset,
    repairMillstone,
  } = useSimulationStore();

  const handleSnapshot = async () => {
    if (showNoteInput) {
      setIsSaving(true);
      try {
        await onSaveSnapshot?.(note);
        setNote('');
        setShowNoteInput(false);
      } finally {
        setIsSaving(false);
      }
    } else {
      setShowNoteInput(true);
    }
  };

  const handlePreset = (preset: Preset) => {
    setGap(preset.gap);
    setRotationSpeed(preset.rotationSpeed);
  };

  const handleRepair = () => {
    onRepairMillstone?.();
    repairMillstone();
  };

  return (
    <div className="bg-gradient-to-b from-amber-800 to-amber-900 rounded-xl p-5 border-4 border-amber-950 shadow-2xl">
      <h2 className="text-xl font-bold text-amber-100 mb-4 flex items-center gap-2" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
        <Settings2 className="w-6 h-6" />
        工艺控制面板
      </h2>

      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-amber-200 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
              砻盘间隙
            </label>
            <span className="text-amber-100 font-bold bg-amber-950 px-3 py-1 rounded-lg">
              {gap.toFixed(1)} mm
            </span>
          </div>
          <input
            type="range"
            min="0.2"
            max="2.0"
            step="0.1"
            value={gap}
            onChange={(e) => setGap(parseFloat(e.target.value))}
            className="w-full h-3 bg-amber-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between text-xs text-amber-400">
            <span>0.2mm</span>
            <span>2.0mm</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-amber-200 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
              转速
            </label>
            <span className="text-amber-100 font-bold bg-amber-950 px-3 py-1 rounded-lg">
              {rotationSpeed} rpm
            </span>
          </div>
          <input
            type="range"
            min="100"
            max="800"
            step="10"
            value={rotationSpeed}
            onChange={(e) => setRotationSpeed(parseInt(e.target.value))}
            className="w-full h-3 bg-amber-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between text-xs text-amber-400">
            <span>100</span>
            <span>800</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={isRunning ? stop : start}
            className={cn(
              "flex items-center justify-center gap-1 py-3 px-3 rounded-xl font-bold transition-all duration-200 border-2 shadow-lg",
              isRunning
                ? "bg-red-600 hover:bg-red-700 border-red-500 text-white"
                : "bg-green-600 hover:bg-green-700 border-green-500 text-white"
            )}
            style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? '暂停' : '启动'}
          </button>

          <button
            onClick={reset}
            className="flex items-center justify-center gap-1 py-3 px-3 rounded-xl font-bold bg-amber-600 hover:bg-amber-700 text-white border-2 border-amber-500 transition-all duration-200 shadow-lg"
            style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
          >
            <RotateCcw className="w-4 h-4" />
            重置
          </button>

          <button
            onClick={handleRepair}
            disabled={wearPercent === 0}
            className={cn(
              "flex items-center justify-center gap-1 py-3 px-3 rounded-xl font-bold border-2 transition-all duration-200 shadow-lg",
              wearPercent === 0
                ? "bg-gray-500 border-gray-400 text-gray-300 cursor-not-allowed"
                : wearPercent > 30
                  ? "bg-orange-600 hover:bg-orange-700 border-orange-500 text-white"
                  : "bg-amber-600 hover:bg-amber-700 border-amber-500 text-white"
            )}
            style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
          >
            <Wrench className="w-4 h-4" />
            修复
          </button>
        </div>

        <div className="space-y-3">
          <h3 className="text-amber-200 font-medium flex items-center gap-2" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
            <Sparkles className="w-5 h-5" />
            工艺预设
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {presets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => handlePreset(preset)}
                className={cn(
                  "py-2 px-2 rounded-lg text-sm font-medium transition-all duration-200 border-2",
                  gap === preset.gap && rotationSpeed === preset.rotationSpeed
                    ? "bg-amber-500 border-amber-400 text-white shadow-lg transform scale-105"
                    : "bg-amber-800/50 border-amber-700 text-amber-200 hover:bg-amber-700 hover:border-amber-600"
                )}
                style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
              >
                <div className="font-bold">{preset.name}</div>
                <div className="text-xs opacity-75">{preset.description}</div>
              </button>
            ))}
          </div>
        </div>

        {showNoteInput && (
          <div className="bg-amber-950/50 rounded-lg p-3 border border-amber-700">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="输入备注..."
              className="w-full bg-amber-900/50 text-amber-100 px-3 py-2 rounded-lg border border-amber-700 focus:outline-none focus:border-amber-500"
              style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleSnapshot}
            disabled={isSaving}
            className={cn(
              "flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold border-2 transition-all duration-200 shadow-lg",
              isSaving
                ? "bg-purple-400 border-purple-300 text-white cursor-not-allowed"
                : "bg-purple-600 hover:bg-purple-700 border-purple-500 text-white"
            )}
            style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Camera className="w-5 h-5" />
            )}
            {isSaving ? '保存中...' : (showNoteInput ? '确认保存' : '保存快照')}
          </button>

          <button
            onClick={() => navigate('/history')}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white border-2 border-blue-500 transition-all duration-200 shadow-lg"
            style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}
          >
            <History className="w-5 h-5" />
            历史记录
          </button>
        </div>
      </div>
    </div>
  );
}
