import {
  LanternConfig,
  CalculationResult,
  SkeletonItem,
  GroupedItem,
  SkeletonCategory,
} from '@/types';
import { LANTERN_TYPES } from '@/constants';
import { round2, uid } from './format';

function polygonSideLength(diameter: number, sides: number): number {
  return diameter * Math.sin(Math.PI / sides);
}

function polygonPerimeter(diameter: number, sides: number): number {
  return sides * polygonSideLength(diameter, sides);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface CategoryInfo {
  category: SkeletonCategory;
  names: { bamboo: string; wire: string };
  color: string;
}

const CATEGORY_INFO: Record<SkeletonCategory, CategoryInfo> = {
  topRing: {
    category: 'topRing',
    names: { bamboo: '上圈竹条', wire: '上圈铁丝' },
    color: '#C8102E',
  },
  bottomRing: {
    category: 'bottomRing',
    names: { bamboo: '下圈竹条', wire: '下圈铁丝' },
    color: '#D4A574',
  },
  vertical: {
    category: 'vertical',
    names: { bamboo: '竖筋竹条', wire: '竖筋铁丝' },
    color: '#2E7D32',
  },
  hoop: {
    category: 'hoop',
    names: { bamboo: '横箍竹条', wire: '横箍铁丝' },
    color: '#1976D2',
  },
  diagonal: {
    category: 'diagonal',
    names: { bamboo: '斜撑竹条', wire: '斜撑铁丝' },
    color: '#7B1FA2',
  },
};

function createItem(
  category: SkeletonCategory,
  name: string,
  length: number,
  count: number,
  allowancePerItem: number
): SkeletonItem {
  const lengthWithAllowance = round2(length + allowancePerItem);
  return {
    id: uid(),
    category,
    name,
    length: round2(length),
    lengthWithAllowance,
    count,
    subtotal: round2(length * count),
    subtotalWithAllowance: round2(lengthWithAllowance * count),
    allowancePerItem: round2(allowancePerItem),
  };
}

export function calculateLantern(config: LanternConfig): CalculationResult {
  const { type, material, dimensions, jointAllowance, ringJointAllowance, cutWaste, hoopCount, hasDiagonal } =
    config;
  const sides = LANTERN_TYPES[type].sides;
  const { topDiameter, bottomDiameter, height, thickness } = dimensions;
  const t = thickness / 10;

  const items: SkeletonItem[] = [];

  const topSideLen = polygonSideLength(topDiameter, sides);
  const bottomSideLen = polygonSideLength(bottomDiameter, sides);

  const topRingPerim = polygonPerimeter(topDiameter, sides);
  items.push(
    createItem('topRing', CATEGORY_INFO.topRing.names[material], topRingPerim, 1, ringJointAllowance)
  );

  const bottomRingPerim = polygonPerimeter(bottomDiameter, sides);
  items.push(
    createItem(
      'bottomRing',
      CATEGORY_INFO.bottomRing.names[material],
      bottomRingPerim,
      1,
      ringJointAllowance
    )
  );

  const radiusDiff = (bottomDiameter - topDiameter) / 2;
  const verticalPureLength = Math.sqrt(height * height + radiusDiff * radiusDiff);
  items.push(
    createItem(
      'vertical',
      CATEGORY_INFO.vertical.names[material],
      verticalPureLength,
      sides,
      jointAllowance * 2
    )
  );

  const hoops: { hRatio: number; diameter: number; label: string }[] = [];
  if (hoopCount === 1) {
    hoops.push({ hRatio: 0.5, diameter: (topDiameter + bottomDiameter) / 2, label: '中' });
  } else if (hoopCount === 2) {
    hoops.push({ hRatio: 1 / 3, diameter: lerp(topDiameter, bottomDiameter, 1 / 3), label: '上' });
    hoops.push({ hRatio: 2 / 3, diameter: lerp(topDiameter, bottomDiameter, 2 / 3), label: '下' });
  } else {
    for (let i = 1; i <= hoopCount; i++) {
      const r = i / (hoopCount + 1);
      const label = i === 1 ? '上' : i === hoopCount ? '下' : `中${i - 1}`;
      hoops.push({
        hRatio: r,
        diameter: lerp(topDiameter, bottomDiameter, r),
        label,
      });
    }
  }

  hoops.forEach((h, idx) => {
    const perim = polygonPerimeter(h.diameter, sides);
    items.push(
      createItem(
        'hoop',
        `${CATEGORY_INFO.hoop.names[material]}(${h.label}${idx + 1})`,
        perim,
        1,
        ringJointAllowance
      )
    );
  });

  if (hasDiagonal && sides >= 4) {
    const yPositions = [0, ...hoops.map((h) => h.hRatio), 1];
    const diagonalPairs: { y1: number; y2: number; label: string }[] = [];
    for (let i = 0; i < yPositions.length - 1; i++) {
      diagonalPairs.push({
        y1: yPositions[i],
        y2: yPositions[i + 1],
        label: i === 0 ? '上' : i === yPositions.length - 2 ? '下' : `中${i}`,
      });
    }

    diagonalPairs.forEach((dp) => {
      const d1 = lerp(topDiameter, bottomDiameter, dp.y1);
      const d2 = lerp(topDiameter, bottomDiameter, dp.y2);
      const s1 = polygonSideLength(d1, sides);
      const s2 = polygonSideLength(d2, sides);
      const avgSide = (s1 + s2) / 2;
      const dy = height * (dp.y2 - dp.y1);
      const diagLen = Math.sqrt(avgSide * avgSide + dy * dy);
      items.push(
        createItem(
          'diagonal',
          `${CATEGORY_INFO.diagonal.names[material]}(${dp.label})`,
          diagLen,
          sides * 2,
          jointAllowance * 2
        )
      );
    });
  }

  const groupedMap = new Map<string, GroupedItem>();
  items.forEach((item) => {
    const key = item.lengthWithAllowance.toFixed(2);
    if (!groupedMap.has(key)) {
      groupedMap.set(key, {
        length: item.lengthWithAllowance,
        count: 0,
        totalLength: 0,
        categories: [],
        names: [],
      });
    }
    const g = groupedMap.get(key)!;
    g.count += item.count;
    g.totalLength = round2(g.totalLength + item.subtotalWithAllowance);
    if (!g.categories.includes(item.category)) g.categories.push(item.category);
    if (!g.names.includes(item.name)) g.names.push(item.name);
  });
  const grouped = Array.from(groupedMap.values()).sort((a, b) => a.length - b.length);

  const totalCount = items.reduce((s, it) => s + it.count, 0);
  const totalLength = round2(items.reduce((s, it) => s + it.subtotal, 0));
  const totalLengthWithAllowance = round2(
    items.reduce((s, it) => s + it.subtotalWithAllowance, 0)
  );
  const totalAllowance = round2(totalLengthWithAllowance - totalLength);
  const cutWasteLength = round2(totalLengthWithAllowance * (cutWaste / 100));
  const finalTotalLength = round2(totalLengthWithAllowance + cutWasteLength);

  const allLengths = items.map((it) => it.lengthWithAllowance);
  const maxLength = round2(Math.max(...allLengths));
  const minLength = round2(Math.min(...allLengths));
  const avgLength = round2(totalLengthWithAllowance / totalCount);

  const panelCount = sides;
  const panelWidthTop = round2(topSideLen);
  const panelWidthBottom = round2(bottomSideLen);
  const panelWidthAvg = round2((topSideLen + bottomSideLen) / 2);
  const panelHeight = round2(verticalPureLength);
  const totalArea = round2(panelCount * ((panelWidthTop + panelWidthBottom) / 2) * panelHeight);

  return {
    items,
    grouped,
    summary: {
      totalCount,
      totalLength,
      totalLengthWithAllowance,
      totalAllowance,
      cutWasteLength,
      finalTotalLength,
      avgLength,
      maxLength,
      minLength,
    },
    paperSize: {
      panelWidthTop,
      panelWidthBottom,
      panelWidthAvg,
      panelHeight,
      panelCount,
      totalArea,
    },
  };
}
