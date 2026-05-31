import { Gauge, Ruler, Target, TrendingUp, Package, Users, Wrench, Clock, BarChart3 } from 'lucide-react';
import { useSimulationStore, selectHullingRatePercent, selectBrokenRatePercent } from '@/store/useSimulationStore';

interface BambooStripProps {
  children: React.ReactNode;
  delay?: number;
}

function BambooStrip({ children, delay = 0 }: BambooStripProps) {
  return (
    <div
      className="relative bg-gradient-to-b from-amber-200 via-amber-100 to-amber-200 rounded-md py-3 px-4 mb-2 border-2 border-amber-700 shadow-md"
      style={{
        animationDelay: `${delay}ms`,
        boxShadow: 'inset 0 2px 4px rgba(139, 69, 19, 0.2), 0 2px 4px rgba(0,0,0,0.3)',
      }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-800 rounded-l-md" />
      <div className="absolute right-0 top-0 bottom-0 w-1 bg-amber-800 rounded-r-md" />
      <div className="absolute left-3 top-1 w-2 h-2 bg-amber-900 rounded-full opacity-50" />
      <div className="absolute left-3 bottom-1 w-2 h-2 bg-amber-900 rounded-full opacity-50" />
      <div className="absolute right-3 top-1 w-2 h-2 bg-amber-900 rounded-full opacity-50" />
      <div className="absolute right-3 bottom-1 w-2 h-2 bg-amber-900 rounded-full opacity-50" />
      {children}
    </div>
  );
}

interface ProgressBarProps {
  value: number;
  maxValue: number;
  color: string;
  bgColor: string;
}

function ProgressBar({ value, maxValue, color, bgColor }: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / maxValue) * 100));
  return (
    <div className={`w-full h-4 rounded-full ${bgColor} overflow-hidden border border-amber-700`}>
      <div
        className={`h-full ${color} rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

function GapProfileChart({ profile }: { profile: { gap: number; theoreticalHullingRate: number; theoreticalBrokenRate: number }[] }) {
  if (profile.length === 0) return null;

  const maxRate = Math.max(...profile.map(p => p.theoreticalHullingRate), 1);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1 text-xs">
        <span className="inline-block w-2 h-2 bg-green-500 rounded-full" />
        <span className="text-green-700">理论脱壳</span>
        <span className="inline-block w-2 h-2 bg-red-400 rounded-full ml-2" />
        <span className="text-red-600">理论碎米</span>
      </div>
      <div className="space-y-1">
        {profile.map((point, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <span className="text-[10px] text-amber-700 w-10 text-right shrink-0">
              {point.gap.toFixed(1)}
            </span>
            <div className="flex-1 flex gap-0.5 items-center">
              <div
                className="h-2 bg-green-500 rounded-sm"
                style={{ width: `${(point.theoreticalHullingRate / maxRate) * 100}%` }}
              />
              <div
                className="h-2 bg-red-400 rounded-sm"
                style={{ width: `${(point.theoreticalBrokenRate / maxRate) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-amber-600">
        <span>间隙mm</span>
        <span>效率分布</span>
      </div>
    </div>
  );
}

export default function DataPanel() {
  const {
    rotationSpeed,
    gap,
    totalRice,
    totalHulled,
    totalBroken,
    throughput,
    wearPercent,
    operationTime,
    gapProfile,
    gapHullingRate,
    gapBrokenRate,
  } = useSimulationStore();

  const hullingRatePercent = useSimulationStore(selectHullingRatePercent);
  const brokenRatePercent = useSimulationStore(selectBrokenRatePercent);

  return (
    <div className="bg-gradient-to-b from-amber-700 via-amber-800 to-amber-900 rounded-xl p-4 border-4 border-amber-950 shadow-2xl">
      <h2 className="text-xl font-bold text-amber-100 mb-4 text-center" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
        📜 实时数据竹简
      </h2>

      <div className="space-y-1">
        <BambooStrip delay={0}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-amber-800" />
              <span className="text-amber-900 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                转速
              </span>
            </div>
            <span className="text-amber-900 font-bold text-lg">
              {rotationSpeed} <span className="text-sm">rpm</span>
            </span>
          </div>
        </BambooStrip>

        <BambooStrip delay={50}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ruler className="w-5 h-5 text-amber-800" />
              <span className="text-amber-900 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                砻盘间隙
              </span>
            </div>
            <span className="text-amber-900 font-bold text-lg">
              {gap.toFixed(1)} <span className="text-sm">mm</span>
            </span>
          </div>
        </BambooStrip>

        <BambooStrip delay={100}>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-700" />
                <span className="text-amber-900 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  实际脱壳率
                </span>
              </div>
              <span className="text-green-700 font-bold text-lg">
                {hullingRatePercent}%
              </span>
            </div>
            <ProgressBar
              value={hullingRatePercent}
              maxValue={100}
              color="bg-gradient-to-r from-green-500 to-green-600"
              bgColor="bg-green-200"
            />
            {gapHullingRate > 0 && (
              <div className="flex items-center justify-between text-xs mt-1">
                <span className="text-green-600">理论(间隙相关)</span>
                <span className="text-green-700 font-bold">{gapHullingRate}%</span>
              </div>
            )}
          </div>
        </BambooStrip>

        <BambooStrip delay={150}>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-red-700" />
                <span className="text-amber-900 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  实际碎米率
                </span>
              </div>
              <span className="text-red-700 font-bold text-lg">
                {brokenRatePercent}%
              </span>
            </div>
            <ProgressBar
              value={brokenRatePercent}
              maxValue={100}
              color="bg-gradient-to-r from-red-400 to-red-500"
              bgColor="bg-red-200"
            />
            {gapBrokenRate > 0 && (
              <div className="flex items-center justify-between text-xs mt-1">
                <span className="text-red-500">理论(间隙相关)</span>
                <span className="text-red-600 font-bold">{gapBrokenRate}%</span>
              </div>
            )}
          </div>
        </BambooStrip>

        <BambooStrip delay={200}>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-orange-700" />
                <span className="text-amber-900 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                  砻盘磨损
                </span>
              </div>
              <span className="text-orange-700 font-bold text-lg">
                {wearPercent}%
              </span>
            </div>
            <ProgressBar
              value={wearPercent}
              maxValue={100}
              color="bg-gradient-to-r from-orange-400 to-orange-500"
              bgColor="bg-orange-200"
            />
            <div className="flex items-center justify-between text-xs text-amber-700 mt-1">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>运行 {Math.floor(operationTime)}s</span>
              </div>
              <span className={wearPercent > 30 ? 'text-red-600 font-bold' : ''}>
                {wearPercent > 60 ? '严重磨损' : wearPercent > 30 ? '中度磨损' : '轻微磨损'}
              </span>
            </div>
          </div>
        </BambooStrip>

        <BambooStrip delay={225}>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-700" />
              <span className="text-amber-900 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                间隙效率画像
              </span>
            </div>
            <GapProfileChart profile={gapProfile} />
          </div>
        </BambooStrip>

        <BambooStrip delay={250}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-800" />
              <span className="text-amber-900 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                处理量
              </span>
            </div>
            <span className="text-amber-900 font-bold text-lg">
              {throughput.toFixed(1)} <span className="text-sm">kg/h</span>
            </span>
          </div>
        </BambooStrip>

        <BambooStrip delay={275}>
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-5 h-5 text-amber-800" />
              <span className="text-amber-900 font-medium" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>
                累计统计
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-amber-300/50 rounded-lg p-2">
                <div className="text-xs text-amber-700" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>稻谷</div>
                <div className="text-amber-900 font-bold">{totalRice}</div>
              </div>
              <div className="bg-green-300/50 rounded-lg p-2">
                <div className="text-xs text-green-700" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>脱壳</div>
                <div className="text-green-800 font-bold">{totalHulled}</div>
              </div>
              <div className="bg-red-300/50 rounded-lg p-2">
                <div className="text-xs text-red-700" style={{ fontFamily: "'ZCOOL XiaoWei', serif" }}>碎米</div>
                <div className="text-red-800 font-bold">{totalBroken}</div>
              </div>
            </div>
          </div>
        </BambooStrip>
      </div>
    </div>
  );
}
