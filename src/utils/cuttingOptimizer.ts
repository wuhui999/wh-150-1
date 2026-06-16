import { GroupedItem } from '@/types';
import { round2 } from './format';

export interface CutPiece {
  length: number;
  name: string;
}

export interface BarPlan {
  index: number;
  cuts: CutPiece[];
  usedLength: number;
  wasteLength: number;
  utilization: number;
}

export interface OptimizationResult {
  barLength: number;
  kerf: number;
  bars: BarPlan[];
  totalBars: number;
  totalUsed: number;
  totalWaste: number;
  overallUtilization: number;
}

export function optimizeCutting(
  grouped: GroupedItem[],
  barLength: number,
  kerf: number
): OptimizationResult {
  const pieces: CutPiece[] = [];
  grouped.forEach((g) => {
    for (let i = 0; i < g.count; i++) {
      pieces.push({ length: g.length, name: g.names.join('/') });
    }
  });

  pieces.sort((a, b) => b.length - a.length);

  interface Bar {
    remaining: number;
    cuts: CutPiece[];
    usedLength: number;
  }

  const bars: Bar[] = [];

  for (const piece of pieces) {
    if (piece.length > barLength) continue;

    let placed = false;
    for (const bar of bars) {
      const needed = piece.length + (bar.cuts.length > 0 ? kerf : 0);
      if (bar.remaining >= needed) {
        bar.remaining -= needed;
        bar.usedLength += piece.length;
        bar.cuts.push(piece);
        placed = true;
        break;
      }
    }

    if (!placed) {
      bars.push({
        remaining: barLength - piece.length,
        cuts: [piece],
        usedLength: piece.length,
      });
    }
  }

  const barPlans: BarPlan[] = bars.map((bar, i) => ({
    index: i + 1,
    cuts: bar.cuts,
    usedLength: round2(bar.usedLength),
    wasteLength: round2(bar.remaining),
    utilization: round2((bar.usedLength / barLength) * 100),
  }));

  const totalBars = barPlans.length;
  const totalUsed = round2(barPlans.reduce((s, b) => s + b.usedLength, 0));
  const totalWaste = round2(barPlans.reduce((s, b) => s + b.wasteLength, 0));
  const overallUtilization = round2((totalUsed / (totalBars * barLength)) * 100);

  return {
    barLength,
    kerf,
    bars: barPlans,
    totalBars,
    totalUsed,
    totalWaste,
    overallUtilization,
  };
}
