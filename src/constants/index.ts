import { LanternType, MaterialType } from '@/types';

export const LANTERN_TYPES: Record<
  LanternType,
  { name: string; sides: number; approx: boolean; description: string }
> = {
  square: { name: '四角', sides: 4, approx: false, description: '四边形，方灯常用' },
  hexagon: { name: '六角', sides: 6, approx: false, description: '六边形，最常见宫灯' },
  octagon: { name: '八角', sides: 8, approx: false, description: '八边形，精致华丽' },
  circle: { name: '圆形', sides: 32, approx: true, description: '按32边形近似计算' },
};

export const LANTERN_TYPE_LIST = Object.entries(LANTERN_TYPES).map(
  ([key, value]) => ({
    key: key as LanternType,
    ...value,
  })
);

export const MATERIAL_TYPES: Record<
  MaterialType,
  {
    name: string;
    jointAllowance: number;
    ringJointAllowance: number;
    thicknessUnit: string;
    thicknessLabel: string;
    description: string;
  }
> = {
  bamboo: {
    name: '竹条',
    jointAllowance: 2.0,
    ringJointAllowance: 5.0,
    thicknessUnit: 'mm',
    thicknessLabel: '条径',
    description: '传统竹篾绑扎，余量大',
  },
  wire: {
    name: '铁丝',
    jointAllowance: 1.0,
    ringJointAllowance: 2.0,
    thicknessUnit: 'mm',
    thicknessLabel: '线径',
    description: '金属焊接/绞接，余量小',
  },
};

export const DEFAULT_DIMENSIONS = {
  topDiameter: 30,
  bottomDiameter: 40,
  height: 45,
  thickness: 5,
};

export const DEFAULT_CONFIG = {
  type: 'hexagon' as LanternType,
  material: 'bamboo' as MaterialType,
  dimensions: DEFAULT_DIMENSIONS,
  jointAllowance: MATERIAL_TYPES.bamboo.jointAllowance,
  ringJointAllowance: MATERIAL_TYPES.bamboo.ringJointAllowance,
  cutWaste: 5,
  hoopCount: 3,
  hasDiagonal: true,
};

export const STEPS = [
  { key: 'type', name: '类型设置', path: '/', icon: 'Settings' },
  { key: 'calculate', name: '计算结果', path: '/calculate', icon: 'Calculator' },
  { key: 'diagram', name: '展开图示', path: '/diagram', icon: 'Layout' },
  { key: 'list', name: '裁条清单', path: '/list', icon: 'List' },
  { key: 'export', name: '导出存储', path: '/export', icon: 'Download' },
];

export const STORAGE_KEY = 'lantern_skeleton_configs';
export const CURRENT_CONFIG_KEY = 'lantern_skeleton_current';

export const DIMENSION_RANGES = {
  topDiameter: { min: 10, max: 300, step: 0.5, unit: 'cm' },
  bottomDiameter: { min: 10, max: 300, step: 0.5, unit: 'cm' },
  height: { min: 10, max: 500, step: 0.5, unit: 'cm' },
  thickness: { min: 0.5, max: 20, step: 0.1, unit: 'mm' },
};

export const RATIO_WARNINGS = {
  heightToWidthMin: 0.5,
  heightToWidthMax: 3.0,
  topToBottomMin: 0.3,
  topToBottomMax: 1.2,
};
