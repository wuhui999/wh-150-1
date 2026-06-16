export type LanternType = 'hexagon' | 'octagon' | 'square' | 'circle';

export type MaterialType = 'bamboo' | 'wire';

export interface Dimensions {
  topDiameter: number;
  bottomDiameter: number;
  height: number;
  thickness: number;
}

export interface LanternConfig {
  id: string;
  name: string;
  type: LanternType;
  material: MaterialType;
  dimensions: Dimensions;
  jointAllowance: number;
  ringJointAllowance: number;
  cutWaste: number;
  hoopCount: number;
  hasDiagonal: boolean;
  createdAt: number;
}

export type SkeletonCategory =
  | 'topRing'
  | 'bottomRing'
  | 'vertical'
  | 'hoop'
  | 'diagonal';

export interface SkeletonItem {
  id: string;
  category: SkeletonCategory;
  name: string;
  length: number;
  lengthWithAllowance: number;
  count: number;
  subtotal: number;
  subtotalWithAllowance: number;
  allowancePerItem: number;
}

export interface GroupedItem {
  length: number;
  count: number;
  totalLength: number;
  categories: string[];
  names: string[];
}

export interface CalculationResult {
  items: SkeletonItem[];
  grouped: GroupedItem[];
  summary: {
    totalCount: number;
    totalLength: number;
    totalLengthWithAllowance: number;
    totalAllowance: number;
    cutWasteLength: number;
    finalTotalLength: number;
    avgLength: number;
    maxLength: number;
    minLength: number;
  };
  paperSize: {
    panelWidthTop: number;
    panelWidthBottom: number;
    panelWidthAvg: number;
    panelHeight: number;
    panelCount: number;
    totalArea: number;
  };
}

export type CompareMode = 'single' | 'compare';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}
