import { useEffect, useRef } from 'react';
import type { EfficiencyAnalysis } from '@shared/types';

interface HullingRateCurveProps {
  efficiencyData: EfficiencyAnalysis[];
  currentGap: number;
  currentHullingRate: number;
  currentBrokenRate: number;
  width?: number;
  height?: number;
}

export default function HullingRateCurve({
  efficiencyData,
  currentGap,
  currentHullingRate,
  currentBrokenRate,
  width = 500,
  height = 300,
}: HullingRateCurveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const padding = { top: 40, right: 60, bottom: 50, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#faf8f5';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, width, height);

    const sortedData = [...efficiencyData].sort((a, b) => a.gap - b.gap);

    const minGap = sortedData.length > 0 ? Math.min(...sortedData.map(d => d.gap)) : 0.2;
    const maxGap = sortedData.length > 0 ? Math.max(...sortedData.map(d => d.gap)) : 2.0;
    const maxRate = 100;

    const getX = (gap: number) => {
      return padding.left + ((gap - minGap) / (maxGap - minGap)) * chartWidth;
    };
    const getY = (rate: number) => {
      return padding.top + chartHeight - (rate / maxRate) * chartHeight;
    };

    ctx.strokeStyle = '#d4c4a8';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      const rateValue = Math.round((1 - i / 5) * maxRate);
      ctx.fillStyle = '#5c4a32';
      ctx.font = '12px serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${rateValue}%`, padding.left - 10, y + 4);
    }

    for (let i = 0; i <= 4; i++) {
      const gapValue = minGap + ((maxGap - minGap) / 4) * i;
      const x = getX(gapValue);
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();

      ctx.fillStyle = '#5c4a32';
      ctx.font = '12px serif';
      ctx.textAlign = 'center';
      ctx.fillText(gapValue.toFixed(1) + 'mm', x, height - padding.bottom + 20);
    }

    if (sortedData.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2.5;
      sortedData.forEach((d, i) => {
        const x = getX(d.gap);
        const y = getY(d.hullingRate * 100);
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      sortedData.forEach((d) => {
        const x = getX(d.gap);
        const y = getY(d.hullingRate * 100);
        ctx.beginPath();
        ctx.fillStyle = '#8b4513';
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (sortedData.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = '#cd853f';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      sortedData.forEach((d, i) => {
        const x = getX(d.gap);
        const y = getY(d.brokenRate * 100);
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      ctx.setLineDash([]);

      sortedData.forEach((d) => {
        const x = getX(d.gap);
        const y = getY(d.brokenRate * 100);
        ctx.beginPath();
        ctx.fillStyle = '#cd853f';
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    const currentX = getX(currentGap);
    const currentHullingY = getY(currentHullingRate * 100);
    const currentBrokenY = getY(currentBrokenRate * 100);

    ctx.beginPath();
    ctx.strokeStyle = '#228b22';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.moveTo(currentX, padding.top);
    ctx.lineTo(currentX, height - padding.bottom);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.fillStyle = '#228b22';
    ctx.arc(currentX, currentHullingY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.fillStyle = '#d2691e';
    ctx.arc(currentX, currentBrokenY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#5c4a32';
    ctx.font = 'bold 14px serif';
    ctx.textAlign = 'center';
    ctx.fillText('脱壳率/碎米率 vs 间隙曲线', width / 2, 25);

    ctx.font = '12px serif';
    ctx.textAlign = 'center';
    ctx.fillText('砻盘间隙 (mm)', width / 2, height - 10);

    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('比率 (%)', 0, 0);
    ctx.restore();

    const legendX = width - padding.right + 15;
    const legendY = padding.top + 10;

    ctx.fillStyle = '#8b4513';
    ctx.fillRect(legendX, legendY, 15, 3);
    ctx.fillStyle = '#5c4a32';
    ctx.font = '11px serif';
    ctx.textAlign = 'left';
    ctx.fillText('脱壳率', legendX + 20, legendY + 5);

    ctx.fillStyle = '#cd853f';
    ctx.fillRect(legendX, legendY + 18, 15, 3);
    ctx.fillStyle = '#5c4a32';
    ctx.fillText('碎米率', legendX + 20, legendY + 22);

    ctx.beginPath();
    ctx.fillStyle = '#228b22';
    ctx.arc(legendX + 7, legendY + 43, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c4a32';
    ctx.fillText('当前值', legendX + 20, legendY + 47);
  }, [efficiencyData, currentGap, currentHullingRate, currentBrokenRate, width, height]);

  return (
    <div className="inline-block border-2 border-amber-800 rounded-lg shadow-md overflow-hidden bg-amber-50">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="block"
      />
    </div>
  );
}
